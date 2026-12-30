from ..connection_manager import manager
from sqlalchemy.exc import SQLAlchemyError
from datetime import datetime, timezone, timedelta
from fastapi import WebSocket, APIRouter, WebSocketDisconnect, status, HTTPException
from .. import database, models, oauth2

router = APIRouter(prefix = "/websocket", tags = ["WebSocket"])


@router.websocket("/{auction_id}")
async def auction_room(auction_id: int, websocket: WebSocket):

    await websocket.accept()
    token_data = await websocket.receive_json()
    token = token_data.get("token")

    credentials_exception = HTTPException(status_code = status.HTTP_401_UNAUTHORIZED,
                                          detail = "Could not validate credentials")

    if not token:
        await websocket.close(code = 1008)
        return

    try:
        user_token = oauth2.verify_access_token(token, credentials_exception)

    except HTTPException:
        await websocket.close(code = 1008)
        return

    db = database.SessionLocal()

    try:
        user = db.query(models.User).filter(models.User.id == user_token.id).first()

    finally:
        db.close()

    if user is None:
        await websocket.close(code = 1008)
        return

    participant_count = await manager.connection(auction_id, user.id, websocket)

    if participant_count is None:
        await websocket.send_json({
            "type": "auction_error",
            "message": "You are already connected or this auction is full"
        })
        await websocket.close(code = 1008)
        return

    db = database.SessionLocal()

    try:
        auction = db.query(models.Auction).filter(
            models.Auction.id == auction_id
        ).with_for_update().first()

        if auction is None:
            await websocket.send_json({
                "type": "auction_error",
                "message": "Auction not found"
            })
            manager.disconnect(auction_id, user.id)
            await websocket.close(code = 1008)
            return

        elif auction.status == "finished":

            auction.status = "waiting"
            auction.current_bid = auction.starting_price
            auction.highest_bidder_id = None
            auction.ends_at = datetime.now(timezone.utc) + timedelta(seconds = 60)

            db.commit()

            print(f"Auction {auction_id} has been reopened for a new round!")

    except SQLAlchemyError:
        db.rollback()

        manager.disconnect(auction_id, user.id)

        await websocket.send_json({
            "type": "auction_error",
            "message": "Unable to reopen auction. Please try again."
        })
        await websocket.close(code = 1011)
        return

    finally:
        db.close()

    if participant_count == 2:

        db = database.SessionLocal()

        try:
            auction = db.query(models.Auction).filter(
                models.Auction.id == auction_id
            ).with_for_update().first()

            if auction is None:
                await websocket.send_json({
                    "type": "auction_error",
                    "message": "Auction not found"
                })

            elif auction.status != "waiting":
                await websocket.send_json({
                    "type": "auction_error",
                    "message": "Auction is not available"
                })

            else:
                auction.status = "active"
                auction.ends_at = datetime.now(timezone.utc) + timedelta(seconds = 60)

                db.commit()

                await manager.broadcast(auction_id, {
                    "type": "auction_started",
                    "ends_at": auction.ends_at.isoformat()
                })

                print(f"Auction {auction_id} has started!")

        except SQLAlchemyError:
            db.rollback()

            await websocket.send_json({
                "type": "auction_error",
                "message": "Unable to start auction. Please try again."
            })

        finally:
            db.close()

    db = database.SessionLocal()

    try:
        auction = db.query(models.Auction).filter(models.Auction.id == auction_id).first()

        if auction is None:
            await websocket.send_json({
                "type": "auction_error",
                "message": "Auction not found"
            })

        else:
            await websocket.send_json({
                "type": "auction_state",
                "status": auction.status,
                "current_bid": auction.current_bid,
                "ends_at": auction.ends_at.isoformat()
            })

    finally:
        db.close()

    try:
        while True:
            message = await websocket.receive_json()
            bid_accepted = False

            if not isinstance(message, dict):
                await websocket.send_json({"type": "bid_rejected", "message": "Invalid message format"})
                continue

            message_type = message.get("type")

            if message_type == "bid":
                message_amount = message.get("amount")

            else:
                await websocket.send_json({"type": "bid_rejected", "message": "Wrong message type"})
                continue

            if message_amount is None:
                await websocket.send_json({"type": "bid_rejected", "message": "Bid amount is required"})

            elif type(message_amount) != int:
                await websocket.send_json({"type": "bid_rejected", "message": "Bid should be a number"})

            elif message_amount <= 0:
                await websocket.send_json({"type": "bid_rejected", "message": "Bid amount must be greater than zero"})

            else:
                print(f"A bid was received!, amount: {message_amount}")

                db = database.SessionLocal()

                try:
                    auction = db.query(models.Auction).filter(
                        models.Auction.id == auction_id
                    ).with_for_update().first()

                    if auction is None:
                        db.rollback()
                        await websocket.send_json({"type": "bid_rejected", "message": "Auction Not Found!"})

                    elif auction.status != "active":
                        db.rollback()
                        await websocket.send_json({"type": "bid_rejected", "message": "Auction is not active"})

                    elif auction.ends_at <= datetime.now(timezone.utc):
                        db.rollback()
                        await websocket.send_json({"type": "bid_rejected", "message": "Auction has expired"})

                    else:
                        current_bid = auction.current_bid

                        if message_amount <= current_bid:
                            await websocket.send_json({
                                "type": "bid_rejected",
                                "message": "Bid must be higher than the current bid!"
                            })

                        else:
                            auction.current_bid = message_amount
                            auction.highest_bidder_id = user.id

                            new_bid = models.BidHistory(
                                amount = message_amount,
                                auction_id = auction_id,
                                bidder_id = user.id
                            )

                            try:
                                db.add(new_bid)
                                db.commit()
                                bid_accepted = True
                                print("Bid accepted!")

                            except SQLAlchemyError:
                                db.rollback()
                                await websocket.send_json({
                                    "type": "bid_rejected",
                                    "message": "Database error. Please try again."
                                })

                finally:
                    db.close()

            if bid_accepted:
                await manager.broadcast(auction_id, {
                    "type": "bid_accepted",
                    "amount": message_amount
                })

    except WebSocketDisconnect:
        manager.disconnect(auction_id, user.id)

from .connection_manager import manager
from sqlalchemy.exc import SQLAlchemyError
import asyncio
from . import database, models
from datetime import datetime, timezone

async def monitor_auctions():

    while True:

        db = database.SessionLocal()

        try:
            expired_auctions = db.query(models.Auction).filter(models.Auction.status == "active",
                    models.Auction.ends_at <= datetime.now(timezone.utc)).with_for_update(skip_locked = True).all()

            finished_auctions = []

            for expired in expired_auctions:
                item = db.query(models.Item).filter(models.Item.item_id == expired.item_id).first()

                winner_name = None

                if item is not None and expired.highest_bidder_id is not None:
                    item.owner_id = expired.highest_bidder_id

                if expired.highest_bidder_id is not None:
                    winner = db.query(models.User).filter(models.User.id == expired.highest_bidder_id).first()

                    if winner is not None:
                        winner_name = winner.name

                expired.status = "finished"

                finished_auctions.append({
                    "auction_id": expired.id,
                    "winner_id": expired.highest_bidder_id,
                    "winner_name": winner_name,
                    "final_bid": expired.current_bid
                })

            db.commit()

            for auction in finished_auctions:
                print(f"Broadcasting auction finished: {auction}")
                await manager.broadcast(auction["auction_id"], {
                    "type": "auction_finished",
                    "winner_id": auction["winner_id"],
                    "winner_name": auction["winner_name"],
                    "final_bid": auction["final_bid"]
                })

        except SQLAlchemyError as e:
            db.rollback()
            print(f"Error finalazing auctions {e}")

        finally:
            db.close()

        await asyncio.sleep(5)

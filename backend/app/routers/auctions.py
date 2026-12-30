
from .. import models, schemas, oauth2, database
from fastapi import status, HTTPException, Depends, APIRouter
from sqlalchemy.orm import Session

router = APIRouter(prefix = "/auctions", tags = ["Auctions"])


@router.get("/", response_model = list[schemas.AuctionResponse])
def get_available_auctions(db: Session = Depends(database.get_db), current_user: models.User = Depends(oauth2.get_user)):

    auctions = db.query(models.Auction).all()

    return auctions


@router.get("/{id}", response_model = schemas.AuctionResponse)
def get_auction_details(id: int, db: Session = Depends(database.get_db), current_user: models.User = Depends(oauth2.get_user)):

    auction_details = db.query(models.Auction).filter(models.Auction.id == id).first()

    if auction_details is None:
        raise HTTPException(status_code = status.HTTP_404_NOT_FOUND, detail = f"Auction with id: {id} does not exist")

    return auction_details


@router.get("/{id}/bids", response_model = list[schemas.BidResponse])
def get_auction_history(id: int, db: Session = Depends(database.get_db), current_user: models.User = Depends(oauth2.get_user)):

    auction = db.query(models.Auction).filter(models.Auction.id == id).first()

    if auction is None:
        raise HTTPException(status_code = status.HTTP_404_NOT_FOUND, detail = f"Auction with id: {id} does not exist")

    auction_history = db.query(models.BidHistory).filter(models.BidHistory.auction_id == id).all()

    return auction_history

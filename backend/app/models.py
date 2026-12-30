from sqlalchemy import Column, Integer, String, TIMESTAMP, text, ForeignKey, BIGINT
from .database import Base

class User(Base):
    __tablename__ = 'users'

    id = Column(Integer, primary_key=True, nullable=False)
    name = Column(String, nullable=False)
    email = Column(String, nullable=False, unique=True)
    password = Column(String, nullable=False)

class Item(Base):
    __tablename__ = 'item'

    item_id = Column(Integer, primary_key=True, nullable=False)
    name = Column(String, nullable=False, unique=True)
    category = Column(String, nullable=False)
    starting_price = Column(BIGINT, nullable=False)
    image_url = Column(String, nullable=False)
    description = Column(String, nullable=False)
    owner_id = Column(Integer, ForeignKey(User.id), nullable=True)

class Auction(Base):
    __tablename__ = 'auction'

    id = Column(Integer, primary_key=True, nullable=False)
    item_id = Column(Integer, ForeignKey(Item.item_id), nullable=False)
    starting_price = Column(BIGINT, nullable=False)
    status = Column(String, nullable=False, server_default="waiting")
    current_bid = Column(BIGINT, nullable=False, server_default=text("0"))
    highest_bidder_id = Column(Integer, ForeignKey(User.id), nullable=True)
    created_at = Column(TIMESTAMP(timezone=True), server_default=text("now()"), nullable=False)
    ends_at = Column(TIMESTAMP(timezone=True),nullable=False)


class BidHistory(Base):
    __tablename__ = 'bids'

    id = Column(Integer, primary_key = True, nullable = False)
    amount = Column(BIGINT, nullable = False)
    auction_id = Column(Integer, ForeignKey(Auction.id), nullable = False)
    bidder_id = Column(Integer, ForeignKey(User.id), nullable = False)
    created_at = Column(TIMESTAMP(timezone=True), server_default=text("now()"), nullable=False)
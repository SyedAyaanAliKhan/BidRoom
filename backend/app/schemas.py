from pydantic import BaseModel, EmailStr, ConfigDict, Field
from datetime import datetime
from typing import Optional


class UserIn(BaseModel):
    name: str
    email: EmailStr
    password: str

class UserOut(BaseModel):
    id: int
    name: str
    email: EmailStr

    model_config = ConfigDict(from_attributes=True)


class GetUser(UserOut):
    pass

class DeleteUser(UserOut):
    pass

class UserUpatePass(BaseModel):
    old_pass: str
    new_pass: str = Field(min_length=8, max_length=72)

class BidCreate(BaseModel):
    amount: int = Field(gt=0)

class BidResponse(BaseModel):
    id: int
    amount: int
    bidder_id: int
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)

class ItemResponse(BaseModel):
    item_id: int
    name: str
    category: str
    starting_price: int
    image_url: str
    description: str
    owner_id: Optional[int] = None
    owner_name: Optional[str] = None

    model_config = ConfigDict(from_attributes=True)

class AuctionResponse(BaseModel):
    id: int
    item_id: int
    status: str
    current_bid: int
    highest_bidder_id: Optional[int] = None
    starting_price: int
    created_at: datetime
    ends_at: datetime

    model_config = ConfigDict(from_attributes=True)

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    id: Optional[int] = None

from .. import models, schemas, oauth2, database
from fastapi import Depends, APIRouter
from sqlalchemy.orm import Session

router = APIRouter(prefix = "/items", tags = ["Items"])

@router.get("/", response_model = list[schemas.ItemResponse])
def get_item(db: Session = Depends(database.get_db), current_user: models.User = Depends(oauth2.get_user)):

    items = db.query(models.Item).all()

    item_details = []

    for item in items:

        owner = db.query(models.User).filter(models.User.id == item.owner_id).first()

        item_details.append({
            "item_id": item.item_id,
            "name": item.name,
            "category": item.category,
            "starting_price": item.starting_price,
            "image_url": item.image_url,
            "description": item.description,
            "owner_id": item.owner_id,
            "owner_name": owner.name if owner else None
        })

    return item_details

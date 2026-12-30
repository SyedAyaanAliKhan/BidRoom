from .. import models, schemas, utils, oauth2, database
from fastapi import Response, status, HTTPException, Depends, APIRouter
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError


router = APIRouter(
    prefix= "/users",
    tags= ['Users']
)

@router.post("/", response_model = schemas.UserOut)
def create_user(user: schemas.UserIn, db: Session = Depends(database.get_db)):
    hashed_pass = utils.hash_pass(user.password)
    user.password = hashed_pass

    new_user = models.User(**user.model_dump())

    try:
        db.add(new_user)
        db.commit()

    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code = status.HTTP_409_CONFLICT, detail = "Email already taken")
    
    db.refresh(new_user)
    return new_user


@router.get('/{id}', response_model = schemas.GetUser)
def get_user(id: int, db: Session = Depends(database.get_db), current_user: models.User = Depends(oauth2.get_user)):

    user = db.query(models.User).filter(models.User.id == id).first()

    if not user:
        raise HTTPException(status_code = status.HTTP_404_NOT_FOUND, detail = f"User with id: {id} not found")

    if user.id != current_user.id:
        raise HTTPException(status_code = status.HTTP_401_UNAUTHORIZED, detail = "Unauthorized")

    return user


@router.delete("/{id}", status_code = status.HTTP_204_NO_CONTENT)
def delete_user(id: int, db: Session = Depends(database.get_db), current_user: models.User = Depends(oauth2.get_user)):

    user = db.query(models.User).filter(models.User.id == id).first()

    if not user:
        raise HTTPException(status_code = status.HTTP_404_NOT_FOUND, detail = f"User with id: {id} not found")

    if user.id != current_user.id:
        raise HTTPException(status_code = status.HTTP_403_FORBIDDEN, detail = "Unauthorised")

    db.delete(user)
    db.commit()
    return Response(status_code = status.HTTP_204_NO_CONTENT)


@router.put("/me/password", status_code=status.HTTP_204_NO_CONTENT)
def update_user_pass(user: schemas.UserUpatePass, db: Session = Depends(database.get_db), 
                     current_user: models.User = Depends(oauth2.get_user)):

    if not utils.verify_pass(user.old_pass, current_user.password):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Old password is incorrect")

    try:
        current_user.password = utils.hash_pass(user.new_pass)
        db.commit()

    except Exception:
        db.rollback()
        raise 
    return Response(status_code=status.HTTP_204_NO_CONTENT)
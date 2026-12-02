from fastapi import FastAPI, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from database import Base, engine, get_db
import models, schemas
from security import hash_password, verify_password, create_access_token

app = FastAPI(title="JobSeeker API", version="1.0.0")

Base.metadata.create_all(bind=engine)


@app.get("/")
def home():
    return {"message": "JobSeeker API Running"}


@app.post("/register", status_code=status.HTTP_201_CREATED)
def register_user(
    user: schemas.UserCreate,
    db: Session = Depends(get_db)
):
    existing_user = db.query(models.User).filter(
        models.User.email == user.email
    ).first()

    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Email already registered"
        )

    hashed_password = hash_password(user.password)

    new_user = models.User(
        name=user.name,
        email=user.email,
        password=hashed_password,
        role="job_seeker"
    )

    try:
        db.add(new_user)
        db.commit()
        db.refresh(new_user)

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Email already registered"
        )

    return {
        "message": "User registered successfully",
        "user_id": new_user.id,
        "name": new_user.name,
        "email": new_user.email,
        "role": new_user.role
    }

from models import User
from dependencies import get_current_user

# @app.get("/user/{user_id}")
# def get_user(user_id : int, db : Session = Depends(get_db)):

#     user = db.query(User).filter(User.id == user_id).first()

#     if user is None:
#         raise HTTPException(
#             status_code = 404,
#             detail = "User Not Found"
#         )

#     return user

@app.post("/login")
def login_user(
    user : schemas.UserLogin,
    db : Session = Depends(get_db)
):
    # find user by email 
    existing_user = db.query(models.User).filter(
        models.User.email == user.email
    ).first()

    if not existing_user or not verify_password(
        user.password,
        existing_user.password
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid Email Or Password"
        )

    # Generate JWT tokens
    access_token = create_access_token(
        data = {
            "sub" : str(existing_user.id)
        }
    )

    return {
        "message" : "Login Successeful",
        "Token" : access_token,
        "user_id": existing_user.id,
        "name" : existing_user.name,
        "email" : existing_user.email,
        "role" : existing_user.role
    }

# 0ec842c65b250fee35cd50a8b0fe7a144fca6ececd62a982552bd594045cfd05

@app.get("/user/me")
def get_my_profile(
    current_user: User = Depends(get_current_user)
):
    return {
        "user_id": current_user.id,
        "name": current_user.name,
        "email": current_user.email,
        "role": current_user.role
    }

from dependencies import get_admin_user

@app.get("/admin/dashboard")
def admin_dashboard(
    current_user : User = Depends(get_admin_user)
):
    return {
        "message" : "Welcome to Admin Dashboard",
        "Admin ID" : current_user.id,
        "Admin Name" : current_user.name,
        "Role" : current_user.role
    }

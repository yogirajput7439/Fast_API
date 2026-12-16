
from app.schemas import UserCreate
from pydantic import ValidationError
from models import User


# Valid registration data
user = UserCreate(
    name="Rahul Sharma",
    email="rahul@example.com",
    password="Rahul@123"
)

print("Valid user:", user)


# Invalid email test
try:
    UserCreate(
        name="Rahul Sharma",
        email="rahul123",
        password="Rahul@123"
    )
except ValidationError as e:
    print("\nInvalid email:")
    print(e)


# Short password test
try:
    UserCreate(
        name="Rahul Sharma",
        email="rahul@example.com",
        password="123"
    )
except ValidationError as e:
    print("\nInvalid password:")
    print(e)

import jwt

from pwdlib import PasswordHash

# Password Hashing
password_hash = PasswordHash.recommended()

# password = "yogesh@123"

# def hash_password(password: str) -> str:
#     return password_hash.hash()

# hashed_password = hash_password("yogesh@123")
# print(hashed_password)
# print(password_hash.hash("yogesh@123"))

# # def verify_password(
# #     plain_password: str,
# #     hashed_password: str
# # ) -> bool:
# #     return password_hash.verify(plain_password, hashed_password)
# hashed_password =  "$argon2id$v=19$m=65536,t=3,p=4$lXHDzDOzuL8/y5BA9tdNNg$4DNVuYthPa046XtrYmLTTDnhB5fi/keEBOVVbimNZJ4"

# print(password_hash.verify("yogesh@123", hashed_password))

# # $argon2id$v=19$m=65536,t=3,p=4$OTwWSfUN/TZD7SnMzwg8dw$vhuImdalw9TxRw1DM1qrmCcrFjfNGVXEY1+2IsUfMOs


UPDATE users SET password = "$argon2id$v=19$m=65536,t=3,p=4$lXHDzDOzuL8/y5BA9tdNNg$4DNVuYthPa046XtrYmLTTDnhB5fi/keEBOVVbimNZJ4"
WHERE email = "rahul@example.com";
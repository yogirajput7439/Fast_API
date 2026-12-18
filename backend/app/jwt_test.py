from security import (
    create_access_token,
    verify_access_token
)

data = {"sub": "1"}

token = create_access_token(data)

print("Generated Token:", token)

payload = verify_access_token(token)

print("Verified Payload:", payload)
print("User ID:", payload["sub"])

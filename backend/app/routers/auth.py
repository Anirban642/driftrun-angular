from datetime import datetime, timezone
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status
from pymongo.errors import DuplicateKeyError

from ..db import get_db
from ..schemas import AuthResponse, LoginRequest, RegisterRequest, UserOut
from ..security import create_access_token, get_current_user, hash_password, verify_password

router = APIRouter(prefix="/api/auth", tags=["Auth"])


@router.post("/register", response_model=AuthResponse, status_code=status.HTTP_201_CREATED)
async def register(body: RegisterRequest) -> AuthResponse:
    db = get_db()
    email_norm = body.email.lower().strip()
    doc = {
        "name": body.name.strip(),
        "email": email_norm,
        "phone": body.phone,
        "password_hash": hash_password(body.password),
        "created_at": datetime.now(timezone.utc),
    }
    try:
        res = await db["users"].insert_one(doc)
    except DuplicateKeyError:
        raise HTTPException(status_code=409, detail="An account with this email already exists")

    user_id = str(res.inserted_id)
    token = create_access_token(user_id, email_norm)
    return AuthResponse(
        access_token=token,
        user=UserOut(id=user_id, name=doc["name"], email=email_norm, phone=doc["phone"]),
    )


@router.post("/login", response_model=AuthResponse)
async def login(body: LoginRequest) -> AuthResponse:
    db = get_db()
    email_norm = body.email.lower().strip()
    user = await db["users"].find_one({"email": email_norm})
    if not user or not verify_password(body.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")

    user_id = str(user["_id"])
    token = create_access_token(user_id, email_norm)
    return AuthResponse(
        access_token=token,
        user=UserOut(
            id=user_id,
            name=user["name"],
            email=user["email"],
            phone=user.get("phone", ""),
        ),
    )


@router.get("/me", response_model=UserOut)
async def me(current_user: Annotated[dict, Depends(get_current_user)]) -> UserOut:
    return UserOut(**current_user)

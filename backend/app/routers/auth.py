from datetime import datetime, timezone
from typing import Annotated
from uuid import uuid4

from bson import ObjectId
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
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


class SavedAddressIn(BaseModel):
    label: str = Field(default="Home", min_length=1, max_length=24)
    fullName: str = Field(..., min_length=1, max_length=80)
    phone: str = Field(..., min_length=10, max_length=10)
    pincode: str = Field(..., min_length=6, max_length=6)
    city: str = Field(..., min_length=1, max_length=60)
    address: str = Field(..., min_length=3, max_length=240)
    isDefault: bool = False


class SavedAddressOut(SavedAddressIn):
    id: str


@router.get("/addresses", response_model=list[SavedAddressOut])
async def list_addresses(
    current_user: Annotated[dict, Depends(get_current_user)],
) -> list[SavedAddressOut]:
    db = get_db()
    user = await db["users"].find_one(
        {"_id": ObjectId(current_user["id"])},
        {"addresses": 1},
    )
    return [SavedAddressOut(**a) for a in (user or {}).get("addresses", [])]


@router.post("/addresses", response_model=list[SavedAddressOut], status_code=status.HTTP_201_CREATED)
async def add_address(
    body: SavedAddressIn,
    current_user: Annotated[dict, Depends(get_current_user)],
) -> list[SavedAddressOut]:
    db = get_db()
    uid = ObjectId(current_user["id"])
    user = await db["users"].find_one({"_id": uid}, {"addresses": 1})
    existing: list[dict] = list((user or {}).get("addresses", []))

    make_default = body.isDefault or len(existing) == 0
    if make_default:
        for addr in existing:
            addr["isDefault"] = False

    new_addr = {
        "id": uuid4().hex[:12],
        "label": body.label.strip() or "Home",
        "fullName": body.fullName.strip(),
        "phone": body.phone.strip(),
        "pincode": body.pincode.strip(),
        "city": body.city.strip(),
        "address": body.address.strip(),
        "isDefault": make_default,
    }
    existing.insert(0, new_addr)
    await db["users"].update_one({"_id": uid}, {"$set": {"addresses": existing}})
    return [SavedAddressOut(**a) for a in existing]


@router.delete("/addresses/{address_id}", response_model=list[SavedAddressOut])
async def delete_address(
    address_id: str,
    current_user: Annotated[dict, Depends(get_current_user)],
) -> list[SavedAddressOut]:
    db = get_db()
    uid = ObjectId(current_user["id"])
    user = await db["users"].find_one({"_id": uid}, {"addresses": 1})
    existing: list[dict] = [
        a for a in (user or {}).get("addresses", []) if a.get("id") != address_id
    ]
    if existing and not any(a.get("isDefault") for a in existing):
        existing[0]["isDefault"] = True
    await db["users"].update_one({"_id": uid}, {"$set": {"addresses": existing}})
    return [SavedAddressOut(**a) for a in existing]


@router.patch("/addresses/{address_id}/default", response_model=list[SavedAddressOut])
async def set_default_address(
    address_id: str,
    current_user: Annotated[dict, Depends(get_current_user)],
) -> list[SavedAddressOut]:
    db = get_db()
    uid = ObjectId(current_user["id"])
    user = await db["users"].find_one({"_id": uid}, {"addresses": 1})
    existing: list[dict] = list((user or {}).get("addresses", []))
    found = False
    for addr in existing:
        if addr.get("id") == address_id:
            addr["isDefault"] = True
            found = True
        else:
            addr["isDefault"] = False
    if not found:
        raise HTTPException(status_code=404, detail="Address not found")
    await db["users"].update_one({"_id": uid}, {"$set": {"addresses": existing}})
    return [SavedAddressOut(**a) for a in existing]

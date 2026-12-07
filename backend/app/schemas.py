from typing import Literal
from pydantic import BaseModel, EmailStr, Field


class RegisterRequest(BaseModel):
    name: str = Field(min_length=2, max_length=80)
    email: EmailStr
    phone: str = Field(pattern=r"^\d{10}$")
    password: str = Field(min_length=6, max_length=128)


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class UserOut(BaseModel):
    id: str
    name: str
    email: EmailStr
    phone: str


class AuthResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


class OrderItemIn(BaseModel):
    productSlug: str
    productName: str
    colorwayName: str
    colorwayHex: str
    size: float
    price: int = Field(gt=0)
    imageUrl: str = ""
    quantity: int = Field(ge=1, le=20)


class ShippingIn(BaseModel):
    fullName: str = Field(min_length=2)
    phone: str = Field(pattern=r"^\d{10}$")
    pincode: str = Field(pattern=r"^\d{6}$")
    city: str = Field(min_length=2)
    address: str = Field(min_length=4)
    paymentMethod: Literal["UPI", "CARD", "COD"]


class CreateOrderRequest(BaseModel):
    items: list[OrderItemIn] = Field(min_length=1)
    shipping: ShippingIn


class VerifyPaymentRequest(BaseModel):
    order_id: str
    razorpay_order_id: str
    razorpay_payment_id: str
    razorpay_signature: str

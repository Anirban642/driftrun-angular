import hashlib
import hmac
import random
from datetime import datetime, timedelta, timezone
from typing import Annotated

import razorpay
from fastapi import APIRouter, Depends, HTTPException, status

from ..config import settings
from ..db import get_db
from ..schemas import CreateOrderRequest, VerifyPaymentRequest
from ..security import get_current_user

router = APIRouter(prefix="/api/orders", tags=["Orders"])

PROMO_THRESHOLD_INR = 2500
PROMO_DISCOUNT_RATE = 0.50

CATALOG_PRICES: dict[str, int] = {
    "offcut-01": 1799,
    "ribbed-crew-socks": 399,
    "flat-chalk-laces": 249,
    "regular-style-01": 1799,
    "regular-style-02": 1899,
    "regular-style-03": 1699,
    "regular-style-04": 1799,
    "regular-style-05": 1699,
    "regular-style-06": 1699,
    "regular-style-07": 1599,
    "regular-style-08": 1999,
}


def compute_totals(items: list) -> tuple[int, int, int]:
    subtotal = 0
    for item in items:
        unit_price = CATALOG_PRICES.get(item.productSlug, item.price)
        subtotal += unit_price * item.quantity
    discount = round(subtotal * PROMO_DISCOUNT_RATE) if subtotal >= PROMO_THRESHOLD_INR else 0
    return subtotal, discount, subtotal - discount


def _size_key(size: float) -> str:
    raw = str(int(size)) if float(size).is_integer() else str(size)
    return raw.replace(".", "_")


async def _reserve_stock(db, items: list) -> None:
    reserved: list[tuple[str, str, str, int]] = []
    for item in items:
        s_key = _size_key(item.size)
        stock_field = f"colorways.$.stockBySize.{s_key}"
        res = await db["products"].update_one(
            {
                "slug": item.productSlug,
                "colorways": {
                    "$elemMatch": {
                        "name": item.colorwayName,
                        f"stockBySize.{s_key}": {"$gte": item.quantity},
                    }
                },
            },
            {"$inc": {stock_field: -item.quantity}},
        )
        if res.matched_count == 0:
            for r_slug, r_cw, r_skey, r_qty in reserved:
                await db["products"].update_one(
                    {"slug": r_slug, "colorways.name": r_cw},
                    {"$inc": {f"colorways.$.stockBySize.{r_skey}": r_qty}},
                )
            exists = await db["products"].find_one({"slug": item.productSlug})
            if exists:
                raise HTTPException(
                    status_code=status.HTTP_409_CONFLICT,
                    detail=f"Insufficient stock for {item.productName} ({item.colorwayName}, US {item.size}).",
                )
        else:
            reserved.append((item.productSlug, item.colorwayName, s_key, item.quantity))


async def _restore_stock(db, items: list[dict]) -> None:
    for item in items:
        s_key = _size_key(item["size"])
        await db["products"].update_one(
            {
                "slug": item["productSlug"],
                "colorways": {
                    "$elemMatch": {
                        "name": item["colorwayName"],
                        f"stockBySize.{s_key}": {"$exists": True},
                    }
                },
            },
            {"$inc": {f"colorways.$.stockBySize.{s_key}": item["quantity"]}},
        )


@router.post("/checkout", status_code=status.HTTP_201_CREATED)
async def create_order(
    body: CreateOrderRequest,
    current_user: Annotated[dict, Depends(get_current_user)],
) -> dict:
    db = get_db()
    await _reserve_stock(db, body.items)

    subtotal, discount, total_paid = compute_totals(body.items)
    now = datetime.now(timezone.utc)
    est_delivery = (now + timedelta(days=4)).strftime("%a, %d %b")
    order_id = f"DR-01-{random.randint(1000, 9999)}"

    razorpay_order_id: str | None = None
    payment_status = "PENDING_COD" if body.shipping.paymentMethod == "COD" else "PENDING_PAYMENT"

    if body.shipping.paymentMethod in ("UPI", "CARD") and not settings.razorpay_key_id.endswith("placeholder"):
        rz_client = razorpay.Client(auth=(settings.razorpay_key_id, settings.razorpay_key_secret))
        rz_order = rz_client.order.create(
            {
                "amount": total_paid * 100,
                "currency": "INR",
                "receipt": order_id,
            }
        )
        razorpay_order_id = rz_order["id"]

    doc = {
        "orderId": order_id,
        "user_id": current_user["id"],
        "createdAt": now.strftime("%d %b %Y"),
        "created_at": now,
        "estimatedDelivery": est_delivery,
        "items": [item.model_dump() for item in body.items],
        "subtotal": subtotal,
        "discount": discount,
        "totalPaid": total_paid,
        "shipping": body.shipping.model_dump(),
        "paymentStatus": payment_status,
        "razorpayOrderId": razorpay_order_id,
        "orderStatus": "CONFIRMED" if body.shipping.paymentMethod == "COD" else "AWAITING_PAYMENT",
    }
    await db["orders"].insert_one(doc)
    doc.pop("_id", None)
    doc.pop("created_at", None)
    return {
        "order": doc,
        "razorpay_key_id": settings.razorpay_key_id,
    }


@router.post("/verify-payment")
async def verify_payment(
    body: VerifyPaymentRequest,
    current_user: Annotated[dict, Depends(get_current_user)],
) -> dict:
    db = get_db()
    order = await db["orders"].find_one({"orderId": body.order_id, "user_id": current_user["id"]})
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    stored_rz_order_id = order.get("razorpayOrderId") or body.razorpay_order_id
    message = f"{stored_rz_order_id}|{body.razorpay_payment_id}".encode("utf-8")
    expected = hmac.new(
        settings.razorpay_key_secret.encode("utf-8"),
        message,
        hashlib.sha256,
    ).hexdigest()

    if not hmac.compare_digest(expected, body.razorpay_signature):
        raise HTTPException(status_code=400, detail="Invalid Razorpay payment signature")

    await db["orders"].update_one(
        {"_id": order["_id"]},
        {
            "$set": {
                "paymentStatus": "PAID",
                "orderStatus": "CONFIRMED",
                "razorpayPaymentId": body.razorpay_payment_id,
            }
        },
    )
    return {"status": "verified", "orderId": body.order_id}


@router.patch("/{order_id}/cancel")
async def cancel_order(
    order_id: str,
    current_user: Annotated[dict, Depends(get_current_user)],
) -> dict:
    db = get_db()
    order = await db["orders"].find_one({"orderId": order_id, "user_id": current_user["id"]})
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    current_status = order.get("orderStatus", "CONFIRMED")
    if current_status == "CANCELLED":
        raise HTTPException(status_code=400, detail="Order is already cancelled")
    if current_status not in ("CONFIRMED", "AWAITING_PAYMENT"):
        raise HTTPException(status_code=400, detail="Shipped orders cannot be cancelled online")

    await _restore_stock(db, order.get("items", []))
    await db["orders"].update_one(
        {"_id": order["_id"]},
        {"$set": {"orderStatus": "CANCELLED"}},
    )
    order["orderStatus"] = "CANCELLED"
    order.pop("_id", None)
    order.pop("created_at", None)
    return order


@router.get("/my")
async def list_my_orders(
    current_user: Annotated[dict, Depends(get_current_user)],
) -> list[dict]:
    db = get_db()
    cursor = db["orders"].find({"user_id": current_user["id"]}).sort("created_at", -1)
    results: list[dict] = []
    async for doc in cursor:
        doc.pop("_id", None)
        doc.pop("created_at", None)
        results.append(doc)
    return results

from fastapi import APIRouter, HTTPException
from ..db import get_db

router = APIRouter(prefix="/api/products", tags=["Products"])

SEED_PRODUCTS = [
    {
        "slug": "offcut-01",
        "name": "Offcut 01",
        "edition": "Edition 01 — Batch 01",
        "price": 1799,
        "colorways": [
            {
                "name": "Tomato / Chalk",
                "hex": "#D83922",
                "stockBySize": {
                    "6": 4, "6_5": 3, "7": 6, "7_5": 4,
                    "8": 3, "8_5": 4, "9": 2, "9_5": 3,
                    "10": 5, "10_5": 2, "11": 4, "12": 2,
                },
            },
            {
                "name": "Sky / Cream",
                "hex": "#8EC5E8",
                "stockBySize": {
                    "6": 5, "6_5": 3, "7": 7, "7_5": 4,
                    "8": 4, "8_5": 3, "9": 6, "9_5": 4,
                    "10": 3, "10_5": 2, "11": 2, "12": 3,
                },
            },
            {
                "name": "Olive / Oatmeal",
                "hex": "#546136",
                "stockBySize": {
                    "6": 3, "6_5": 2, "7": 5, "7_5": 3,
                    "8": 5, "8_5": 3, "9": 4, "9_5": 2,
                    "10": 4, "10_5": 2, "11": 3, "12": 1,
                },
            },
        ],
    },
    {
        "slug": "ribbed-crew-socks",
        "name": "Ribbed Crew Socks",
        "edition": "Essentials",
        "price": 399,
        "colorways": [
            {
                "name": "Chalk",
                "hex": "#F4EFE6",
                "stockBySize": {"6": 20, "7": 20, "8": 20, "9": 20, "10": 20, "11": 20, "12": 20},
            }
        ],
    },
    {
        "slug": "flat-chalk-laces",
        "name": "Flat Chalk Laces",
        "edition": "Essentials",
        "price": 249,
        "colorways": [
            {
                "name": "Chalk",
                "hex": "#F4EFE6",
                "stockBySize": {"6": 25, "7": 25, "8": 25, "9": 25, "10": 25, "11": 25, "12": 25},
            }
        ],
    },
]


async def ensure_seed_products() -> None:
    db = get_db()
    await db["products"].create_index("slug", unique=True)
    for prod in SEED_PRODUCTS:
        await db["products"].update_one(
            {"slug": prod["slug"]},
            {"$setOnInsert": prod},
            upsert=True,
        )


@router.get("")
async def list_products() -> list[dict]:
    db = get_db()
    cursor = db["products"].find({}, {"_id": 0})
    return [doc async for doc in cursor]


@router.get("/{slug}")
async def get_product(slug: str) -> dict:
    db = get_db()
    doc = await db["products"].find_one({"slug": slug}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Product not found")
    return doc

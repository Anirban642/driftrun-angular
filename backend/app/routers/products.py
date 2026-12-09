from fastapi import APIRouter, HTTPException
from ..db import get_db

router = APIRouter(prefix="/api/products", tags=["Products"])

OFFCUT_STOCK = {
    "6": 12, "6_5": 12, "7": 12, "7_5": 12,
    "8": 12, "8_5": 12, "9": 12, "9_5": 12,
    "10": 12, "10_5": 12, "11": 12, "11_5": 12,
    "12": 12, "12_5": 12, "13": 12,
}

REGULAR_STYLE_PRICES = [1799, 1899, 1699, 1799, 1699, 1699, 1599, 1999]
REGULAR_STYLE_NAMES = [
    "DRIFTRUN Style 01",
    "DRIFTRUN Style 02",
    "DRIFTRUN Style 03",
    "DRIFTRUN Style 04",
    "DRIFTRUN Style 05",
    "DRIFTRUN Style 06",
    "DRIFTRUN Style 07",
    "DRIFTRUN Style 08",
]
REGULAR_STYLE_COLORS = [
    ("#A7AAA8", "GREY / WHITE"),
    ("#C7193D", "RED / BLACK"),
    ("#178B62", "GREEN / WHITE"),
    ("#CE3241", "RED / WHITE"),
    ("#1C1B1A", "BLACK / CREAM"),
    ("#567B4D", "GREEN / CREAM"),
    ("#F4F4F1", "WHITE"),
    ("#D51E3A", "BLACK / RED"),
]

REGULAR_STYLE_STOCK = {
    "6": 6, "6_5": 6, "7": 6, "7_5": 6,
    "8": 6, "8_5": 6, "9": 6, "9_5": 6,
    "10": 6, "10_5": 6, "11": 6, "11_5": 6,
    "12": 6, "12_5": 6, "13": 6,
}

SEED_PRODUCTS = [
    {
        "slug": "offcut-01",
        "name": "Offcut 01",
        "edition": "EDITION 01 / LIMITED RUN",
        "price": 1799,
        "colorways": [
            {"name": "Tomato / Chalk", "hex": "#D83922", "stockBySize": dict(OFFCUT_STOCK)},
            {"name": "Cobalt / Putty", "hex": "#1B50C2", "stockBySize": dict(OFFCUT_STOCK)},
            {"name": "Moss / Bone", "hex": "#546136", "stockBySize": dict(OFFCUT_STOCK)},
        ],
    },
    {
        "slug": "ribbed-crew-socks",
        "name": "Ribbed Crew Socks",
        "edition": "Essentials",
        "price": 399,
        "colorways": [
            {"name": "Chalk", "hex": "#F4EFE6", "stockBySize": dict(OFFCUT_STOCK)},
        ],
    },
    {
        "slug": "flat-chalk-laces",
        "name": "Flat Chalk Laces",
        "edition": "Essentials",
        "price": 249,
        "colorways": [
            {"name": "Chalk", "hex": "#F4EFE6", "stockBySize": dict(OFFCUT_STOCK)},
        ],
    },
]

SEED_PRODUCTS.extend(
    {
        "slug": f"regular-style-{index:02d}",
        "name": REGULAR_STYLE_NAMES[index - 1],
        "edition": "Everyday Rotation",
        "price": REGULAR_STYLE_PRICES[index - 1],
        "inventoryMode": "DEMO",
        "colorways": [
            {
                "name": f"Style {index:02d}",
                "hex": REGULAR_STYLE_COLORS[index - 1][0],
                "label": REGULAR_STYLE_COLORS[index - 1][1],
                "stockBySize": dict(REGULAR_STYLE_STOCK),
            }
        ],
    }
    for index in range(1, 9)
)


async def ensure_seed_products() -> None:
    db = get_db()
    await db["products"].create_index("slug", unique=True)
    for prod in SEED_PRODUCTS:
        existing = await db["products"].find_one({"slug": prod["slug"]}, {"_id": 0})
        existing_colorways = {
            colorway.get("name"): colorway
            for colorway in (existing or {}).get("colorways", [])
        }
        seeded_colorways = []
        for colorway in prod["colorways"]:
            previous = existing_colorways.get(colorway["name"])
            seeded_colorways.append(
                {
                    **colorway,
                    "stockBySize": (
                        previous["stockBySize"]
                        if previous and isinstance(previous.get("stockBySize"), dict)
                        else colorway["stockBySize"]
                    ),
                }
            )
        await db["products"].update_one(
            {"slug": prod["slug"]},
            {"$set": {**prod, "colorways": seeded_colorways}},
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

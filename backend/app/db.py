import logging
import certifi
from pymongo import AsyncMongoClient
from pymongo.asynchronous.database import AsyncDatabase
from .config import settings

logger = logging.getLogger("driftrun.db")

client: AsyncMongoClient | None = None
db: AsyncDatabase | None = None
db_connected: bool = False


async def connect_db() -> None:
    global client, db, db_connected
    uri = settings.mongodb_uri.strip()
    uses_tls = uri.startswith("mongodb+srv://") or "tls=true" in uri.lower() or "ssl=true" in uri.lower()

    client_kwargs: dict = {
        "serverSelectionTimeoutMS": 15000,
        "connectTimeoutMS": 15000,
    }
    if uses_tls:
        client_kwargs["tlsCAFile"] = certifi.where()

    client = AsyncMongoClient(uri, **client_kwargs)
    db = client[settings.mongodb_db]
    try:
        await client.admin.command("ping")
        await db["users"].create_index("email", unique=True)
        await db["orders"].create_index([("user_id", 1), ("created_at", -1)])
        db_connected = True
        logger.info("Connected to MongoDB (%s)", settings.mongodb_db)
    except Exception as exc:
        db_connected = False
        logger.warning(
            "MongoDB unreachable (%s). Check MongoDB service status or connection URI.",
            exc,
        )


async def close_db() -> None:
    global client, db_connected
    if client is not None:
        await client.close()
        db_connected = False


def get_db() -> AsyncDatabase:
    if db is None:
        raise RuntimeError("Database client not initialized")
    return db

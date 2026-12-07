from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from . import db as db_state
from .config import settings
from .routers import auth, orders, products


@asynccontextmanager
async def lifespan(_: FastAPI):
    await db_state.connect_db()
    if db_state.db_connected:
        await products.ensure_seed_products()
    yield
    await db_state.close_db()


app = FastAPI(
    title="DRIFTRUN Storefront API",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.frontend_origin, "http://127.0.0.1:4200"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(orders.router)
app.include_router(products.router)


@app.get("/api/health")
async def health() -> dict[str, str | bool]:
    return {
        "status": "ok",
        "service": "driftrun-api",
        "mongodb_connected": db_state.db_connected,
    }

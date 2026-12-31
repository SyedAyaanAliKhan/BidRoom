
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .database import engine
from . import models
from app.routers import login, user, items, auctions, websockets
from contextlib import asynccontextmanager
import asyncio
from .auction_manager import monitor_auctions

models.Base.metadata.create_all(bind=engine)


@asynccontextmanager
async def lifespan(app: FastAPI):
    print("BidRoom starting...")
    task = asyncio.create_task(monitor_auctions())

    yield

    task.cancel()

    try:
        await task
    except asyncio.CancelledError:
        print("Auction monitor stopped")

    print("BidRoom shutting down...")


app = FastAPI(lifespan=lifespan)

origins = [
    "http://localhost:3000",
    "https://bid-room.vercel.app",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(login.router)
app.include_router(user.router)
app.include_router(items.router)
app.include_router(auctions.router)
app.include_router(websockets.router)


@app.get("/")
def health_check():
    return "Health Check Succesfull"

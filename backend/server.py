from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
from datetime import datetime, timezone


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI()
api_router = APIRouter(prefix="/api")


# ============ Models ============
class Mapping(BaseModel):
    model_config = ConfigDict(extra="ignore")
    pair: str
    word: str
    image: Optional[str] = None  # base64 data URL
    updated_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


class MappingUpsert(BaseModel):
    pair: str
    word: str
    image: Optional[str] = None


class MappingImage(BaseModel):
    image: str  # base64 data URL


class HighScore(BaseModel):
    model_config = ConfigDict(extra="ignore")
    mode: str  # "sequence" or "practice"
    length: int
    updated_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


class HighScoreSubmit(BaseModel):
    mode: str
    length: int


# ============ Seed defaults ============
DEFAULT_MAPPINGS = {
    "11": "legs", "12": "Nicky", "13": "birthday", "16": "Luka",
    "17": "Masi", "18": "Nardine", "21": "savage", "22": "tutu",
    "23": "tree", "24": "day", "25": "quarter", "26": "tricks",
    "27": "lucky", "28": "UncleJuan", "29": "twine", "34": "Before",
    "56": "Fix", "67": "children", "81": "nun", "83": "ate three"
}


@app.on_event("startup")
async def seed_defaults():
    count = await db.mappings.count_documents({})
    if count == 0:
        docs = [
            {"pair": p, "word": w, "image": None,
             "updated_at": datetime.now(timezone.utc).isoformat()}
            for p, w in DEFAULT_MAPPINGS.items()
        ]
        await db.mappings.insert_many(docs)
        logging.info(f"Seeded {len(docs)} default mappings")


# ============ Routes ============
@api_router.get("/")
async def root():
    return {"message": "Blanndanon's Memory Master Class API"}


@api_router.get("/mappings", response_model=List[Mapping])
async def list_mappings():
    docs = await db.mappings.find({}, {"_id": 0}).sort("pair", 1).to_list(1000)
    return docs


@api_router.post("/mappings", response_model=Mapping)
async def upsert_mapping(payload: MappingUpsert):
    pair = payload.pair.strip()
    word = payload.word.strip()
    if not pair or not word:
        raise HTTPException(status_code=400, detail="pair and word are required")
    now = datetime.now(timezone.utc).isoformat()
    update_doc = {"pair": pair, "word": word, "updated_at": now}
    if payload.image is not None:
        update_doc["image"] = payload.image
    await db.mappings.update_one(
        {"pair": pair},
        {"$set": update_doc, "$setOnInsert": {"image": payload.image}},
        upsert=True
    )
    doc = await db.mappings.find_one({"pair": pair}, {"_id": 0})
    return doc


@api_router.put("/mappings/{pair}/image", response_model=Mapping)
async def set_mapping_image(pair: str, payload: MappingImage):
    result = await db.mappings.update_one(
        {"pair": pair},
        {"$set": {"image": payload.image,
                  "updated_at": datetime.now(timezone.utc).isoformat()}}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="mapping not found")
    doc = await db.mappings.find_one({"pair": pair}, {"_id": 0})
    return doc


@api_router.delete("/mappings/{pair}")
async def delete_mapping(pair: str):
    result = await db.mappings.delete_one({"pair": pair})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="mapping not found")
    return {"deleted": pair}


@api_router.delete("/mappings/{pair}/image")
async def delete_mapping_image(pair: str):
    result = await db.mappings.update_one(
        {"pair": pair},
        {"$set": {"image": None,
                  "updated_at": datetime.now(timezone.utc).isoformat()}}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="mapping not found")
    return {"cleared": pair}


@api_router.get("/highscore/{mode}")
async def get_highscore(mode: str):
    doc = await db.highscores.find_one({"mode": mode}, {"_id": 0})
    if not doc:
        return {"mode": mode, "length": 0, "updated_at": None}
    return doc


@api_router.post("/highscore", response_model=HighScore)
async def submit_highscore(payload: HighScoreSubmit):
    existing = await db.highscores.find_one({"mode": payload.mode}, {"_id": 0})
    now = datetime.now(timezone.utc).isoformat()
    new_len = payload.length
    if existing and existing.get("length", 0) >= new_len:
        return existing
    await db.highscores.update_one(
        {"mode": payload.mode},
        {"$set": {"mode": payload.mode, "length": new_len, "updated_at": now}},
        upsert=True
    )
    return {"mode": payload.mode, "length": new_len, "updated_at": now}


app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()

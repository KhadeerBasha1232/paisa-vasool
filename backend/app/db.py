"""MongoDB connection. The game works without it; only accounts and saved scores need it."""

import logging

from pymongo import ASCENDING, DESCENDING, AsyncMongoClient
from pymongo.asynchronous.database import AsyncDatabase
from pymongo.errors import PyMongoError

from app.config import settings

logger = logging.getLogger(__name__)

_client: AsyncMongoClient | None = None


class DatabaseUnavailable(Exception):
    """There is no connection string, so accounts can't be used."""


def database() -> AsyncDatabase:
    if _client is None:
        raise DatabaseUnavailable
    return _client[settings.mongodb_name]


async def connect() -> None:
    global _client
    if not settings.mongodb_uri:
        logger.warning("MONGODB_URI is not set, so accounts are turned off")
        return
    _client = AsyncMongoClient(settings.mongodb_uri, serverSelectionTimeoutMS=5000, tz_aware=True)
    try:
        db = database()
        await db.users.create_index("username_key", unique=True)
        await db.logins.create_index("token_hash", unique=True)
        # MongoDB deletes a login by itself once this time passes
        await db.logins.create_index("expires_at", expireAfterSeconds=0)
        await db.users.create_index([("points", DESCENDING), ("games_played", ASCENDING)])
        await db.games.create_index([("day", DESCENDING), ("level", ASCENDING)])
        await db.games.create_index([("user_id", ASCENDING), ("played_at", DESCENDING)])
    except PyMongoError as error:
        # Error details can include the server address, so only the kind is logged
        logger.warning("MongoDB isn't reachable: %s", type(error).__name__)


async def close() -> None:
    if _client is not None:
        await _client.close()

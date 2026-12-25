"""Rupees saved together: real savings that people chose to add, as anonymous amounts."""

import logging

from pymongo.errors import PyMongoError

from app.db import DatabaseUnavailable, database

logger = logging.getLogger(__name__)

MIN_AMOUNT = 10
# One unusual amount shouldn't make the total meaningless
MAX_AMOUNT = 200_000
# The total stays hidden until this many people have added something
MIN_ENTRIES = 5
_ID = "together"


async def add(amount: int) -> None:
    """Adds one amount. Nothing about the person is stored."""
    if not MIN_AMOUNT <= amount <= MAX_AMOUNT:
        return
    await database().totals.update_one(
        {"_id": _ID}, {"$inc": {"rupees": amount, "entries": 1}}, upsert=True
    )


async def total() -> dict[str, int] | None:
    """The total, or None while there are too few entries to show."""
    try:
        row = await database().totals.find_one({"_id": _ID})
    except (DatabaseUnavailable, PyMongoError):
        logger.warning("The shared total couldn't be loaded")
        return None
    if not row or row.get("entries", 0) < MIN_ENTRIES:
        return None
    return {"rupees": int(row["rupees"]), "entries": int(row["entries"])}

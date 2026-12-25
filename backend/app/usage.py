"""Keeps today's call counts in MongoDB, so a restart doesn't hand out fresh calls."""

import logging

from pymongo.errors import PyMongoError

from app.db import DatabaseUnavailable, database
from app.game import calendar
from app.game.sessions import Player, store
from app.tool_limits import Tool, tool_limits

logger = logging.getLogger(__name__)


async def restore() -> None:
    """Loads today's counts when the server starts, and clears older days."""
    day = calendar.today().isoformat()
    try:
        await database().usage.delete_many({"_id": {"$lt": day}})
        row = await database().usage.find_one({"_id": day})
    except (DatabaseUnavailable, PyMongoError):
        logger.warning("Today's call counts couldn't be loaded")
        return
    if row:
        store.restore_counts(day, row.get("games", {}))
        tool_limits.restore_counts(day, row.get("tools", {}))


async def _add(counts: dict[str, int]) -> None:
    try:
        await database().usage.update_one(
            {"_id": calendar.today().isoformat()}, {"$inc": counts}, upsert=True
        )
    except (DatabaseUnavailable, PyMongoError):
        logger.warning("A use couldn't be counted in the database")


async def record(player: Player) -> None:
    """Adds one call. Addresses are personal, so they stay in memory only."""
    await _add({f"games.{key}": 1 for key in store.shared_keys(player)})


async def record_tool(tool: Tool, player: Player) -> None:
    """Adds one use of a real-life tool."""
    await _add({f"tools.{key}": 1 for key in tool_limits.shared_keys(tool, player)})

"""Research briefs, shared by everyone with the same kind of problem and kept for a month."""

import asyncio
import logging
from datetime import UTC, datetime, timedelta
from typing import Any

from pymongo.errors import PyMongoError

from app.db import DatabaseUnavailable, database
from app.game import calendar
from app.game.research import PROBLEMS
from app.sarvam import researcher
from app.sarvam.client import SarvamError

logger = logging.getLogger(__name__)

# Rules change, so a brief is looked up again after this long
KEEP = timedelta(days=30)

_ready: dict[str, tuple[datetime, dict[str, Any]]] = {}
_tasks: dict[str, asyncio.Task[None]] = {}
_failed: set[str] = set()


def _id(problem: str, language: str) -> str:
    return f"{problem}:{language}"


async def saved(problem: str, language: str) -> dict[str, Any] | None:
    key = _id(problem, language)
    oldest = datetime.now(UTC) - KEEP
    if key not in _ready and key not in _tasks:
        try:
            row = await database().briefs.find_one({"_id": key})
        except (DatabaseUnavailable, PyMongoError):
            row = None
        # Older briefs don't say which page each step came from
        if row and "step_sources" in row["brief"]:
            _ready[key] = (row["made_at"], row["brief"])
    made_at, brief = _ready.get(key, (oldest, None))
    return brief if made_at > oldest else None


def running(problem: str, language: str) -> bool:
    return _id(problem, language) in _tasks


def failed(problem: str, language: str) -> bool:
    """Whether the last search failed. Said once, so the next request starts a new one."""
    key = _id(problem, language)
    if key in _failed:
        _failed.discard(key)
        return True
    return False


def start(problem: str, language: str) -> None:
    key = _id(problem, language)
    _tasks[key] = asyncio.create_task(_make(key, problem, language))


async def _make(key: str, problem: str, language: str) -> None:
    try:
        brief = await researcher.look_up(PROBLEMS[problem], language)
        brief["checked"] = calendar.today().isoformat()
        made_at = datetime.now(UTC)
        _ready[key] = (made_at, brief)
        try:
            await database().briefs.replace_one(
                {"_id": key}, {"made_at": made_at, "brief": brief}, upsert=True
            )
        except (DatabaseUnavailable, PyMongoError):
            logger.warning("A brief couldn't be saved")
    except SarvamError:
        _failed.add(key)
    finally:
        _tasks.pop(key, None)

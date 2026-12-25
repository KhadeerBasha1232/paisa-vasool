"""Lines that never change are spoken once, stored, and reused for every later call.

This keeps credits low: only lines that somebody actually hears are ever recorded.
"""

import asyncio
import logging
from collections import defaultdict

from bson import Binary
from pymongo.errors import PyMongoError

from app.db import DatabaseUnavailable, database
from app.game import content
from app.sarvam import voices

logger = logging.getLogger(__name__)

_memory: dict[str, bytes] = {}
_locks: defaultdict[str, asyncio.Lock] = defaultdict(asyncio.Lock)


async def _stored(name: str) -> bytes | None:
    try:
        row = await database().recordings.find_one({"_id": name})
    except (DatabaseUnavailable, PyMongoError):
        return None
    return bytes(row["audio"]) if row else None


async def _store(name: str, audio: bytes) -> None:
    try:
        await database().recordings.replace_one(
            {"_id": name}, {"audio": Binary(audio)}, upsert=True
        )
    except (DatabaseUnavailable, PyMongoError):
        logger.warning("A recording couldn't be stored")


class NotRecorded(Exception):
    """The line has no recording yet, and this request may not pay for one."""


async def get(level_id: str, language: str, key: str, *, may_record: bool) -> bytes:
    """Raises KeyError for a line that doesn't exist, and SarvamError if it can't be spoken."""
    text = content.spoken_lines(level_id, language)[key]
    # The name changes with the text, so an edited line is recorded again
    name = content.recording_name(level_id, language, key, text)
    async with _locks[name]:
        if name not in _memory:
            audio = await _stored(name)
            if audio is None:
                if not may_record:
                    raise NotRecorded(name)
                audio = await voices.record(text, level_id=level_id, language=language, key=key)
                await _store(name, audio)
            _memory[name] = audio
        return _memory[name]

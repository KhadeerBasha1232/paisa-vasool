"""Speaks one of our written lines in the player's own voice.

The recording has to be the player reading a fixed permission line, which stops anyone from
uploading a clip of somebody else. Only our own lines are ever spoken, never typed text.
"""

import json
import unicodedata
from difflib import SequenceMatcher
from functools import cache
from pathlib import Path

from app.sarvam import client

_LINES_FILE = Path(__file__).resolve().parents[2] / "content" / "own-voice.json"
# Reading aloud is never heard perfectly, but other speech scores far below this
MIN_MATCH = 0.6


class NotTheLine(Exception):
    """The recording isn't someone reading the permission line."""


@cache
def _lines() -> dict[str, str]:
    return json.loads(_LINES_FILE.read_text(encoding="utf-8"))


def permission_line(language: str) -> str:
    return _lines()[language]


def _letters(text: str) -> str:
    # Marks are kept because Indian scripts write most vowels with them
    return "".join(
        char for char in unicodedata.normalize("NFC", text.lower())
        if unicodedata.category(char)[0] in "LM"
    )


def _matches(heard: str, line: str) -> bool:
    return SequenceMatcher(None, _letters(heard), _letters(line), autojunk=False).ratio() >= MIN_MATCH


async def speak(recording: bytes, text: str, *, language: str) -> bytes:
    heard = await client.transcribe(recording, "audio/wav", language)
    if not _matches(heard, permission_line(language)):
        raise NotTheLine
    return await client.speak_as(recording, text, language=language)

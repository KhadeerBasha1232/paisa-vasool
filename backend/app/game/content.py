"""Loads the written text for each level and language."""

import json
from functools import cache
from pathlib import Path
from typing import Any

from app.config import BACKEND_DIR

CONTENT_DIR = BACKEND_DIR / "content"
AUDIO_DIR = BACKEND_DIR / "audio"


@cache
def available() -> dict[str, tuple[str, ...]]:
    """Language codes that have text, for each level."""
    return {
        folder.name: tuple(sorted(file.stem for file in folder.glob("*.json")))
        for folder in CONTENT_DIR.iterdir()
        if folder.is_dir()
    }


@cache
def load(level_id: str, language: str) -> dict[str, Any]:
    """Text for one level. Both arguments must already be known values from available()."""
    if language not in available().get(level_id, ()):
        raise KeyError(f"No {language} text for {level_id}")
    path = CONTENT_DIR / level_id / f"{language}.json"
    return json.loads(path.read_text(encoding="utf-8"))


def audio_path(level_id: str, language: str, key: str) -> Path:
    return AUDIO_DIR / level_id / language / f"{key}.mp3"


def audio_url(level_id: str, language: str, key: str) -> str | None:
    """Address of a line recorded in advance, or None if it hasn't been generated."""
    if not audio_path(level_id, language, key).is_file():
        return None
    return f"/api/audio/{level_id}/{language}/{key}.mp3"

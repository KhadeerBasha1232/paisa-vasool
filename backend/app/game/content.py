"""Loads the written text for each level and language."""

import hashlib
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


def card(level_id: str, language: str) -> dict[str, Any]:
    """What the level list shows."""
    text = load(level_id, language)
    return {"id": level_id, "name": text["name"], "teaser": text["teaser"]}


@cache
def load(level_id: str, language: str) -> dict[str, Any]:
    """Text for one level. Both arguments must already be known values from available()."""
    if language not in available().get(level_id, ()):
        raise KeyError(f"No {language} text for {level_id}")
    path = CONTENT_DIR / level_id / f"{language}.json"
    return json.loads(path.read_text(encoding="utf-8"))


def audio_path(level_id: str, language: str, key: str) -> Path:
    return AUDIO_DIR / level_id / language / f"{key}.mp3"


@cache
def spoken_lines(level_id: str, language: str) -> dict[str, str]:
    """Every line that never changes, by its recording key."""
    text = load(level_id, language)
    fillers = {f"filler_{i}": line for i, line in enumerate(text.get("fillers", ()))}
    return {**text["lines"], **fillers}


def recording_name(level_id: str, language: str, key: str, text: str) -> str:
    return f"{level_id}/{language}/{key}/{hashlib.sha256(text.encode()).hexdigest()[:12]}"


def audio_url(level_id: str, language: str, key: str) -> str:
    """Address of a recorded line. Lines without a file are recorded when first needed."""
    if audio_path(level_id, language, key).is_file():
        return f"/api/audio/{level_id}/{language}/{key}.mp3"
    version = recording_name(level_id, language, key, spoken_lines(level_id, language)[key])[-12:]
    return f"/api/lines/{level_id}/{language}/{key}?v={version}"

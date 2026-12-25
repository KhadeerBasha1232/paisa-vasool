"""Which voice plays each character, and how each mood sounds."""

import asyncio
from typing import Literal

from app.config import settings
from app.sarvam import client

Mood = Literal["warm", "hurt", "annoyed", "angry", "happy"]

VOICES: dict[str, dict[str, str]] = {
    "landlord": {
        "hi-IN": "ashok_hi_character",
        "en-IN": "deven_en_conversation",
        "te-IN": "tarun_te_narration",
    },
}

# Bulbul v4 Pro performs these tags. Flash would read them aloud, so it never gets them
_PERFORMANCE: dict[Mood, str] = {
    "warm": "<happy>",
    "hurt": "<sad>[SIGH] ",
    "annoyed": "<confused>",
    "angry": "<angry>",
    "happy": "<happy>[LAUGH] ",
}

# Pro usually answers in about a second. Past this, Flash takes over so the call keeps moving
PRO_TIMEOUT_SECONDS = 2.5


async def perform(text: str, *, level_id: str, language: str, mood: Mood) -> bytes:
    """Speaks a prepared line with v4 Pro. Used ahead of time, so it can take longer."""
    return await client.speak(
        _PERFORMANCE[mood] + text,
        language=language,
        speaker=VOICES[level_id][language],
        model=settings.tts_prepared_model,
        timeout=90,
    )


async def speak_live(text: str, *, level_id: str, language: str, mood: Mood) -> bytes:
    """Speaks a reply during a call: expressive if possible, quick if not."""
    speaker = VOICES[level_id][language]
    try:
        async with asyncio.timeout(PRO_TIMEOUT_SECONDS):
            return await client.speak(
                _PERFORMANCE[mood] + text,
                language=language,
                speaker=speaker,
                model=settings.tts_prepared_model,
            )
    except (client.SarvamError, TimeoutError):
        return await client.speak(
            text, language=language, speaker=speaker, model=settings.tts_live_model
        )

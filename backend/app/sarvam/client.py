"""The only module that sends requests to Sarvam."""

import asyncio
import base64
import json
import logging
from collections.abc import AsyncIterator
from typing import Any

import httpx

from app.config import settings

logger = logging.getLogger(__name__)

RETRY_SECONDS = 0.8

# One shared client keeps connections open, which saves time on every turn
_client: httpx.AsyncClient | None = None


class SarvamError(Exception):
    """Sarvam couldn't be reached or refused the request."""

    def __init__(self, message: str, *, status: int = 0) -> None:
        super().__init__(message)
        self.status = status

    @property
    def refused(self) -> bool:
        """The request itself was turned down, so sending it again won't help."""
        return self.status in (400, 404, 422)


def _http() -> httpx.AsyncClient:
    global _client
    if _client is None or _client.is_closed:
        _client = httpx.AsyncClient(
            base_url=settings.sarvam_base_url,
            headers={"api-subscription-key": settings.sarvam_api_key},
            timeout=httpx.Timeout(12, connect=5),
            # The default drops idle connections after 5 seconds, which is shorter than most turns
            limits=httpx.Limits(max_keepalive_connections=20, keepalive_expiry=90),
        )
    return _client


async def close() -> None:
    if _client is not None:
        await _client.aclose()


async def _post(path: str, **kwargs: Any) -> dict[str, Any]:
    try:
        response = await _http().post(path, **kwargs)
        if response.status_code in (429, 503):
            # One quick retry smooths over short bursts without stalling the call
            await asyncio.sleep(RETRY_SECONDS)
            response = await _http().post(path, **kwargs)
        response.raise_for_status()
        return response.json()
    except httpx.HTTPStatusError as error:
        # The body can repeat the player's words, so only the status is logged
        logger.warning("Sarvam %s returned %s", path, error.response.status_code)
        raise SarvamError(path, status=error.response.status_code) from error
    except (httpx.HTTPError, ValueError) as error:
        logger.warning("Sarvam %s failed: %s", path, type(error).__name__)
        raise SarvamError(path) from error


async def transcribe(
    audio: bytes, content_type: str, language: str, keyterms: tuple[str, ...] = ()
) -> str:
    extension = "mp4" if "mp4" in content_type else content_type.split("/")[-1]
    data: dict[str, Any] = {
        "model": settings.stt_model,
        "mode": "codemix",
        "language_code": language,
    }
    if keyterms:
        data["keyterms"] = json.dumps(keyterms)
    body = await _post(
        "/speech-to-text", files={"file": (f"turn.{extension}", audio, content_type)}, data=data
    )
    return str(body.get("transcript") or "").strip()


async def chat(
    messages: list[dict[str, str]],
    *,
    temperature: float,
    max_tokens: int,
    schema: dict[str, Any] | None = None,
) -> str:
    payload: dict[str, Any] = {
        "model": settings.chat_model,
        "messages": messages,
        "temperature": temperature,
        "max_tokens": max_tokens,
    }
    if schema:
        payload["response_format"] = {
            "type": "json_schema",
            "json_schema": {"name": "answer", "strict": True, "schema": schema},
        }
    body = await _post("/v2/chat/completions", json=payload)
    try:
        return body["choices"][0]["message"]["content"] or ""
    except (KeyError, IndexError, TypeError) as error:
        raise SarvamError("Unexpected chat response") from error


async def speak(
    text: str, *, language: str, speaker: str, model: str, pace: float = 1.0, timeout: float = 12
) -> bytes:
    """Returns the spoken text as MP3."""
    body = await _post(
        "/text-to-speech",
        json={
            "text": text,
            "language_code": language,
            "model": model,
            "speaker": speaker,
            "pace": pace,
            "output_audio_codec": "mp3",
        },
        timeout=timeout,
    )
    try:
        return base64.b64decode(body["audios"][0])
    except (KeyError, IndexError, TypeError, ValueError) as error:
        raise SarvamError("Unexpected speech response") from error


# Streamed sound is raw 16-bit mono, which browsers can play piece by piece
STREAM_SAMPLE_RATE = 24_000
_STREAM_PIECE_BYTES = 9_600


async def stream_speech(
    text: str, *, language: str, speaker: str, model: str
) -> AsyncIterator[bytes]:
    """Yields the spoken text as it is made, in pieces of about a fifth of a second."""
    payload = {
        "text": text,
        "language_code": language,
        "model": model,
        "speaker": speaker,
        "output_audio_codec": "linear16",
        "speech_sample_rate": STREAM_SAMPLE_RATE,
    }
    path = "/text-to-speech/stream"
    try:
        async with _http().stream("POST", path, json=payload) as response:
            response.raise_for_status()
            async for piece in response.aiter_bytes(_STREAM_PIECE_BYTES):
                yield piece
    except httpx.HTTPStatusError as error:
        logger.warning("Sarvam %s returned %s", path, error.response.status_code)
        raise SarvamError(path, status=error.response.status_code) from error
    except httpx.HTTPError as error:
        logger.warning("Sarvam %s failed: %s", path, type(error).__name__)
        raise SarvamError(path) from error

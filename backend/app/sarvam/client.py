"""The only module that sends requests to Sarvam."""

import asyncio
import base64
import json
import logging
import time
from collections.abc import AsyncIterator
from dataclasses import dataclass
from typing import Any

import httpx

from app import steps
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
    text, _ = await transcribe_with_times(audio, content_type, language, keyterms)
    return text


@steps.noted("saaras")
async def transcribe_with_times(
    audio: bytes, content_type: str, language: str, keyterms: tuple[str, ...] = ()
) -> tuple[str, list[Any]]:
    """Returns the text, and when each word was spoken."""
    extension = "mp4" if "mp4" in content_type else content_type.split("/")[-1]
    data: dict[str, Any] = {
        "model": settings.stt_model,
        "mode": "codemix",
        "language_code": language,
        "timestamp_granularity": "word",
    }
    if keyterms:
        data["keyterms"] = json.dumps(keyterms)
    body = await _post(
        "/speech-to-text", files={"file": (f"turn.{extension}", audio, content_type)}, data=data
    )
    return str(body.get("transcript") or "").strip(), body.get("words") or []


@steps.noted("105b")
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
    with steps.step("bulbul_pro" if "pro" in model else "bulbul_flash"):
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


async def decide(
    state: dict[str, str] | str,
    questions: dict[str, str],
    *,
    model: str,
    pictures: tuple[bytes, ...] = (),
) -> dict[str, float]:
    """Answers yes-or-no questions with how likely "yes" is, from 0 to 1."""
    payload: dict[str, Any] = {
        "model": model,
        "state": state,
        "questions": {
            name: {"type": "noul", "instructions": question} for name, question in questions.items()
        },
    }
    if pictures:
        payload["images"] = [
            f"data:image/jpeg;base64,{base64.b64encode(picture).decode()}" for picture in pictures
        ]
    with steps.step("clef" if pictures else "prism"):
        body = await _post("/v2/systemone", json=payload)
        try:
            return {name: float(body["answers"][name]["noul"]) for name in questions}
        except (KeyError, TypeError, ValueError) as error:
            raise SarvamError("Unexpected decision") from error


@steps.noted("gemma")
async def embed(texts: list[str]) -> list[list[float]]:
    """One vector for each text, in the same order. Close meanings have close vectors."""
    body = await _post("/v2/embeddings", json={"model": settings.embedding_model, "input": texts})
    try:
        vectors = [[float(x) for x in item["embedding"]] for item in body["data"]]
    except (KeyError, TypeError, ValueError) as error:
        raise SarvamError("Unexpected embeddings") from error
    if len(vectors) != len(texts):
        raise SarvamError("Unexpected embeddings")
    return vectors


@steps.noted("dictate")
async def dictate(
    audio: bytes, content_type: str, language: str, *, rules: str
) -> tuple[str, str]:
    """Returns the finished text, and the same text rewritten by the rules."""
    extension = "mp4" if "mp4" in content_type else content_type.split("/")[-1]
    body = await _post(
        "/v2/dictate",
        files={"file": (f"message.{extension}", audio, content_type)},
        # Dictate is the one product that calls Odia "or-IN" on a normal request
        data={"language_code": language.replace("od-IN", "or-IN"), "output_rules": rules},
        timeout=30,
    )
    text = str(body.get("text") or "").strip()
    output = body.get("output") or {}
    rewritten = "" if output.get("degraded") else str(output.get("text") or "").strip()
    return text, rewritten or text


@steps.noted("translate")
async def translate(text: str, *, source: str, target: str) -> str:
    body = await _post(
        "/translate",
        json={
            "input": text,
            "source_language_code": source,
            "target_language_code": target,
            "model": settings.translate_model,
        },
        timeout=30,
    )
    translated = str(body.get("translated_text") or "").strip()
    if not translated:
        raise SarvamError("Unexpected translation")
    return translated


EXTRACT_WAIT_SECONDS = 40
EXTRACT_POLL_SECONDS = 1.0


async def _get(path: str) -> dict[str, Any]:
    try:
        response = await _http().get(path)
        response.raise_for_status()
        return response.json()
    except httpx.HTTPStatusError as error:
        logger.warning("Sarvam %s returned %s", "GET", error.response.status_code)
        raise SarvamError(path, status=error.response.status_code) from error
    except (httpx.HTTPError, ValueError) as error:
        logger.warning("Sarvam GET failed: %s", type(error).__name__)
        raise SarvamError(path) from error


@dataclass(frozen=True)
class Extraction:
    fields: dict[str, Any]
    # The same shape as the fields, with the place and confidence of each value
    notes: dict[str, Any]
    # Some of the document couldn't be read
    partial: bool = False


async def extract(picture: bytes, schema: dict[str, Any]) -> dict[str, Any]:
    """Reads the fields in the schema from a photo of a document."""
    return (await extract_with_places(picture, schema)).fields


@steps.noted("document")
async def extract_with_places(picture: bytes, schema: dict[str, Any]) -> Extraction:
    """The fields, and where on the page each one was found."""
    job = await _post(
        "/doc-ai/v1/job/extract",
        files={"file": ("bill.jpg", picture, "image/jpeg")},
        data={"schema": json.dumps(schema)},
        timeout=30,
    )
    path = f"/doc-ai/v1/job/{job.get('job_id')}"
    try:
        async with asyncio.timeout(EXTRACT_WAIT_SECONDS):
            while True:
                await asyncio.sleep(EXTRACT_POLL_SECONDS)
                status = (await _get(f"{path}/status")).get("status")
                if status in ("completed", "partially_completed"):
                    break
                if status in ("failed", "rejected"):
                    raise SarvamError("The document couldn't be read", status=422)
    except TimeoutError as error:
        raise SarvamError("The document took too long") from error
    answer = await _get(f"{path}/results")
    result, notes = answer.get("result"), answer.get("annotations")
    return Extraction(
        result if isinstance(result, dict) else {},
        notes if isinstance(notes, dict) else {},
        partial=status == "partially_completed",
    )


async def speak_as(recording: bytes, text: str, *, language: str) -> bytes:
    """Speaks the text in the voice from a short WAV recording. Nothing is saved as a voice."""
    body = await _post(
        "/voices/clone",
        files={"ref_audio": ("voice.wav", recording, "audio/wav")},
        data={"text": text, "language_code": language, "output_audio_codec": "mp3"},
        timeout=30,
    )
    try:
        return base64.b64decode(body["audio_b64"])
    except (KeyError, TypeError, ValueError) as error:
        raise SarvamError("Unexpected speech response") from error


# Streamed sound is raw 16-bit mono, which browsers can play piece by piece
STREAM_SAMPLE_RATE = 16_000
_STREAM_PIECE_BYTES = 6_400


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
    service = "bulbul_pro" if "pro" in model else "bulbul_flash"
    started, is_first = time.perf_counter(), True
    try:
        async with _http().stream("POST", path, json=payload) as response:
            response.raise_for_status()
            async for piece in response.aiter_bytes(_STREAM_PIECE_BYTES):
                if is_first:
                    # The player hears it from here on, so this is the wait that counts
                    steps.note(service, ms=round((time.perf_counter() - started) * 1000))
                    is_first = False
                yield piece
    except httpx.HTTPStatusError as error:
        logger.warning("Sarvam %s returned %s", path, error.response.status_code)
        raise SarvamError(path, status=error.response.status_code) from error
    except httpx.HTTPError as error:
        logger.warning("Sarvam %s failed: %s", path, type(error).__name__)
        raise SarvamError(path) from error

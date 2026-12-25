"""Checks files that players send. Nothing is ever written to disk."""

from fastapi import HTTPException, UploadFile

# About 30 seconds of speech is far below this
MAX_AUDIO_BYTES = 2_000_000
AUDIO_TYPES = {"audio/webm", "video/webm", "audio/mp4", "video/mp4", "audio/ogg", "audio/wav"}
# The app shrinks photos before it sends them
MAX_PICTURE_BYTES = 3_000_000
_JPEG_START = b"\xff\xd8\xff"


async def read_audio(audio: UploadFile) -> tuple[bytes, str]:
    content_type = (audio.content_type or "").split(";")[0].strip().lower()
    if content_type not in AUDIO_TYPES:
        raise HTTPException(415, "This recording format isn't supported.")
    data = await audio.read(MAX_AUDIO_BYTES + 1)
    if len(data) > MAX_AUDIO_BYTES:
        raise HTTPException(413, "That recording is too long.")
    return data, content_type


async def read_picture(picture: UploadFile) -> bytes:
    data = await picture.read(MAX_PICTURE_BYTES + 1)
    if len(data) > MAX_PICTURE_BYTES:
        raise HTTPException(413, "That picture is too large.")
    if not data.startswith(_JPEG_START):
        raise HTTPException(415, "Please send a photo.")
    return data

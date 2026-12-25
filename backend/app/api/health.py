from fastapi import APIRouter

from app.config import settings

router = APIRouter(tags=["health"])


@router.get("/health")
def health() -> dict[str, str | bool]:
    """Says whether the server is up and has a key, without revealing the key."""
    return {"status": "ok", "sarvam_key_set": bool(settings.sarvam_api_key)}

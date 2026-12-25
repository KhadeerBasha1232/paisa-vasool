"""Settings read from backend/.env."""

import os
from dataclasses import dataclass, field
from pathlib import Path

from dotenv import load_dotenv

BACKEND_DIR = Path(__file__).resolve().parent.parent
FRONTEND_DIST = BACKEND_DIR.parent / "frontend" / "dist"

load_dotenv(BACKEND_DIR / ".env")


def _env(name: str, default: str = "") -> str:
    return os.getenv(name, "").strip() or default


@dataclass(frozen=True)
class Settings:
    sarvam_api_key: str = field(default_factory=lambda: _env("SARVAM_API_KEY"), repr=False)
    sarvam_base_url: str = field(
        default_factory=lambda: _env("SARVAM_BASE_URL", "https://api.sarvam.ai")
    )
    stt_model: str = field(default_factory=lambda: _env("STT_MODEL", "saaras:v4"))
    chat_model: str = field(
        default_factory=lambda: _env("CHAT_MODEL", "sarvam-105b-conversations")
    )
    tts_live_model: str = field(default_factory=lambda: _env("TTS_LIVE_MODEL", "bulbul:v4-flash"))
    tts_prepared_model: str = field(
        default_factory=lambda: _env("TTS_PREPARED_MODEL", "bulbul:v4-pro")
    )


settings = Settings()

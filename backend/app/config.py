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
    # Prism answers yes-or-no questions about text, and Clef about pictures
    decision_model: str = field(default_factory=lambda: _env("DECISION_MODEL", "sarvam-prism"))
    picture_model: str = field(default_factory=lambda: _env("PICTURE_MODEL", "clef"))
    embedding_model: str = field(
        default_factory=lambda: _env("EMBEDDING_MODEL", "embeddinggemma-2")
    )
    translate_model: str = field(
        default_factory=lambda: _env("TRANSLATE_MODEL", "sarvam-translate:v1")
    )
    # The case researcher, a Managed Agent made by scripts/create_researcher.py. Empty turns it off
    research_agent_id: str = field(default_factory=lambda: _env("RESEARCH_AGENT_ID"))
    # The live scam call, an agent made on Sarvam's Voice Agents page. Any empty value turns it off
    voice_agents_key: str = field(
        default_factory=lambda: _env("SARVAM_VOICE_AGENTS_KEY"), repr=False
    )
    voice_agents_org: str = field(default_factory=lambda: _env("VOICE_AGENTS_ORG"))
    voice_agents_workspace: str = field(default_factory=lambda: _env("VOICE_AGENTS_WORKSPACE"))
    voice_agent_id: str = field(default_factory=lambda: _env("VOICE_AGENT_ID"))
    # The languages switched on in that agent's settings, with commas between them
    voice_agent_languages: str = field(
        default_factory=lambda: _env("VOICE_AGENT_LANGUAGES", "en-IN")
    )
    # Plays live replies while they are still being made. Off until it is tried on the real API
    stream_voice: bool = field(default_factory=lambda: _env("STREAM_VOICE", "off") == "on")
    mongodb_uri: str = field(default_factory=lambda: _env("MONGODB_URI"), repr=False)
    mongodb_name: str = field(default_factory=lambda: _env("MONGODB_NAME", "paisa_vasool"))
    # Daily limits that protect the credits once the link is public
    games_per_guest: int = field(default_factory=lambda: int(_env("GAMES_PER_GUEST", "2")))
    games_per_member: int = field(default_factory=lambda: int(_env("GAMES_PER_MEMBER", "8")))
    # Guests can clear their cookies, and many people can share one address
    guest_games_per_address: int = field(
        default_factory=lambda: int(_env("GUEST_GAMES_PER_ADDRESS", "10"))
    )
    games_per_day: int = field(default_factory=lambda: int(_env("GAMES_PER_DAY", "40")))
    # The same, for each real-life tool on its own
    tool_uses_per_guest: int = field(default_factory=lambda: int(_env("TOOL_USES_PER_GUEST", "4")))
    tool_uses_per_member: int = field(
        default_factory=lambda: int(_env("TOOL_USES_PER_MEMBER", "12"))
    )
    guest_tool_uses_per_address: int = field(
        default_factory=lambda: int(_env("GUEST_TOOL_USES_PER_ADDRESS", "20"))
    )
    tool_uses_per_day: int = field(default_factory=lambda: int(_env("TOOL_USES_PER_DAY", "60")))
    # Live calls cost more than anything else here, so they have small limits of their own
    live_calls_per_person: int = field(
        default_factory=lambda: int(_env("LIVE_CALLS_PER_PERSON", "2"))
    )
    live_calls_per_day: int = field(default_factory=lambda: int(_env("LIVE_CALLS_PER_DAY", "20")))
    # Opens the judge link, /?judge=CODE. Empty or too short means there is no judge link
    judge_code: str = field(default_factory=lambda: _env("JUDGE_CODE"), repr=False)
    # Judges have their own allowance, so busy players can never lock them out
    games_per_judge: int = field(default_factory=lambda: int(_env("GAMES_PER_JUDGE", "30")))
    judge_games_per_day: int = field(
        default_factory=lambda: int(_env("JUDGE_GAMES_PER_DAY", "60"))
    )
    tool_uses_per_judge: int = field(default_factory=lambda: int(_env("TOOL_USES_PER_JUDGE", "30")))
    judge_tool_uses_per_day: int = field(
        default_factory=lambda: int(_env("JUDGE_TOOL_USES_PER_DAY", "60"))
    )


settings = Settings()

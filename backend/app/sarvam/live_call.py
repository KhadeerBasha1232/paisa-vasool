"""The live scam call on Sarvam's Voice Agents. The browser talks to the agent directly, but only
through a link that works once, so the key never leaves this server."""

import logging
from typing import Any

import httpx

from app.config import settings
from app.sarvam import client
from app.sarvam.client import SarvamError
from app.sarvam.scam_check import QUESTIONS

logger = logging.getLogger(__name__)

RUNTIME_URL = "https://apps.sarvam.ai/api/app-runtime"

_GAVE_IN = (
    "Did the player agree to pay, or share an OTP, PIN, password, card number or bank detail? "
    "Asking questions, refusing, joking or pretending is not agreeing."
)


def is_on() -> bool:
    return all(
        (
            settings.voice_agents_key,
            settings.voice_agents_org,
            settings.voice_agents_workspace,
            settings.voice_agent_id,
        )
    )


def languages() -> list[str]:
    return [code.strip() for code in settings.voice_agent_languages.split(",") if code.strip()]


async def link(call_id: str) -> dict[str, Any]:
    """An address for one call. The player is known to Sarvam only by a random call ID."""
    url = (
        f"{RUNTIME_URL}/orgs/{settings.voice_agents_org}"
        f"/workspaces/{settings.voice_agents_workspace}/apps/{settings.voice_agent_id}/url"
    )
    try:
        async with httpx.AsyncClient(timeout=15) as http:
            response = await http.get(
                url,
                headers={"X-API-Key": settings.voice_agents_key},
                params={
                    "interaction_type": "call",
                    "user_identifier": call_id,
                    "user_identifier_type": "custom",
                },
            )
        response.raise_for_status()
        body = response.json()
        if not str(body["url"]).startswith("wss://"):
            raise ValueError
        return body
    except httpx.HTTPStatusError as error:
        logger.warning("Voice Agents returned %s", error.response.status_code)
        raise SarvamError("Voice Agents", status=error.response.status_code) from error
    except (httpx.HTTPError, ValueError, KeyError, TypeError) as error:
        logger.warning("Voice Agents failed: %s", type(error).__name__)
        raise SarvamError("Voice Agents") from error


async def judge(caller: str, player: str) -> tuple[dict[str, float], float]:
    """How likely each warning sign is, and how likely it is that the player gave in."""
    questions = {
        name: question.replace("this message", "the caller")
        .replace("the reader", "the player")
        .replace("the sender", "the caller")
        for name, question in QUESTIONS.items()
    }
    chances = await client.decide(
        {"caller_said": caller, "player_said": player or "(nothing)"},
        {**questions, "gave_in": _GAVE_IN},
        model=settings.decision_model,
    )
    return chances, chances.pop("gave_in")

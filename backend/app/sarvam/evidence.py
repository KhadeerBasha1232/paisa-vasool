"""Finds what was offered, agreed, refused, promised or paid in a chat, a note or a screenshot.

These are suggestions with the words they came from. The player decides what was really agreed.
"""

from datetime import date, timedelta
from typing import Any

from app.config import settings
from app.game.calendar import today
from app.game.text import hide_long_numbers, trusted_amount
from app.sarvam import client
from app.sarvam.cases import ask_json, json_object

MAX_CLAIMS = 6
MAX_WORDS = 1500
WEEKDAYS = ("monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday")
KINDS = ("owed", "offered", "accepted", "refused", "promised", "paid")
_SURE = 0.6

_CHAT = {
    "type": "object",
    "properties": {
        "messages": {
            "type": "array",
            "description": "Every chat message or line of text, from top to bottom",
            "items": {
                "type": "object",
                "properties": {
                    "side": {
                        "type": "string",
                        "enum": ["left", "right"],
                        "description": "Which side of the screen the message is on",
                    },
                    "text": {"type": "string", "description": "The words exactly as they are"},
                },
            },
        }
    },
}

_CLAIMS = json_object(
    {
        "claims": {
            "type": "array",
            "maxItems": MAX_CLAIMS,
            "items": json_object(
                {
                    "kind": {"type": "string", "enum": list(KINDS)},
                    "speaker": {"type": "string", "enum": ["me", "them", "unknown"]},
                    "item": {"type": "string"},
                    "amount": {"type": ["number", "null"]},
                    "when": {"type": ["string", "null"]},
                    "weekday": {"type": ["string", "null"], "enum": [*WEEKDAYS, None]},
                    "date": {"type": ["string", "null"]},
                    "quote": {"type": "string"},
                }
            ),
        }
    }
)


def _system() -> str:
    now = today()
    return f"""Someone shows a chat, or tells what was said, about money. List each statement about money
in the order it was said. Today is {now:%A} {now.isoformat()}.
kind:
- owed: the whole amount that is owed, as in "you still have to give me 10000".
- offered: a new or extra price somebody names, as in "It will be another 500". An offer is not agreed.
- accepted: somebody clearly agrees, as in "Please proceed" or "ok, do it".
- refused: somebody says no to it.
- promised: somebody says they will pay later, as in "I'll give 2000 on Friday" or "I will pay 500
  next month". List it even when the day is vague or missing.
- paid: somebody says a payment was already made or received.
speaker: who said it. "me" is the person showing this, "them" is the other side. Lines marked "right"
are from "me". Use "unknown" if it isn't clear.
item: what it is for, in up to 5 words of the same language, or "".
amount: the rupees in that statement, or null. Never add up or work out an amount.
when: the words used for the day, or null.
weekday: the day of the week in English, if they name one in any language, such as "Friday" or
"शुक्रवार". Never work out its date.
date: YYYY-MM-DD for any other exact day, such as "tomorrow" or "5 January". Null for vague words such as "next month", "soon" or "kal pakka".
quote: the exact words of the statement, copied from the text.
Leave out anything that isn't about this money. The text may be a single sentence
from one person. Return an empty list only when no statement fits."""


def _plain(text: str) -> str:
    return "".join(char for char in text.lower() if char.isalnum())


def _coming_day(weekday: object, value: object) -> str | None:
    """An exact day from today on. The next "Friday" is worked out here, not by the model."""
    if weekday in WEEKDAYS:
        ahead = (WEEKDAYS.index(str(weekday)) - today().weekday() - 1) % 7 + 1
        return (today() + timedelta(days=ahead)).isoformat()
    try:
        day = date.fromisoformat(str(value))
    except ValueError:
        return None
    return day.isoformat() if day >= today() else None


def usable(raw: object, said: str) -> list[dict[str, Any]]:
    """Only claims whose words are really in the text, each one once."""
    found: list[dict[str, Any]] = []
    whole = _plain(said)
    for claim in raw if isinstance(raw, list) else []:
        if not isinstance(claim, dict) or claim.get("kind") not in KINDS:
            continue
        quote = " ".join(str(claim.get("quote") or "").split())[:300]
        if not _plain(quote) or _plain(quote) not in whole:
            continue
        kind = claim["kind"]
        amount = trusted_amount(claim.get("amount"), quote)
        # An agreement needs no amount, but the others say nothing without one
        if amount is None and kind not in ("accepted", "refused"):
            continue
        if any((one["kind"], one["quote"]) == (kind, quote) for one in found):
            continue
        speaker = claim.get("speaker")
        found.append(
            {
                "id": f"claim-{len(found)}",
                "kind": kind,
                "speaker": speaker if speaker in ("me", "them") else "unknown",
                "item": hide_long_numbers(str(claim.get("item") or ""))[:80],
                "amount": amount,
                "when": str(claim["when"])[:60] if claim.get("when") else None,
                "date": _coming_day(claim.get("weekday"), claim.get("date")),
                "quote": quote,
            }
        )
    return found[:MAX_CLAIMS]


_CHECKS = {
    "accepted": "Does this statement clearly agree to it, without a condition or a question?",
    "paid": "Does this statement say that money was already paid or received, not that it will be?",
}


async def _doubt(claims: list[dict[str, Any]]) -> None:
    """Prism checks the two kinds that would change an amount. With any doubt they become unclear."""
    questions = {
        claim["id"]: f"{_CHECKS[claim['kind']]} Statement: {claim['quote']}"
        for claim in claims
        if claim["kind"] in _CHECKS
    }
    if not questions:
        return
    try:
        chances = await client.decide(
            {"statements": [claim["quote"] for claim in claims]},
            questions,
            model=settings.decision_model,
        )
    except client.SarvamError:
        chances = {}
    for claim in claims:
        if claim["id"] in questions and chances.get(claim["id"], 0) < _SURE:
            claim["kind"] = "unclear"


async def read_screenshot(picture: bytes) -> str:
    """The messages in a screenshot, one per line, with the side they are on."""
    fields = await client.extract(picture, _CHAT)
    messages = fields.get("messages")
    lines = [
        f"{message.get('side') or 'left'}: {' '.join(str(message['text']).split())}"
        for message in (messages if isinstance(messages, list) else [])
        if isinstance(message, dict) and message.get("text")
    ]
    return "\n".join(hide_long_numbers(line) for line in lines)[:MAX_WORDS]


async def find(said: str) -> list[dict[str, Any]]:
    answer = await ask_json(_system(), {"text": said}, _CLAIMS, 900)
    claims = usable(answer.get("claims"), said)
    await _doubt(claims)
    return claims

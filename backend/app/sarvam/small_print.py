"""Points out the parts of an agreement that can cost money, in the agreement's own words."""

from typing import Any

from app.game.text import hide_long_numbers
from app.sarvam import client
from app.sarvam.cases import ask_json, json_object

MAX_TEXT = 6000
MAX_FOUND = 8
# What each one means and what to ask about it is written in the locale files
KINDS = (
    "renews",
    "locked_in",
    "price_rise",
    "late_fee",
    "exit_fee",
    "no_refund",
    "deposit",
    "extra_fee",
    "can_change",
)

_PAGE = {
    "type": "object",
    "properties": {
        "paragraphs": {
            "type": "array",
            "description": "Every paragraph or line of text, from top to bottom",
            "items": {
                "type": "object",
                "properties": {
                    "text": {"type": "string", "description": "The words exactly as they are"}
                },
            },
        }
    },
}

_CLAUSES = json_object(
    {
        "clauses": {
            "type": "array",
            "maxItems": MAX_FOUND,
            "items": json_object(
                {"kind": {"type": "string", "enum": list(KINDS)}, "quote": {"type": "string"}}
            ),
        }
    }
)

_SYSTEM = """Someone in India is about to sign an agreement, such as a rent, gym, loan or phone plan.
Find the sentences that can cost them money later.
kind:
- renews: it renews or charges again by itself.
- locked_in: they must stay for a minimum time.
- price_rise: the price goes up later.
- late_fee: a charge or interest for paying late.
- exit_fee: a charge for leaving or cancelling early.
- no_refund: money that won't be given back.
- deposit: money taken from a deposit, or when it comes back.
- extra_fee: a charge on top of the main price, such as maintenance or processing.
- can_change: the other side can change the terms or the price alone.
quote: the exact words of that sentence, copied from the text. Never translate or shorten them.
Use each sentence once, with the kind that fits best. Return an empty list if none fits."""


def _plain(text: str) -> str:
    return "".join(char for char in text.lower() if char.isalnum())


def usable(raw: object, text: str) -> list[dict[str, str]]:
    """Only sentences that are really in the agreement, each one once and in its order."""
    whole = _plain(text)
    found: dict[str, dict[str, str]] = {}
    for clause in raw if isinstance(raw, list) else []:
        if not isinstance(clause, dict) or clause.get("kind") not in KINDS:
            continue
        quote = " ".join(str(clause.get("quote") or "").split())[:400]
        plain = _plain(quote)
        if len(plain) >= 8 and plain in whole:
            found.setdefault(plain, {"kind": clause["kind"], "quote": quote})
    return [found[plain] for plain in sorted(found, key=whole.index)][:MAX_FOUND]


async def read_photo(picture: bytes) -> str:
    fields = await client.extract(picture, _PAGE)
    parts = fields.get("paragraphs")
    lines = [
        " ".join(str(part["text"]).split())
        for part in (parts if isinstance(parts, list) else [])
        if isinstance(part, dict) and part.get("text")
    ]
    return hide_long_numbers("\n".join(lines))[:MAX_TEXT]


async def find(text: str) -> list[dict[str, str]]:
    answer: dict[str, Any] = await ask_json(_SYSTEM, {"agreement": text}, _CLAUSES, 1200)
    return usable(answer.get("clauses"), text)

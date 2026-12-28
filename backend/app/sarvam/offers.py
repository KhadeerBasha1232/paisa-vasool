"""What a spoken price was for: each person or the whole group, collected or delivered.

The model only points at the words. Code checks them against what was said, and the buyer confirms.
"""

from typing import Any

from app.game.text import numbers_in, trusted_amount
from app.sarvam.bargain import MAX_PRICE
from app.sarvam.cases import ask_json, json_object

_FARE = json_object(
    {
        "price": {"type": "number"},
        "basis": {"type": "string", "enum": ["each", "total", "unknown"]},
        "basis_words": {"type": "string"},
        "extra": {"type": "boolean"},
    }
)
_READ_FARE = """A driver or seller in India names a price to a group of people.
price: the price they want now, in rupees, as digits. 0 if they name none. Never add up or multiply.
basis: "each" only if they say it is for one person, "total" only if they say it is for everybody
together, otherwise "unknown". A price alone, such as "300 rupees", is always "unknown".
If they correct themselves, use the last thing they say.
basis_words: the exact words that say who it is for, copied letter by letter, or "" if there are none.
extra: true if they say something else must be paid on top, such as parking or luggage."""

_OFFERS = json_object(
    {
        "collect_price": {"type": "number"},
        "collect_words": {"type": "string"},
        "delivered_price": {"type": "number"},
        "delivered_words": {"type": "string"},
        "extra": {"type": "boolean"},
    }
)
_READ_OFFERS = """A seller in India names two prices for the same thing: one if the buyer collects it, one if it
is delivered.
Each price: in rupees, as digits, or 0 if it isn't named. Never add up or subtract.
Words: the exact words with that price and its condition, copied letter by letter, or "".
extra: true if they say something else must be paid on top of these."""


def _heard(price: object, said: str) -> int | None:
    """A price that was really said. A difference between two prices never was."""
    amount = trusted_amount(price, said)
    if not amount or amount > MAX_PRICE:
        return None
    written = [int(number) for number in numbers_in(said) if number]
    if amount in written:
        return amount
    gaps = {abs(first - second) for first in written for second in written}
    return None if amount in gaps else amount


def _quoted(words: object, said: str) -> str:
    """The words, only if they really are in what was said."""
    text = " ".join(words.split()) if isinstance(words, str) else ""
    return text if text and text in " ".join(said.split()) else ""


async def group_fare(said: str) -> dict[str, Any]:
    """The price and who it is for. Without words that say so, the buyer has to ask."""
    answer = await ask_json(_READ_FARE, {"said": said}, _FARE, 120)
    words = _quoted(answer.get("basis_words"), said)
    several = len(set(numbers_in(said))) > 1
    basis = answer.get("basis")
    return {
        "amount": _heard(answer.get("price"), said),
        "basis": basis if basis in ("each", "total") and words and not several else None,
        "words": words,
        "extra": answer.get("extra") is True,
    }


async def two_offers(said: str) -> dict[str, Any]:
    """The price to collect it and the price delivered, each with its own words."""
    answer = await ask_json(_READ_OFFERS, {"said": said}, _OFFERS, 200)
    found: dict[str, Any] = {"extra": answer.get("extra") is True}
    for way in ("collect", "delivered"):
        words = _quoted(answer.get(f"{way}_words"), said)
        price = _heard(answer.get(f"{way}_price"), said) if words else None
        found[way] = price
        found[f"{way}_words"] = words if price else ""
    return found

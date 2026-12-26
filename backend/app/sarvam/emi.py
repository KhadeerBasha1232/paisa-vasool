"""Reads the figures of an EMI or loan offer. The page does the maths, never the model."""

import re
from typing import Any

from app.game.text import hide_long_numbers, numbers_in, trusted_amount
from app.sarvam.cases import ask_json, json_object

MAX_MONTHS = 360
_AMOUNTS = ("price", "monthly", "fee", "down")

_FIGURES = json_object(
    {name: {"type": ["number", "null"]} for name in (*_AMOUNTS, "months")}
)

_SYSTEM = """Someone in India repeats an EMI or loan offer they got. Copy its figures from their words.
price: what the thing costs if it is paid in full today, or the loan amount. Null if it wasn't said.
monthly: the rupees paid every month.
months: how many months they pay. One year is 12.
fee: all one-time fees added together, such as a processing fee. Null if none was said.
down: what is paid on the first day, before the monthly payments. Null if none was said.
Never work out a figure that wasn't said. Use null instead.
Example: "This phone is 30000. They want 2900 a month for 12 months and 999 processing fee." gives
price 30000, monthly 2900, months 12, fee 999, down null."""


def hide_private_numbers(text: str) -> str:
    """Hides long numbers, but keeps two amounts in a row, as in "30,000, 2,900 a month"."""
    return " ".join(hide_long_numbers(part) for part in re.split(r"(?<=[,.])\s+", text))


def _fee(value: object, said: str) -> int | None:
    """A fee that was said, or two of them added together. Losing one would hide a real cost."""
    numbers = [int(number) for number in numbers_in(said) if number]
    pairs = {a + b for place, a in enumerate(numbers) for b in numbers[place + 1 :]}
    is_pair = isinstance(value, int | float) and value in pairs
    return round(value) if is_pair else trusted_amount(value, said)


async def read(said: str) -> dict[str, int | None]:
    """The figures as a form that the player corrects. Anything that wasn't said is None."""
    answer: dict[str, Any] = await ask_json(_SYSTEM, {"offer": said}, _FIGURES, 200)
    months = answer.get("months")
    known = isinstance(months, int | float) and not isinstance(months, bool)
    return {
        **{name: trusted_amount(answer.get(name), said) for name in _AMOUNTS},
        "fee": _fee(answer.get("fee"), said),
        "months": round(months) if known and 1 <= months <= MAX_MONTHS else None,
    }

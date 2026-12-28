"""Reads what someone spent from one sentence. The page adds it up after they check it."""

from typing import Any

from app.game.text import numbers_in, only_uses_amounts, trusted_amount
from app.sarvam.cases import ask_json, json_object

MAX_ITEMS = 8
KINDS = ("food", "travel", "home", "shopping", "health", "fun", "other")

_SPENT = json_object(
    {
        "items": {
            "type": "array",
            "maxItems": MAX_ITEMS,
            "items": json_object(
                {
                    "name": {"type": "string"},
                    "amount": {"type": "number"},
                    "kind": {"type": "string", "enum": list(KINDS)},
                }
            ),
        }
    }
)

_SYSTEM = """Someone in India says what they spent today. List each thing they paid for.
name: what it was, in up to 4 words of the same language.
amount: the rupees they paid for it, as digits. Use 0 only if they gave no amount for it.
kind: food (groceries, tea, eating out), travel (auto, petrol, tickets), home (rent, power, repairs),
shopping, health, fun (films, trips), or other. Phone and internet recharges are home.
Never add up, split or guess an amount. Leave out money they received or only plan to spend.
Example: "Vegetables were 150, and a hundred and twenty for the bus" gives
vegetables 150 food, bus 120 travel."""


def _said_amount(value: object, said: str) -> int | None:
    """An amount they really said. A sum or difference of two amounts isn't one."""
    amount = trusted_amount(value, said)
    numbers = numbers_in(said)
    in_words = not only_uses_amounts(said, {int(number) for number in numbers if number})
    return amount if amount and (str(amount) in numbers or in_words) else None


async def read(said: str) -> list[dict[str, Any]]:
    answer = await ask_json(_SYSTEM, {"said": said}, _SPENT, 600)
    items = answer.get("items")
    found = []
    for item in items if isinstance(items, list) else []:
        if not isinstance(item, dict):
            continue
        name = " ".join(str(item.get("name") or "").split())[:40]
        if name:
            kind = item.get("kind")
            # Without an amount we can trust, the player fills it in
            amount = _said_amount(item.get("amount"), said)
            found.append({"name": name, "amount": amount, "kind": kind if kind in KINDS else "other"})
    return found[:MAX_ITEMS] if any(item["amount"] for item in found) else []

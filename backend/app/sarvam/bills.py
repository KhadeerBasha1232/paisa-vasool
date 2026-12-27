"""Reads photos of bills, quotes and offer letters. The arithmetic is in game/bill_check.py."""

from dataclasses import dataclass
from typing import Any

from app.game import bill_check, bill_rows
from app.game.custom import MAX_AMOUNT, MIN_AMOUNT, Role
from app.game.text import numbers_in
from app.sarvam import client
from app.sarvam.cases import ask_json, json_object

_ROLES: dict[str, Role] = {
    "rent_or_deposit": "landlord",
    "shop_or_service": "shopkeeper",
    "salary": "boss",
    "subscription_or_utility": "company",
}
_SCHEMA = {
    "type": "object",
    "properties": {
        "total": {
            "type": "number",
            "description": "The final amount in rupees, after tax and discounts. For a salary "
            "letter, the yearly salary.",
        },
        "kind": {
            "type": "string",
            "enum": [*_ROLES, "other"],
            "description": "What the document is about",
        },
    },
}


async def read(picture: bytes) -> tuple[int, Role | None] | None:
    """Returns the amount and who it is probably from, or None if there is no usable total."""
    result = await client.extract(picture, _SCHEMA)
    total = result.get("total")
    if isinstance(total, bool) or not isinstance(total, int | float):
        return None
    amount = round(total)
    if not MIN_AMOUNT <= amount <= MAX_AMOUNT:
        return None
    return amount, _ROLES.get(str(result.get("kind")))


def _amount(description: str) -> dict[str, str]:
    return {"type": "number", "description": description}


_LINES = {
    "type": "object",
    "properties": {
        "items": {
            "type": "array",
            "description": "Every product or service row, in order, including repeated rows. Leave "
            "out subtotals, taxes, service charge, discount and the total.",
            "items": {
                "type": "object",
                "properties": {
                    "name": {"type": "string", "description": "Name of the item as printed"},
                    "quantity": _amount("Quantity, if printed"),
                    "rate": _amount("Price of one, if printed"),
                    "amount": _amount("Amount printed for this row, exactly as it is"),
                },
            },
        },
        "charges": {
            "type": "array",
            "description": "Taxes, service charge, packing and other charges added after the items",
            "items": {
                "type": "object",
                "properties": {
                    "name": {"type": "string", "description": "Name as printed, such as CGST"},
                    "percent": _amount("Percentage, if printed"),
                    "amount": _amount("Amount added, exactly as printed"),
                },
            },
        },
        "discount": _amount("Discount taken off, as a positive number"),
        "total": _amount("The final amount to pay, exactly as printed. Never calculate it."),
        "seller": {"type": "string", "description": "Name of the shop or company"},
    },
}


def _part(what: str) -> dict[str, Any]:
    return {
        "type": "string",
        "enum": ["included", "extra", "not_mentioned"],
        "description": f"Whether {what} is included in the price, costs extra, or isn't mentioned. "
        "Never guess: if the page doesn't say, it is not_mentioned.",
    }


PARTS = ("installation", "delivery", "tax")
_TERMS = {
    "type": "object",
    "properties": {
        "installation": _part("installation or fitting"),
        "delivery": _part("delivery or transport"),
        "tax": _part("GST or tax"),
        "warranty_months": _amount("Length of the warranty in months, if printed"),
        "not_included": {
            "type": "string",
            "description": "Anything the page says is not included, in its own words",
        },
    },
}


def terms(raw: object) -> dict[str, Any]:
    """The conditions of a quote. Anything it doesn't say stays unknown."""
    found = raw if isinstance(raw, dict) else {}
    months = bill_check.clean_number(found.get("warranty_months"))
    return {
        **{
            part: found[part] if found.get(part) in ("included", "extra") else "unknown"
            for part in PARTS
        },
        "warranty_months": round(months) if months and months <= 600 else None,
        "not_included": " ".join(str(found.get("not_included") or "").split())[:200],
    }


@dataclass(frozen=True)
class ReadBill:
    rows: list[bill_rows.Row]
    warnings: list[bill_rows.Warning]
    discount: float
    total: float | None
    seller: str
    terms: dict[str, Any] | None = None


async def read_lines(picture: bytes, *, is_quote: bool = False) -> ReadBill:
    """Returns every row of the bill, where it is on the photo, and who it is from."""
    schema: dict[str, Any] = _LINES
    if is_quote:
        schema = {**_LINES, "properties": {**_LINES["properties"], "terms": _TERMS}}
    found = await client.extract_with_places(picture, schema)
    raw = found.fields
    rows = bill_rows.read(raw, found.notes)
    return ReadBill(
        rows,
        bill_rows.warnings(raw, rows, partial=found.partial),
        bill_check.clean_number(raw.get("discount")) or 0,
        bill_check.clean_number(raw.get("total")),
        str(raw.get("seller") or "")[:60],
        terms(raw.get("terms")) if is_quote else None,
    )


_CORRECTION = json_object({"row": {"type": ["integer", "null"]}, "amount": {"type": ["number", "null"]}})


async def understand_correction(
    said: str, rows: list[tuple[str, float | None]]
) -> tuple[int, int] | None:
    """Which row the player means and its new amount, or None. The player still has to confirm."""
    system = """A bill was scanned, and the reader made a mistake. Say which row the person is correcting
and the amount it should have. row: its number in the list, or null if it isn't clear.
amount: the right amount in rupees, never the wrong one they mention. Null if they didn't say one.
Example: "The labour is 350, not 850" gives the number of the labour row and 350."""
    listed = {str(place): {"name": name, "read_as": amount} for place, (name, amount) in enumerate(rows, 1)}
    answer = await ask_json(system, {"rows": listed, "said": said}, _CORRECTION, 60)
    row, amount = answer.get("row"), answer.get("amount")
    if not isinstance(row, int) or not 1 <= row <= len(rows):
        return None
    if isinstance(amount, bool) or not isinstance(amount, int | float) or amount <= 0:
        return None
    numbers = [int(number) for number in numbers_in(said) if number]
    # With digits in the sentence, an amount that isn't one of them was made up
    if numbers and round(amount) not in numbers:
        return None
    return row - 1, round(amount)


_OFFER = {
    "type": "object",
    "properties": {
        "yearly_total": _amount("Total yearly pay or CTC, in rupees"),
        "variable_pay": _amount("Yearly variable pay, performance bonus or incentive"),
        "one_time_pay": _amount("Joining bonus or any other amount paid only once"),
        "retirement_parts": {
            "type": "array",
            "description": "Rows for employer PF, gratuity, NPS or superannuation, one entry each",
            "items": {
                "type": "object",
                "properties": {
                    "name": {"type": "string", "description": "Name of the row as printed"},
                    "amount": _amount("Yearly amount of the row"),
                },
            },
        },
    },
}


async def read_offer(picture: bytes) -> bill_check.Offer | None:
    return bill_check.read_offer(await client.extract(picture, _OFFER))

"""Reads photos of bills, quotes and offer letters. The arithmetic is in game/bill_check.py."""

from app.game import bill_check
from app.game.custom import MAX_AMOUNT, MIN_AMOUNT, Role
from app.sarvam import client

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


async def read_lines(picture: bytes) -> tuple[bill_check.Bill, str]:
    """Returns every row of the bill, and who it is from."""
    raw = await client.extract(picture, _LINES)
    return bill_check.read(raw), str(raw.get("seller") or "")[:60]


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

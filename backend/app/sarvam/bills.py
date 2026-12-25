"""Reads the total from a photo of a bill, quote or offer letter."""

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

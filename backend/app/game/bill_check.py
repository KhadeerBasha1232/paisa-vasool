"""Checks the arithmetic of a bill or an offer letter. The model only reads the paper."""

import re
from dataclasses import dataclass, field
from typing import Any, Literal

Finding = Literal["sum", "line", "twice", "service", "tax"]

MAX_ITEMS = 40
# Shops round to the rupee, and a tax may be rounded on each half
ROUNDING = 1.0
TAX_ROUNDING = 2.0
_SERVICE = re.compile(r"service\s*(charge|fee|chg)|s\.?\s?c\.?$|सर्विस|सेवा", re.IGNORECASE)


def clean_number(value: object) -> float | None:
    if isinstance(value, bool) or not isinstance(value, int | float):
        return None
    return round(float(value), 2) if 0 <= value <= 100_000_000 else None


def clean_name(value: object) -> str:
    return " ".join(value.split())[:80] if isinstance(value, str) else ""


@dataclass(frozen=True)
class Line:
    name: str
    amount: float
    quantity: float | None = None
    rate: float | None = None


@dataclass(frozen=True)
class Charge:
    """A tax or another charge added at the end."""

    name: str
    amount: float
    percent: float | None = None

    @property
    def is_service(self) -> bool:
        return bool(_SERVICE.search(self.name))


@dataclass(frozen=True)
class Bill:
    items: list[Line]
    charges: list[Charge] = field(default_factory=list)
    discount: float = 0
    total: float | None = None


def read(raw: dict[str, Any]) -> Bill:
    """Builds a bill from what was read. Rows without an amount are left out."""

    def rows(key: str) -> list[dict[str, Any]]:
        found = raw.get(key)
        return [row for row in found if isinstance(row, dict)] if isinstance(found, list) else []

    items = [
        Line(clean_name(row.get("name")), amount, clean_number(row.get("quantity")), clean_number(row.get("rate")))
        for row in rows("items")[:MAX_ITEMS]
        if (amount := clean_number(row.get("amount"))) is not None
    ]
    charges = [
        Charge(clean_name(row.get("name")), amount, clean_number(row.get("percent")))
        for row in rows("charges")[:MAX_ITEMS]
        if (amount := clean_number(row.get("amount")))
    ]
    return Bill(items, charges, clean_number(raw.get("discount")) or 0, clean_number(raw.get("total")))


def _found(kind: Finding, amount: float, **details: Any) -> dict[str, Any]:
    return {"kind": kind, "amount": round(amount, 2), **details}


def check(bill: Bill) -> list[dict[str, Any]]:
    """Things worth asking about. `amount` is how much each one may have added, and `rows` says
    which rows it is about, as a kind and a place in that list."""
    findings = []
    for place, item in enumerate(bill.items):
        if item.quantity and item.rate:
            expected = item.quantity * item.rate
            if item.amount - expected > ROUNDING:
                findings.append(
                    _found(
                        "line",
                        item.amount - expected,
                        rows=[("item", place)],
                        name=item.name,
                        expected=round(expected, 2),
                        printed=item.amount,
                    )
                )

    seen = set()
    for place, item in enumerate(bill.items):
        key = (item.name.casefold(), item.amount)
        if item.name and item.amount and key in seen:
            findings.append(
                _found("twice", item.amount, rows=[("item", place)], name=item.name)
            )
        seen.add(key)

    items = sum(item.amount for item in bill.items)
    service = sum(charge.amount for charge in bill.charges if charge.is_service)
    findings += [
        _found("service", charge.amount, rows=[("charge", place)], name=charge.name)
        for place, charge in enumerate(bill.charges)
        if charge.is_service
    ]
    # Bills add tax before or after the service charge and the discount, so the largest base counts
    base = items + service
    for place, charge in enumerate(bill.charges):
        if charge.is_service or not charge.percent:
            continue
        expected = base * charge.percent / 100
        if charge.amount - expected > TAX_ROUNDING:
            findings.append(
                _found(
                    "tax",
                    charge.amount - expected,
                    rows=[("charge", place)],
                    name=charge.name,
                    percent=charge.percent,
                    expected=round(expected, 2),
                    printed=charge.amount,
                )
            )

    if bill.total is not None and bill.items:
        charges = sum(charge.amount for charge in bill.charges)
        expected = items + charges - bill.discount
        # Taxes are often already inside the prices, and then the items alone match the total
        included = abs(bill.total - (items - bill.discount)) <= ROUNDING
        if bill.total - expected > ROUNDING and not included:
            findings.append(
                _found(
                    "sum",
                    bill.total - expected,
                    rows=[],
                    expected=round(expected, 2),
                    printed=bill.total,
                )
            )
    return findings


@dataclass(frozen=True)
class Offer:
    """A yearly salary offer, split into what is certain and what isn't."""

    total: float
    fixed: float
    variable: float
    one_time: float
    # Kept aside for retirement by the employer, so it never reaches the bank account now
    aside: float


def read_offer(raw: dict[str, Any]) -> Offer | None:
    total = clean_number(raw.get("yearly_total"))
    if not total:
        return None
    variable = clean_number(raw.get("variable_pay")) or 0
    one_time = clean_number(raw.get("one_time_pay")) or 0
    parts = raw.get("retirement_parts")
    aside = sum(
        clean_number(part.get("amount")) or 0
        for part in (parts if isinstance(parts, list) else [])
        if isinstance(part, dict)
    )
    # What is left over is paid every month, whatever the letter calls it
    fixed = total - variable - one_time - aside
    return Offer(total, fixed, variable, one_time, aside) if fixed > 0 else None

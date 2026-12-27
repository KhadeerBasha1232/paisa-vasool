"""The rows of a bill as a person reviews them: where each one is, and what is still missing."""

from collections.abc import Iterable
from dataclasses import dataclass
from typing import Any, Literal

from app.game.bill_check import MAX_ITEMS, Bill, Charge, Line, check, clean_name, clean_number

Kind = Literal["item", "charge"]
Warning = Literal["partial", "missing_amount", "row_limit"]
# Below this the reader itself wasn't certain
SURE = 0.75


@dataclass(frozen=True)
class Row:
    id: str
    kind: Kind
    name: str
    # None when it is on the paper but couldn't be read
    amount: float | None
    quantity: float | None = None
    rate: float | None = None
    percent: float | None = None
    # Left, top, right and bottom, as parts of the page from 0 to 1
    box: tuple[float, float, float, float] | None = None
    page: int = 1
    sure: bool = True


def _place(notes: object) -> tuple[tuple[float, float, float, float] | None, int, bool]:
    """Joins the boxes of a row's fields, and says whether its amount was read with confidence."""
    fields = notes if isinstance(notes, dict) else {}
    boxes: list[tuple[int, list[float]]] = []
    for field in fields.values():
        for source in (field.get("sources") or []) if isinstance(field, dict) else []:
            box = source.get("bbox_norm") if isinstance(source, dict) else None
            if (
                isinstance(box, list)
                and len(box) == 4
                and all(isinstance(edge, int | float) and 0 <= edge <= 1 for edge in box)
            ):
                boxes.append((int(source.get("page_num") or 1), box))
    amount = fields.get("amount")
    confidence = amount.get("confidence") if isinstance(amount, dict) else None
    sure = not isinstance(confidence, int | float) or confidence >= SURE
    if not boxes:
        return None, 1, sure
    page = boxes[0][0]
    same = [box for number, box in boxes if number == page]
    left, top, right, bottom = zip(*same, strict=True)
    return (min(left), min(top), max(right), max(bottom)), page, sure


def _rows(raw: dict[str, Any], notes: dict[str, Any], key: str, kind: Kind) -> list[Row]:
    listed = raw.get(key)
    noted = notes.get(key)
    found = []
    for place, row in enumerate(listed[:MAX_ITEMS] if isinstance(listed, list) else []):
        if not isinstance(row, dict):
            continue
        name, amount = clean_name(row.get("name")), clean_number(row.get("amount"))
        if not name and amount is None:
            continue
        # A charge of zero, such as an empty tax line, isn't a charge
        if kind == "charge" and amount == 0:
            continue
        has_note = isinstance(noted, list) and place < len(noted)
        box, page, sure = _place(noted[place] if has_note else None)
        found.append(
            Row(
                f"{kind}-{place}",
                kind,
                name,
                amount,
                clean_number(row.get("quantity")),
                clean_number(row.get("rate")),
                clean_number(row.get("percent")),
                box,
                page,
                sure and amount is not None,
            )
        )
    return found


def read(raw: dict[str, Any], notes: dict[str, Any]) -> list[Row]:
    return _rows(raw, notes, "items", "item") + _rows(raw, notes, "charges", "charge")


def warnings(raw: dict[str, Any], rows: Iterable[Row], *, partial: bool) -> list[Warning]:
    """Why the rows may not be the whole bill."""
    found: list[Warning] = ["partial"] if partial else []
    if any(row.amount is None for row in rows):
        found.append("missing_amount")
    if any(isinstance(raw.get(key), list) and len(raw[key]) >= MAX_ITEMS for key in ("items", "charges")):
        found.append("row_limit")
    return found


def review(rows: list[Row], discount: float, total: float | None) -> tuple[Bill, list[dict[str, Any]]]:
    """The bill made from the rows that have an amount, and what is worth asking about."""
    items = [row for row in rows if row.kind == "item" and row.amount is not None]
    charges = [row for row in rows if row.kind == "charge" and row.amount]
    bill = Bill(
        [Line(row.name, row.amount or 0, row.quantity, row.rate) for row in items],
        [Charge(row.name, row.amount or 0, row.percent) for row in charges],
        discount,
        total,
    )
    lists = {"item": items, "charge": charges}
    findings = [
        {
            **finding,
            "rows": [lists[kind][place].id for kind, place in finding["rows"]],
        }
        for finding in check(bill)
    ]
    return bill, findings

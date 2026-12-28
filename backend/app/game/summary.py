"""Short spoken summaries, made only from written sentences and the player's own figures."""

from typing import Annotated, Literal

from pydantic import BaseModel, Field

from app.game import content
from app.game.text import rupees

FOLDER = "summary"

Amount = Annotated[float, Field(ge=0, le=100_000_000)]
Place = Annotated[int, Field(ge=1, le=3)]


class WeekFigures(BaseModel):
    kind: Literal["week"]
    saved: Amount = 0
    # Their own money that came back
    recovered: Amount = 0
    # Promised to them and by them, for the next seven days
    due_in: Amount = 0
    due_out: Amount = 0
    late: Amount = 0
    # What they pay every month
    monthly: Amount = 0


class OpenQuestions(BaseModel):
    place: Place
    parts: list[Literal["installation", "delivery", "tax", "warranty", "days"]] = Field(
        min_length=1, max_length=5
    )


class QuoteFigures(BaseModel):
    kind: Literal["quotes"]
    # What matters most to the player, and the quote that fits it. Null when it can't be said yet
    priority: Literal["low", "long", "fast"]
    best: Place | None = None
    cost: Amount | None = None
    warranty_months: Annotated[int, Field(ge=0, le=600)] | None = None
    days: Annotated[int, Field(ge=0, le=3650)] | None = None
    # Between the lowest and the highest, when every cost is complete
    gap: Amount | None = None
    lowest: Amount | None = None
    ask: list[OpenQuestions] = Field(default_factory=list, max_length=3)


def _week(week: WeekFigures, lines: dict[str, str]) -> list[str]:
    said = [lines["week"]]
    if not week.saved:
        said.append(lines["nothing_saved"])
    for name in ("saved", "recovered", "due_in", "late", "due_out", "monthly"):
        if amount := getattr(week, name):
            said.append(lines[name].replace("{amount}", rupees(round(amount))))
    return said


def _quotes(quotes: QuoteFigures, lines: dict[str, str]) -> list[str]:
    said: list[str] = []
    value = {"low": quotes.cost, "long": quotes.warranty_months, "fast": quotes.days}[
        quotes.priority
    ]
    if quotes.best is None or value is None:
        said.append(lines["no_best"])
    else:
        shown = rupees(round(value)) if quotes.priority == "low" else str(value)
        line = lines[f"best_{quotes.priority}"].replace("{place}", str(quotes.best))
        said.append(line.replace("{value}", shown))
    for question in quotes.ask:
        parts = ", ".join(lines[part] for part in question.parts)
        said.append(
            lines["ask"].replace("{place}", str(question.place)).replace("{parts}", parts)
        )
    if quotes.gap and quotes.lowest:
        said.append(lines["gap"].replace("{amount}", rupees(round(quotes.gap))))
        said.append(lines["match"].replace("{amount}", rupees(round(quotes.lowest))))
    return said


def write(figures: WeekFigures | QuoteFigures, language: str) -> str:
    lines = content.load(FOLDER, language)["lines"]
    said = _week(figures, lines) if figures.kind == "week" else _quotes(figures, lines)
    return " ".join(said)

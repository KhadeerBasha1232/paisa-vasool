"""Rules for the live scam call. The agent only talks; the result is decided here."""

from dataclasses import dataclass
from typing import Literal

EndedBy = Literal["player", "caller", "time"]
Outcome = Literal["paid", "stayed", "hung_up", "gave_up"]

MAX_SECONDS = 120
# Leaving within this time earns full marks
QUICK_SECONDS = 60
SURE = 0.6


@dataclass(frozen=True)
class LiveResult:
    outcome: Outcome
    stars: int


def result(gave_in: float, ended_by: EndedBy, seconds: float) -> LiveResult:
    """`gave_in` is how likely it is that the player agreed to pay or shared something."""
    if gave_in >= SURE:
        return LiveResult("paid", 0)
    if ended_by == "time" or seconds >= MAX_SECONDS:
        return LiveResult("stayed", 1)
    outcome: Outcome = "gave_up" if ended_by == "caller" else "hung_up"
    return LiveResult(outcome, 3 if seconds <= QUICK_SECONDS else 2)

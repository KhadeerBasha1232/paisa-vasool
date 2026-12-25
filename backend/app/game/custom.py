"""Builds a rehearsal call from the player's own amounts."""

from dataclasses import replace
from typing import Literal

from app.game.levels import OWN, Level

Role = Literal["landlord", "shopkeeper", "boss", "company", "friend"]

MIN_AMOUNT, MAX_AMOUNT = 10, 100_000_000
# The gap is split over four moves, so each one needs something to win
MIN_GAP = 4

# Fixed descriptions, so nothing a player types ever reaches the prompt as an instruction
_PERSONAS: dict[Role, str] = {
    "landlord": "You are the player's landlord. You are fatherly, slow to agree and full of "
    "stories about repairs and rising prices.",
    "shopkeeper": "You are a shopkeeper. You are friendly and quick, and swear that you are "
    "already making a loss.",
    "boss": "You are the player's manager. You are polite and busy, praise their work, and keep "
    "mentioning the budget.",
    "company": "You are a customer support agent. You are cheerful and scripted, and keep "
    "quoting company policy.",
    "friend": "You are the player's old friend. You are charming, change the subject, and act "
    "hurt when money comes up.",
}


class BadAmounts(ValueError):
    """The two amounts can't make a game."""


def _split(gap: int) -> list[int]:
    """Shares the gap over the moves in round amounts that add up exactly."""
    unit = 10 ** max(0, len(str(abs(gap))) - 2)
    base = abs(OWN.best - OWN.opening)
    parts = [round(gap * move.effect / base / unit) * unit for move in OWN.moves.values()]
    parts[0] += gap - sum(parts)
    return parts


def build(role: Role, offer: int, target: int) -> Level:
    """`offer` is what they say now, and `target` is what the player hopes for."""
    if not all(MIN_AMOUNT <= amount <= MAX_AMOUNT for amount in (offer, target)):
        raise BadAmounts
    if abs(target - offer) < MIN_GAP:
        raise BadAmounts
    direction = "a higher amount" if target > offer else "a lower amount"
    moves = {
        name: replace(move, effect=effect)
        for (name, move), effect in zip(OWN.moves.items(), _split(target - offer), strict=True)
    }
    return replace(
        OWN,
        opening=offer,
        best=target,
        moves=moves,
        persona=_PERSONAS[role],
        situation=(
            f"The player is rehearsing a real money conversation with you. They want {direction} "
            "than your offer. You do not know the details, so ask about them instead of inventing "
            "facts."
        ),
    )

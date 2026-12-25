"""Builds a rehearsal call from the player's own amounts."""

from dataclasses import dataclass, replace
from typing import Literal

from app.game.levels import OWN, Level, Move
from app.game.text import hide_long_numbers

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


MAX_FACTS = 5
MAX_EXCUSES = 3
Temper = Literal["cheerful", "grumpy", "dramatic"]
_TEMPERS: dict[Temper, str] = {
    "cheerful": " You are cheerful and joke a lot, but you hold on to your money.",
    "grumpy": " You are grumpy and short, and sigh about everything.",
    "dramatic": " You are very dramatic and act as if every rupee breaks your heart.",
}
# A real fact is worth more than a general argument
_FACT_WEIGHT = 3_000
# With few facts of their own, players can also win with these
_GENERAL_MOVES = ("fix_a_plan", "share_reason", "compare")


def is_amount(amount: int) -> bool:
    """Zero is real too: a landlord may return nothing, and a wrong charge should go away."""
    return amount == 0 or MIN_AMOUNT <= amount <= MAX_AMOUNT


class BadAmounts(ValueError):
    """The two amounts can't make a game."""


@dataclass(frozen=True)
class CaseFact:
    """Something true about the player's case, and how they could say it."""

    text: str
    line: str = ""


def _split(gap: int, weights: list[int]) -> list[int]:
    """Shares the gap over the moves in round amounts that add up exactly."""
    # Small gaps are shared in single rupees, so no move is ever worth nothing
    unit = 10 ** max(0, len(str(abs(gap))) - 2)
    parts = [round(gap * weight / sum(weights) / unit) * unit for weight in weights]
    parts[0] += gap - sum(parts)
    return parts


def with_facts(level: Level, topic: str, facts: list[CaseFact]) -> Level:
    """Turns the player's own facts into the good moves of the rehearsal."""
    if not facts:
        return replace(level, topic=hide_long_numbers(topic))
    names = [f"fact_{number}" for number in range(1, len(facts[:MAX_FACTS]) + 1)]
    clean = [
        CaseFact(hide_long_numbers(fact.text), hide_long_numbers(fact.line)) for fact in facts
    ]
    own = {
        name: Move(_FACT_WEIGHT, f"brings up {name} from case_facts, in any wording", ())
        for name in names
    }
    # One fact alone would make a one-word game
    general = _GENERAL_MOVES[: max(1, 4 - len(names))]
    moves = {**own, **{name: OWN.moves[name] for name in general}}
    effects = _split(level.best - level.opening, [move.effect for move in moves.values()])
    return replace(
        level,
        topic=hide_long_numbers(topic),
        moves={
            name: replace(move, effect=effect)
            for (name, move), effect in zip(moves.items(), effects, strict=True)
        },
        skills={name: OWN.skills.get(name, "proof") for name in moves},
        case_facts={name: fact.text for name, fact in zip(names, clean, strict=False)},
        move_text={
            name: {"label": fact.text, "better": fact.line or fact.text}
            for name, fact in zip(names, clean, strict=False)
        },
    )


def with_character(level: Level, topic: str, temper: Temper, excuses: list[str]) -> Level:
    """A character that a player made for a friend. Their words stay data."""
    return replace(
        level,
        persona=level.persona + _TEMPERS[temper],
        topic=hide_long_numbers(topic),
        excuses=tuple(hide_long_numbers(excuse) for excuse in excuses[:MAX_EXCUSES]),
    )


def build(role: Role, offer: int, target: int) -> Level:
    """`offer` is what they say now, and `target` is what the player hopes for."""
    if not all(is_amount(amount) for amount in (offer, target)):
        raise BadAmounts
    if abs(target - offer) < MIN_GAP:
        raise BadAmounts
    effects = _split(target - offer, [move.effect for move in OWN.moves.values()])
    direction = "a higher amount" if target > offer else "a lower amount"
    moves = {
        name: replace(move, effect=effect)
        for (name, move), effect in zip(OWN.moves.items(), effects, strict=True)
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

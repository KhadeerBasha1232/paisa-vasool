"""The rules. Every rupee in the game is decided here, never by a model."""

from dataclasses import dataclass, field, replace
from typing import Literal

from app.game.levels import Level

Status = Literal["active", "final_offer", "deal", "no_deal"]
Event = Literal[
    "opening",
    "improved",
    "stalled",
    "refused",
    "offended",
    "repeat_please",
    "final_offer",
    "deal",
    "walked_away",
    "hung_up",
    # Only in the scam level
    "pressure",
    "paid",
    "stayed",
]


@dataclass(frozen=True)
class Label:
    """What the player did in one turn, as read by the labelling model."""

    moves: tuple[str, ...] = ()
    accepts_offer: bool = False
    asked_amount: float | None = None
    abusive: bool = False
    unclear: bool = False


UNCLEAR = Label(unclear=True)


@dataclass(frozen=True)
class State:
    offer: int
    patience: int
    turn: int = 0
    used: tuple[str, ...] = ()
    status: Status = "active"
    event: Event = "opening"
    fresh: tuple[str, ...] = field(default=())

    @property
    def over(self) -> bool:
        return self.status in ("deal", "no_deal")


class InvalidAction(Exception):
    """The action isn't possible in the current state."""


def start(level: Level) -> State:
    return State(offer=level.opening, patience=level.patience)


def _is_impossible(amount: float | None, level: Level) -> bool:
    if amount is None:
        return False
    return amount > level.best if level.best > level.opening else amount < level.best


def apply_turn(state: State, level: Level, label: Label) -> State:
    if state.status != "active":
        raise InvalidAction("The conversation is over.")
    if label.unclear:
        return replace(state, event="repeat_please", fresh=())

    fresh: tuple[str, ...] = ()
    if not label.abusive:
        fresh = tuple(
            move
            for move in dict.fromkeys(label.moves)
            if move in level.moves and move not in state.used
        )

    after = replace(
        state,
        turn=state.turn + 1,
        offer=state.offer + sum(level.moves[move].effect for move in fresh),
        used=state.used + fresh,
        fresh=fresh,
    )

    if label.abusive:
        after = replace(after, patience=after.patience - 2, event="offended")
    elif label.accepts_offer:
        # A good move made in the same breath has already been counted above
        return replace(after, status="deal", event="deal")
    elif fresh:
        after = replace(after, event="improved")
    else:
        event: Event = "refused" if _is_impossible(label.asked_amount, level) else "stalled"
        after = replace(after, patience=after.patience - 1, event=event)

    if after.patience <= 0:
        return replace(after, patience=0, status="no_deal", event="walked_away")
    if after.turn >= level.max_turns:
        return replace(after, status="final_offer", event="final_offer")
    return after


def accept(state: State) -> State:
    if state.over:
        raise InvalidAction("The conversation is over.")
    return replace(state, status="deal", event="deal", fresh=())


def hang_up(state: State) -> State:
    if state.over:
        raise InvalidAction("The conversation is over.")
    return replace(state, status="no_deal", event="hung_up", fresh=())


def gained(state: State, level: Level) -> int:
    return abs(state.offer - level.opening) if state.status == "deal" else 0


def percent(state: State, level: Level) -> int:
    return round(100 * gained(state, level) / level.possible_gain)


def stars(score: int) -> int:
    if score >= 90:
        return 3
    if score >= 60:
        return 2
    return 1 if score >= 25 else 0

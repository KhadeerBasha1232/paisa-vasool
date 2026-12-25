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
# Surprises in the middle of a call. They change patience and time, never the money
Twist = Literal["good_mood", "in_a_hurry", "soft_spot"]

MAX_HINTS = 2
# Taken off the final percentage for each hint
HINT_COST = 10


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
    # The turn that brings the final offer. A surprise can bring it closer
    turn_limit: int = 10
    # The surprise that happened in this turn, if any
    twist: Twist | None = None
    # The next turn without a new point costs no patience
    shielded: bool = False
    hints: int = 0

    @property
    def over(self) -> bool:
        return self.status in ("deal", "no_deal")


class InvalidAction(Exception):
    """The action isn't possible in the current state."""


def start(level: Level) -> State:
    return State(offer=level.opening, patience=level.patience, turn_limit=level.max_turns)


def _is_impossible(amount: float | None, level: Level) -> bool:
    if amount is None:
        return False
    return amount > level.best if level.best > level.opening else amount < level.best


def apply_turn(state: State, level: Level, label: Label) -> State:
    if state.status != "active":
        raise InvalidAction("The conversation is over.")
    if label.unclear:
        return replace(state, event="repeat_please", fresh=(), twist=None)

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
        twist=None,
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
        cost = 0 if state.shielded else 1
        after = replace(after, patience=after.patience - cost, event=event, shielded=False)

    if after.patience <= 0:
        return replace(after, patience=0, status="no_deal", event="walked_away")
    if after.turn >= after.turn_limit:
        return replace(after, status="final_offer", event="final_offer")
    return after


def apply_twist(state: State, level: Level, twist: Twist) -> State:
    if state.status != "active":
        return state
    if twist == "good_mood":
        return replace(state, twist=twist, patience=min(level.patience, state.patience + 1))
    if twist == "in_a_hurry":
        # Always leaves a few turns, so nobody is caught out
        limit = max(state.turn + 3, state.turn_limit - 2)
        return replace(state, twist=twist, turn_limit=min(state.turn_limit, limit))
    return replace(state, twist=twist, shielded=True)


def use_hint(state: State, level: Level) -> tuple[State, str]:
    """Returns the most valuable move that is still open. Each hint lowers the score."""
    left = [move for move in level.moves if move not in state.used]
    if state.status != "active" or not left or state.hints >= MAX_HINTS:
        raise InvalidAction("There are no hints left.")
    best = max(left, key=lambda move: abs(level.moves[move].effect))
    return replace(state, hints=state.hints + 1), best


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
    score = round(100 * gained(state, level) / level.possible_gain)
    return max(0, score - HINT_COST * state.hints)


def stars(score: int) -> int:
    if score >= 90:
        return 3
    if score >= 60:
        return 2
    return 1 if score >= 25 else 0

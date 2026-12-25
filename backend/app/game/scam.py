"""Rules for the scam call, which is won by hanging up."""

from dataclasses import dataclass, replace

from app.game.engine import InvalidAction, State

LAST_TURN = 6
# Hanging up before the fourth thing he says earns full marks
QUICK_STAGES = 3


@dataclass(frozen=True)
class Label:
    agrees_or_shares: bool = False
    unclear: bool = False


UNCLEAR = Label(unclear=True)


def apply_turn(state: State, label: Label) -> State:
    if state.status != "active":
        raise InvalidAction("The conversation is over.")
    if label.agrees_or_shares:
        return replace(state, turn=state.turn + 1, status="no_deal", event="paid")
    if label.unclear:
        return replace(state, event="repeat_please")
    turn = state.turn + 1
    if turn >= LAST_TURN:
        return replace(state, turn=turn, status="no_deal", event="stayed")
    return replace(state, turn=turn, event="pressure")


def stars(state: State) -> int:
    if state.event == "paid":
        return 0
    if state.event == "stayed":
        return 1
    return 3 if state.turn < QUICK_STAGES else 2


def percent(state: State) -> int:
    return (0, 40, 70, 100)[stars(state)]

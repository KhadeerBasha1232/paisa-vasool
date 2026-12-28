"""What to offer next while bargaining for real. Plain rules, so a model never picks an amount."""

from typing import Literal, NamedTuple

Move = Literal["offer", "hold", "accept"]

# The first offer leaves room to come up
OPENING = 0.6
ROOM = 0.8
# A last gap this small isn't worth another round
SMALL_GAP = 0.05


class Step(NamedTuple):
    move: Move
    amount: int


def _unit(price: int) -> int:
    """People bargain in round amounts, bigger ones for bigger prices."""
    for below, unit in ((20, 1), (200, 5), (1000, 10), (10_000, 50), (100_000, 500)):
        if price < below:
            return unit
    return 1000


def next_step(asked: int, limit: int, offered: int | None = None) -> Step:
    """The next offer. It never passes the player's limit or the price being asked."""
    top = min(asked, limit)
    unit = _unit(asked)
    if offered is None:
        offer = min(asked * OPENING, limit * ROOM)
    else:
        if asked <= limit and asked - offered <= max(unit, asked * SMALL_GAP):
            return Step("accept", asked)
        # Half of what is left, so every step is smaller than the last
        offer = offered + (top - offered) / 2
    offer = int(offer // unit * unit) or min(unit, top)
    if offer > (offered or 0) and top - offer >= unit:
        return Step("offer", offer)
    return Step("accept", asked) if asked <= limit else Step("hold", limit)

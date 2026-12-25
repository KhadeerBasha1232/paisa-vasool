"""Works out how a player negotiates, from the moves the engine already counted."""

from collections import Counter

from app.game.engine import State
from app.game.levels import Level, Skill


def report(state: State, level: Level) -> dict[str, Skill | None]:
    """The skill that won the most money, and the one that left the most behind."""
    won: Counter[Skill] = Counter()
    missed: Counter[Skill] = Counter()
    for move, skill in level.skills.items():
        side = won if move in state.used else missed
        side[skill] += abs(level.moves[move].effect)
    strongest = won.most_common(1)
    weakest = missed.most_common(1)
    return {
        "strength": strongest[0][0] if strongest else None,
        "weakness": weakest[0][0] if weakest else None,
    }

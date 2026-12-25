"""Decides which surprise a call gets, and when. engine.py says what each one does."""

import random

from app.game import calendar
from app.game.engine import Twist
from app.game.levels import Level

_TWISTS: tuple[Twist, ...] = ("good_mood", "in_a_hurry", "soft_spot")
_TURNS = (2, 3, 4)


def plan(level: Level) -> tuple[Twist, int] | None:
    """The surprise and the turn that brings it. A second character is surprise enough."""
    if level.kind != "negotiation" or level.partner:
        return None
    day = calendar.today()
    # Everyone gets the same one in the daily challenge, so the leaderboard stays fair
    same_for_all = calendar.challenge(day) == level.id
    chance = random.Random(f"{day}-{level.id}") if same_for_all else random.Random()
    return chance.choice(_TWISTS), chance.choice(_TURNS)

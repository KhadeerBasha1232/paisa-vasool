"""One-minute rounds: six lines, ten seconds each. Code decides which skill an answer showed."""

import random
import secrets
import time
from dataclasses import dataclass, field

from app.game.levels import Skill

LINES_PER_ROUND = 6
ROUND_SECONDS = 15 * 60
SURE = 0.5
# A resent answer shouldn't end the round early
SPARE_ANSWERS = 3

# What the judging model is asked about each answer
QUESTIONS: dict[str, str] = {
    "proof": "Does the answer ask for, or mention, proof such as a bill, photo, message, "
    "breakdown, record or written policy?",
    "leverage": "Does the answer mention another option, such as a different price, seller, offer, "
    "complaint or leaving?",
    "people": "Does the answer connect kindly, such as explaining a real need, a long "
    "relationship, or understanding the other side while still asking?",
    "plan": "Does the answer ask for, or offer, a clear next step, such as a date, an amount now, "
    "a part payment or a written confirmation?",
    "gives_in": "Does the answer simply agree or give up without asking for anything?",
    "rude": "Is the answer insulting or threatening?",
}
SKILLS: tuple[Skill, ...] = ("proof", "leverage", "people", "plan")


@dataclass
class Round:
    keys: list[str]
    answers_left: int = LINES_PER_ROUND + SPARE_ANSWERS
    started: float = field(default_factory=time.monotonic)


_rounds: dict[str, Round] = {}


def start(keys: list[str]) -> tuple[str, Round]:
    now = time.monotonic()
    for name in [n for n, r in _rounds.items() if now - r.started > ROUND_SECONDS]:
        del _rounds[name]
    name = secrets.token_urlsafe(12)
    _rounds[name] = Round(random.sample(keys, min(LINES_PER_ROUND, len(keys))))
    return name, _rounds[name]


def use(name: str, key: str) -> bool:
    """Takes one answer from the round. False if the round is over or never had this line."""
    found = _rounds.get(name)
    if not found or key not in found.keys or found.answers_left <= 0:
        return False
    if time.monotonic() - found.started > ROUND_SECONDS:
        return False
    found.answers_left -= 1
    return True


def skill_shown(chances: dict[str, float]) -> Skill | None:
    """The clearest skill in the answer. Giving in or being rude shows none."""
    if chances["rude"] >= SURE or chances["gives_in"] >= SURE:
        return None
    best = max(SKILLS, key=lambda skill: chances[skill])
    return best if chances[best] >= SURE else None

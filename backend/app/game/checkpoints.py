"""Moments of a practice call that can be tried again. They never touch the call or its score."""

import hashlib
import secrets
import time
from dataclasses import dataclass, field
from typing import Any

from app.game.engine import State, Twist
from app.game.levels import Level

KEPT_PER_GAME = 3
LIVES_SECONDS = 10 * 60
MAX_BRANCHES = 4
# A branch that failed can be sent again without being charged again
MAX_TRIES = 3


class CheckpointGone(Exception):
    """The moment has expired, or the server restarted."""


class BranchConflict(Exception):
    """The same attempt was sent with other words, or there were too many of them."""


@dataclass
class Branch:
    fingerprint: str
    tries: int = 0
    answer: dict[str, Any] | None = None


@dataclass
class Checkpoint:
    """How things stood just before one turn. Nothing the player said is in it."""

    game_id: str
    owner: str
    level: Level
    language: str
    player_language: str
    state: State
    # A written line, never the model's reply, which could repeat the player's words
    last_line: str
    twist: tuple[Twist, int] | None
    # What the real turn did: the offer after it, what happened, and its good moves
    original: dict[str, Any] = field(default_factory=dict)
    branches: dict[str, Branch] = field(default_factory=dict)
    id: str = field(default_factory=lambda: secrets.token_urlsafe(16))
    made: float = field(default_factory=time.monotonic)


_kept: dict[str, Checkpoint] = {}


def _drop_old() -> None:
    now = time.monotonic()
    for name in [name for name, one in _kept.items() if now - one.made > LIVES_SECONDS]:
        del _kept[name]


def keep(checkpoint: Checkpoint) -> str:
    """Keeps the last few moments of each call."""
    _drop_old()
    same_game = [name for name, one in _kept.items() if one.game_id == checkpoint.game_id]
    for name in same_game[: max(0, len(same_game) - KEPT_PER_GAME + 1)]:
        del _kept[name]
    _kept[checkpoint.id] = checkpoint
    return checkpoint.id


def forget(owner: str) -> None:
    """A new call replaces the moments of the last one."""
    for name in [name for name, one in _kept.items() if one.owner == owner]:
        del _kept[name]


def find(name: str, owner: str) -> Checkpoint:
    _drop_old()
    found = _kept.get(name)
    if not found or found.owner != owner:
        raise CheckpointGone
    return found


def open_branch(checkpoint: Checkpoint, name: str, said: bytes) -> tuple[Branch, bool]:
    """The attempt with this ID, and whether it is new and so has to be counted."""
    fingerprint = hashlib.sha256(said).hexdigest()
    branch = checkpoint.branches.get(name)
    if branch and (branch.fingerprint != fingerprint or branch.tries >= MAX_TRIES):
        raise BranchConflict
    if branch:
        return branch, False
    if len(checkpoint.branches) >= MAX_BRANCHES:
        raise BranchConflict
    checkpoint.branches[name] = Branch(fingerprint)
    return checkpoint.branches[name], True

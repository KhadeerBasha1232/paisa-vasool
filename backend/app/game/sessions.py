"""Active calls, kept in memory. A restart ends them, so run one server process."""

import asyncio
import secrets
import time
from collections import Counter
from dataclasses import dataclass, field, replace
from typing import Any, Literal

from app.config import settings
from app.game import calendar, checkpoints, engine, twists
from app.game.levels import Level
from app.game.reply import LiveReply
from app.game.speaking import Speech

IDLE_SECONDS = 20 * 60
# A finished call is kept briefly, only so a dropped last response can be fetched again
FINISHED_SECONDS = 2 * 60
# The score alone is kept longer, so a guest can sign up and claim it
CLAIM_SECONDS = 20 * 60
# Unclear turns don't use up the game's ten turns, so requests need their own cap
MAX_REQUESTS_PER_GAME = 30


class LimitReached(Exception):
    """A usage limit that protects the shared credits was hit."""


class GuestLimitReached(LimitReached):
    """A guest is out of calls, but signing up would give them more."""


_EVERYONE = "everyone"
_JUDGES = "judges"


@dataclass(frozen=True)
class Player:
    """Who is playing, for counting calls."""

    key: str
    address: str
    member: bool
    # Opened the judge link, so public limits don't apply
    judge: bool = False

    @property
    def group(self) -> str:
        """The shared counter this player adds to."""
        return _JUDGES if self.judge else _EVERYONE

    def for_scam_calls(self) -> "Player":
        """Scam calls are short and mostly recorded, so they have their own allowance."""
        return replace(self, key=f"{self.key}:scam", address=f"{self.address}:scam")


@dataclass
class Session:
    level: Level
    language: str
    state: engine.State
    last_line: str
    id: str = field(default_factory=lambda: secrets.token_urlsafe(16))
    history: list[tuple[str, str]] = field(default_factory=list)
    quotes: dict[str, str] = field(default_factory=dict)
    # Turns that cost patience, as what was said and what happened
    slips: list[tuple[str, engine.Event]] = field(default_factory=list)
    speech: list[Speech] = field(default_factory=list)
    requests: int = 0
    # How their last call went, so the character can mention it once
    met: Literal["won", "lost"] | None = None
    # The logged-in player, if there is one
    user_id: Any = None
    saved: bool = False
    # The score, without anything the player said
    score: dict[str, Any] | None = None
    last_turn_id: str = ""
    last_response: dict | None = None
    reply: LiveReply | None = None
    # The surprise this call gets, and the turn that brings it
    twist: tuple[engine.Twist, int] | None = None
    lock: asyncio.Lock = field(default_factory=asyncio.Lock)
    touched: float = field(default_factory=time.monotonic)
    # Who started it, so only they can try a moment of it again
    owner: str = ""
    in_room: bool = False
    # What the player speaks. It can differ from the character's language
    player_language: str = ""
    # Hints by request, so asking for the same one again is free
    hints: dict[str, dict[str, Any]] = field(default_factory=dict)
    # The move of the last hint, until the next turn
    hinted: str | None = None
    practised: int = 0

    def __post_init__(self) -> None:
        self.player_language = self.player_language or self.language

    def forget_conversation(self) -> None:
        """Deletes what the player said once the game is over."""
        self.history.clear()
        self.quotes.clear()
        self.slips.clear()
        self.speech.clear()
        self.hints.clear()
        self.hinted = None
        self.level = replace(self.level, topic="", excuses=(), case_facts={}, move_text={})


class SessionStore:
    def __init__(self) -> None:
        self._sessions: dict[str, Session] = {}
        self._games: Counter[str] = Counter()
        self._day = ""

    def _start_day(self) -> None:
        today = calendar.today().isoformat()
        if today != self._day:
            self._day = today
            self._games.clear()

    def restore_counts(self, day: str, counts: dict[str, int]) -> None:
        """Brings back the counts saved before a restart."""
        self._day = day
        self._games = Counter(counts)

    def shared_keys(self, player: Player) -> tuple[str, str]:
        """The counters that one call adds to, apart from the address."""
        return player.key, player.group

    def calls_left(self, player: Player) -> int:
        self._start_day()
        if player.judge:
            return max(
                0,
                min(
                    settings.games_per_judge - self._games[player.key],
                    settings.judge_games_per_day - self._games[_JUDGES],
                ),
            )
        limits = [
            (player.key, settings.games_per_member if player.member else settings.games_per_guest),
            (_EVERYONE, settings.games_per_day),
        ]
        if not player.member:
            limits.append((player.address, settings.guest_games_per_address))
        return max(0, min(limit - self._games[key] for key, limit in limits))

    def _count_game(self, player: Player) -> None:
        if not self.calls_left(player):
            if player.judge or self._games[_EVERYONE] >= settings.games_per_day:
                raise LimitReached("The game has reached today's limit. Please try again tomorrow.")
            if player.member:
                raise LimitReached("You've used all your calls for today. Come back tomorrow!")
            raise GuestLimitReached("You've used today's free calls. Sign up to play more.")
        self._games.update(self.shared_keys(player))
        if not player.member and not player.judge:
            self._games[player.address] += 1

    def _drop_idle(self) -> None:
        now = time.monotonic()
        expired = []
        for key, session in self._sessions.items():
            idle = now - session.touched
            if session.state.over and idle > FINISHED_SECONDS:
                session.last_response = None
            if idle > (CLAIM_SECONDS if session.state.over else IDLE_SECONDS):
                expired.append(key)
        for key in expired:
            session = self._sessions.pop(key)
            if session.reply:
                session.reply.cancel()

    def create(
        self,
        level: Level,
        language: str,
        opening: str,
        player: Player,
        *,
        in_room: bool = False,
        player_language: str = "",
    ) -> Session:
        self._drop_idle()
        # A room was counted when it was opened, and has at most eight calls
        if not in_room:
            self._count_game(player)
        checkpoints.forget(player.key)
        session = Session(
            level,
            language,
            engine.start(level),
            last_line=opening,
            owner=player.key,
            in_room=in_room,
            player_language=player_language,
        )
        # Surprises would make a room unfair
        if not in_room:
            session.twist = twists.plan(level)
        self._sessions[session.id] = session
        return session

    def is_being_played(self, level_id: str, language: str) -> bool:
        return any(
            session.level.id == level_id and session.language == language
            for session in self._sessions.values()
        )

    def get(self, session_id: str) -> Session | None:
        self._drop_idle()
        session = self._sessions.get(session_id)
        if session:
            session.touched = time.monotonic()
        return session


store = SessionStore()

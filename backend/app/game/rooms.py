"""Party rooms: up to eight phones face the same character at once. Kept in memory only."""

import secrets
import time
from dataclasses import dataclass, field
from typing import Any, Literal

from app.game import engine
from app.game.sessions import Session

MAX_PLAYERS = 8
PLAY_SECONDS = 4 * 60
# A room nobody uses any more is forgotten
ROOM_SECONDS = 45 * 60
MAX_ROOMS = 30

Stage = Literal["lobby", "playing", "over"]


@dataclass
class Guest:
    name: str
    session: Session | None = None

    @property
    def gained(self) -> int:
        """The deal, or the offer on the table while they still talk. Walking away wins nothing."""
        if not self.session or self.session.state.status == "no_deal":
            return 0
        return abs(self.session.state.offer - self.session.level.opening)

    def view(self) -> dict[str, Any]:
        session = self.session
        return {
            "name": self.name,
            "gained": self.gained,
            "percent": round(100 * self.gained / session.level.possible_gain) if session else 0,
            "turns": session.state.turn if session else 0,
            "good_move": bool(session and session.state.fresh),
            "done": bool(session and session.state.over),
        }


@dataclass
class Room:
    code: str
    level: str
    language: str
    host: str = field(default_factory=lambda: secrets.token_urlsafe(12))
    guests: dict[str, Guest] = field(default_factory=dict)
    opened: float = field(default_factory=time.monotonic)
    started: float | None = None

    @property
    def seconds_left(self) -> int:
        if self.started is None:
            return PLAY_SECONDS
        return max(0, round(self.started + PLAY_SECONDS - time.monotonic()))

    @property
    def stage(self) -> Stage:
        if self.started is None:
            return "lobby"
        everyone_done = all(
            guest.session and guest.session.state.over for guest in self.guests.values()
        )
        return "over" if everyone_done or not self.seconds_left else "playing"

    def view(self) -> dict[str, Any]:
        guests = sorted(self.guests.values(), key=lambda g: (-g.gained, g.view()["turns"]))
        return {
            "code": self.code,
            "level": self.level,
            "language": self.language,
            "stage": self.stage,
            "seconds_left": self.seconds_left,
            "players": [guest.view() for guest in guests],
        }


class RoomStore:
    def __init__(self) -> None:
        self._rooms: dict[str, Room] = {}

    def _forget_old(self) -> None:
        now = time.monotonic()
        for code in [c for c, room in self._rooms.items() if now - room.opened > ROOM_SECONDS]:
            del self._rooms[code]

    def open(self, level: str, language: str) -> Room:
        self._forget_old()
        if len(self._rooms) >= MAX_ROOMS:
            raise engine.InvalidAction("Too many rooms are open.")
        code = ""
        while not code or code in self._rooms:
            code = str(secrets.randbelow(900_000) + 100_000)
        self._rooms[code] = Room(code, level, language)
        return self._rooms[code]

    def get(self, code: str) -> Room | None:
        self._forget_old()
        return self._rooms.get(code)


def join(room: Room, name: str) -> str:
    """Adds someone before the start, and returns their secret id."""
    if room.stage != "lobby" or len(room.guests) >= MAX_PLAYERS:
        raise engine.InvalidAction("This room is full or has already started.")
    taken = {guest.name.casefold() for guest in room.guests.values()}
    if name.casefold() in taken:
        name = f"{name} {len(room.guests) + 1}"
    player = secrets.token_urlsafe(12)
    room.guests[player] = Guest(name)
    return player


def start(room: Room, host: str) -> None:
    if not secrets.compare_digest(host, room.host) or not room.guests:
        raise engine.InvalidAction("This room can't be started.")
    if room.started is None:
        room.started = time.monotonic()


store = RoomStore()

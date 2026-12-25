"""Dates in Indian time, and which level is today's challenge."""

from datetime import UTC, date, datetime, timedelta

from app.game.levels import LEVELS

_INDIA = timedelta(hours=5, minutes=30)
_CHALLENGES = [level.id for level in LEVELS.values() if level.kind == "negotiation"]


def today() -> date:
    return (datetime.now(UTC) + _INDIA).date()


def challenge(day: date) -> str:
    """The same level for everyone, changing each day in turn."""
    return _CHALLENGES[day.toordinal() % len(_CHALLENGES)]


def seconds_left() -> int:
    now = datetime.now(UTC) + _INDIA
    tomorrow = datetime.combine(now.date() + timedelta(days=1), datetime.min.time(), UTC)
    return int((tomorrow - now).total_seconds())

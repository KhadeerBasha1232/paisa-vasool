"""Dates in Indian time, and which level is today's challenge."""

from datetime import UTC, date, datetime, timedelta

from app.game.levels import LEVELS

_INDIA = timedelta(hours=5, minutes=30)
_CHALLENGES = [level.id for level in LEVELS.values() if level.kind == "negotiation"]
_SCAMS = [level.id for level in LEVELS.values() if level.kind == "scam"]


def today() -> date:
    return (datetime.now(UTC) + _INDIA).date()


def challenge(day: date) -> str:
    """The same level for everyone, changing each day in turn."""
    return _CHALLENGES[day.toordinal() % len(_CHALLENGES)]


def scam_of_the_week(day: date) -> str:
    """The scam call everyone hears about this week. It changes on Mondays."""
    return _SCAMS[day.isocalendar().week % len(_SCAMS)]


def seconds_left() -> int:
    now = datetime.now(UTC) + _INDIA
    tomorrow = datetime.combine(now.date() + timedelta(days=1), datetime.min.time(), UTC)
    return int((tomorrow - now).total_seconds())

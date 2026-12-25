"""Points, streaks and the two leaderboards."""

from datetime import date, timedelta
from typing import Any

from app.db import database
from app.game import calendar

SIZE = 20
# Points are used instead of rupees, or a salary would drown out an auto fare
POINTS_PER_PERCENT = 10


def points(best_percent: dict[str, int]) -> int:
    """Up to 1,000 for each level, from the player's best call there."""
    return POINTS_PER_PERCENT * sum(best_percent.values())


def next_streak(streak: int, last_day: str | None, today: date) -> int:
    if last_day == today.isoformat():
        return max(1, streak)
    return streak + 1 if last_day == (today - timedelta(days=1)).isoformat() else 1


def current_streak(user: dict[str, Any], today: date) -> int:
    """A streak survives until a whole day has been missed."""
    recent = {today.isoformat(), (today - timedelta(days=1)).isoformat()}
    return user.get("streak", 0) if user.get("last_day") in recent else 0


async def all_time() -> list[dict[str, Any]]:
    rows = (
        database()
        .users.find({"points": {"$gt": 0}}, {"username": 1, "points": 1, "games_played": 1})
        .sort([("points", -1), ("games_played", 1), ("created_at", 1)])
        .limit(SIZE)
    )
    return [{"username": row["username"], "points": row["points"]} async for row in rows]


async def todays_challenge() -> list[dict[str, Any]]:
    """Each player's best call on today's level. Fewer turns breaks a tie."""
    day = calendar.today()
    rows = await database().games.aggregate(
        [
            {
                "$match": {
                    "day": day.isoformat(),
                    "level": calendar.challenge(day),
                    "percent": {"$gt": 0},
                }
            },
            {"$sort": {"percent": -1, "turns": 1, "played_at": 1}},
            {
                "$group": {
                    "_id": "$user_id",
                    "username": {"$first": "$username"},
                    "percent": {"$first": "$percent"},
                    "turns": {"$first": "$turns"},
                    "gained": {"$first": "$gained"},
                    "played_at": {"$first": "$played_at"},
                }
            },
            {"$sort": {"percent": -1, "turns": 1, "played_at": 1}},
            {"$limit": SIZE},
        ]
    )
    return [
        {key: row[key] for key in ("username", "percent", "turns", "gained")} async for row in rows
    ]


async def rank(user: dict[str, Any]) -> int | None:
    """Place in the all-time table, for players who are below the rows it shows."""
    score = user.get("points", 0)
    if not score:
        return None
    games = user.get("games_played", 0)
    ahead = {
        "$or": [
            {"points": {"$gt": score}},
            {"points": score, "games_played": {"$lt": games}},
            {"points": score, "games_played": games, "created_at": {"$lt": user["created_at"]}},
        ]
    }
    return await database().users.count_documents(ahead) + 1

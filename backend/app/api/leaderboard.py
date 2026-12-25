from typing import Any

from fastapi import APIRouter, HTTPException
from pymongo.errors import PyMongoError

from app.accounts import leaderboard
from app.api.auth import CurrentUser
from app.db import DatabaseUnavailable
from app.game import calendar

router = APIRouter(tags=["leaderboard"])


@router.get("/challenge")
def challenge() -> dict[str, Any]:
    """Today's level, which is the same for everyone."""
    return {
        "level": calendar.challenge(calendar.today()),
        "seconds_left": calendar.seconds_left(),
    }


@router.get("/leaderboard")
async def tables(user: CurrentUser) -> dict[str, Any]:
    try:
        return {
            "challenge": challenge(),
            "today": await leaderboard.todays_challenge(),
            "all_time": await leaderboard.all_time(),
            "my_rank": await leaderboard.rank(user) if user else None,
        }
    except (DatabaseUnavailable, PyMongoError) as error:
        raise HTTPException(424, "The leaderboard isn't available right now.") from error

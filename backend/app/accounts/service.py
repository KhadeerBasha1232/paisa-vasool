"""Accounts, logins and saved scores."""

import hashlib
import re
import secrets
import unicodedata
from datetime import UTC, datetime, timedelta
from typing import Any

from pymongo import ReturnDocument
from pymongo.errors import DuplicateKeyError

from app.accounts import badges, leaderboard
from app.accounts.passwords import hash_password, verify_password
from app.db import database
from app.game import calendar
from app.game.levels import LEVELS
from app.sarvam.moderation import is_name_allowed

LOGIN_DAYS = 30
MIN_PASSWORD, MAX_PASSWORD = 8, 128

# Checked when a username doesn't exist, so both failures take the same time
_UNKNOWN_USER_HASH = f"{'00' * 16}${'00' * 64}"


class InvalidDetails(Exception):
    """The username or password can't be used."""


class NameTaken(Exception):
    """Someone already has this username."""


class WrongLogin(Exception):
    """The username and password don't match."""


def clean_username(raw: str) -> str:
    """Letters in any language, digits, underscores and single spaces."""
    name = " ".join(unicodedata.normalize("NFC", raw).split())
    # \w leaves out the vowel signs that Indian scripts need, so marks are allowed separately
    letters = "".join(char for char in name if not unicodedata.category(char).startswith("M"))
    if not 3 <= len(name) <= 20 or not re.fullmatch(r"[\w ]+", letters):
        raise InvalidDetails("Use 3 to 20 letters or numbers.")
    if sum(char.isdigit() for char in name) > 6:
        raise InvalidDetails("That name has too many numbers.")
    return name


def public_view(user: dict[str, Any]) -> dict[str, Any]:
    return {
        "username": user["username"],
        "total_saved": user.get("total_saved", 0),
        "games_played": user.get("games_played", 0),
        "best_percent": user.get("best_percent", {}),
        "points": user.get("points", 0),
        "streak": leaderboard.current_streak(user, calendar.today()),
        "badges": user.get("badges", []),
    }


async def sign_up(username: str, password: str) -> dict[str, Any]:
    name = clean_username(username)
    if not MIN_PASSWORD <= len(password) <= MAX_PASSWORD:
        raise InvalidDetails("Use a password of at least 8 characters.")
    key = name.casefold()
    users = database().users
    if await users.find_one({"username_key": key}, {"_id": 1}):
        raise NameTaken
    if not await is_name_allowed(name):
        raise InvalidDetails("Please choose a different name.")
    user = {
        "username": name,
        "username_key": key,
        "password": await hash_password(password),
        "total_saved": 0,
        "games_played": 0,
        "best_percent": {},
        "created_at": datetime.now(UTC),
    }
    try:
        await users.insert_one(user)
    except DuplicateKeyError as error:
        raise NameTaken from error
    return user


async def log_in(username: str, password: str) -> dict[str, Any]:
    key = " ".join(unicodedata.normalize("NFC", username).split()).casefold()
    user = await database().users.find_one({"username_key": key})
    stored = user["password"] if user else _UNKNOWN_USER_HASH
    matches = await verify_password(password[:MAX_PASSWORD], stored)
    if not user or not matches:
        raise WrongLogin
    return user


def _token_hash(token: str) -> str:
    return hashlib.sha256(token.encode()).hexdigest()


async def start_login(user: dict[str, Any]) -> str:
    """Returns the secret for the browser's cookie. Only its hash is stored."""
    token = secrets.token_urlsafe(32)
    await database().logins.insert_one(
        {
            "token_hash": _token_hash(token),
            "user_id": user["_id"],
            "expires_at": datetime.now(UTC) + timedelta(days=LOGIN_DAYS),
        }
    )
    return token


async def end_login(token: str) -> None:
    await database().logins.delete_one({"token_hash": _token_hash(token)})


async def user_for_token(token: str) -> dict[str, Any] | None:
    login = await database().logins.find_one(
        {"token_hash": _token_hash(token), "expires_at": {"$gt": datetime.now(UTC)}}
    )
    return await database().users.find_one({"_id": login["user_id"]}) if login else None


async def save_game(
    user_id: Any, level_id: str, language: str, result: dict[str, Any]
) -> list[str]:
    """Adds a finished game to the player's totals and returns any new badges.

    The transcript is never saved.
    """
    kind = LEVELS[level_id].kind
    if kind == "own":
        # The player chose these amounts, so they can't count towards any score
        return []
    db = database()
    day = calendar.today()
    # Money protected from the scammer isn't money saved, so it stays out of the total
    saved = 0 if kind == "scam" else result["gained"]
    user = await db.users.find_one_and_update(
        {"_id": user_id},
        {
            "$inc": {"games_played": 1, "total_saved": saved},
            "$max": {f"best_percent.{level_id}": result["percent"]},
            "$addToSet": {"languages": language},
        },
        return_document=ReturnDocument.AFTER,
    )
    if user is None:
        return []
    user["streak"] = leaderboard.next_streak(user.get("streak", 0), user.get("last_day"), day)
    new_badges = sorted(
        badges.earned(user, {**result, "level": level_id}) - set(user.get("badges", ()))
    )
    await db.users.update_one(
        {"_id": user_id},
        {
            "$set": {
                "points": leaderboard.points(user["best_percent"]),
                "streak": user["streak"],
                "last_day": day.isoformat(),
            },
            "$addToSet": {"badges": {"$each": new_badges}},
        },
    )
    await db.games.insert_one(
        {
            "user_id": user_id,
            "username": user["username"],
            "level": level_id,
            "language": language,
            **{key: result[key] for key in ("gained", "percent", "stars", "turns", "hard")},
            "day": day.isoformat(),
            "played_at": datetime.now(UTC),
        }
    )
    return new_badges

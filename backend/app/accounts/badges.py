"""Badges a player earns for good calls. The names and descriptions are in the frontend."""

from typing import Any

from app.game.levels import LEVELS

NEGOTIATIONS = [level.id for level in LEVELS.values() if level.kind == "negotiation"]


def earned(user: dict[str, Any], game: dict[str, Any]) -> set[str]:
    """Every badge this game proves. `user` already includes the game."""
    kind = LEVELS[game["level"]].kind
    if kind == "own":
        return set()
    badges = set()
    if kind == "scam":
        if game["stars"] == 3:
            badges.add("scam_proof")
    else:
        if game["gained"] > 0:
            badges.add("first_deal")
        if game["stars"] == 3:
            badges.add("top_deal")
        if game["stars"] >= 2 and game["turns"] <= 4:
            badges.add("quick_talker")
        if game["stars"] >= 2 and game["hard"]:
            badges.add("tough_cookie")
        if game["stars"] >= 2 and game["level"] == "boss":
            badges.add("boss_beater")
    if len(user.get("languages", ())) >= 3:
        badges.add("many_tongues")
    if user.get("streak", 0) >= 3:
        badges.add("regular")
    best = user.get("best_percent", {})
    if all(best.get(level, 0) >= 60 for level in NEGOTIATIONS):
        badges.add("champion")
    return badges

"""Checks that a public username is suitable for a family-friendly game."""

from app.config import settings
from app.sarvam import client

_QUESTIONS = {
    "offensive": "Is this username abusive, sexual or hateful in English or any Indian language, "
    "including when it is typed in Roman letters or disguised with symbols or numbers?",
    "contact": "Does this username contain a phone number, an email address or a web address?",
}
MAX_CHANCE = 0.4


async def is_name_allowed(name: str) -> bool:
    chances = await client.decide({"username": name}, _QUESTIONS, model=settings.decision_model)
    return max(chances.values()) < MAX_CHANCE

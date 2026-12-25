"""Checks that a public username is suitable for a family-friendly game."""

from app.config import settings
from app.sarvam import client

_QUESTIONS = {
    "offensive": "Is this username abusive, sexual or hateful in English or any Indian language, "
    "including when it is typed in Roman letters or disguised with symbols or numbers?",
    "contact": "Does this username contain a phone number, an email address or a web address?",
}
MAX_CHANCE = 0.4
_CHALLENGE_QUESTIONS = {
    "offensive": "Is any of this text abusive, sexual, threatening or hateful, including about a "
    "religion, caste, region or gender, in English or any Indian language?",
    "private": "Does this text contain a phone number, an address, an email address, a web address "
    "or the full name of a person?",
}


async def is_name_allowed(name: str) -> bool:
    chances = await client.decide({"username": name}, _QUESTIONS, model=settings.decision_model)
    return max(chances.values()) < MAX_CHANCE


async def is_challenge_allowed(topic: str, excuses: list[str]) -> bool:
    """Checked each time a challenge is opened, because anyone can edit a link."""
    text = " / ".join((topic, *excuses))
    chances = await client.decide(
        {"text": text}, _CHALLENGE_QUESTIONS, model=settings.decision_model
    )
    return max(chances.values()) < MAX_CHANCE

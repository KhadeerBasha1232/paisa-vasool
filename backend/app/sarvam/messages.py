"""Turns what a player says into a message they can really send."""

from app.game.text import numbers_in
from app.sarvam import client

_RULES = (
    "Rewrite this as a short, polite and firm message that can be sent on a chat app. "
    "Keep the same language, every fact and every amount. Add nothing new. "
    "Leave out greetings to an assistant and any instruction about how to write."
)


async def write(audio: bytes, content_type: str, language: str) -> str:
    text, message = await client.dictate(audio, content_type, language, rules=_RULES)
    # A rewrite that changed an amount can't be trusted, so the player's own words are used
    return message if numbers_in(message) == numbers_in(text) else text


async def translate(text: str, *, source: str, target: str) -> tuple[str, bool]:
    """Returns the translation, and whether every number survived it."""
    translated = await client.translate(text, source=source, target=target)
    return translated, numbers_in(translated) == numbers_in(text)

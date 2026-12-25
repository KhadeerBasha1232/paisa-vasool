"""Finds the rights cards that fit a question in any language."""

import asyncio

from app.game import rights
from app.sarvam import client

_cards: dict[str, list[float]] = {}
_lock = asyncio.Lock()


async def _card_vectors() -> dict[str, list[float]]:
    """Embedded once, on the first search after a start."""
    async with _lock:
        if not _cards:
            texts = [f"title: none | text: {text}" for text in rights.CARDS.values()]
            _cards.update(zip(rights.CARDS, await client.embed(texts), strict=True))
    return _cards


async def find(question: str) -> list[str]:
    cards, (asked,) = await asyncio.gather(
        _card_vectors(), client.embed([f"task: search result | query: {question}"])
    )
    scores = {
        name: sum(a * b for a, b in zip(asked, vector, strict=True))
        for name, vector in cards.items()
    }
    return rights.closest(scores)

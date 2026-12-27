"""Suggests which names on two bills mean the same thing. The player confirms every one."""

from app.game.text import numbers_in
from app.sarvam import client
from app.sarvam.cases import ask_json, json_object, plain_language

# Low, because a wrong suggestion only costs one tap
_LIKELY = 0.5


async def likely_pairs(first: list[str], last: list[str]) -> list[dict[str, str]]:
    """Each name is used once, the closest pairs first. Works across languages and scripts."""
    vectors = await client.embed(
        [f"task: sentence similarity | query: {name}" for name in (*first, *last)]
    )
    ones, others = vectors[: len(first)], vectors[len(first) :]
    scores = sorted(
        (
            (sum(a * b for a, b in zip(one, other, strict=True)), here, there)
            for here, one in enumerate(ones)
            for there, other in enumerate(others)
        ),
        reverse=True,
    )
    pairs, used_first, used_last = [], set(), set()
    for score, here, there in scores:
        if score < _LIKELY or here in used_first or there in used_last:
            continue
        used_first.add(here)
        used_last.add(there)
        pairs.append({"first": first[here], "last": last[there]})
    return pairs


_NAMES = json_object({"names": {"type": "array", "items": {"type": "string"}}})


async def readable(names: list[str], language: str) -> list[str | None]:
    """The same names in one language. None where a number changed, so a size can't be altered."""
    system = f"""These are names of products and services on price quotes in India. The reader may not read
English. Translate each one into {plain_language(language)}, in its own script and in the same order, so they
understand what it is. Write brand names and well-known terms such as AC the way they sound. Keep
numbers, model numbers and sizes exactly as they are. Return exactly {len(names)} names."""
    answer = await ask_json(system, {"names": names}, _NAMES, 1200)
    found = answer.get("names")
    if not isinstance(found, list) or len(found) != len(names):
        raise client.SarvamError("The names don't line up")
    return [
        text.strip()[:120]
        if isinstance(text, str) and text.strip() and numbers_in(text) == numbers_in(name)
        else None
        for name, text in zip(names, found, strict=True)
    ]

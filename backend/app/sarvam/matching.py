"""Suggests which names on two bills mean the same thing. The player confirms every one."""

from app.sarvam import client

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

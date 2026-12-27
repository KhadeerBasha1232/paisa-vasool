"""What the case researcher may look into, and the checks on what it brings back."""

import re
from typing import Any
from urllib.parse import urlsplit

from app.game.rights import CARDS
from app.game.text import mentions_money

# Only these sites are searched, and only links to them are ever shown
OFFICIAL_SITES = ("gov.in", "nic.in", "rbi.org.in", "npci.org.in", "sebi.gov.in", "irdai.gov.in")

# Used when no rights card fits. The keys are the roles in My Case
_ROLES = {
    "role_landlord": "A tenant and a landlord disagree about rent, repairs or a deposit.",
    "role_shopkeeper": "A customer thinks a shop, garage or service charged too much.",
    "role_boss": "An employee and an employer disagree about pay.",
    "role_company": "A customer wants a refund or a fair bill from a company.",
    "role_friend": "Someone lent money to a friend or relative and wants it back.",
}
PROBLEMS: dict[str, str] = {**CARDS, **_ROLES}


def is_official(url: str) -> bool:
    try:
        parts = urlsplit(url)
        host = (parts.hostname or "").lower()
    except ValueError:
        return False
    return (
        parts.scheme in ("http", "https")
        and not parts.username
        and any(host == site or host.endswith(f".{site}") for site in OFFICIAL_SITES)
    )


def _plain(text: str) -> str:
    """One tidy line, without the agent's citation codes."""
    return " ".join(re.sub(r"\[cite:[^\]]*\],?", "", text).split())


def _lines(values: Any) -> list[str]:
    if not isinstance(values, list):
        return []
    lines = [_plain(value) for value in values if isinstance(value, str)]
    # Our own code gives every amount, so a line with one is dropped
    return [line for line in lines if line and not mentions_money(line)]


def _known(url: Any, links: set[str]) -> str | None:
    return url if isinstance(url, str) and url in links else None


def _with_sources(answer: dict[str, Any], links: set[str]) -> tuple[list[str], list[str | None]]:
    """The usable steps, and the shown page that each one came from."""
    steps, sources = answer.get("steps"), answer.get("step_sources")
    if not isinstance(steps, list):
        return [], []
    # Lists of different lengths can't be matched up, so no step gets a page
    fits = isinstance(sources, list) and len(sources) == len(steps)
    pairs = [
        (line, _known(sources[place], links) if fits else None)
        for place, step in enumerate(steps)
        for line in _lines([step])
    ][:5]
    return [line for line, _ in pairs], [url for _, url in pairs]


def checked(answer: Any, found: dict[str, str]) -> dict[str, Any] | None:
    """The brief with only official links, or None when it can't be trusted.

    `found` holds the pages the search really returned, so a made-up address never gets through.
    """
    if not isinstance(answer, dict) or not isinstance(answer.get("summary"), str):
        return None
    summary = _plain(answer["summary"])
    if not summary or mentions_money(summary):
        return None
    links: dict[str, str] = {}
    for source in answer.get("sources") or []:
        url = source.get("url") if isinstance(source, dict) else None
        if isinstance(url, str) and url in found and is_official(url):
            links.setdefault(url, str(source.get("title") or found[url]).strip() or url)
    links = dict(list(links.items())[:4])
    steps, step_sources = _with_sources(answer, set(links))
    # Advice without an official page behind it is worth nothing here
    if not links or not steps:
        return None
    return {
        "summary": summary,
        "steps": steps,
        # Null where no page was named, so the player can see which advice has nothing behind it
        "step_sources": step_sources,
        "summary_source": _known(answer.get("summary_source"), set(links)),
        "papers": _lines(answer.get("papers"))[:6],
        "sources": [{"url": url, "title": title[:160]} for url, title in links.items()],
    }

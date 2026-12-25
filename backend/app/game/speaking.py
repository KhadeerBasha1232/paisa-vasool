"""Works out how a player spoke, from word timings. Never judges accent, gender or feelings."""

import re
import unicodedata
from collections.abc import Iterable
from dataclasses import dataclass
from typing import Any, Literal

from app.game.text import is_amount_word

Tip = Literal["pause", "sorry", "fast", "filler"]


def _plain(words: str) -> frozenset[str]:
    return frozenset(unicodedata.normalize("NFD", word) for word in words.split())


_FILLERS = _plain("um umm uh uhh hmm hmmm er basically actually matlab मतलब उम अं हम्म")
_SORRY = _plain("sorry माफ़ माफ क्षमा सॉरी సారీ క్షమించండి সরি ক্ষমা સોરી માફ ಸಾರಿ ಕ್ಷಮಿಸಿ സോറി ക്ഷമിക്കണം ସରି କ୍ଷମା ਸੌਰੀ ਮਾਫ਼ ਮਾਫ சாரி மன்னிக்கவும்")

# Longer than a breath
LONG_PAUSE = 1.2
MANY_SORRIES = 2
MANY_FILLERS = 3
FAST_WORDS_PER_MINUTE = 200
# Speed means little in a very short answer
MIN_WORDS = 12


@dataclass(frozen=True)
class Word:
    text: str
    start: float
    end: float


@dataclass(frozen=True)
class Speech:
    """Numbers from one spoken turn. The words themselves aren't kept."""

    words: int = 0
    seconds: float = 0
    pause_before_amount: float = 0
    fillers: int = 0
    sorries: int = 0


def read_words(raw: object) -> list[Word]:
    """Reads Saaras word timings, leaving out words it couldn't time."""
    found = []
    for item in raw if isinstance(raw, list) else []:
        if not isinstance(item, dict):
            continue
        start, end = item.get("start"), item.get("end")
        if isinstance(start, int | float) and isinstance(end, int | float) and end >= start:
            found.append(Word(str(item.get("text") or ""), start, end))
    return found


def measure(words: list[Word]) -> Speech | None:
    if not words:
        return None
    clean = [
        re.sub(r"[^\w\u0300-\u0fff₹]", "", unicodedata.normalize("NFD", word.text.lower()))
        for word in words
    ]
    # "Forty thousand" starts one word before "thousand"
    starts = {
        place
        for index, text in enumerate(clean)
        if is_amount_word(text)
        for place in (index, index - 1)
        if place > 0
    }
    pauses = [words[place].start - words[place - 1].end for place in starts]
    return Speech(
        words=len(words),
        seconds=words[-1].end - words[0].start,
        pause_before_amount=max(pauses, default=0),
        fillers=sum(text in _FILLERS for text in clean),
        sorries=sum(text in _SORRY for text in clean),
    )


def report(turns: Iterable[Speech]) -> dict[str, Any] | None:
    """The whole call in four numbers, and the one thing to change next time."""
    spoken = list(turns)
    if not spoken:
        return None
    words, seconds = sum(turn.words for turn in spoken), sum(turn.seconds for turn in spoken)
    speed = round(words * 60 / seconds) if words >= MIN_WORDS and seconds > 0 else None
    pause = round(max(turn.pause_before_amount for turn in spoken), 1)
    fillers, sorries = sum(t.fillers for t in spoken), sum(t.sorries for t in spoken)
    tip: Tip | None = None
    if pause >= LONG_PAUSE:
        tip = "pause"
    elif sorries >= MANY_SORRIES:
        tip = "sorry"
    elif speed and speed > FAST_WORDS_PER_MINUTE:
        tip = "fast"
    elif fillers >= MANY_FILLERS:
        tip = "filler"
    return {
        "words_per_minute": speed,
        "pause_before_amount": pause,
        "fillers": fillers,
        "sorries": sorries,
        "tip": tip,
    }

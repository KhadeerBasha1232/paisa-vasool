import unicodedata

import pytest

from app.game import content
from app.game.levels import LEVELS
from app.game.text import finish_reply


def finish(raw, must=True):
    return finish_reply(raw, 26_000, must_name_offer=must)


@pytest.mark.parametrize(
    "raw",
    [
        "Fine, take ₹50,000 beta.",
        "{OFFER}, or maybe 50000.",
        "{OFFER} नहीं तो पचास हज़ार ले लो।",
        unicodedata.normalize("NFC", "{OFFER} नहीं तो पचास हज़ार ले लो।"),
        "{OFFER} కాదు, యాభై వేలు తీసుకో.",
        "{OFFER}, okay fifty thousand!",
        "Take {OFFER} or {BEST}.",
        "",
    ],
)
def test_any_other_amount_makes_a_reply_unusable(raw):
    assert finish(raw) is None


@pytest.mark.parametrize(
    ("level_id", "language"),
    [(level, language) for level, codes in content.available().items() for language in codes],
)
def test_every_language_has_the_same_text_and_usable_fallbacks(level_id, language):
    level = LEVELS[level_id]
    text = content.load(level_id, language)
    reference = content.load(level_id, "en-IN")
    assert text.keys() == reference.keys()
    assert text["lines"].keys() == reference["lines"].keys()
    assert len(text["facts"]) == len(reference["facts"])
    assert text.get("moves", {}).keys() == level.moves.keys()
    assert text.get("fallback", {}).keys() == reference.get("fallback", {}).keys()
    for line in text.get("fallback", {}).values():
        assert finish(line) is not None

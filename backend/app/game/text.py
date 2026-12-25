"""Checks and cleans text before it is shown, stored or spoken."""

import re
import unicodedata

OFFER_TOKEN = "{OFFER}"

# Words that would let a reply name an amount without using the offer token
_AMOUNT_WORDS = {
    unicodedata.normalize("NFD", word)
    for word in (
        "हज़ार हजार लाख सौ करोड़ వేలు వేల వెయ్యి లక్ష లక్షలు వంద వందలు "
        "thousand thousands hundred lakh lakhs crore hazaar hazar velu k"
    ).split()
}

# Calling an offer final too early would push players to settle for less
_LAST_WORD = re.compile(
    r"\bfinal\b|\blast (?:offer|word|price)|my word\b|फाइनल|फ़ाइनल|आखिरी|आख़िरी|अंतिम|ఫైనల్|చివరి|ఇక అంతే",
    re.IGNORECASE,
)

_TAGS = re.compile(r"<[^>]*>|\[[^\]]*\]|\*+")
_LONG_NUMBER = re.compile(r"\d(?:[\s,.-]*\d){7,}")


def rupees(amount: int) -> str:
    """Formats with Indian grouping: 750000 becomes ₹7,50,000."""
    digits = str(abs(amount))
    head, tail = digits[:-3], digits[-3:]
    groups = []
    while head:
        groups.insert(0, head[-2:])
        head = head[:-2]
    return "₹" + ",".join([*groups, tail])


def hide_long_numbers(text: str) -> str:
    """Removes anything that could be a phone, card or account number."""
    return _LONG_NUMBER.sub("•••", text)


def _names_an_amount(text: str) -> bool:
    if any(char.isdigit() for char in text) or "₹" in text:
        return True
    words = re.split(r"[\s,.!?…।:;\"'()-]+", unicodedata.normalize("NFD", text.lower()))
    return any(word in _AMOUNT_WORDS for word in words)


def sounds_final(text: str) -> bool:
    return bool(_LAST_WORD.search(text))


def finish_reply(raw: str, offer: int, *, must_name_offer: bool) -> str | None:
    """Turns a model reply into a safe line, or None if it can't be trusted.

    The model writes {OFFER} where the amount goes, so the code always supplies the number.
    Any other amount in the reply makes it unusable.
    """
    text = " ".join(_TAGS.sub("", raw).split()).strip(" \"'“”")
    without_offer = text.replace(OFFER_TOKEN, " ")
    if not text or len(text) > 260 or "{" in without_offer or "}" in without_offer:
        return None
    if _names_an_amount(without_offer):
        return None
    if must_name_offer and OFFER_TOKEN not in text:
        return None
    return text.replace(OFFER_TOKEN, rupees(offer))

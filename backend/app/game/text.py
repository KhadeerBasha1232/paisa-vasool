"""Checks and cleans text before it is shown, stored or spoken."""

import re
import unicodedata

OFFER_TOKEN = "{OFFER}"

# Words that would let a reply name an amount without using the offer token
_AMOUNT_WORDS = {
    unicodedata.normalize("NFD", word)
    for word in (
        "हज़ार हजार लाख सौ करोड़ వేలు వేల వెయ్యి లక్ష లక్షలు వంద వందలు "
        "হাজার লাখ শো একশো હજાર લાખ સો शंभर ಸಾವಿರ ಲಕ್ಷ ನೂರು ലക്ഷം നൂറ് "
        "ஆயிரம் லட்சம் நூறு ହଜାର ଲକ୍ଷ ଶହ ਹਜ਼ਾਰ ਹਜਾਰ ਲੱਖ ਸੌ "
        "వందల వందలకు వందకు వందకి వేలకు ଶହେ ଶହରେ "
        "thousand thousands hundred hundreds lakh lakhs crore hazaar hazar velu k"
    ).split()
}

# Hundreds are often one word, and an ending such as "for" can be joined to it
_AMOUNT_STARTS = tuple(
    unicodedata.normalize("NFD", start)
    for start in (
        "একশো দুশো দুইশো তিনশো চারশো পাঁচশো ছশো ছয়শো সাতশো আটশো নশো নয়শো হাজার "
        "એકસો બસો ત્રણસો ચારસો પાંચસો છસો સાતસો આઠસો નવસો હજાર "
        "शंभर दोनशे तीनशे चारशे पाचशे सहाशे सातशे आठशे नऊशे हजार हज़ार "
        "ನೂರಕ್ಕೆ ಇನ್ನೂರ ಮುನ್ನೂರ ನಾನೂರ ಐನೂರ ಆರುನೂರ ಏಳುನೂರ ಎಂಟುನೂರ ಒಂಬೈನೂರ ಒಂಬತ್ತುನೂರ ಸಾವಿರ "
        "നൂറിന ഇരുനൂറ മുന്നൂറ നാനൂറ അഞ്ഞൂറ അറുനൂറ എഴുനൂറ എഴുന്നൂറ എണ്ണൂറ "
        "நூற்று இருநூ முன்னூ நானூ ஐநூ ஐந்நூ அறுநூ எழுநூ எண்ணூ ஆயிர "
        "ਹਜ਼ਾਰ ਹਜਾਰ ହଜାର"
    ).split()
)

# Malayalam and Tamil join the number to the word for thousand
_THOUSAND_ENDINGS = tuple(
    unicodedata.normalize("NFD", ending) for ending in ("യിരം", "യിരത്തി", "யிரம்", "யிரத்து")
)

# Calling an offer final too early would push players to settle for less
_LAST_WORD = re.compile(
    r"\bfinal\b|\blast (?:offer|word|price)|my word\b|फाइनल|फ़ाइनल|आखिरी|आख़िरी|अंतिम|ఫైనల్|చివరి|ఇక అంతే"
    r"|(?:শেষ|ଶେଷ) (?:কথা|দাম|অঙ্ক|କଥା|ଦାମ|ରାଶି)|ফাইনাল|છેલ્લ|ફાઇનલ|शेवटच|ಕೊನೆಯ|അവസാന|கடைசி|ਆਖ਼ਰੀ|ਆਖਰੀ",
    re.IGNORECASE,
)

# Stage directions such as [sighs], (laughs) and *shrugs* are never read out
_TAGS = re.compile(r"<[^>]*>|\[[^\]]*\]|\([^)]*\)|\*[^*]*\*|\*+")
# The same thing written as a sentence, which nobody says on the phone
_ACTION = re.compile(
    r"\bI (?:just |slowly |only )?(?:shake|nod|sigh|scratch|shrug|smile|smirk|chuckle|grin|frown|wipe|lean"
    r"|roll) (?:my|at|and|in|with|back)\b",
    re.IGNORECASE,
)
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


def with_commas(text: str) -> str:
    """Writes every rupee amount in the same way: ₹8000 becomes ₹8,000."""
    return re.sub(
        r"₹\s?(\d[\d,]*\d|\d)", lambda found: rupees(int(found[1].replace(",", ""))), text
    )


def hide_numbers(text: str) -> str:
    """Removes every number of four or more digits."""
    return re.sub(r"\d(?:[\s,.-]*\d){3,}", "•••", text)


def hide_long_numbers(text: str) -> str:
    """Removes anything that could be a phone, card or account number."""
    return _LONG_NUMBER.sub("•••", text)


def numbers_in(text: str) -> list[str]:
    """Every number in a text, without commas and in ordinary digits, so two texts can be compared."""
    plain = "".join(
        str(unicodedata.digit(char)) if unicodedata.digit(char, None) is not None else char
        for char in text
    )
    return sorted(re.sub(r"\D", "", number) for number in re.findall(r"\d(?:,?\d)*", plain))


def _has_amount_word(text: str) -> bool:
    words = re.split(r"[\s,.!?…।:;\"'()-]+", unicodedata.normalize("NFD", text.lower()))
    return any(
        word in _AMOUNT_WORDS
        or word.startswith(_AMOUNT_STARTS)
        or word.endswith(_THOUSAND_ENDINGS)
        for word in words
    )


def _names_an_amount(text: str) -> bool:
    return any(char.isdigit() for char in text) or "₹" in text or _has_amount_word(text)


def is_amount_word(word: str) -> bool:
    return _names_an_amount(word)


def only_uses_amounts(text: str, allowed: set[int]) -> bool:
    """Whether every number in the text is one of these. Amounts in words can't be checked."""
    return not _has_amount_word(text) and all(
        int(number) in allowed for number in numbers_in(text) if number
    )


def trusted_amount(amount: object, said: str) -> int | None:
    """An amount the model read from what was said, or None if it may have been made up."""
    if isinstance(amount, bool) or not isinstance(amount, int | float) or amount <= 0:
        return None
    whole = round(amount)
    # "50 thousand" and "50k" can't be compared digit by digit, and the player checks them next
    numbers = [int(number) for number in numbers_in(said) if number]
    # "Keeping 30,000 of my 50,000" means 20,000 comes back
    if any(abs(first - second) == whole for first in numbers for second in numbers):
        return whole
    in_words = _has_amount_word(said) or re.search(r"\dk\b", said.lower())
    return whole if whole in numbers or in_words else None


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
    if _names_an_amount(without_offer) or _ACTION.search(text):
        return None
    if must_name_offer and OFFER_TOKEN not in text:
        return None
    return text.replace(OFFER_TOKEN, rupees(offer))


def mentions_money(text: str) -> bool:
    """Whether the text gives an amount of money. Dates, days and section numbers are fine."""
    return "₹" in text or bool(re.search(r"\brs\b|\brupees?\b", text.lower())) or _has_amount_word(text)

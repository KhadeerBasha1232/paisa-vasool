"""Tests the bargaining helper in every language with the real models.

    python backend/evals/run_bargains.py

About 55 short chat requests. It checks what code can check: whether the seller's price was read
right, and whether a line passed the amount and script checks. It can't tell if a line sounds natural.
"""

import asyncio
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app.game.bargain import next_step
from app.sarvam import bargain, client

LIMIT = 650
AT_ONCE = 4

# What a seller may say, and the price in it: in digits, in words, an old and a new price, no price
SELLERS: dict[str, list[tuple[str, int | None]]] = {
    "en-IN": [
        ("₹800, fixed price.", 800),
        ("Seven hundred, last price.", 700),
        ("It was 1000, for you 900.", 900),
        ("No, that is not possible.", None),
    ],
    "hi-IN": [
        ("यह ₹800 का है, फिक्स रेट।", 800),
        ("सात सौ से कम नहीं होगा।", 700),
        ("पहले 1000 का था, आपके लिए 900।", 900),
        ("नहीं, ऐसे नहीं चलेगा।", None),
    ],
    "bn-IN": [
        ("এটা ₹800, এক দাম।", 800),
        ("সাতশো টাকার কমে হবে না।", 700),
        ("আগে 1000 ছিল, আপনার জন্য 900।", 900),
        ("না, এভাবে হবে না।", None),
    ],
    "gu-IN": [
        ("આ ₹800 નું છે, એક જ ભાવ.", 800),
        ("સાતસો રૂપિયાથી ઓછું નહીં થાય.", 700),
        ("પહેલાં 1000 હતું, તમારા માટે 900.", 900),
        ("ના, એવું નહીં ચાલે.", None),
    ],
    "kn-IN": [
        ("ಇದು ₹800, ಒಂದೇ ಬೆಲೆ.", 800),
        ("ಏಳುನೂರು ರೂಪಾಯಿಗಿಂತ ಕಡಿಮೆ ಆಗಲ್ಲ.", 700),
        ("ಮೊದಲು 1000 ಇತ್ತು, ನಿಮಗೆ 900.", 900),
        ("ಇಲ್ಲ, ಹಾಗೆ ಆಗಲ್ಲ.", None),
    ],
    "ml-IN": [
        ("ഇത് ₹800, ഒറ്റ വില.", 800),
        ("എഴുന്നൂറ് രൂപയിൽ കുറയില്ല.", 700),
        ("ആദ്യം 1000 ആയിരുന്നു, നിങ്ങൾക്ക് 900.", 900),
        ("ഇല്ല, അത് പറ്റില്ല.", None),
    ],
    "mr-IN": [
        ("हे ₹800 ला आहे, एकच भाव.", 800),
        ("सातशे रुपयांपेक्षा कमी होणार नाही.", 700),
        ("आधी 1000 होतं, तुमच्यासाठी 900.", 900),
        ("नाही, असं चालणार नाही.", None),
    ],
    "od-IN": [
        ("ଏହା ₹800, ଗୋଟିଏ ଦାମ।", 800),
        ("ସାତ ଶହ ଟଙ୍କାରୁ କମ୍ ହେବ ନାହିଁ।", 700),
        ("ଆଗରୁ 1000 ଥିଲା, ଆପଣଙ୍କ ପାଇଁ 900।", 900),
        ("ନା, ଏମିତି ହେବ ନାହିଁ।", None),
    ],
    "pa-IN": [
        ("ਇਹ ₹800 ਦਾ ਹੈ, ਇੱਕੋ ਭਾਅ।", 800),
        ("ਸੱਤ ਸੌ ਤੋਂ ਘੱਟ ਨਹੀਂ ਹੋਵੇਗਾ।", 700),
        ("ਪਹਿਲਾਂ 1000 ਦਾ ਸੀ, ਤੁਹਾਡੇ ਲਈ 900।", 900),
        ("ਨਹੀਂ, ਇੰਝ ਨਹੀਂ ਚੱਲੇਗਾ।", None),
    ],
    "ta-IN": [
        ("இது ₹800, ஒரே விலை.", 800),
        ("எழுநூறு ரூபாய்க்கு குறையாது.", 700),
        ("முன்னாடி 1000, உங்களுக்கு 900.", 900),
        ("இல்லை, அது முடியாது.", None),
    ],
    "te-IN": [
        ("ఇది ₹800, ఒకే ధర.", 800),
        ("ఏడు వందల కంటే తక్కువ కుదరదు.", 700),
        ("ముందు 1000, మీకు 900.", 900),
        ("లేదు, అలా కుదరదు.", None),
    ],
}


async def main() -> None:
    gate = asyncio.Semaphore(AT_ONCE)
    failed: list[str] = []

    async def read(language: str, said: str, price: int | None) -> bool:
        async with gate:
            try:
                found = await bargain.asked_price(said)
            except client.SarvamError as error:
                found = -1
                failed.append(f"{language}: no answer ({error})")
        if found != price and found != -1:
            failed.append(f"{language}: read {found} instead of {price} in: {said}")
        return found == price

    async def write(seller: str) -> bool:
        buyer = "hi-IN" if seller == "en-IN" else "en-IN"
        said, price = SELLERS[seller][0]
        step = next_step(price or 0, LIMIT)
        async with gate:
            mine, theirs = await bargain.lines(step, said, mine=buyer, theirs=seller)
        print(f"{seller}  {theirs}  ({mine})")
        own = theirs != bargain.written_line(step, seller)
        if not own:
            failed.append(f"{seller}: the model's line was refused, so the written one was used")
        return own

    reads = [read(code, said, price) for code, lines in SELLERS.items() for said, price in lines]
    results = await asyncio.gather(*reads, *(write(code) for code in SELLERS))
    prices, lines = results[: len(reads)], results[len(reads) :]
    print(f"\nPrices read right: {sum(prices)} of {len(prices)}")
    print(f"Model lines that passed the checks: {sum(lines)} of {len(lines)}")
    print("\n".join(failed) or "Nothing failed")


asyncio.run(main())

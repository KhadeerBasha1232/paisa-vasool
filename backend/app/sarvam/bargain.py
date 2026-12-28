"""Words for the next step of a real bargain. The amount comes from app/game/bargain.py."""

import json
import re
import unicodedata

from app.game.bargain import Step
from app.game.content import CONTENT_DIR
from app.game.text import OFFER_TOKEN, finish_reply, numbers_in, rupees, trusted_amount
from app.sarvam import client
from app.sarvam.cases import ask_json, json_object, plain_language

MAX_PRICE = 100_000_000

_ASKED = json_object({"price": {"type": "number"}})
_LINES = json_object({"mine": {"type": "string"}, "theirs": {"type": "string"}})

_READ = """A seller in India says this while bargaining. Which price do they want now for the thing, in rupees?
Write it as digits. If they name an old price and a new one, use the new one.
A price they won't go below is the price they want: "not less than seven hundred" is 700. Use 0 if they name no price.
Never add up, split or guess a price."""

_SAY = {
    "offer": "React in a few words to what the seller said, then ask the seller to give it for {amount}.",
    "hold": "Say that {amount} is the last price from your side, and that otherwise it can wait for another day.",
    "accept": "Agree to {amount} and ask them to confirm that nothing will be added to it.",
}


# How Unicode names the letters of each language
_SCRIPTS = {
    "en-IN": "LATIN",
    "hi-IN": "DEVANAGARI",
    "mr-IN": "DEVANAGARI",
    "bn-IN": "BENGALI",
    "gu-IN": "GUJARATI",
    "kn-IN": "KANNADA",
    "ml-IN": "MALAYALAM",
    "od-IN": "ORIYA",
    "pa-IN": "GURMUKHI",
    "ta-IN": "TAMIL",
    "te-IN": "TELUGU",
}


async def asked_price(said: str) -> int | None:
    """The price in the seller's words, or None if there isn't one we can trust."""
    price = trusted_amount((await ask_json(_READ, {"said": said}, _ASKED, 60)).get("price"), said)
    if not price or price > MAX_PRICE:
        return None
    # A difference between two prices was never asked for
    written = [int(number) for number in numbers_in(said) if number]
    return None if written and price < min(written) else price


def written_line(step: Step, language: str) -> str:
    lines = json.loads((CONTENT_DIR / "bargain" / f"{language}.json").read_text(encoding="utf-8"))
    return finish_reply(lines[step.move], step.amount, must_name_offer=True) or ""


def _own_script(text: str, language: str) -> bool:
    """Whether most letters are in this language's script. A few English words inside are fine."""
    letters = [char for char in text if char.isalpha()]
    own = sum(unicodedata.name(char, "").startswith(_SCRIPTS[language]) for char in letters)
    return own * 2 > len(letters)


def _checked(raw: str, step: Step, language: str) -> str | None:
    """The line if it names the right amount once and no other, in its own script, else None."""
    if not _own_script(raw, language):
        return None
    amount = rf"(?:₹|\brs\.?)?\s*(?<!\d)(?:{rupees(step.amount)[1:]}|{step.amount})(?![\d,]*\d)"
    text, found = re.subn(amount, f" {OFFER_TOKEN}", raw, flags=re.IGNORECASE)
    return finish_reply(text, step.amount, must_name_offer=True) if found == 1 else None


async def lines(
    step: Step, said: str, *, mine: str, theirs: str, before: str = ""
) -> tuple[str, str]:
    """The buyer's next sentence in both languages. Any other amount means the written lines are used.

    Both are written together, because translating "will you take ₹500" once became "₹500 off".
    """
    amount = rupees(step.amount)
    system = f"""You help someone bargain politely in a shop in India. Write what the buyer says next, twice:
mine: in {plain_language(mine)}.
theirs: the same sentence as a person would naturally say it in {plain_language(theirs)}, politely.
{_SAY[step.move].format(amount=amount)}
The buyer pays {amount} in all and is asking for that price. Never call it a discount or an offer. Write {amount} exactly like that, in digits and
only once in each. Name no other number, price or amount.
One or two short, friendly, spoken sentences, up to 25 words in all.
Write each line only in its own language and script, never English letters for Indian words.
Never invent a fact, such as another shop's price or how much money the buyer has. Never insult the goods.
Call the seller nothing. Don't show anyone's gender, and avoid "I can" and "I will", which show it in Hindi.
you_said_before is the buyer's last line. Start differently and use other words."""
    try:
        answer = await ask_json(system, {"seller": said, "you_said_before": before}, _LINES, 400)
    except client.SarvamError:
        answer = {}
    own = _checked(str(answer.get("mine") or ""), step, mine)
    other = _checked(str(answer.get("theirs") or ""), step, theirs)
    if own and other:
        return own, other
    return written_line(step, mine), written_line(step, theirs)

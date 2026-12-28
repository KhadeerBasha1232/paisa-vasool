"""Help while paying: talk across two languages, read the small print and note what was spent."""

import base64
from typing import Annotated, Any

from fastapi import APIRouter, File, Form, HTTPException, UploadFile

from app import steps
from app.api.games import CurrentPlayer
from app.api.help import SaidWords
from app.api.tools import Language, count_use, tool_failed
from app.api.uploads import read_picture
from app.game.text import hide_long_numbers
from app.sarvam import emi, messages, small_print, spending, voices
from app.sarvam.client import SarvamError

router = APIRouter(tags=["everyday"])

# One spoken turn. Bulbul v4 Pro takes 500 characters, and a translation can be longer
MAX_SPOKEN = 300
MAX_VOICED = 480


@router.post("/talk")
async def talk(
    words: SaidWords, player: CurrentPlayer, target: Annotated[Language, Form()]
) -> dict[str, Any]:
    """Says one person's words in the other person's language. A changed amount is never spoken."""
    if words.language == target:
        raise HTTPException(422, "Please choose another language.")
    await count_use("talk", player)
    with steps.collect() as used:
        try:
            said = (await words.read(emi.hide_private_numbers))[:MAX_SPOKEN]
            text, same_numbers = await messages.translate(
                said, source=words.language, target=target
            )
        except SarvamError as error:
            raise tool_failed(error) from error
        steps.note("rules")
        sound = b""
        if same_numbers and len(text) <= MAX_VOICED:
            try:
                sound = await voices.speak(text, voice="coach", language=target, mood="calm")
            except SarvamError:
                # They can still show the words on the screen
                sound = b""
    return {
        "said": said,
        "text": text,
        "same_numbers": same_numbers,
        "audio": base64.b64encode(sound).decode() or None,
        "steps": used,
    }


@router.post("/spent")
async def read_spending(words: SaidWords, player: CurrentPlayer) -> dict[str, Any]:
    """What was bought and for how much. Nothing is added before the player checks it."""
    await count_use("spent", player)
    try:
        said = await words.read(emi.hide_private_numbers)
        items = await spending.read(said)
    except SarvamError as error:
        raise tool_failed(error) from error
    if not items:
        raise HTTPException(422, "We couldn't find any amounts in that.")
    return {"said": said, "items": items}


@router.post("/small-print")
async def read_small_print(
    player: CurrentPlayer,
    text: Annotated[str, Form(max_length=small_print.MAX_TEXT)] = "",
    picture: Annotated[UploadFile | None, File()] = None,
) -> dict[str, Any]:
    """The sentences that can cost money later. It never says that an agreement is fine."""
    agreement = hide_long_numbers(text.strip())
    photo = await read_picture(picture) if picture else None
    if not agreement and not photo:
        raise HTTPException(422, "Please add the agreement.")
    await count_use("small_print", player)
    with steps.collect() as used:
        try:
            if photo:
                agreement = await small_print.read_photo(photo)
            clauses = await small_print.find(agreement) if agreement else None
        except SarvamError as error:
            if error.status != 422:
                raise tool_failed(error) from error
            clauses = None
        steps.note("rules")
    if clauses is None:
        raise HTTPException(422, "We couldn't read that.")
    return {"clauses": clauses, "steps": used}

"""Lets a player say one line again after a call. The score doesn't change."""

import base64
from typing import Annotated, Any

from fastapi import APIRouter, File, Form, HTTPException, UploadFile

from app.api.games import CurrentPlayer
from app.api.tools import Language, count_use, tool_failed
from app.api.uploads import read_audio
from app.game import content, engine
from app.game.levels import LEVELS
from app.game.text import OFFER_TOKEN, hide_long_numbers, rupees
from app.sarvam import client, prompts, voices
from app.sarvam.client import SarvamError

router = APIRouter(prefix="/coach", tags=["coach"])


@router.post("/again")
async def say_again(
    player: CurrentPlayer,
    level: Annotated[str, Form()],
    move: Annotated[str, Form()],
    language: Annotated[Language, Form()],
    audio: Annotated[UploadFile, File()],
) -> dict[str, Any]:
    """Says whether the line would have worked, and how the character would have answered."""
    found = LEVELS.get(level)
    if not found or move not in found.moves or language not in content.available().get(level, ()):
        raise HTTPException(404, "There is no such line.")
    data, content_type = await read_audio(audio)
    await count_use("again", player)
    text = content.load(level, language)
    try:
        said = await client.transcribe(data, content_type, language, found.keyterms)
        if not said:
            raise HTTPException(422, "We couldn't hear that. Please try again.")
        said = hide_long_numbers(said)
        state = engine.start(found)
        label = await prompts.label_turn(found, state, text["lines"]["opening"], said)
    except SarvamError as error:
        raise tool_failed(error) from error
    worked = move in label.moves and not label.abusive
    # The rules move the money here too, from the character's first offer
    offer = state.offer + (found.moves[move].effect if worked else 0)
    reaction = text["fallback"]["improved" if worked else "stalled"].replace(
        OFFER_TOKEN, rupees(offer)
    )
    try:
        spoken = await voices.speak(
            reaction, voice=level, language=language, mood="happy" if worked else "annoyed"
        )
    except SarvamError:
        # The caption is enough
        spoken = b""
    return {
        "said": said,
        "worked": worked,
        "effect": found.moves[move].effect if worked else 0,
        "reaction": reaction,
        "audio": base64.b64encode(spoken).decode() or None,
    }

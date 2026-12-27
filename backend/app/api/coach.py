"""Lets a player say one line again after a call. The score doesn't change."""

import base64
from typing import Annotated, Any

from fastapi import APIRouter, File, Form, HTTPException, UploadFile

from app.api.games import CurrentPlayer
from app.api.tools import Language, count_use, tool_failed
from app.api.uploads import read_audio
from app.game import checkpoints, content, engine, service
from app.game.levels import LEVELS
from app.game.text import OFFER_TOKEN, hide_long_numbers, rupees
from app.sarvam import client, prompts, voices
from app.sarvam.client import SarvamError

router = APIRouter(prefix="/coach", tags=["coach"])


@router.post("/replay")
async def replay(
    player: CurrentPlayer,
    checkpoint: Annotated[str, Form(max_length=64)],
    branch: Annotated[str, Form(min_length=8, max_length=64)],
    text: Annotated[str, Form(max_length=500)] = "",
    audio: Annotated[UploadFile | None, File()] = None,
) -> dict[str, Any]:
    """Plays one moment of a practice call again. The real call and its score stay as they were."""
    data, content_type = await read_audio(audio) if audio else (None, "")
    if data is None and not text.strip():
        raise HTTPException(422, "Please say or type something.")
    try:
        moment = checkpoints.find(checkpoint, player.key)
        attempt, is_new = checkpoints.open_branch(moment, branch, data or text.encode())
    except checkpoints.CheckpointGone as error:
        raise HTTPException(410, "This moment has expired. Play the call again.") from error
    except checkpoints.BranchConflict as error:
        raise HTTPException(409, "Please start another try.") from error
    if attempt.answer:
        return attempt.answer
    if is_new:
        try:
            await count_use("again", player)
        except HTTPException:
            del moment.branches[branch]
            raise
    attempt.tries += 1
    try:
        answer = await service.replay(moment, audio=data, content_type=content_type, text=text)
    except SarvamError as error:
        raise tool_failed(error) from error
    if answer is None:
        raise HTTPException(422, "We couldn't hear that. Please try again.")
    attempt.answer = answer
    return answer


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

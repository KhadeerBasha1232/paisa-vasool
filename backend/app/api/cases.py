"""My Case: help with a real money problem. Cases stay in the browser; nothing is kept here."""

from typing import Annotated, Any

from fastapi import APIRouter, File, Form, HTTPException, UploadFile
from pydantic import BaseModel, Field

from app.api.games import CurrentPlayer
from app.api.tools import Language, count_use, tool_failed
from app.api.uploads import read_audio
from app.game.custom import MAX_AMOUNT, MAX_FACTS, Role, is_amount
from app.game.text import hide_long_numbers
from app.sarvam import cases, client
from app.sarvam.client import SarvamError

router = APIRouter(prefix="/cases", tags=["cases"])

MAX_STORY = 1500


@router.post("/understand")
async def understand(
    player: CurrentPlayer,
    language: Annotated[Language, Form()],
    text: Annotated[str, Form(max_length=MAX_STORY)] = "",
    audio: Annotated[UploadFile | None, File()] = None,
) -> dict[str, Any]:
    """Turns a spoken or typed problem into a form the player can correct."""
    recording = await read_audio(audio) if audio else None
    if not recording and not text.strip():
        raise HTTPException(422, "Please say or type what happened.")
    await count_use("case", player)
    try:
        said = await client.transcribe(*recording, language) if recording else text
        said = hide_long_numbers(" ".join(said.split()))
        if not said:
            raise HTTPException(422, "We couldn't hear that. Please try again.")
        return {"said": said, **await cases.understand(said, language)}
    except cases.NotForUs as error:
        raise HTTPException(409, "We can only help with money conversations.") from error
    except SarvamError as error:
        raise tool_failed(error) from error


Amount = Annotated[int, Field(ge=0, le=MAX_AMOUNT)]


class PlanRequest(BaseModel):
    language: Language
    role: Role
    topic: str = Field(max_length=100)
    offer: Amount
    target: Amount
    facts: list[Annotated[str, Field(min_length=1, max_length=200)]] = Field(max_length=MAX_FACTS)


@router.post("/plan")
async def make_plan(body: PlanRequest, player: CurrentPlayer) -> dict[str, Any]:
    if body.offer == body.target or not (is_amount(body.offer) and is_amount(body.target)):
        raise HTTPException(422, "Please choose two different amounts.")
    await count_use("plan", player)
    case = cases.Case(
        body.role,
        hide_long_numbers(body.topic),
        body.offer,
        body.target,
        [hide_long_numbers(fact) for fact in body.facts],
    )
    try:
        return await cases.plan(case, body.language)
    except SarvamError as error:
        raise tool_failed(error) from error

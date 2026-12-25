"""Tools for real life: check a message, write one, read a bill and hear your own voice."""

import base64
from dataclasses import asdict
from typing import Annotated, Any, Literal

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile
from pydantic import BaseModel, Field
from pymongo.errors import PyMongoError

from app import together, usage
from app.api.games import CurrentPlayer
from app.api.uploads import read_audio, read_picture
from app.db import DatabaseUnavailable
from app.game import bill_check, content, scam_signs
from app.game.sessions import GuestLimitReached, LimitReached, Player
from app.game.text import hide_long_numbers
from app.sarvam import bills, messages, own_voice, scam_check
from app.sarvam.client import SarvamError
from app.tool_limits import Tool, tool_limits

router = APIRouter(prefix="/tools", tags=["tools"])

Language = Literal[
    "en-IN", "hi-IN", "bn-IN", "gu-IN", "kn-IN", "ml-IN", "mr-IN", "od-IN", "pa-IN", "ta-IN", "te-IN"
]
MAX_MESSAGE = 2000


async def count_use(tool: Tool, player: Player) -> None:
    try:
        tool_limits.count(tool, player)
    except GuestLimitReached as error:
        raise HTTPException(403, str(error)) from error
    except LimitReached as error:
        raise HTTPException(429, str(error)) from error
    await usage.record_tool(tool, player)


def tool_failed(error: SarvamError) -> HTTPException:
    return HTTPException(424, "This didn't work right now. Please try again.")


@router.post("/scam-check")
async def check_message(
    player: CurrentPlayer,
    text: Annotated[str, Form(max_length=MAX_MESSAGE)] = "",
    picture: Annotated[UploadFile | None, File()] = None,
) -> dict[str, Any]:
    """Says which warning signs a message has. It never says that a message is safe."""
    message = hide_long_numbers(" ".join(text.split()))
    screenshot = await read_picture(picture) if picture else None
    if not message and not screenshot:
        raise HTTPException(422, "Please add a message or a screenshot.")
    await count_use("scam_check", player)
    try:
        if screenshot:
            chances = await scam_check.read_screenshot(screenshot)
        else:
            chances = await scam_check.read_message(message)
    except SarvamError as error:
        raise tool_failed(error) from error
    signs = scam_signs.found(chances)
    danger = scam_signs.danger(signs)
    return {"danger": danger, "signs": [] if danger == "none" else signs}


@router.post("/message")
async def write_message(
    player: CurrentPlayer,
    language: Annotated[Language, Form()],
    audio: Annotated[UploadFile, File()],
) -> dict[str, str]:
    data, content_type = await read_audio(audio)
    await count_use("message", player)
    try:
        text = await messages.write(data, content_type, language)
    except SarvamError as error:
        raise tool_failed(error) from error
    if not text:
        raise HTTPException(422, "We couldn't hear that. Please try again.")
    return {"text": text}


class Translation(BaseModel):
    text: str = Field(min_length=1, max_length=MAX_MESSAGE)
    source: Language
    target: Language


@router.post("/translate")
async def translate_message(body: Translation, player: CurrentPlayer) -> dict[str, Any]:
    if body.source == body.target:
        raise HTTPException(422, "Please choose another language.")
    await count_use("message", player)
    try:
        text, same_numbers = await messages.translate(
            body.text, source=body.source, target=body.target
        )
    except SarvamError as error:
        raise tool_failed(error) from error
    return {"text": text, "same_numbers": same_numbers}


@router.post("/bill")
async def read_bill(
    player: CurrentPlayer, picture: Annotated[UploadFile, File()]
) -> dict[str, Any]:
    data = await read_picture(picture)
    await count_use("bill", player)
    try:
        bill = await bills.read(data)
    except SarvamError as error:
        if error.status != 422:
            raise tool_failed(error) from error
        bill = None
    if bill is None:
        raise HTTPException(422, "We couldn't find a total in that photo.")
    amount, role = bill
    return {"amount": amount, "role": role}


@router.post("/bill-check")
async def check_bill(
    player: CurrentPlayer, picture: Annotated[UploadFile, File()]
) -> dict[str, Any]:
    """Reads every line of a bill or quote and checks the arithmetic."""
    data = await read_picture(picture)
    await count_use("bill_check", player)
    try:
        bill, seller = await bills.read_lines(data)
    except SarvamError as error:
        if error.status != 422:
            raise tool_failed(error) from error
        bill, seller = bill_check.Bill([]), ""
    if not bill.items:
        raise HTTPException(422, "We couldn't read the lines in that photo.")
    return {"seller": seller, **asdict(bill), "findings": bill_check.check(bill)}


@router.post("/offer")
async def read_offer(
    player: CurrentPlayer, picture: Annotated[UploadFile, File()]
) -> dict[str, float]:
    """Splits a salary offer into certain, uncertain and one-time pay."""
    data = await read_picture(picture)
    await count_use("bill_check", player)
    try:
        offer = await bills.read_offer(data)
    except SarvamError as error:
        if error.status != 422:
            raise tool_failed(error) from error
        offer = None
    if offer is None:
        raise HTTPException(422, "We couldn't find the pay in that photo.")
    return asdict(offer)


class Saving(BaseModel):
    amount: int = Field(ge=together.MIN_AMOUNT, le=together.MAX_AMOUNT)


@router.post("/together", status_code=204)
async def add_to_total(body: Saving, player: CurrentPlayer) -> None:
    """Adds real savings to the shared total, only when the player chooses to."""
    await count_use("together", player)
    try:
        await together.add(body.amount)
    except (DatabaseUnavailable, PyMongoError) as error:
        raise HTTPException(424, "This couldn't be added right now.") from error


@router.get("/together")
async def shared_total() -> dict[str, int] | None:
    return await together.total()


@router.get("/voice")
def permission_line(language: Language) -> dict[str, str]:
    """The line a player reads aloud before their voice can be used."""
    return {"text": own_voice.permission_line(language)}


def _line(
    level: Annotated[str, Form()],
    move: Annotated[str, Form()],
    language: Annotated[Language, Form()],
) -> str:
    if language not in content.available().get(level, ()):
        raise HTTPException(404, "There is no such line.")
    moves = content.load(level, language).get("moves", {})
    if move not in moves:
        raise HTTPException(404, "There is no such line.")
    return moves[move]["better"]


@router.post("/voice")
async def hear_yourself(
    player: CurrentPlayer,
    line: Annotated[str, Depends(_line)],
    language: Annotated[Language, Form()],
    audio: Annotated[UploadFile, File()],
) -> dict[str, str]:
    """Speaks one of our lines in the voice that read the permission line."""
    data, content_type = await read_audio(audio)
    if content_type != "audio/wav":
        raise HTTPException(415, "This recording format isn't supported.")
    await count_use("voice", player)
    try:
        spoken = await own_voice.speak(data, line, language=language)
    except own_voice.NotTheLine as error:
        raise HTTPException(422, "Please read the line exactly as it is written.") from error
    except SarvamError as error:
        raise tool_failed(error) from error
    return {"audio": base64.b64encode(spoken).decode()}

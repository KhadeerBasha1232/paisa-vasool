"""Tools for real life: check a message, write one, read a bill and hear your own voice."""

import base64
from dataclasses import asdict
from typing import Annotated, Any, Literal

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile
from pydantic import BaseModel, Field, TypeAdapter, ValidationError
from pymongo.errors import PyMongoError

from app import steps, together, usage
from app.api.games import CurrentPlayer
from app.api.uploads import read_audio, read_picture
from app.db import DatabaseUnavailable
from app.game import bill_check, bill_rows, content, scam_signs, summary
from app.game.sessions import GuestLimitReached, LimitReached, Player
from app.game.text import hide_long_numbers
from app.sarvam import (
    bills,
    client,
    commitments,
    matching,
    messages,
    own_voice,
    scam_check,
    voices,
)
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
    return {
        "text": text,
        "same_numbers": same_numbers,
        "review": await commitments.review(body.text, text),
    }


class TranslationPair(BaseModel):
    original: str = Field(min_length=1, max_length=MAX_MESSAGE)
    translated: str = Field(min_length=1, max_length=MAX_MESSAGE)


@router.post("/translate-check")
async def check_translation(body: TranslationPair, player: CurrentPlayer) -> dict[str, Any]:
    """Compares the two messages again after the player corrected the translation."""
    await count_use("message", player)
    return await commitments.review(body.original, body.translated)


class SummaryRequest(BaseModel):
    """Only amounts and counts. No names, so nothing says whose money it is."""

    language: Language
    about: summary.WeekFigures | summary.QuoteFigures = Field(discriminator="kind")


@router.post("/summary")
async def speak_summary(body: SummaryRequest, player: CurrentPlayer) -> dict[str, Any]:
    """Reads our own sentences aloud with the player's figures in them. No model writes any."""
    text = summary.write(body.about, body.language)
    await count_use("summary", player)
    with steps.collect() as used:
        steps.note("rules")
        try:
            sound = await voices.speak(text, voice="coach", language=body.language, mood="calm")
        except SarvamError:
            # The words are enough
            sound = b""
    return {"text": text, "audio": base64.b64encode(sound).decode() or None, "steps": used}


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
    player: CurrentPlayer,
    picture: Annotated[UploadFile, File()],
    is_quote: Annotated[bool, Form()] = False,
) -> dict[str, Any]:
    """Reads every line of a bill or quote and checks the arithmetic. A quote also has terms."""
    data = await read_picture(picture)
    await count_use("bill_check", player)
    with steps.collect() as used:
        try:
            read = await bills.read_lines(data, is_quote=is_quote)
        except SarvamError as error:
            if error.status != 422:
                raise tool_failed(error) from error
            read = None
    if read is None or not any(row.kind == "item" for row in read.rows):
        raise HTTPException(422, "We couldn't read the lines in that photo.")
    bill, findings = bill_rows.review(read.rows, read.discount, read.total)
    return {
        "seller": read.seller,
        **asdict(bill),
        "findings": findings,
        "rows": [asdict(row) for row in read.rows],
        "warnings": read.warnings,
        "steps": used,
        **({"terms": read.terms} if read.terms else {}),
    }


MAX_ROWS = 2 * bill_check.MAX_ITEMS
Money = Annotated[float, Field(ge=0, le=100_000_000)]


class ReviewedRow(BaseModel):
    id: str = Field(min_length=1, max_length=20)
    kind: bill_rows.Kind
    name: str = Field(max_length=80)
    amount: Money | None
    quantity: Money | None = None
    rate: Money | None = None
    percent: Money | None = None


class ReviewedBill(BaseModel):
    rows: list[ReviewedRow] = Field(max_length=MAX_ROWS)
    discount: Money = 0
    total: Money | None = None


@router.post("/bill-review")
def review_bill(body: ReviewedBill) -> dict[str, Any]:
    """Checks the arithmetic again after a correction. Nothing is read a second time."""
    rows = [bill_rows.Row(**row.model_dump()) for row in body.rows]
    bill, findings = bill_rows.review(rows, body.discount, body.total)
    return {**asdict(bill), "findings": findings}


class NamedAmount(BaseModel):
    name: str = Field(max_length=80)
    amount: Money | None


_row_list = TypeAdapter(Annotated[list[NamedAmount], Field(min_length=1, max_length=MAX_ROWS)])


@router.post("/bill-correct")
async def correct_bill(
    player: CurrentPlayer,
    language: Annotated[Language, Form()],
    rows: Annotated[str, Form(max_length=20_000)],
    text: Annotated[str, Form(max_length=300)] = "",
    audio: Annotated[UploadFile | None, File()] = None,
) -> dict[str, Any]:
    """Finds the row and amount in a spoken or typed correction. The player confirms it."""
    try:
        listed = _row_list.validate_json(rows)
    except ValidationError as error:
        raise HTTPException(422, "These rows can't be used.") from error
    recording = await read_audio(audio) if audio else None
    if not recording and not text.strip():
        raise HTTPException(422, "Please say or type something.")
    await count_use("bill_fix", player)
    try:
        said = await client.transcribe(*recording, language) if recording else text
        said = hide_long_numbers(" ".join(said.split()))
        if not said:
            raise HTTPException(422, "We couldn't hear that. Please try again.")
        found = await bills.understand_correction(said, [(row.name, row.amount) for row in listed])
    except SarvamError as error:
        raise tool_failed(error) from error
    row, amount = found or (None, None)
    return {"said": said, "row": row, "amount": amount}


Name = Annotated[str, Field(min_length=1, max_length=80)]


class Names(BaseModel):
    first: list[Name] = Field(min_length=1, max_length=bill_check.MAX_ITEMS)
    last: list[Name] = Field(min_length=1, max_length=bill_check.MAX_ITEMS)


@router.post("/match-names")
async def match_names(body: Names, player: CurrentPlayer) -> list[dict[str, str]]:
    """Names that may mean the same thing. Only the names are sent, never the amounts."""
    await count_use("match", player)
    try:
        return await matching.likely_pairs(body.first, body.last)
    except SarvamError as error:
        raise tool_failed(error) from error


class NamesToRead(BaseModel):
    names: list[Name] = Field(min_length=1, max_length=bill_check.MAX_ITEMS)
    language: Language


@router.post("/names-in")
async def names_in(body: NamesToRead, player: CurrentPlayer) -> list[str | None]:
    """The names on a quote in the player's language. The page keeps showing the original too."""
    await count_use("match", player)
    try:
        return await matching.readable(body.names, body.language)
    except SarvamError as error:
        raise tool_failed(error) from error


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

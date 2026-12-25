import asyncio
import base64
import json
import logging
import secrets
from collections.abc import AsyncIterator
from typing import Annotated, Any, Literal

from fastapi import (
    APIRouter,
    Cookie,
    Depends,
    File,
    Form,
    HTTPException,
    Query,
    Request,
    Response,
    UploadFile,
)
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from pymongo.errors import PyMongoError

from app.accounts import service as accounts
from app.api.auth import CurrentUser
from app import recordings, usage
from app.config import settings
from app.db import DatabaseUnavailable
from app.game import calendar, content, custom, engine, service
from app.game.levels import LEVELS, Level, harder
from app.game.reply import LiveReply
from app.game.sessions import GuestLimitReached, LimitReached, Player, Session, store
from app.sarvam.client import SarvamError

logger = logging.getLogger(__name__)

router = APIRouter(tags=["games"])

# About 30 seconds of speech is far below this
MAX_AUDIO_BYTES = 2_000_000
AUDIO_TYPES = {"audio/webm", "video/webm", "audio/mp4", "video/mp4", "audio/ogg", "audio/wav"}


GUEST_COOKIE = "paisa_vasool_guest"


# The home page plays this character's first line to visitors who haven't started a call
SAMPLE_LEVEL = "auto"


class OwnSituation(BaseModel):
    role: custom.Role
    offer: int
    target: int


class NewGame(BaseModel):
    level: str
    language: str
    hard: bool = False
    # Only for the rehearsal level
    own: OwnSituation | None = None


def _level(body: NewGame) -> Level:
    level = LEVELS[body.level]
    if level.kind == "own":
        if body.own is None:
            raise HTTPException(422, "Please fill in both amounts.")
        try:
            return custom.build(body.own.role, body.own.offer, body.own.target)
        except custom.BadAmounts as error:
            raise HTTPException(422, "Please choose two different amounts.") from error
    return harder(level) if body.hard and level.kind == "negotiation" else level


class Finish(BaseModel):
    action: Literal["accept", "hang_up"]


def _text(level_id: str, language: str) -> dict[str, Any]:
    if level_id not in LEVELS or language not in content.available().get(level_id, ()):
        raise HTTPException(404, "This level isn't available in that language yet.")
    return content.load(level_id, language)


def _session(game_id: str) -> Session:
    session = store.get(game_id)
    if session is None:
        raise HTTPException(404, "This call has ended. Please start a new one.")
    return session


CurrentSession = Annotated[Session, Depends(_session)]


def current_player(
    request: Request,
    response: Response,
    user: CurrentUser,
    guest: Annotated[str | None, Cookie(alias=GUEST_COOKIE, max_length=64)] = None,
) -> Player:
    """Members are counted by account and guests by a random cookie."""
    address = f"address:{request.client.host if request.client else 'unknown'}"
    if user:
        return Player(f"member:{user['_id']}", address, member=True)
    if not guest:
        guest = secrets.token_urlsafe(16)
        response.set_cookie(
            GUEST_COOKIE,
            guest,
            max_age=30 * 24 * 60 * 60,
            httponly=True,
            samesite="lax",
            secure=request.url.scheme == "https",
        )
    return Player(f"guest:{guest}", address, member=False)


CurrentPlayer = Annotated[Player, Depends(current_player)]


async def _save(session: Session, response: dict[str, Any]) -> dict[str, Any]:
    """Adds a finished game to the player's account, once. Guests aren't saved."""
    result = response["result"]
    if result and session.score is None:
        keep = ("gained", "percent", "stars", "turns", "hard")
        session.score = {key: result[key] for key in keep}
    if session.score and session.user_id and not session.saved:
        session.saved = True
        try:
            new_badges = await accounts.save_game(
                session.user_id, session.level.id, session.language, session.score
            )
            if result:
                result["new_badges"] = new_badges
        except (DatabaseUnavailable, PyMongoError):
            session.saved = False
            logger.warning("A finished game couldn't be saved")
    return response


@router.get("/levels")
def levels(language: str) -> list[dict[str, Any]]:
    """Every level that is written in this language, in playing order."""
    featured = calendar.scam_of_the_week(calendar.today())
    return [
        {
            **content.card(level.id, language),
            "kind": level.kind,
            "stake": level.possible_gain,
            "is_duo": level.partner is not None,
            "featured": level.id == featured,
        }
        for level in LEVELS.values()
        if language in content.available().get(level.id, ())
    ]


@router.get("/sample")
def sample(language: str) -> dict[str, str]:
    """One spoken line for the home page. It is recorded once per language, then reused."""
    text = _text(SAMPLE_LEVEL, language)
    return {
        "text": text["lines"]["opening"],
        "audio_url": content.audio_url(SAMPLE_LEVEL, language, "opening"),
    }


@router.get("/levels/{level_id}")
def briefing(level_id: str, language: str) -> dict[str, Any]:
    text = _text(level_id, language)
    level = LEVELS[level_id]
    return {
        "id": level.id,
        "kind": level.kind,
        "opening": level.opening,
        "possible": level.possible_gain,
        "max_patience": level.patience,
        "partner": text.get("partner"),
        **{key: text[key] for key in ("name", "character", "title", "situation", "goal", "facts")},
    }


@router.get("/limits")
def limits(player: CurrentPlayer, level: str = "") -> dict[str, int]:
    if level in LEVELS and LEVELS[level].kind == "scam":
        player = player.for_scam_calls()
    return {"calls_left": store.calls_left(player), "member_calls": settings.games_per_member}


@router.get("/lines/{level_id}/{language}/{key}")
async def line(level_id: str, language: str, key: str) -> Response:
    """A line that never changes. It is recorded the first time anyone needs it."""
    _text(level_id, language)
    try:
        # Without this, anyone could spend credits by asking for every line in every language
        is_sample = level_id == SAMPLE_LEVEL and key == "opening"
        may_record = is_sample or store.is_being_played(level_id, language)
        audio = await recordings.get(level_id, language, key, may_record=may_record)
    except KeyError as error:
        raise HTTPException(404, "There is no such line.") from error
    except (SarvamError, recordings.NotRecorded) as error:
        raise HTTPException(424, "This line can't be played right now.") from error
    # The address changes when the text does, so browsers can keep it
    headers = {"Cache-Control": "public, max-age=31536000, immutable"}
    return Response(audio, media_type="audio/mpeg", headers=headers)


@router.post("/games", status_code=201)
async def start_game(body: NewGame, player: CurrentPlayer, user: CurrentUser) -> dict[str, Any]:
    text = _text(body.level, body.language)
    if LEVELS[body.level].kind == "scam":
        player = player.for_scam_calls()
    opening = text["lines"]["opening"]
    try:
        session = store.create(_level(body), body.language, opening, player)
    except GuestLimitReached as error:
        raise HTTPException(403, str(error)) from error
    except LimitReached as error:
        raise HTTPException(429, str(error)) from error
    session.user_id = user["_id"] if user else None
    await usage.record(player)
    return {
        "id": session.id,
        "state": service.state_view(session),
        "reply": {
            "text": opening,
            "audio_url": content.audio_url(body.level, body.language, "opening"),
            "speaker": "main",
        },
        "fillers": service.fillers(session),
        "streams": settings.stream_voice,
    }


@router.post("/games/{game_id}/turns")
async def play_turn(
    session: CurrentSession,
    turn_id: Annotated[str, Form(min_length=8, max_length=64)],
    text: Annotated[str, Form(max_length=500)] = "",
    audio: Annotated[UploadFile | None, File()] = None,
) -> dict[str, Any]:
    data, content_type = None, ""
    if audio is not None:
        content_type = (audio.content_type or "").split(";")[0].strip().lower()
        if content_type not in AUDIO_TYPES:
            raise HTTPException(415, "This recording format isn't supported.")
        data = await audio.read(MAX_AUDIO_BYTES + 1)
        if len(data) > MAX_AUDIO_BYTES:
            raise HTTPException(413, "That recording is too long.")
    try:
        response = await service.play_turn(
            session, turn_id, audio=data, content_type=content_type, text=text
        )
        return await _save(session, response)
    except engine.InvalidAction as error:
        raise HTTPException(409, str(error)) from error
    except LimitReached as error:
        raise HTTPException(429, str(error)) from error
    except SarvamError as error:
        raise HTTPException(424, "The line is bad right now. Please say that again.") from error


async def _reply(session: Session, turn_id: str) -> LiveReply:
    reply = await service.reply_to(session, turn_id)
    if reply is None:
        raise HTTPException(409, "There is no reply to wait for.")
    return reply


@router.get("/games/{game_id}/reply")
async def live_reply(
    session: CurrentSession, turn: Annotated[str, Query(max_length=64)] = ""
) -> dict[str, Any]:
    """Waits for the reply to a turn. It can be asked for while the turn is still being sent."""
    reply = await _reply(session, turn)
    try:
        await reply.wait()
    except asyncio.CancelledError:
        if not (reply.task and reply.task.cancelled()):
            raise
        # The player ended the call before the reply was ready
        raise HTTPException(409, "The conversation is over.") from None
    return {
        "text": reply.text,
        "speaker": reply.speaker,
        "audio": base64.b64encode(reply.audio).decode() or None,
    }


@router.get("/games/{game_id}/reply/stream")
async def streamed_reply(
    session: CurrentSession, turn: Annotated[str, Query(max_length=64)] = ""
) -> StreamingResponse:
    """The same reply as lines of JSON: the caption, then the voice as it is made."""
    reply = await _reply(session, turn)

    async def lines() -> AsyncIterator[str]:
        async for part in reply.follow():
            sound = {
                key: base64.b64encode(value).decode() if isinstance(value, bytes) else value
                for key, value in part.items()
            }
            yield json.dumps(sound, ensure_ascii=False) + "\n"

    headers = {"Cache-Control": "no-store", "X-Accel-Buffering": "no"}
    return StreamingResponse(lines(), media_type="application/x-ndjson", headers=headers)


@router.post("/games/{game_id}/hint")
async def hint(session: CurrentSession) -> dict[str, Any]:
    """Suggests a line to say. Each hint lowers the final percentage."""
    try:
        return await service.hint(session)
    except engine.InvalidAction as error:
        raise HTTPException(409, str(error)) from error


@router.post("/games/{game_id}/finish")
async def finish(body: Finish, session: CurrentSession) -> dict[str, Any]:
    try:
        return await _save(session, await service.finish(session, body.action))
    except engine.InvalidAction as error:
        raise HTTPException(409, str(error)) from error


@router.post("/games/{game_id}/claim", status_code=204)
async def claim(session: CurrentSession, user: CurrentUser) -> None:
    """Adds a guest's finished game to the account they just opened."""
    if user is None:
        raise HTTPException(401, "Please log in first.")
    if session.score is None or session.user_id:
        raise HTTPException(409, "This score can't be claimed.")
    session.user_id = user["_id"]
    await _save(session, {"result": None})

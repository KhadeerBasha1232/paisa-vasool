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
from pydantic import BaseModel, Field
from pymongo.errors import PyMongoError

from app.accounts import service as accounts
from app.api.auth import CurrentUser
from app.api.uploads import read_audio
from app import recordings, usage
from app.config import settings
from app.db import DatabaseUnavailable
from app.game import calendar, content, custom, engine, rooms, service
from app.game.levels import LEVELS, Level, harder
from app.game.reply import LiveReply
from app.game.sessions import GuestLimitReached, LimitReached, Player, Session, store
from app.sarvam import moderation
from app.sarvam.client import SarvamError

logger = logging.getLogger(__name__)

router = APIRouter(tags=["games"])


GUEST_COOKIE = "paisa_vasool_guest"
JUDGE_COOKIE = "paisa_vasool_judge"
MIN_JUDGE_CODE = 12


# The home page plays this character's first line to visitors who haven't started a call
SAMPLE_LEVEL = "auto"
# Lines of the one-minute rounds and the 60-second demo. Not levels, but recorded in the same way.
# Each has a dozen lines or fewer, so anyone may ask for them and it still costs very little
QUICK = "quick"
REPAIR_DEMO = "repair_demo"
EMI_TRAP = "emi_trap"
PASSPORT = "passport"
CANCEL_TRAP = "cancel_trap"
# Lines to say in a shop, a seller who can't stand silence, and prices to catch by ear
POCKET = "pocket"
QUIET = "quiet"
PRICES = "prices"
OPEN_LINES = (
    QUICK,
    REPAIR_DEMO,
    EMI_TRAP,
    PASSPORT,
    CANCEL_TRAP,
    POCKET,
    QUIET,
    PRICES,
)

# The player and the character can speak different languages. Only pairs that have been tried
MIXED_LEVELS = ("landlord",)
MIXED_PAIRS = (("te-IN", "hi-IN"), ("hi-IN", "te-IN"))


class OwnFact(BaseModel):
    text: str = Field(min_length=1, max_length=200)
    line: str = Field(default="", max_length=300)


class OwnSituation(BaseModel):
    role: custom.Role
    offer: int
    target: int
    # From My Case: what it is about, and the facts that become the good moves
    topic: str = Field(default="", max_length=100)
    facts: list[OwnFact] = Field(default_factory=list, max_length=custom.MAX_FACTS)
    # From a challenge that a friend made
    temper: custom.Temper | None = None
    excuses: list[Annotated[str, Field(max_length=120)]] = Field(
        default_factory=list, max_length=custom.MAX_EXCUSES
    )


class NewGame(BaseModel):
    level: str
    language: str
    hard: bool = False
    # How the last call with this character went, kept on the player's device
    met: Literal["won", "lost"] | None = None
    # Only in a party room
    room: str = Field(default="", max_length=12)
    room_player: str = Field(default="", max_length=64)
    # What the player speaks, when the character speaks another language
    player_language: str = Field(default="", max_length=5)
    # Only for the rehearsal level
    own: OwnSituation | None = None


def _level(body: NewGame) -> Level:
    level = LEVELS[body.level]
    if level.kind == "own":
        if body.own is None:
            raise HTTPException(422, "Please fill in both amounts.")
        try:
            own = custom.build(body.own.role, body.own.offer, body.own.target)
        except custom.BadAmounts as error:
            raise HTTPException(422, "Please choose two different amounts.") from error
        if body.own.temper:
            return custom.with_character(
                own, body.own.topic, body.own.temper, body.own.excuses
            )
        facts = [custom.CaseFact(fact.text, fact.line) for fact in body.own.facts]
        return custom.with_facts(own, body.own.topic, facts)
    return harder(level) if body.hard and level.kind == "negotiation" else level


class HintRequest(BaseModel):
    """The same ID asks for the same hint again."""

    request_id: str = Field(default="", max_length=64)
    coach_language: Literal[
        "hi-IN",
        "en-IN",
        "bn-IN",
        "gu-IN",
        "kn-IN",
        "ml-IN",
        "mr-IN",
        "od-IN",
        "pa-IN",
        "ta-IN",
        "te-IN",
    ] | None = None
    spoken: bool = False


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


def _is_judge(code: str | None) -> bool:
    """Compared with the current setting each time, so changing the code ends old links."""
    secret = settings.judge_code
    return (
        code is not None
        and len(secret) >= MIN_JUDGE_CODE
        and secrets.compare_digest(code.encode(), secret.encode())
    )


def current_player(
    request: Request,
    response: Response,
    user: CurrentUser,
    guest: Annotated[str | None, Cookie(alias=GUEST_COOKIE, max_length=64)] = None,
    judge: Annotated[str | None, Cookie(alias=JUDGE_COOKIE, max_length=128)] = None,
) -> Player:
    """Members are counted by account and guests by a random cookie."""
    address = f"address:{request.client.host if request.client else 'unknown'}"
    is_judge = _is_judge(judge)
    if user:
        return Player(f"member:{user['_id']}", address, member=True, judge=is_judge)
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
    return Player(f"guest:{guest}", address, member=False, judge=is_judge)


CurrentPlayer = Annotated[Player, Depends(current_player)]


class JudgeCode(BaseModel):
    code: str = Field(max_length=128)


@router.post("/judge", status_code=204)
def open_as_judge(body: JudgeCode, request: Request, response: Response) -> None:
    """Gives this browser the judges' own daily allowance."""
    if not _is_judge(body.code):
        raise HTTPException(404, "This judge link isn't valid.")
    response.set_cookie(
        JUDGE_COOKIE,
        body.code,
        max_age=30 * 24 * 60 * 60,
        httponly=True,
        samesite="lax",
        secure=request.url.scheme == "https",
    )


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
def limits(player: CurrentPlayer, level: str = "") -> dict[str, int | bool]:
    if level in LEVELS and LEVELS[level].kind == "scam":
        player = player.for_scam_calls()
    return {
        "calls_left": store.calls_left(player),
        "member_calls": settings.games_per_member,
        "judge": player.judge,
    }


@router.get("/lines/{level_id}/{language}/{key}")
async def line(level_id: str, language: str, key: str) -> Response:
    """A line that never changes. It is recorded the first time anyone needs it."""
    is_open = level_id in OPEN_LINES
    if not is_open or language not in content.available().get(level_id, ()):
        _text(level_id, language)
    try:
        # Without this, anyone could spend credits by asking for every line in every language
        is_sample = level_id == SAMPLE_LEVEL and key == "opening"
        may_record = is_sample or is_open or store.is_being_played(level_id, language)
        audio = await recordings.get(level_id, language, key, may_record=may_record)
    except KeyError as error:
        raise HTTPException(404, "There is no such line.") from error
    except (SarvamError, recordings.NotRecorded) as error:
        raise HTTPException(424, "This line can't be played right now.") from error
    # The address changes when the text does, so browsers can keep it
    headers = {"Cache-Control": "public, max-age=31536000, immutable"}
    return Response(audio, media_type="audio/mpeg", headers=headers)


def _room_guest(body: NewGame) -> rooms.Guest | None:
    """The player's place in a party room. One call each, and only while the round runs."""
    if not body.room:
        return None
    room = rooms.store.get(body.room)
    guest = room.guests.get(body.room_player) if room else None
    if not room or not guest or guest.session or room.stage != "playing":
        raise HTTPException(409, "This room isn't playing right now.")
    if (body.level, body.language, body.hard) != (room.level, room.language, False):
        raise HTTPException(422, "This call doesn't match the room.")
    return guest


async def _check_challenge(own: OwnSituation) -> None:
    try:
        allowed = await moderation.is_challenge_allowed(own.topic, own.excuses)
    except SarvamError as error:
        raise HTTPException(424, "This challenge can't be checked right now.") from error
    if not allowed:
        raise HTTPException(422, "This challenge has words that aren't allowed here.")


@router.post("/games", status_code=201)
async def start_game(body: NewGame, player: CurrentPlayer, user: CurrentUser) -> dict[str, Any]:
    text = _text(body.level, body.language)
    if LEVELS[body.level].kind == "scam":
        player = player.for_scam_calls()
    opening = text["lines"]["opening"]
    guest = _room_guest(body)
    level = _level(body)
    is_mixed = body.player_language not in ("", body.language)
    if is_mixed and (
        level.id not in MIXED_LEVELS
        or guest
        or (body.player_language, body.language) not in MIXED_PAIRS
    ):
        raise HTTPException(422, "These two languages can't be mixed here yet.")
    if body.own and body.own.temper:
        await _check_challenge(body.own)
    try:
        session = store.create(
            level,
            body.language,
            opening,
            player,
            in_room=guest is not None,
            player_language=body.player_language,
        )
    except GuestLimitReached as error:
        raise HTTPException(403, str(error)) from error
    except LimitReached as error:
        raise HTTPException(429, str(error)) from error
    session.user_id = user["_id"] if user else None
    session.met = body.met
    if guest:
        guest.session = session
    else:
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
        data, content_type = await read_audio(audio)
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
        "steps": reply.steps,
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
async def hint(session: CurrentSession, body: HintRequest | None = None) -> dict[str, Any]:
    """Suggests a line to say. Each hint lowers the final percentage, and a repeat is free."""
    body = body or HintRequest()
    try:
        return await service.hint(
            session, body.request_id, body.coach_language or "", spoken=body.spoken
        )
    except engine.InvalidAction as error:
        raise HTTPException(409, str(error)) from error


@router.post("/games/{game_id}/practise")
async def practise(
    session: CurrentSession,
    text: Annotated[str, Form(max_length=500)] = "",
    audio: Annotated[UploadFile | None, File()] = None,
) -> dict[str, Any]:
    """Tries the suggested line in private, before saying it on the call."""
    data, content_type = await read_audio(audio) if audio else (None, "")
    try:
        answer = await service.practise(session, audio=data, content_type=content_type, text=text)
    except engine.InvalidAction as error:
        raise HTTPException(409, str(error)) from error
    except LimitReached as error:
        raise HTTPException(429, str(error)) from error
    except SarvamError as error:
        raise HTTPException(424, "The line is bad right now. Please say that again.") from error
    if answer["worked"] is None:
        raise HTTPException(422, "We couldn't hear that. Please try again.")
    return answer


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

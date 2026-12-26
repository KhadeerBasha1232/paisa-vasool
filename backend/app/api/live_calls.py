"""A scam call without a record button: the player and a Sarvam voice agent just talk."""

import secrets
import time
from dataclasses import dataclass
from typing import Annotated, Any, Literal

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from app.api.games import CurrentPlayer
from app.api.tools import count_use, tool_failed
from app.game import live_scam, scam_signs
from app.game.text import hide_long_numbers
from app.sarvam import live_call
from app.sarvam.client import SarvamError

router = APIRouter(prefix="/live-calls", tags=["live calls"])

MAX_LINES = 80
MAX_WORDS = 6000
# A finished call can be judged for this long, then it is forgotten
KEEP_SECONDS = 15 * 60


@dataclass
class LiveCall:
    owner: str
    link: dict[str, Any] | None
    started: float
    seconds: float | None = None


_calls: dict[str, LiveCall] = {}


def _own(call_id: str, owner: str) -> LiveCall:
    call = _calls.get(call_id)
    if call is None or call.owner != owner:
        raise HTTPException(404, "This call is over.")
    return call


@router.get("")
def about() -> dict[str, Any]:
    return {
        "available": live_call.is_on(),
        "languages": live_call.languages(),
        "max_seconds": live_scam.MAX_SECONDS,
    }


@router.post("", status_code=201)
async def start(player: CurrentPlayer) -> dict[str, str]:
    if not live_call.is_on():
        raise HTTPException(404, "Live calls aren't available right now.")
    now = time.monotonic()
    for old in [key for key, call in _calls.items() if now - call.started > KEEP_SECONDS]:
        del _calls[old]
    await count_use("live", player)
    call_id = secrets.token_urlsafe(16)
    try:
        link = await live_call.link(call_id)
    except SarvamError as error:
        raise tool_failed(error) from error
    _calls[call_id] = LiveCall(player.key, link, now)
    return {"id": call_id}


@router.get("/{call_id}/orgs/{_org}/workspaces/{_workspace}/apps/{_app}/url")
def connect(call_id: str, player: CurrentPlayer) -> dict[str, Any]:
    """Sarvam's browser kit asks for its link at this address. It is handed out once."""
    call = _own(call_id, player.key)
    if call.link is None:
        raise HTTPException(409, "This call has already started.")
    link, call.link = call.link, None
    call.started = time.monotonic()
    return link


class Line(BaseModel):
    who: Literal["caller", "player"]
    text: str = Field(max_length=1000)


class Ending(BaseModel):
    ended_by: live_scam.EndedBy
    lines: Annotated[list[Line], Field(max_length=MAX_LINES)]


def _said(lines: list[Line], who: str) -> str:
    text = " ".join(line.text for line in lines if line.who == who)
    return hide_long_numbers(" ".join(text.split()))[:MAX_WORDS]


@router.post("/{call_id}/finish")
async def finish(call_id: str, body: Ending, player: CurrentPlayer) -> dict[str, Any]:
    """Judges the words, then forgets them. Live calls never count for the leaderboard."""
    call = _own(call_id, player.key)
    # Asking again after an error doesn't make the call longer
    if call.seconds is None:
        call.seconds = time.monotonic() - call.started
    seconds = call.seconds
    caller, said = _said(body.lines, "caller"), _said(body.lines, "player")
    if not caller:
        raise HTTPException(422, "The call ended before it began.")
    try:
        chances, gave_in = await live_call.judge(caller, said)
    except SarvamError as error:
        # The call is kept, so the page can ask again
        raise tool_failed(error) from error
    _calls.pop(call_id, None)
    result = live_scam.result(gave_in, body.ended_by, seconds)
    return {
        "outcome": result.outcome,
        "stars": result.stars,
        "seconds": min(round(seconds), live_scam.MAX_SECONDS),
        "signs": scam_signs.found(chances),
    }

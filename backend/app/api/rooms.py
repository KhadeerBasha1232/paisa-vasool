"""Party rooms. The big screen and the phones ask for the room's state every few seconds."""

import re
from typing import Annotated, Any

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from app.api.games import CurrentPlayer
from app.api.tools import Language, count_use
from app.game import content, engine, rooms
from app.game.levels import LEVELS
from app.sarvam import moderation
from app.sarvam.client import SarvamError

router = APIRouter(prefix="/rooms", tags=["rooms"])


class NewRoom(BaseModel):
    level: str
    language: Language


class Joining(BaseModel):
    name: str = Field(min_length=1, max_length=20)


class Starting(BaseModel):
    host: str = Field(max_length=64)


def _room(code: str) -> rooms.Room:
    room = rooms.store.get(code)
    if room is None:
        raise HTTPException(404, "There is no room with this code.")
    return room


CurrentRoom = Annotated[rooms.Room, Depends(_room)]


@router.post("", status_code=201)
async def open_room(body: NewRoom, player: CurrentPlayer) -> dict[str, str]:
    level = LEVELS.get(body.level)
    if not level or level.kind != "negotiation" or level.partner:
        raise HTTPException(422, "This character can't host a room.")
    if body.language not in content.available().get(body.level, ()):
        raise HTTPException(404, "This level isn't available in that language yet.")
    await count_use("room", player)
    try:
        room = rooms.store.open(body.level, body.language)
    except engine.InvalidAction as error:
        raise HTTPException(429, str(error)) from error
    return {"code": room.code, "host": room.host}


@router.get("/{code}")
def see_room(room: CurrentRoom) -> dict[str, Any]:
    return room.view()


@router.post("/{code}/join")
async def join_room(body: Joining, room: CurrentRoom) -> dict[str, str]:
    name = " ".join(re.sub(r"[^\w\u0300-\u0fff .'-]", "", body.name).split())
    if not name:
        raise HTTPException(422, "Please choose a different name.")
    try:
        allowed = await moderation.is_name_allowed(name)
    except SarvamError:
        # The party goes on without the check, under a name we chose
        name, allowed = f"Player {len(room.guests) + 1}", True
    if not allowed:
        raise HTTPException(422, "Please choose a different name.")
    try:
        return {"player": rooms.join(room, name)}
    except engine.InvalidAction as error:
        raise HTTPException(409, str(error)) from error


@router.post("/{code}/start")
def start_room(body: Starting, room: CurrentRoom) -> dict[str, Any]:
    try:
        rooms.start(room, body.host)
    except engine.InvalidAction as error:
        raise HTTPException(409, str(error)) from error
    return room.view()

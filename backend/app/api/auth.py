import time
from collections import defaultdict, deque
from typing import Annotated, Any

from fastapi import APIRouter, Cookie, Depends, HTTPException, Request, Response
from pydantic import BaseModel, Field
from pymongo.errors import PyMongoError

from app.accounts import service
from app.db import DatabaseUnavailable
from app.sarvam.client import SarvamError

router = APIRouter(prefix="/auth", tags=["accounts"])

COOKIE = "paisa_vasool_login"
ATTEMPTS, WINDOW_SECONDS = 10, 10 * 60

_attempts: defaultdict[str, deque[float]] = defaultdict(deque)


class Credentials(BaseModel):
    username: str = Field(max_length=80)
    password: str = Field(max_length=200)


def limit_attempts(request: Request) -> None:
    """Slows down password guessing and mass sign-ups from one address."""
    now = time.monotonic()
    for address in [a for a, times in _attempts.items() if now - times[-1] > WINDOW_SECONDS]:
        del _attempts[address]
    recent = _attempts[request.client.host if request.client else "unknown"]
    while recent and now - recent[0] > WINDOW_SECONDS:
        recent.popleft()
    if len(recent) >= ATTEMPTS:
        raise HTTPException(429, "Too many tries. Please wait a few minutes.")
    recent.append(now)


async def current_user(
    token: Annotated[str | None, Cookie(alias=COOKIE)] = None,
) -> dict[str, Any] | None:
    """The logged-in player, or None for a guest. A database problem never blocks a guest."""
    if not token:
        return None
    try:
        return await service.user_for_token(token)
    except (DatabaseUnavailable, PyMongoError):
        return None


CurrentUser = Annotated[dict[str, Any] | None, Depends(current_user)]


def _accounts_down(error: Exception) -> HTTPException:
    return HTTPException(424, "Accounts aren't available right now. You can still play as a guest.")


async def _open_login(user: dict[str, Any], request: Request, response: Response) -> dict[str, Any]:
    response.set_cookie(
        COOKIE,
        await service.start_login(user),
        max_age=service.LOGIN_DAYS * 24 * 60 * 60,
        httponly=True,
        samesite="lax",
        secure=request.url.scheme == "https",
    )
    return service.public_view(user)


@router.post("/signup", status_code=201, dependencies=[Depends(limit_attempts)])
async def sign_up(body: Credentials, request: Request, response: Response) -> dict[str, Any]:
    try:
        user = await service.sign_up(body.username, body.password)
        return await _open_login(user, request, response)
    except service.InvalidDetails as error:
        raise HTTPException(422, str(error)) from error
    except service.NameTaken as error:
        raise HTTPException(409, "That username is taken.") from error
    except (DatabaseUnavailable, PyMongoError, SarvamError) as error:
        raise _accounts_down(error) from error


@router.post("/login", dependencies=[Depends(limit_attempts)])
async def log_in(body: Credentials, request: Request, response: Response) -> dict[str, Any]:
    try:
        user = await service.log_in(body.username, body.password)
        return await _open_login(user, request, response)
    except service.WrongLogin as error:
        raise HTTPException(401, "The username or password is wrong.") from error
    except (DatabaseUnavailable, PyMongoError) as error:
        raise _accounts_down(error) from error


@router.post("/logout", status_code=204)
async def log_out(
    response: Response, token: Annotated[str | None, Cookie(alias=COOKIE)] = None
) -> None:
    response.delete_cookie(COOKIE)
    if token:
        try:
            await service.end_login(token)
        except (DatabaseUnavailable, PyMongoError):
            pass


@router.get("/me")
def me(user: CurrentUser) -> dict[str, Any]:
    return {"user": service.public_view(user) if user else None}

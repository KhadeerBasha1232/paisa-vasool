from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from app import db, usage
from app.api import (
    auth,
    cases,
    coach,
    everyday,
    games,
    health,
    help,
    leaderboard,
    live_calls,
    rooms,
    tools,
)
from app.config import FRONTEND_DIST
from app.game.content import AUDIO_DIR
from app.sarvam import client


@asynccontextmanager
async def lifespan(_: FastAPI):
    await db.connect()
    await usage.restore()
    yield
    await db.close()
    await client.close()


app = FastAPI(title="Paisa Vasool", lifespan=lifespan)

app.include_router(health.router, prefix="/api")
app.include_router(auth.router, prefix="/api")
app.include_router(games.router, prefix="/api")
app.include_router(cases.router, prefix="/api")
app.include_router(coach.router, prefix="/api")
app.include_router(everyday.router, prefix="/api")
app.include_router(help.router, prefix="/api")
app.include_router(leaderboard.router, prefix="/api")
app.include_router(live_calls.router, prefix="/api")
app.include_router(rooms.router, prefix="/api")
app.include_router(tools.router, prefix="/api")
app.mount("/api/audio", StaticFiles(directory=AUDIO_DIR, check_dir=False), name="audio")


@app.get("/{path:path}", include_in_schema=False)
def website(path: str) -> FileResponse:
    """Serves the built website. Page addresses all open index.html."""
    if path == "api" or path.startswith("api/"):
        raise HTTPException(404, "Not found.")
    file = (FRONTEND_DIST / path).resolve()
    if path and file.is_file() and file.is_relative_to(FRONTEND_DIST):
        return FileResponse(file)
    index = FRONTEND_DIST / "index.html"
    if not index.is_file():
        raise HTTPException(404, "The website hasn't been built. Run npm run build.")
    return FileResponse(index, headers={"Cache-Control": "no-cache"})

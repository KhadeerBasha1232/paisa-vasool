"""Runs a call: joins the rules, the written lines and the Sarvam models together."""

import asyncio
import logging
import random
from typing import Any

from app.game import content, engine
from app.game.sessions import MAX_REQUESTS_PER_GAME, LimitReached, Session
from app.game.text import OFFER_TOKEN, finish_reply, hide_long_numbers, rupees, sounds_final
from app.sarvam import client, prompts, voices

logger = logging.getLogger(__name__)

MAX_PLAYER_CHARACTERS = 500
# A second try takes about half a second and usually beats repeating a written line
REPLY_ATTEMPTS = 2
# Words that speech to text should listen for
KEYTERMS = ("deposit", "agreement", "wear and tear", "move-in photos", "bill")

_MOODS: dict[engine.Event, voices.Mood] = {
    "opening": "warm",
    "improved": "hurt",
    "stalled": "annoyed",
    "refused": "angry",
    "offended": "angry",
    "repeat_please": "warm",
    "final_offer": "annoyed",
    "deal": "happy",
    "walked_away": "angry",
    "hung_up": "annoyed",
}
# These events play a line recorded in advance, so they are instant
_PREPARED: tuple[engine.Event, ...] = ("repeat_please", "deal", "walked_away")


def state_view(session: Session) -> dict[str, Any]:
    state = session.state
    return {
        "offer": state.offer,
        "patience": state.patience,
        "max_patience": session.level.patience,
        "turn": state.turn,
        "max_turns": session.level.max_turns,
        "status": state.status,
        "event": state.event,
        "mood": _MOODS[state.event],
    }


def result_view(session: Session) -> dict[str, Any]:
    level, state = session.level, session.state
    moves = content.load(level.id, session.language)["moves"]
    score = engine.percent(state, level)
    return {
        "outcome": state.event,
        "opening": level.opening,
        "final": state.offer,
        "gained": engine.gained(state, level),
        "possible": level.possible_gain,
        "percent": score,
        "stars": engine.stars(score),
        "used": [
            {
                "id": move,
                "label": moves[move]["label"],
                "effect": level.moves[move].effect,
                "quote": session.quotes.get(move, ""),
            }
            for move in state.used
        ],
        "missed": [
            {"id": move, **moves[move], "effect": level.moves[move].effect}
            for move in level.moves
            if move not in state.used
        ],
    }


def _finish(session: Session) -> dict[str, Any]:
    result = result_view(session)
    session.forget_conversation()
    return result


async def _live_reply(session: Session, transcript: str) -> dict[str, Any]:
    """Writes and speaks the reply. Falls back to written lines, then to captions only."""
    level, state = session.level, session.state
    text = None
    try:
        for _ in range(REPLY_ATTEMPTS):
            raw = await prompts.write_reply(
                level, state, session.language, session.history, transcript
            )
            text = finish_reply(raw, state.offer, must_name_offer=state.event != "stalled")
            if text and state.event != "final_offer" and sounds_final(text):
                text = None
            if text:
                break
            logger.warning("A reply for %s failed its checks", state.event)
    except client.SarvamError:
        pass
    if text is None:
        lines = content.load(level.id, session.language)["fallback"]
        text = lines[state.event].replace(OFFER_TOKEN, rupees(state.offer))

    session.history += [
        ("player", transcript),
        ("character", text.replace(rupees(state.offer), OFFER_TOKEN)),
    ]
    session.last_line = text
    try:
        audio = await voices.speak_live(
            text, level_id=level.id, language=session.language, mood=_MOODS[state.event]
        )
    except client.SarvamError:
        audio = b""
    return {"text": text, "audio": audio}


def _prepared_reply(session: Session) -> dict[str, Any]:
    event = session.state.event
    line = content.load(session.level.id, session.language)["lines"][event]
    return {
        "text": line,
        "audio_url": content.audio_url(session.level.id, session.language, event),
    }


async def _hear(session: Session, audio: bytes | None, content_type: str, text: str) -> str:
    if audio is not None:
        text = await client.transcribe(audio, content_type, session.language, KEYTERMS)
    return hide_long_numbers(" ".join(text.split())[:MAX_PLAYER_CHARACTERS])


async def play_turn(
    session: Session, turn_id: str, *, audio: bytes | None, content_type: str, text: str
) -> dict[str, Any]:
    """Applies one player turn. The new offer is returned at once; the live reply follows."""
    async with session.lock:
        # The same turn sent again after a dropped connection must not count twice
        if turn_id == session.last_turn_id and session.last_response:
            return session.last_response
        if session.state.status != "active":
            raise engine.InvalidAction("The conversation is over.")
        if session.requests >= MAX_REQUESTS_PER_GAME:
            raise LimitReached("This call has gone on too long. Please start a new one.")
        session.requests += 1

        # The reply to the previous turn has to be in the history first
        if session.reply:
            await asyncio.shield(session.reply)

        transcript = await _hear(session, audio, content_type, text)
        label = engine.UNCLEAR
        if transcript:
            label = await prompts.label_turn(
                session.level, session.state, session.last_line, transcript
            )
        session.state = engine.apply_turn(session.state, session.level, label)
        for move in session.state.fresh:
            session.quotes[move] = transcript

        moves = content.load(session.level.id, session.language)["moves"]
        response: dict[str, Any] = {
            "transcript": transcript,
            "state": state_view(session),
            "good_moves": [
                {"id": m, "label": moves[m]["label"], "effect": session.level.moves[m].effect}
                for m in session.state.fresh
            ],
            "reply": None,
            "result": None,
        }
        session.reply = None
        if session.state.event in _PREPARED:
            response["reply"] = _prepared_reply(session)
        else:
            session.reply = asyncio.create_task(_live_reply(session, transcript))
        if session.state.over:
            response["result"] = _finish(session)

        session.last_turn_id = turn_id
        session.last_response = response
        return response


async def finish(session: Session, action: str) -> dict[str, Any]:
    """Ends the call with a button: accept the offer, or hang up."""
    async with session.lock:
        if session.state.over:
            # A repeated tap gets the same answer
            if session.last_response:
                return session.last_response
            raise engine.InvalidAction("The conversation is over.")
        if session.reply:
            session.reply.cancel()
            session.reply = None
        change = engine.accept if action == "accept" else engine.hang_up
        session.state = change(session.state)
        response = {
            "state": state_view(session),
            "reply": _prepared_reply(session) if action == "accept" else None,
            "result": _finish(session),
        }
        session.last_response = response
        return response


def fillers(session: Session) -> list[str]:
    """Short sounds the character makes while the real reply loads."""
    count = len(content.load(session.level.id, session.language)["fillers"])
    urls = [
        content.audio_url(session.level.id, session.language, f"filler_{i}") for i in range(count)
    ]
    found = [url for url in urls if url]
    random.shuffle(found)
    return found

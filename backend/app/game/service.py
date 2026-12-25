"""Runs a call: joins the rules, the written lines and the Sarvam models together."""

import asyncio
import logging
import random
from typing import Any

from app.game import content, engine, scam
from app.game.sessions import MAX_REQUESTS_PER_GAME, LimitReached, Session
from app.game.text import (
    OFFER_TOKEN,
    finish_reply,
    hide_long_numbers,
    hide_numbers,
    rupees,
    sounds_final,
)
from app.sarvam import client, prompts, voices

logger = logging.getLogger(__name__)

MAX_PLAYER_CHARACTERS = 500
# A second try takes about half a second and usually beats repeating a written line
REPLY_ATTEMPTS = 2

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
    "pressure": "angry",
    "paid": "happy",
    "stayed": "angry",
}
# These events play a line recorded in advance, so they are instant
_PREPARED: tuple[engine.Event, ...] = (
    "repeat_please",
    "deal",
    "walked_away",
    "pressure",
    "paid",
    "stayed",
)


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
    if level.kind == "scam":
        return _scam_result(session)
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


def _scam_result(session: Session) -> dict[str, Any]:
    level, state = session.level, session.state
    text = content.load(level.id, session.language)
    score = scam.percent(state)
    return {
        "outcome": state.event,
        "opening": level.opening,
        "final": 0 if state.event == "paid" else level.opening,
        "gained": 0 if state.event == "paid" else level.opening,
        "possible": level.opening,
        "percent": score,
        "stars": scam.stars(state),
        "used": [],
        "missed": [],
        "lesson": text["lesson"],
        "signs": text["signs"],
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
        audio = await voices.speak(
            text, level_id=level.id, language=session.language, mood=_MOODS[state.event]
        )
    except client.SarvamError:
        audio = b""
    return {"text": text, "audio": audio}


def _prepared_reply(session: Session) -> dict[str, Any]:
    state = session.state
    key = f"stage_{state.turn + 1}" if state.event == "pressure" else state.event
    return {
        "text": content.load(session.level.id, session.language)["lines"][key],
        "audio_url": content.audio_url(session.level.id, session.language, key),
    }


async def _hear(session: Session, audio: bytes | None, content_type: str, text: str) -> str:
    if audio is not None:
        text = await client.transcribe(audio, content_type, session.language, session.level.keyterms)
    text = " ".join(text.split())[:MAX_PLAYER_CHARACTERS]
    # Nobody should be able to leave an OTP or account number in the scam level
    return hide_numbers(text) if session.level.kind == "scam" else hide_long_numbers(text)


async def _apply(session: Session, transcript: str) -> engine.State:
    if session.level.kind == "scam":
        label = scam.UNCLEAR
        if transcript:
            label = await prompts.label_scam_turn(session.level, session.last_line, transcript)
        return scam.apply_turn(session.state, label)
    label = engine.UNCLEAR
    if transcript:
        label = await prompts.label_turn(
            session.level, session.state, session.last_line, transcript
        )
    return engine.apply_turn(session.state, session.level, label)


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
        session.state = await _apply(session, transcript)
        for move in session.state.fresh:
            session.quotes[move] = transcript

        moves = content.load(session.level.id, session.language).get("moves", {})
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
            session.last_line = response["reply"]["text"]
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
        if action == "accept" and session.level.kind == "scam":
            raise engine.InvalidAction("There is nothing to accept here.")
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
    lines = content.spoken_lines(session.level.id, session.language)
    urls = [
        content.audio_url(session.level.id, session.language, key)
        for key in lines
        if key.startswith("filler_")
    ]
    random.shuffle(urls)
    return urls

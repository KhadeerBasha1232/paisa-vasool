"""Runs a call: joins the rules, the written lines and the Sarvam models together."""

import asyncio
import logging
import random
import time
from typing import Any

from app import steps
from app.config import settings
from app.game import content, engine, scam, speaking, style
from app.game.reply import LiveReply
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
from app.timing import timed

logger = logging.getLogger(__name__)

# Longer than hearing and judging a turn ever takes
TURN_WAIT_SECONDS = 40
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

# What costs patience, worst first
_SLIPS: tuple[engine.Event, ...] = ("offended", "refused", "stalled")


def _worst_slip(session: Session) -> dict[str, str] | None:
    for event in _SLIPS:
        for said, happened in session.slips:
            if happened == event:
                return {"quote": said, "event": event}
    return None


def _move_text(session: Session) -> dict[str, dict[str, str]]:
    """What each move is called and how to say it. The player's own facts come first."""
    written = content.load(session.level.id, session.language).get("moves", {})
    return {**written, **session.level.move_text}


def state_view(session: Session) -> dict[str, Any]:
    state = session.state
    return {
        "opening": session.level.opening,
        "offer": state.offer,
        "patience": state.patience,
        "max_patience": session.level.patience,
        "turn": state.turn,
        "max_turns": state.turn_limit,
        "twist": state.twist,
        "hints_left": min(
            engine.MAX_HINTS - state.hints, len(session.level.moves) - len(state.used)
        ),
        "status": state.status,
        "event": state.event,
        "mood": _MOODS[state.event],
    }


def result_view(session: Session) -> dict[str, Any]:
    level, state = session.level, session.state
    if level.kind == "scam":
        return _scam_result(session)
    moves = _move_text(session)
    score = engine.percent(state, level)
    return {
        "outcome": state.event,
        "opening": level.opening,
        "final": state.offer,
        "gained": engine.gained(state, level),
        "possible": level.possible_gain,
        "percent": score,
        "stars": engine.stars(score),
        "turns": state.turn,
        "hints": state.hints,
        "hard": level.hard,
        "style": style.report(state, level),
        "speaking": speaking.report(session.speech),
        "slip": _worst_slip(session),
        "used": [
            {
                "id": move,
                **moves[move],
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
        "turns": state.turn,
        "hints": 0,
        "hard": False,
        "style": None,
        "used": [],
        "missed": [],
        "lesson": text["lesson"],
        "signs": text["signs"],
    }


def _finish(session: Session) -> dict[str, Any]:
    result = result_view(session)
    session.forget_conversation()
    return result


def _next_speaker(session: Session) -> str:
    """With two characters, the partner joins on a set turn and then takes every other one."""
    partner, state = session.level.partner, session.state
    # The last word always belongs to the character the call started with
    if not partner or state.event == "final_offer" or state.turn < partner.joins_at:
        return "main"
    return "partner" if (state.turn - partner.joins_at) % 2 == 0 else "main"


async def _write(session: Session, transcript: str, *, is_partner: bool) -> str:
    """The next caption. Falls back to a written line if the model can't be trusted."""
    level, state = session.level, session.state
    text = None
    try:
        for _ in range(REPLY_ATTEMPTS):
            raw = await prompts.write_reply(
                level,
                state,
                session.language,
                session.history,
                transcript,
                is_partner=is_partner,
                met=session.met if state.turn == 1 else None,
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
        steps.note("written")
        lines = content.load(level.id, session.language)["fallback"]
        text = lines[state.event].replace(OFFER_TOKEN, rupees(state.offer))
    return text


async def _speak(session: Session, reply: LiveReply, text: str) -> bytes:
    """Streams the voice into the reply, or returns it whole. Empty means captions only."""
    how: dict[str, Any] = {
        "voice": f"{session.level.id}_partner" if reply.speaker == "partner" else session.level.id,
        "language": session.language,
        "mood": _MOODS[session.state.event],
    }
    if settings.stream_voice:
        try:
            async for piece in voices.stream(text, **how):
                await reply.add_piece(piece)
            return b""
        except client.SarvamError:
            # Half a line has already been heard, so the caption covers the rest
            if reply.pieces:
                return b""
    try:
        return await voices.speak(text, **how)
    except client.SarvamError:
        return b""


async def _make_reply(session: Session, reply: LiveReply, transcript: str) -> None:
    offer = session.state.offer
    audio = b""
    try:
        # Its own list, because the turn has been answered long before this is ready
        with timed("write reply"), steps.collect() as reply.steps:
            text = await _write(session, transcript, is_partner=reply.speaker == "partner")
        session.history += [
            ("player", transcript),
            ("character", text.replace(rupees(offer), OFFER_TOKEN)),
        ]
        session.last_line = text
        await reply.set_text(text)
        with timed("speak reply"), steps.collect() as voice:
            audio = await _speak(session, reply, text)
        reply.steps = [*reply.steps, *voice]
    finally:
        # Also runs when the call is ended early, so nobody is left waiting
        await reply.finish(audio)


def _start_reply(session: Session, transcript: str) -> LiveReply:
    reply = LiveReply(_next_speaker(session))
    reply.task = asyncio.create_task(_make_reply(session, reply, transcript))
    return reply


def _prepared_reply(session: Session) -> dict[str, Any]:
    state = session.state
    key = f"stage_{state.turn + 1}" if state.event == "pressure" else state.event
    return {
        "text": content.load(session.level.id, session.language)["lines"][key],
        "audio_url": content.audio_url(session.level.id, session.language, key),
        "speaker": "main",
    }


async def reply_to(session: Session, turn_id: str) -> LiveReply | None:
    """The live reply to a turn. The browser may ask for it before the turn has been judged."""
    deadline = time.monotonic() + TURN_WAIT_SECONDS
    while turn_id and session.last_turn_id != turn_id:
        if time.monotonic() > deadline or session.state.over:
            return None
        await asyncio.sleep(0.03)
    return session.reply


async def hint(session: Session) -> dict[str, Any]:
    """Something the player could say next, in exchange for part of the score."""
    async with session.lock:
        if session.level.kind == "scam":
            raise engine.InvalidAction("There are no hints on this call.")
        session.state, move = engine.use_hint(session.state, session.level)
        return {"text": _move_text(session)[move]["better"], "state": state_view(session)}


async def _hear(session: Session, audio: bytes | None, content_type: str, text: str) -> str:
    if audio is not None:
        text, words = await client.transcribe_with_times(
            audio, content_type, session.language, session.level.keyterms
        )
        if speech := speaking.measure(speaking.read_words(words)):
            session.speech.append(speech)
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
    state = engine.apply_turn(session.state, session.level, label)
    if session.twist and state.turn == session.twist[1] and not label.unclear:
        state = engine.apply_twist(state, session.level, session.twist[0])
    return state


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
            await session.reply.wait()

        with steps.collect() as used:
            with timed("hear"):
                transcript = await _hear(session, audio, content_type, text)
            with timed("label"):
                session.state = await _apply(session, transcript)
            steps.note("rules")
        for move in session.state.fresh:
            session.quotes[move] = transcript
        if session.state.event in _SLIPS and session.level.kind != "scam":
            session.slips.append((transcript, session.state.event))

        moves = _move_text(session)
        response: dict[str, Any] = {
            "transcript": transcript,
            "state": state_view(session),
            "good_moves": [
                {
                    "id": m,
                    "label": moves[m]["label"],
                    "effect": session.level.moves[m].effect,
                    "skill": session.level.skills.get(m),
                }
                for m in session.state.fresh
            ],
            "reply": None,
            "result": None,
            "steps": used,
        }
        session.reply = None
        if session.state.event in _PREPARED:
            response["reply"] = _prepared_reply(session)
            used.append({"service": "prepared", "ms": None, "ok": True})
            session.last_line = response["reply"]["text"]
        else:
            session.reply = _start_reply(session, transcript)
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

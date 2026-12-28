"""Which voice plays each character, and how each mood sounds."""

import asyncio
from collections.abc import AsyncIterator
from typing import Literal

from app.config import settings
from app.sarvam import client

Mood = Literal["calm", "warm", "hurt", "annoyed", "angry", "happy"]

# One voice for each kind of character, in every language
_ELDER = {
    "en-IN": "deven_en_conversation",
    "hi-IN": "ashok_hi_character",
    "te-IN": "tarun_te_narration",
    "bn-IN": "arnab_bn_conversation",
    "gu-IN": "bhavik_gu_conversation",
    "kn-IN": "chetan_kn_conversation",
    "ml-IN": "sreejith_ml_customer",
    "mr-IN": "mukul_mr_stories",
    "od-IN": "debasish_or_narration",
    "pa-IN": "jaspal_pa_banking",
    "ta-IN": "senthil_ta_documentary",
}
_DRIVER = {
    "en-IN": "dev_en_conversational",
    "hi-IN": "mohit_hi_conversational",
    "te-IN": "charan_te_companion",
    "bn-IN": "arnab_bn_conversation",
    "gu-IN": "bhavik_gu_conversation",
    "kn-IN": "yashas_kn_sales",
    "ml-IN": "midhun_ml_companion",
    "mr-IN": "nilesh_mr_conversation",
    "od-IN": "niranjan_or_companion",
    "pa-IN": "anand_pa_conversation",
    "ta-IN": "arun_ta_customer",
}
_FRIEND = {
    **_DRIVER,
    "en-IN": "rohan_en_recovery",
    "hi-IN": "kabir_hi_conversational",
    "te-IN": "raviteja_te_narration",
    "kn-IN": "darshan_kn_customer",
    "mr-IN": "soham_mr_narration",
    "od-IN": "manas_or_customer",
    "ta-IN": "ilango_ta_customer",
}
_MANAGER = {
    "en-IN": "simran_en_conversation",
    "hi-IN": "ritu_hi_conversation",
    "te-IN": "kavitha_te_conversation",
    "bn-IN": "roopa_bn_conversational",
    "gu-IN": "pooja_gu_conversational",
    "kn-IN": "chaitra_kn_conversation",
    "ml-IN": "anagha_ml_companion",
    "mr-IN": "ishita_mr_conversational",
    "od-IN": "snigdha_or_customer",
    "pa-IN": "harpreet_pa_narration",
    "ta-IN": "nila_ta_customer",
}
_SELLER = {
    **_MANAGER,
    "en-IN": "simran_en_sales",
    "hi-IN": "simran_hi_sales",
    "te-IN": "pooja_te_conversation",
    "gu-IN": "pooja_gu_customer",
    "kn-IN": "spoorthi_kn_customer",
    "ml-IN": "nimisha_ml_companion",
    "mr-IN": "rupali_mr_stories",
    "od-IN": "subhashree_or_customer",
    "ta-IN": "thenmozhi_ta_customer",
}
_THREATENING = {
    **_ELDER,
    "en-IN": "rustom_en_suspense",
    "hi-IN": "mukul_hi_suspense",
    "te-IN": "srinath_te_customer",
    "bn-IN": "bimal_bn_suspense",
    "kn-IN": "manjunath_kn_ivr",
    "od-IN": "ashis_or_customer",
    "ta-IN": "aravind_ta_suspense",
}

VOICES: dict[str, dict[str, str]] = {
    "auto": _DRIVER,
    "landlord": _ELDER,
    "friend": _FRIEND,
    "gym": _SELLER,
    "hr": _MANAGER,
    "repair": _DRIVER,
    "caterer": _ELDER,
    "swap": _FRIEND,
    "boss": _ELDER,
    "boss_partner": _MANAGER,
    # The same person in the one-minute rounds
    "partner": _MANAGER,
    "own": _MANAGER,
    "scam": _THREATENING,
    "power": _THREATENING,
    "job": _SELLER,
    "broker": _FRIEND,
    "care": _MANAGER,
    "refund": _DRIVER,
    "relative": _FRIEND,
    # The mechanic in the 60-second demo
    "repair_demo": _DRIVER,
    # The phone shop in the EMI practice
    "emi_trap": _FRIEND,
    # Doesn't want to lose a subscriber
    "cancel_trap": _SELLER,
    # Says our lines for you in a shop, and prices to catch by ear
    "pocket": _MANAGER,
    "prices": _SELLER,
    # The shopkeeper who can't stand silence
    "quiet": _ELDER,
    # Gives hints during a call
    "coach": _SELLER,
}
# Lines the player uses themselves, so they are said politely
CALM_TOPICS = ("pocket", "prices")
SCAM_CALLERS = ("scam", "power", "job", "refund", "relative")

# How to perform the lines that never change. Fillers and anything else are "annoyed"
_LINE_MOODS: dict[str, Mood] = {"opening": "warm", "deal": "happy", "walked_away": "angry"}
_SCAM_MOODS: dict[str, Mood] = {
    "opening": "calm",
    "stage_2": "calm",
    "stage_3": "annoyed",
    "stage_4": "annoyed",
    "paid": "calm",
}

# Bulbul v4 Pro performs these tags. Flash would read them aloud, so it never gets them
_PERFORMANCE: dict[Mood, str] = {
    "calm": "",
    "warm": "<happy>",
    "hurt": "<sad>[SIGH] ",
    "annoyed": "<confused>",
    "angry": "<angry>",
    "happy": "<happy>[LAUGH] ",
}

# Pro usually answers in about a second. Past this, Flash starts too, and the first one ready plays
FLASH_STARTS_AFTER_SECONDS = 1.6
# A recording is kept for good, so it is worth waiting longer for the better voice
RECORDING_TIMEOUT_SECONDS = 12

# Voices that Pro has refused. Odia and Malayalam voices only exist on Flash
_flash_only = {
    voice for voices in VOICES.values() for voice in (voices["od-IN"], voices["ml-IN"])
}


async def _speak_pro(text: str, language: str, speaker: str, mood: Mood) -> bytes:
    try:
        return await client.speak(
            _PERFORMANCE[mood] + text,
            language=language,
            speaker=speaker,
            model=settings.tts_prepared_model,
        )
    except client.SarvamError as error:
        if error.refused:
            _flash_only.add(speaker)
        raise


async def _speak_flash(text: str, language: str, speaker: str) -> bytes:
    return await client.speak(
        text, language=language, speaker=speaker, model=settings.tts_live_model
    )


async def speak(
    text: str,
    *,
    voice: str,
    language: str,
    mood: Mood,
    flash_after: float = FLASH_STARTS_AFTER_SECONDS,
) -> bytes:
    """Speaks a line: expressive if possible, quick if not."""
    speaker = VOICES[voice][language]
    if speaker in _flash_only:
        return await _speak_flash(text, language, speaker)

    pro = asyncio.create_task(_speak_pro(text, language, speaker, mood))
    running = {pro}
    try:
        await asyncio.wait(running, timeout=flash_after)
        if pro.done() and pro.exception() is None:
            return pro.result()
        flash = asyncio.create_task(_speak_flash(text, language, speaker))
        running = {flash} if pro.done() else {pro, flash}
        while running:
            done, running = await asyncio.wait(running, return_when=asyncio.FIRST_COMPLETED)
            # If both arrive together, the expressive one wins
            for task in sorted(done, key=lambda task: task is not pro):
                if task.exception() is None:
                    return task.result()
        raise client.SarvamError("No voice could speak the line")
    finally:
        for task in running:
            task.cancel()


async def stream(text: str, *, voice: str, language: str, mood: Mood) -> AsyncIterator[bytes]:
    """Speaks a line piece by piece. Raises SarvamError if it can't start quickly."""
    speaker = VOICES[voice][language]
    choices = [(settings.tts_live_model, text)]
    if speaker not in _flash_only:
        choices.insert(0, (settings.tts_prepared_model, _PERFORMANCE[mood] + text))
    pro_refused = False
    for model, line in choices:
        pieces = client.stream_speech(line, language=language, speaker=speaker, model=model)
        try:
            async with asyncio.timeout(FLASH_STARTS_AFTER_SECONDS):
                first = await anext(pieces)
        except client.SarvamError as error:
            pro_refused = error.refused
            continue
        except (TimeoutError, StopAsyncIteration):
            continue
        if pro_refused:
            # Flash took the same request, so it is Pro that doesn't have this voice
            _flash_only.add(speaker)
        yield first
        async for piece in pieces:
            yield piece
        return
    raise client.SarvamError("No voice could start the line")


async def record(text: str, *, level_id: str, language: str, key: str) -> bytes:
    """Speaks a line that never changes, to be stored and reused."""
    is_scam = level_id in SCAM_CALLERS
    moods = _SCAM_MOODS if is_scam else _LINE_MOODS
    default: Mood = "angry" if is_scam else "annoyed"
    if level_id in CALM_TOPICS:
        default = "calm"
    # Quick rounds and skill checks borrow everyone's voice, and their keys start with the character
    voice = key.split("_")[0] if level_id in ("quick", "passport") else level_id
    return await speak(
        text,
        voice=voice,
        language=language,
        mood=moods.get(key, default),
        flash_after=RECORDING_TIMEOUT_SECONDS,
    )

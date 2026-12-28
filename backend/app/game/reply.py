"""A live reply that listeners can follow while it is still being made."""

import asyncio
from collections.abc import AsyncIterator
from typing import Any


class LiveReply:
    """Holds the caption first, then the voice as it arrives."""

    def __init__(self, speaker: str) -> None:
        self.speaker = speaker
        self.text = ""
        # A whole MP3, or raw sound in pieces when the voice is streamed
        self.audio = b""
        self.pieces: list[bytes] = []
        self.finished = False
        # Which services made it, for the "Under the hood" panel
        self.steps: list[dict[str, Any]] = []
        self.task: asyncio.Task[None] | None = None
        self._changed = asyncio.Condition()

    async def _notify(self) -> None:
        async with self._changed:
            self._changed.notify_all()

    async def set_text(self, text: str) -> None:
        self.text = text
        await self._notify()

    async def add_piece(self, piece: bytes) -> None:
        self.pieces.append(piece)
        await self._notify()

    async def finish(self, audio: bytes = b"") -> None:
        self.audio = audio
        self.finished = True
        await self._notify()

    def cancel(self) -> None:
        if self.task:
            self.task.cancel()

    async def wait(self) -> None:
        """Waits for everything. Shielded so one dropped listener doesn't stop the reply."""
        if self.task:
            await asyncio.shield(self.task)

    async def follow(self) -> AsyncIterator[dict[str, Any]]:
        """Yields the caption, then each piece of sound, then a whole MP3 if there is one, then the steps."""
        sent_text, sent = False, 0
        while True:
            async with self._changed:
                await self._changed.wait_for(
                    lambda: self.finished
                    or (self.text and not sent_text)
                    or len(self.pieces) > sent
                )
            if self.text and not sent_text:
                sent_text = True
                yield {"text": self.text, "speaker": self.speaker}
            while sent < len(self.pieces):
                sent += 1
                yield {"sound": self.pieces[sent - 1]}
            if self.finished and sent == len(self.pieces):
                if self.audio:
                    yield {"mp3": self.audio}
                yield {"steps": self.steps}
                return

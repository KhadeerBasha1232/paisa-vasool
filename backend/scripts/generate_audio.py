"""Records the lines that never change with Bulbul v4 Pro.

Run from the project root: python backend/scripts/generate_audio.py [--force]
Existing recordings are kept unless --force is given.
"""

import asyncio
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app.game import content  # noqa: E402
from app.sarvam import client, voices  # noqa: E402

MOODS: dict[str, voices.Mood] = {
    "opening": "warm",
    "repeat_please": "annoyed",
    "deal": "happy",
    "walked_away": "angry",
}


async def main(force: bool) -> int:
    limit = asyncio.Semaphore(4)
    failed: list[str] = []

    async def record(level: str, language: str, key: str, text: str) -> None:
        path = content.audio_path(level, language, key)
        if path.exists() and not force:
            return
        async with limit:
            try:
                audio = await voices.perform(
                    text, level_id=level, language=language, mood=MOODS.get(key, "annoyed")
                )
            except client.SarvamError:
                failed.append(f"{level}/{language}/{key}")
                return
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(audio)
        print(f"{level}/{language}/{key}: {len(audio) // 1024} KB")

    jobs = []
    for level, languages in content.available().items():
        for language in languages:
            text = content.load(level, language)
            lines = dict(text["lines"])
            lines |= {f"filler_{i}": line for i, line in enumerate(text["fillers"])}
            jobs += [record(level, language, key, line) for key, line in lines.items()]
    await asyncio.gather(*jobs)
    await client.close()
    if failed:
        print("Failed:", ", ".join(failed))
    return 1 if failed else 0


if __name__ == "__main__":
    raise SystemExit(asyncio.run(main("--force" in sys.argv)))

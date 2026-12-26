"""Writes the level list, every briefing and the demo's lines to files, so they open while the
server sleeps.

Run it after changing a level or its text: npm run pages. `--check` only says if that was forgotten.
"""

import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "backend"))

from app.api.games import REPAIR_DEMO, briefing, levels  # noqa: E402
from app.game import content  # noqa: E402

FOLDER = ROOT / "frontend" / "public" / "data"
DEMO_FOLDER = ROOT / "frontend" / "src" / "content" / "repair-demo"


def pages(language: str) -> str:
    cards = levels(language)
    for card in cards:
        # This week's scam changes, so only the server knows it
        card["featured"] = False
    briefings = {card["id"]: briefing(card["id"], language) for card in cards}
    return json.dumps(
        {"levels": cards, "briefings": briefings}, ensure_ascii=False, separators=(",", ":")
    )


def demo(language: str) -> str:
    """What the mechanic says, and where to hear it."""
    lines = {
        key: {"text": text, "audio_url": content.audio_url(REPAIR_DEMO, language, key)}
        for key, text in content.spoken_lines(REPAIR_DEMO, language).items()
    }
    return json.dumps(lines, ensure_ascii=False, indent=2) + "\n"


def main() -> None:
    only_check = "--check" in sys.argv
    old = []
    for language in content.available()["landlord"]:
        for folder, text in ((FOLDER, pages(language)), (DEMO_FOLDER, demo(language))):
            file = folder / f"{language}.json"
            if file.is_file() and file.read_text(encoding="utf-8") == text:
                continue
            old.append(f"{folder.name}/{language}")
            if not only_check:
                folder.mkdir(parents=True, exist_ok=True)
                file.write_text(text, encoding="utf-8", newline="\n")
    if only_check and old:
        sys.exit(f"The saved pages are out of date for {', '.join(old)}. Run npm run pages.")


if __name__ == "__main__":
    main()

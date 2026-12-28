"""Writes the level list, every briefing and the short practices' lines to files, so they open while the
server sleeps.

Run it after changing a level or its text: npm run pages. `--check` only says if that was forgotten.
"""

import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "backend"))

from app.api.games import (  # noqa: E402
    CANCEL_TRAP,
    EMI_TRAP,
    POCKET,
    PRICES,
    QUIET,
    REPAIR_DEMO,
    briefing,
    levels,
)
from app.game import content  # noqa: E402

FOLDER = ROOT / "frontend" / "public" / "data"
LINES_FOLDER = ROOT / "frontend" / "src" / "content"


def pages(language: str) -> str:
    cards = levels(language)
    for card in cards:
        # This week's scam changes, so only the server knows it
        card["featured"] = False
    briefings = {card["id"]: briefing(card["id"], language) for card in cards}
    return json.dumps(
        {"levels": cards, "briefings": briefings}, ensure_ascii=False, separators=(",", ":")
    )


def lines(topic: str, language: str) -> str:
    """What the character of a short practice says, and where to hear it."""
    spoken = {
        key: {"text": text, "audio_url": content.audio_url(topic, language, key)}
        for key, text in content.spoken_lines(topic, language).items()
    }
    return json.dumps(spoken, ensure_ascii=False, indent=2) + "\n"


def main() -> None:
    only_check = "--check" in sys.argv
    old = []
    for language in content.available()["landlord"]:
        for folder, text in (
            (FOLDER, pages(language)),
            (LINES_FOLDER / "repair-demo", lines(REPAIR_DEMO, language)),
            (LINES_FOLDER / "emi-trap", lines(EMI_TRAP, language)),
            (LINES_FOLDER / "cancel-trap", lines(CANCEL_TRAP, language)),
            (LINES_FOLDER / "pocket", lines(POCKET, language)),
            (LINES_FOLDER / "quiet", lines(QUIET, language)),
            (LINES_FOLDER / "prices", lines(PRICES, language)),
        ):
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

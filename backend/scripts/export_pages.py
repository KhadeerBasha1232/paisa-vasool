"""Writes the level list and every briefing to files, so these pages open while the server sleeps.

Run it after changing a level or its text: npm run pages. `--check` only says if that was forgotten.
"""

import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "backend"))

from app.api.games import briefing, levels  # noqa: E402
from app.game import content  # noqa: E402

FOLDER = ROOT / "frontend" / "public" / "data"


def pages(language: str) -> str:
    cards = levels(language)
    for card in cards:
        # This week's scam changes, so only the server knows it
        card["featured"] = False
    briefings = {card["id"]: briefing(card["id"], language) for card in cards}
    return json.dumps(
        {"levels": cards, "briefings": briefings}, ensure_ascii=False, separators=(",", ":")
    )


def main() -> None:
    only_check = "--check" in sys.argv
    languages = sorted({code for codes in content.available().values() for code in codes})
    old = []
    FOLDER.mkdir(exist_ok=True)
    for language in languages:
        file = FOLDER / f"{language}.json"
        text = pages(language)
        if file.is_file() and file.read_text(encoding="utf-8") == text:
            continue
        old.append(language)
        if not only_check:
            file.write_text(text, encoding="utf-8", newline="\n")
    if only_check and old:
        sys.exit(f"The saved pages are out of date for {', '.join(old)}. Run npm run pages.")


if __name__ == "__main__":
    main()

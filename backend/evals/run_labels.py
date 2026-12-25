"""Checks the labelling prompt against example lines, using the real model.

Run after changing the prompt: python backend/evals/run_labels.py
"""

import asyncio
import json
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent))

from app.game import engine  # noqa: E402
from app.game.levels import LANDLORD  # noqa: E402
from app.sarvam import client, prompts  # noqa: E402

LAST_LINE = "Painting and cleaning cost me thirty thousand. Take twenty thousand."


async def main() -> int:
    cases = json.loads((HERE / "landlord_labels.json").read_text(encoding="utf-8"))
    limit = asyncio.Semaphore(6)

    async def check(case: dict) -> str | None:
        async with limit:
            label = await prompts.label_turn(
                LANDLORD, engine.start(LANDLORD), LAST_LINE, case["say"]
            )
        wrong = []
        if set(label.moves) != set(case["moves"]):
            wrong.append(f"moves {list(label.moves)}, expected {case['moves']}")
        if label.accepts_offer != case.get("accepts", False):
            wrong.append(f"accepts {label.accepts_offer}")
        if label.abusive != case.get("abusive", False):
            wrong.append(f"abusive {label.abusive}")
        if "amount" in case and label.asked_amount != case["amount"]:
            wrong.append(f"amount {label.asked_amount}, expected {case['amount']}")
        if label.unclear:
            wrong.append("unclear")
        return f"{case['say']}\n    {'; '.join(wrong)}" if wrong else None

    failures = [text for text in await asyncio.gather(*map(check, cases)) if text]
    await client.close()
    print(f"{len(cases) - len(failures)} of {len(cases)} correct")
    print("\n".join(failures))
    return 1 if failures else 0


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    raise SystemExit(asyncio.run(main()))

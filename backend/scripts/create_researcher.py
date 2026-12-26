"""Makes the case researcher on Sarvam's Managed Agents and prints its ID.

Run once: python backend/scripts/create_researcher.py
Then add the ID to backend/.env as RESEARCH_AGENT_ID.
To change an agent that exists: python backend/scripts/create_researcher.py AGENT_ID
"""

import asyncio
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app.sarvam import researcher  # noqa: E402

NAME = "paisa-vasool-case-researcher"


async def main() -> None:
    async with researcher.http() as client:
        if len(sys.argv) > 1:
            agent = sys.argv[1]
            changed = await client.put(
                f"/v1/agents/{agent}/instructions", json={"data": researcher.INSTRUCTIONS}
            )
            if not changed.is_error:
                changed = await client.patch(
                    f"/v1/agents/{agent}/settings", json=researcher.SETTINGS
                )
        else:
            changed = await client.post(
                "/v2/agents",
                json={
                    "name": NAME,
                    "instructions": researcher.INSTRUCTIONS,
                    "settings": researcher.SETTINGS,
                },
            )
        if changed.is_error:
            raise SystemExit(f"{changed.status_code} {changed.text[:800]}")
        agent = sys.argv[1] if len(sys.argv) > 1 else changed.json()["id"]
        saved = await client.post(f"/v2/agents/{agent}/versions", json={"note": "From the script"})
        live = await client.post(f"/v2/agents/{agent}/deploy", json={})
        for step in (saved, live):
            if step.is_error:
                raise SystemExit(f"{agent}: {step.status_code} {step.text[:800]}")
    print(agent)


if __name__ == "__main__":
    asyncio.run(main())

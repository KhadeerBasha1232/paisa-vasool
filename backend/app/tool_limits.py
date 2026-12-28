"""Daily limits for the real-life tools, counted apart from calls."""

from collections import Counter
from typing import Literal

from app.config import settings
from app.game import calendar
from app.game.sessions import GuestLimitReached, LimitReached, Player

Tool = Literal[
    "scam_check",
    "message",
    "bill",
    "bill_check",
    "bill_fix",
    "match",
    "voice",
    "case",
    "plan",
    "again",
    "rights",
    "excuse",
    "repair_demo",
    "emi_trap",
    "cancel_trap",
    "evidence",
    "emi",
    "ask",
    "quick",
    "summary",
    "room",
    "together",
    "research",
    "live",
    "talk",
    "spent",
    "small_print",
]


# Judges may try the live call a few more times than players
LIVE_CALLS_PER_JUDGE = 6
# One talk between two people takes several turns, and so does the next line to say
TURNS_IN_A_TALK = 4


class ToolLimits:
    def __init__(self) -> None:
        self._uses: Counter[str] = Counter()
        self._day = ""

    def restore_counts(self, day: str, counts: dict[str, int]) -> None:
        """Brings back the counts saved before a restart."""
        self._day = day
        self._uses = Counter(counts)

    def shared_keys(self, tool: Tool, player: Player) -> tuple[str, str]:
        """The counters that one use adds to, apart from the address."""
        return f"{tool}:{player.key}", f"{tool}:{player.group}"

    def count(self, tool: Tool, player: Player) -> None:
        """Adds one use, or refuses when a limit is reached."""
        today = calendar.today().isoformat()
        if today != self._day:
            self._day = today
            self._uses.clear()
        own, everyone = self.shared_keys(tool, player)
        address = f"{tool}:{player.address}"
        if tool == "live":
            most = LIVE_CALLS_PER_JUDGE if player.judge else settings.live_calls_per_person
            if self._uses[everyone] >= settings.live_calls_per_day:
                raise LimitReached("Today's live calls are used up. Please try again tomorrow.")
            if self._uses[own] >= most:
                raise LimitReached("You've used today's live calls. Come back tomorrow!")
        times = TURNS_IN_A_TALK if tool == "talk" else 1
        if player.judge:
            if (
                self._uses[own] >= settings.tool_uses_per_judge * times
                or self._uses[everyone] >= settings.judge_tool_uses_per_day * times
            ):
                raise LimitReached("The judges' allowance for this tool is used up for today.")
            self._uses.update((own, everyone))
            return
        if self._uses[everyone] >= settings.tool_uses_per_day * times:
            raise LimitReached("This tool has reached today's limit. Please try again tomorrow.")
        if player.member:
            if self._uses[own] >= settings.tool_uses_per_member * times:
                raise LimitReached("You've used this enough for today. Come back tomorrow!")
        elif (
            self._uses[own] >= settings.tool_uses_per_guest * times
            or self._uses[address] >= settings.guest_tool_uses_per_address * times
        ):
            raise GuestLimitReached("You've used today's free tries. Sign up to get more.")
        self._uses.update((own, everyone))
        if not player.member:
            self._uses[address] += 1


tool_limits = ToolLimits()

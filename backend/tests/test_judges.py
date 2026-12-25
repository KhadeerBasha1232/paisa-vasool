"""The judges' allowance is counted apart from everyone else's."""

import pytest

from app.config import Settings
from app.game import sessions
from app.game.sessions import LimitReached, Player, SessionStore

GUEST = Player("guest:a", "address:a", member=False)
JUDGE = Player("guest:b", "address:a", member=False, judge=True)


def test_judges_can_play_when_the_public_limit_is_used_up(monkeypatch):
    limits = Settings(
        games_per_guest=2, games_per_day=1, games_per_judge=2, judge_games_per_day=9
    )
    monkeypatch.setattr(sessions, "settings", limits)
    store = SessionStore()
    store._count_game(GUEST)
    with pytest.raises(LimitReached):
        store._count_game(GUEST)

    store._count_game(JUDGE)
    store._count_game(JUDGE)
    with pytest.raises(LimitReached):
        store._count_game(JUDGE)

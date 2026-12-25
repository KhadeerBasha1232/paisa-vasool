"""The player's own amounts and facts, and the check that keeps invented amounts out of plans."""

import pytest

from app.game import custom, engine
from app.game.engine import Label
from app.game.text import only_uses_amounts, trusted_amount

FACTS = [custom.CaseFact(f"Fact number {name}") for name in ("one", "two", "three", "four", "five")]


@pytest.mark.parametrize("amounts", [(20_000, 48_000), (1_940, 1_848), (300, 150), (10, 20), (0, 50_000)])
@pytest.mark.parametrize("count", range(6))
def test_a_case_with_every_fact_used_reaches_the_target_exactly(amounts, count):
    level = custom.with_facts(custom.build("landlord", *amounts), "deposit", FACTS[:count])
    state = engine.start(level)
    for move in level.moves:
        state = engine.apply_turn(state, level, Label(moves=(move,)))
    assert state.offer == amounts[1]
    assert engine.percent(engine.accept(state), level) == 100


def test_lines_with_other_amounts_are_thrown_away():
    allowed = {20_000, 48_000}
    assert only_uses_amounts("Please return ₹48,000 by Friday.", allowed)
    assert not only_uses_amounts("Please return ₹50,000 by Friday.", allowed)
    assert not only_uses_amounts("मुझे पचास हज़ार दीजिए", allowed)


def test_amounts_must_come_from_what_was_said():
    assert trusted_amount(48_000, "I want 48,000 back") == 48_000
    assert trusted_amount(40_000, "मुझे चालीस हज़ार चाहिए") == 40_000
    assert trusted_amount(50_000, "I want my 50k") == 50_000
    assert trusted_amount(20_000, "They keep 30,000 of my 50,000") == 20_000
    assert trusted_amount(12_000, "I want my deposit back") is None

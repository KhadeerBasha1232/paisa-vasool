import pytest

from app.game import engine
from app.game.engine import InvalidAction, Label
from app.game.levels import LANDLORD, LEVELS


def play(*labels: Label, level=LANDLORD):
    state = engine.start(level)
    for label in labels:
        state = engine.apply_turn(state, level, label)
    return state


NEGOTIATIONS = [level for level in LEVELS.values() if level.kind == "negotiation"]


@pytest.mark.parametrize("level", NEGOTIATIONS, ids=lambda level: level.id)
def test_every_good_move_reaches_the_best_result_exactly(level):
    state = play(*(Label(moves=(move,)) for move in level.moves), level=level)
    assert state.offer == level.best
    assert state.patience == level.patience

    deal = engine.accept(state)
    assert engine.percent(deal, level) == 100
    assert engine.stars(100) == 3


def test_the_guide_example_scores_86_percent():
    state = play(
        Label(moves=("ask_proof",)),
        Label(moves=("use_photos",)),
        Label(moves=("use_agreement",)),
        Label(moves=("own_damage",)),
        Label(accepts_offer=True),
    )
    assert state.offer == 44_000
    assert engine.gained(state, LANDLORD) == 24_000
    assert engine.percent(state, LANDLORD) == 86
    assert engine.stars(86) == 2


def test_a_repeated_move_counts_once_and_costs_patience():
    state = play(Label(moves=("ask_proof",)), Label(moves=("ask_proof",)))
    assert state.offer == 26_000
    assert state.patience == 4
    assert state.event == "stalled"


def test_running_out_of_patience_saves_nothing():
    state = play(Label(moves=("ask_proof",)), *[Label()] * 5)
    assert (state.status, state.event, state.patience) == ("no_deal", "walked_away", 0)
    assert engine.percent(state, LANDLORD) == 0


def test_the_tenth_turn_brings_a_final_offer():
    moves = [Label(moves=(move,)) for move in LANDLORD.moves]
    state = engine.start(LANDLORD)
    state = engine.replace(state, turn=5)
    for label in moves:
        state = engine.apply_turn(state, LANDLORD, label)
    assert state.status == "final_offer"
    with pytest.raises(InvalidAction):
        engine.apply_turn(state, LANDLORD, Label())
    assert engine.accept(state).status == "deal"

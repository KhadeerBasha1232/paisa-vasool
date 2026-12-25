"""Plays whole games through the API with Sarvam replaced by fakes."""

import json

import pytest
from fastapi.testclient import TestClient

from app.game import sessions
from app.main import app
from app.sarvam import client as sarvam

LABELS = {
    "bill": {"moves": {"ask_proof": True}},
    "done": {"accepts_offer": True},
    "rude": {"abusive": True},
    "blah": {},
}


@pytest.fixture
def api(monkeypatch):
    calls = {"spoken": [], "reply": "Theek hai, {OFFER}."}

    async def chat(messages, *, schema=None, **_):
        if schema is None:
            return calls["reply"]
        said = json.loads(messages[-1]["content"])["player_said"]
        return json.dumps({"moves": {}, **LABELS[said]})

    async def speak(text, **_):
        calls["spoken"].append(text)
        return b"mp3"

    async def transcribe(audio, *_):
        return audio.decode(), []

    monkeypatch.setattr(sarvam, "chat", chat)
    monkeypatch.setattr(sarvam, "speak", speak)
    monkeypatch.setattr(sarvam, "transcribe_with_times", transcribe)
    monkeypatch.setattr("app.game.sessions.store._games", sessions.Counter())
    with TestClient(app) as http:
        http.calls = calls
        yield http


def start(api, language="hi-IN"):
    response = api.post("/api/games", json={"level": "landlord", "language": language})
    assert response.status_code == 201
    return response.json()["id"]


def say(api, game, text, turn_id):
    return api.post(f"/api/games/{game}/turns", data={"turn_id": turn_id, "text": text})


def test_a_reply_with_the_wrong_amount_is_replaced(api):
    api.calls["reply"] = "Okay beta, take ₹50,000!"
    game = start(api)
    say(api, game, "bill", "turn-0001")
    reply = api.get(f"/api/games/{game}/reply").json()
    assert "₹26,000" in reply["text"]
    assert "50,000" not in reply["text"]


def test_a_resent_turn_counts_once(api):
    game = start(api)
    first = say(api, game, "blah", "turn-0001").json()
    again = say(api, game, "blah", "turn-0001").json()
    assert first == again
    assert again["state"]["patience"] == 4


def test_a_deal_returns_the_result_and_ends_the_call(api):
    game = start(api)
    say(api, game, "bill", "turn-0001")
    turn = say(api, game, "done", "turn-0002").json()
    result = turn["result"]
    assert (result["gained"], result["possible"], result["percent"]) == (6_000, 28_000, 21)
    assert result["used"][0]["quote"] == "bill"
    assert len(result["missed"]) == 4
    assert all(move["better"] for move in result["missed"])
    assert say(api, game, "bill", "turn-0003").status_code == 409

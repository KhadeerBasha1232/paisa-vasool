from fastapi.testclient import TestClient

from app.main import app


def test_health_reports_ok_without_exposing_the_key():
    response = TestClient(app).get("/api/health")

    assert response.status_code == 200
    body = response.json()
    assert body["status"] == "ok"
    assert set(body) == {"status", "sarvam_key_set"}
    assert isinstance(body["sarvam_key_set"], bool)

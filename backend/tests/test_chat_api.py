from types import SimpleNamespace

from fastapi.testclient import TestClient
from google.genai import types

from app.core.config import settings
from app.services import chat_service


class _FakeModels:
    def __init__(self, responses: list[object]) -> None:
        self._responses = list(responses)
        self.calls: list[dict] = []

    def generate_content(self, *, model, contents, config):
        self.calls.append({"model": model, "contents": list(contents), "config": config})
        next_item = self._responses.pop(0)
        if isinstance(next_item, Exception):
            raise next_item
        return next_item


class _FakeClient:
    def __init__(self, responses: list[object]) -> None:
        self.models = _FakeModels(responses)


def test_chat_requires_auth(client: TestClient) -> None:
    assert client.post("/api/chat", json={"message": "Hello"}).status_code == 401


def test_chat_returns_503_when_api_key_missing(
    client: TestClient,
    auth_headers: dict[str, str],
    monkeypatch,
) -> None:
    monkeypatch.setattr(settings, "GEMINI_API_KEY", "")
    response = client.post(
        "/api/chat",
        headers=auth_headers,
        json={"message": "Berapa task selesai?"},
    )
    assert response.status_code == 503


def test_chat_function_calling_loop_with_mock_client(
    client: TestClient,
    auth_headers: dict[str, str],
    monkeypatch,
) -> None:
    tool_call = SimpleNamespace(name="get_task_statistics", args={})
    first_response = SimpleNamespace(
        function_calls=[tool_call],
        candidates=[
            SimpleNamespace(
                content=types.Content(
                    role="model",
                    parts=[types.Part.from_function_call(name="get_task_statistics", args={})],
                )
            )
        ],
        text="",
    )
    final_response = SimpleNamespace(
        function_calls=[],
        candidates=[],
        text="Saat ini ada 3 task yang sudah selesai dari total 10 task.",
    )
    fake_client = _FakeClient([first_response, final_response])

    monkeypatch.setattr(settings, "GEMINI_API_KEY", "test-key")
    monkeypatch.setattr(chat_service, "_create_client", lambda: fake_client)

    response = client.post(
        "/api/chat",
        headers=auth_headers,
        json={
            "message": "Berapa jumlah task yang sudah selesai?",
            "history": [{"role": "user", "content": "Halo"}],
        },
    )
    assert response.status_code == 200
    body = response.json()
    assert "3 task" in body["reply"]
    assert body["tools_used"] == ["get_task_statistics"]
    assert len(fake_client.models.calls) == 2


def test_chat_maps_provider_error_to_502_and_validates_input(
    client: TestClient,
    auth_headers: dict[str, str],
    monkeypatch,
) -> None:
    assert (
        client.post("/api/chat", headers=auth_headers, json={"message": "   "}).status_code == 422
    )

    fake_client = _FakeClient([RuntimeError("upstream failure")])
    monkeypatch.setattr(settings, "GEMINI_API_KEY", "test-key")
    monkeypatch.setattr(chat_service, "_create_client", lambda: fake_client)

    response = client.post(
        "/api/chat",
        headers=auth_headers,
        json={"message": "Ada task apa saja?"},
    )
    assert response.status_code == 502


def test_chat_falls_back_on_transient_503(
    client: TestClient,
    auth_headers: dict[str, str],
    monkeypatch,
) -> None:
    final_response = SimpleNamespace(
        function_calls=[],
        candidates=[],
        text="Semua data berhasil dicek lewat model cadangan.",
    )
    fake_client = _FakeClient([RuntimeError("503 UNAVAILABLE"), final_response])
    monkeypatch.setattr(settings, "GEMINI_API_KEY", "test-key")
    monkeypatch.setattr(chat_service, "_create_client", lambda: fake_client)

    response = client.post(
        "/api/chat",
        headers=auth_headers,
        json={"message": "Halo", "locale": "en"},
    )
    assert response.status_code == 200
    assert len(fake_client.models.calls) == 2
    assert fake_client.models.calls[0]["model"] != fake_client.models.calls[1]["model"]
    assert "STRICT LANGUAGE RULE" in fake_client.models.calls[0]["config"].system_instruction
    assert "default to English" in fake_client.models.calls[0]["config"].system_instruction

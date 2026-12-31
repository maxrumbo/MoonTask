from datetime import timedelta

from fastapi.testclient import TestClient

from app.core.security import create_access_token


def test_health_check(client: TestClient) -> None:
    response = client.get("/api/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok", "database": "ok"}


def test_root_endpoint(client: TestClient) -> None:
    response = client.get("/")
    assert response.status_code == 200
    assert response.json()["name"] == "MoonTask API"


def test_register_success(client: TestClient) -> None:
    response = client.post(
        "/api/auth/register",
        json={
            "name": "Dewi Lestari",
            "username": "Dewi_01",
            "password": "password123",
        },
    )
    assert response.status_code == 201
    body = response.json()
    assert body["token_type"] == "bearer"
    assert body["access_token"]
    assert body["expires_in"] > 0
    assert body["user"]["name"] == "Dewi Lestari"
    assert body["user"]["username"] == "dewi_01"
    assert "password_hash" not in body["user"]


def test_register_duplicate_username_returns_409(client: TestClient) -> None:
    response = client.post(
        "/api/auth/register",
        json={
            "name": "Another Admin",
            "username": "admin",
            "password": "password123",
        },
    )
    assert response.status_code == 409


def test_register_validation_errors(client: TestClient) -> None:
    invalid_payloads = [
        {"name": "A", "username": "valid_user", "password": "password123"},
        {"name": "Valid Name", "username": "bad user!", "password": "password123"},
        {"name": "Valid Name", "username": "valid_user", "password": "short"},
    ]
    for payload in invalid_payloads:
        response = client.post("/api/auth/register", json=payload)
        assert response.status_code == 422


def test_login_success(client: TestClient) -> None:
    response = client.post(
        "/api/auth/login",
        json={"username": "BUDI", "password": "password123"},
    )
    assert response.status_code == 200
    body = response.json()
    assert body["access_token"]
    assert body["user"]["username"] == "budi"
    assert body["user"]["name"] == "Budi Santoso"


def test_login_invalid_credentials_returns_401(client: TestClient) -> None:
    response = client.post(
        "/api/auth/login",
        json={"username": "admin", "password": "wrong-password"},
    )
    assert response.status_code == 401


def test_me_requires_valid_token(client: TestClient, auth_headers: dict[str, str]) -> None:
    assert client.get("/api/auth/me").status_code == 401
    assert (
        client.get("/api/auth/me", headers={"Authorization": "Bearer invalid.token"}).status_code
        == 401
    )

    expired_token, _ = create_access_token(
        user_id=1,
        username="admin",
        expires_delta=timedelta(seconds=-5),
    )
    assert (
        client.get("/api/auth/me", headers={"Authorization": f"Bearer {expired_token}"}).status_code
        == 401
    )

    ok_res = client.get("/api/auth/me", headers=auth_headers)
    assert ok_res.status_code == 200
    assert ok_res.json()["username"] == "admin"

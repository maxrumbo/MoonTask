from fastapi.testclient import TestClient


def test_list_users_requires_auth(client: TestClient) -> None:
    assert client.get("/api/users").status_code == 401


def test_list_users_sorted_and_excludes_password(
    client: TestClient,
    auth_headers: dict[str, str],
) -> None:
    response = client.get("/api/users", headers=auth_headers)
    assert response.status_code == 200
    users = response.json()
    assert len(users) == 4
    names = [u["name"] for u in users]
    assert names == sorted(names)
    for user in users:
        assert "password_hash" not in user
        assert set(user.keys()) == {"id", "name", "username", "created_at"}

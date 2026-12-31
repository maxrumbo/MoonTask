from fastapi.testclient import TestClient
from sqlalchemy import event
from sqlalchemy.orm import Session


def test_tasks_require_authentication(client: TestClient) -> None:
    assert client.get("/api/tasks").status_code == 401
    assert client.get("/api/tasks/1").status_code == 401
    assert client.post("/api/tasks", json={"title": "Unauth"}).status_code == 401
    assert client.put("/api/tasks/1", json={"title": "Unauth"}).status_code == 401
    assert client.patch("/api/tasks/1/status", json={"status": "Done"}).status_code == 401
    assert client.delete("/api/tasks/1").status_code == 401


def test_create_get_update_patch_delete_task(
    client: TestClient,
    auth_headers: dict[str, str],
) -> None:
    create_res = client.post(
        "/api/tasks",
        headers=auth_headers,
        json={
            "title": "  New Feature Task  ",
            "description": "Implement search filter",
            "status": "Todo",
            "deadline": "2027-01-15",
            "assignee_id": 2,
        },
    )
    assert create_res.status_code == 201
    created = create_res.json()
    task_id = created["id"]
    assert created["title"] == "New Feature Task"
    assert created["assignee"]["name"] == "Budi Santoso"
    assert created["deadline"] == "2027-01-15"

    detail_res = client.get(f"/api/tasks/{task_id}", headers=auth_headers)
    assert detail_res.status_code == 200
    assert detail_res.json()["id"] == task_id

    # PUT with explicit null clears assignee, deadline, and description
    put_res = client.put(
        f"/api/tasks/{task_id}",
        headers=auth_headers,
        json={
            "title": "Updated Feature Task",
            "description": None,
            "status": "In Progress",
            "deadline": None,
            "assignee_id": None,
        },
    )
    assert put_res.status_code == 200
    updated = put_res.json()
    assert updated["title"] == "Updated Feature Task"
    assert updated["description"] is None
    assert updated["deadline"] is None
    assert updated["assignee_id"] is None
    assert updated["assignee"] is None
    assert updated["status"] == "In Progress"

    # PATCH status only
    patch_res = client.patch(
        f"/api/tasks/{task_id}/status",
        headers=auth_headers,
        json={"status": "Done"},
    )
    assert patch_res.status_code == 200
    assert patch_res.json()["status"] == "Done"

    # DELETE returns 204 and subsequent GET returns 404
    del_res = client.delete(f"/api/tasks/{task_id}", headers=auth_headers)
    assert del_res.status_code == 204
    assert client.get(f"/api/tasks/{task_id}", headers=auth_headers).status_code == 404


def test_task_validation_and_unknown_assignee(
    client: TestClient,
    auth_headers: dict[str, str],
) -> None:
    assert client.post("/api/tasks", headers=auth_headers, json={"title": "   "}).status_code == 422
    assert (
        client.post(
            "/api/tasks",
            headers=auth_headers,
            json={"title": "Invalid Status", "status": "Blocked"},
        ).status_code
        == 422
    )
    unknown_assignee = client.post(
        "/api/tasks",
        headers=auth_headers,
        json={"title": "Bad Assignee", "assignee_id": 99999},
    )
    assert unknown_assignee.status_code == 422
    assert "does not exist" in unknown_assignee.json()["detail"]

    assert client.get("/api/tasks/99999", headers=auth_headers).status_code == 404
    assert client.delete("/api/tasks/99999", headers=auth_headers).status_code == 404


def test_list_tasks_filters_and_no_n_plus_one(
    client: TestClient,
    auth_headers: dict[str, str],
    seeded_db: Session,
) -> None:
    # Filter by status
    done_res = client.get("/api/tasks?status=Done", headers=auth_headers)
    assert done_res.status_code == 200
    done_tasks = done_res.json()
    assert len(done_tasks) == 3
    assert all(task["status"] == "Done" for task in done_tasks)

    # Filter by assignee_id + search
    filtered = client.get(
        "/api/tasks?assignee_id=2&search=documentation",
        headers=auth_headers,
    )
    assert filtered.status_code == 200
    items = filtered.json()
    assert len(items) == 1
    assert items[0]["title"] == "Finalize API Documentation"

    # Verify list_tasks uses a single SQL query (no N+1 on assignee)
    executed_sql: list[str] = []

    def before_cursor_execute(conn, cursor, statement, parameters, context, executemany):
        executed_sql.append(statement)

    engine = seeded_db.get_bind()
    event.listen(engine, "before_cursor_execute", before_cursor_execute)
    try:
        res = client.get("/api/tasks", headers=auth_headers)
    finally:
        event.remove(engine, "before_cursor_execute", before_cursor_execute)

    assert res.status_code == 200
    assert len(res.json()) == 10
    task_selects = [sql for sql in executed_sql if "FROM tasks" in sql]
    assert len(task_selects) == 1
    # Ensure no extra per-task SELECT FROM users beyond the 1 auth lookup
    user_selects = [sql for sql in executed_sql if "FROM users" in sql and "JOIN" not in sql]
    assert len(user_selects) <= 1

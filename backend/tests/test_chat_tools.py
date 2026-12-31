from datetime import datetime

from sqlalchemy.orm import Session

from app.core.config import settings
from app.services.chat_tools import (
    execute_tool,
    tool_get_task_details,
    tool_get_task_statistics,
    tool_list_tasks,
)


def test_tool_get_task_statistics_matches_seed(seeded_db: Session) -> None:
    stats = tool_get_task_statistics(seeded_db)
    assert stats["total"] == 10
    assert stats["todo"] == 4
    assert stats["in_progress"] == 3
    assert stats["done"] == 3
    assert stats["unfinished"] == 7
    assert stats["overdue"] == 2
    assert stats["due_today"] == 2


def test_tool_list_tasks_unfinished_and_due_today(seeded_db: Session) -> None:
    unfinished = tool_list_tasks(seeded_db, unfinished_only=True)
    assert unfinished["count"] == 7
    assert all(task["status"] != "Done" for task in unfinished["tasks"])

    today_iso = datetime.now(settings.tzinfo).date().isoformat()
    due_today = tool_list_tasks(seeded_db, deadline_from=today_iso, deadline_to=today_iso)
    assert due_today["count"] == 2
    titles = {task["title"] for task in due_today["tasks"]}
    assert titles == {"Finalize API Documentation", "Design Database Schema"}


def test_tool_get_task_details_and_error_handling(seeded_db: Session) -> None:
    found = tool_get_task_details(seeded_db, title="Kanban")
    assert found["count"] == 1
    assert found["matches"][0]["assignee"] == "Siti Rahma"

    missing = tool_get_task_details(seeded_db, title="Nonexistent Task Name")
    assert missing["count"] == 0

    bad_status = execute_tool(seeded_db, "list_tasks", {"status": "UnknownStatus"})
    assert "error" in bad_status

    bad_date = execute_tool(seeded_db, "list_tasks", {"deadline_from": "not-a-date"})
    assert "error" in bad_date

    unknown_tool = execute_tool(seeded_db, "delete_everything", {})
    assert "error" in unknown_tool

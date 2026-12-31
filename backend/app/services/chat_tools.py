from datetime import date, datetime
from typing import Any

from google.genai import types
from sqlalchemy.orm import Session

from app.core.config import settings
from app.models.task import Task, TaskStatus
from app.repositories import task_repository

MAX_TASKS_RETURNED = 50

STATUS_LOOKUP: dict[str, TaskStatus] = {
    "todo": TaskStatus.TODO,
    "to do": TaskStatus.TODO,
    "in progress": TaskStatus.IN_PROGRESS,
    "in_progress": TaskStatus.IN_PROGRESS,
    "done": TaskStatus.DONE,
}


def _today() -> date:
    return datetime.now(settings.tzinfo).date()


def _parse_date(value: Any) -> date | None:
    if not value or not isinstance(value, str):
        return None
    try:
        return date.fromisoformat(value.strip())
    except ValueError:
        return None


def _parse_status(value: Any) -> TaskStatus | None:
    if not value or not isinstance(value, str):
        return None
    return STATUS_LOOKUP.get(value.strip().lower())


def _serialize_task(task: Task) -> dict[str, Any]:
    return {
        "id": task.id,
        "title": task.title,
        "description": task.description,
        "status": task.status.value,
        "deadline": task.deadline.isoformat() if task.deadline else "No deadline",
        "assignee": task.assignee.name if task.assignee else "Unassigned",
        "assignee_username": task.assignee.username if task.assignee else None,
    }


def tool_list_tasks(
    db: Session,
    *,
    status: str | None = None,
    unfinished_only: bool = False,
    overdue_only: bool = False,
    assignee_name: str | None = None,
    keyword: str | None = None,
    deadline_from: str | None = None,
    deadline_to: str | None = None,
) -> dict[str, Any]:
    parsed_status = _parse_status(status)
    if status and parsed_status is None:
        return {
            "error": f"Invalid status '{status}'. Valid values: Todo, In Progress, Done.",
            "count": 0,
            "tasks": [],
        }

    parsed_from = _parse_date(deadline_from)
    parsed_to = _parse_date(deadline_to)
    if (deadline_from and parsed_from is None) or (deadline_to and parsed_to is None):
        return {
            "error": "Dates must use YYYY-MM-DD format.",
            "count": 0,
            "tasks": [],
        }

    rows = task_repository.list_tasks(
        db,
        status=parsed_status,
        unfinished_only=bool(unfinished_only),
        overdue_only=bool(overdue_only),
        today=_today(),
        assignee_name=assignee_name,
        search=keyword,
        deadline_from=parsed_from,
        deadline_to=parsed_to,
    )
    limited = rows[:MAX_TASKS_RETURNED]
    return {
        "count": len(rows),
        "truncated": len(rows) > MAX_TASKS_RETURNED,
        "tasks": [_serialize_task(task) for task in limited],
    }


def tool_get_task_statistics(db: Session) -> dict[str, Any]:
    today = _today()
    stats = task_repository.get_statistics(db, today=today)
    return {"today": today.isoformat(), **stats}


def tool_get_task_details(db: Session, *, title: str = "") -> dict[str, Any]:
    cleaned = title.strip()
    if not cleaned:
        return {"error": "A task title keyword is required.", "count": 0, "matches": []}

    matches = task_repository.find_by_title(db, cleaned)
    return {
        "count": len(matches),
        "matches": [_serialize_task(task) for task in matches[:MAX_TASKS_RETURNED]],
    }


TOOL_DECLARATIONS: list[types.FunctionDeclaration] = [
    types.FunctionDeclaration(
        name="list_tasks",
        description=(
            "List tasks from PostgreSQL with optional filters for status, unfinished tasks, "
            "overdue tasks, assignee name, keyword, or deadline date range (YYYY-MM-DD). "
            "To find tasks due on a specific date such as today, pass both deadline_from "
            "and deadline_to with that YYYY-MM-DD date."
        ),
        parameters_json_schema={
            "type": "object",
            "properties": {
                "status": {
                    "type": "string",
                    "enum": ["Todo", "In Progress", "Done"],
                    "description": "Exact task status filter.",
                },
                "unfinished_only": {
                    "type": "boolean",
                    "description": "If true, returns only tasks whose status is not Done.",
                },
                "overdue_only": {
                    "type": "boolean",
                    "description": "If true, returns unfinished tasks past their deadline.",
                },
                "assignee_name": {
                    "type": "string",
                    "description": "Filter by assignee full name or username (partial match).",
                },
                "keyword": {
                    "type": "string",
                    "description": "Search keyword matching task title or description.",
                },
                "deadline_from": {
                    "type": "string",
                    "description": "Start of deadline range in YYYY-MM-DD format (inclusive).",
                },
                "deadline_to": {
                    "type": "string",
                    "description": "End of deadline range in YYYY-MM-DD format (inclusive).",
                },
            },
        },
    ),
    types.FunctionDeclaration(
        name="get_task_statistics",
        description=(
            "Get exact task counts from the database: total, todo, in_progress, done, "
            "unfinished, overdue, and due_today."
        ),
        parameters_json_schema={"type": "object", "properties": {}},
    ),
    types.FunctionDeclaration(
        name="get_task_details",
        description=(
            "Look up one or more tasks by title (case-insensitive partial match) to check "
            "their assignee, status, deadline, and description."
        ),
        parameters_json_schema={
            "type": "object",
            "properties": {
                "title": {
                    "type": "string",
                    "description": "Full or partial title of the task.",
                },
            },
            "required": ["title"],
        },
    ),
]


def execute_tool(db: Session, name: str, args: dict[str, Any] | None) -> dict[str, Any]:
    safe_args = dict(args or {})
    if name == "list_tasks":
        allowed = {
            "status",
            "unfinished_only",
            "overdue_only",
            "assignee_name",
            "keyword",
            "deadline_from",
            "deadline_to",
        }
        filtered = {k: v for k, v in safe_args.items() if k in allowed}
        return tool_list_tasks(db, **filtered)

    if name == "get_task_statistics":
        return tool_get_task_statistics(db)

    if name == "get_task_details":
        return tool_get_task_details(db, title=str(safe_args.get("title", "")))

    return {"error": f"Unknown tool '{name}'."}

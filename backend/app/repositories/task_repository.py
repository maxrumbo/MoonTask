from datetime import UTC, date, datetime
from typing import Any

from sqlalchemy import case, func, or_, select
from sqlalchemy.orm import Session, joinedload

from app.models.task import Task, TaskStatus
from app.models.user import User


def list_tasks(
    db: Session,
    *,
    status: TaskStatus | None = None,
    assignee_id: int | None = None,
    search: str | None = None,
    unfinished_only: bool = False,
    overdue_only: bool = False,
    today: date | None = None,
    assignee_name: str | None = None,
    deadline_from: date | None = None,
    deadline_to: date | None = None,
) -> list[Task]:
    stmt = select(Task).options(joinedload(Task.assignee))

    if status is not None:
        stmt = stmt.where(Task.status == status)

    if unfinished_only:
        stmt = stmt.where(Task.status != TaskStatus.DONE)

    if overdue_only and today is not None:
        stmt = stmt.where(
            Task.status != TaskStatus.DONE,
            Task.deadline.is_not(None),
            Task.deadline < today,
        )

    if assignee_id is not None:
        stmt = stmt.where(Task.assignee_id == assignee_id)

    if assignee_name:
        pattern = f"%{assignee_name.strip()}%"
        stmt = stmt.join(Task.assignee).where(
            or_(User.name.ilike(pattern), User.username.ilike(pattern))
        )

    if search:
        pattern = f"%{search.strip()}%"
        stmt = stmt.where(or_(Task.title.ilike(pattern), Task.description.ilike(pattern)))

    if deadline_from is not None:
        stmt = stmt.where(Task.deadline.is_not(None), Task.deadline >= deadline_from)

    if deadline_to is not None:
        stmt = stmt.where(Task.deadline.is_not(None), Task.deadline <= deadline_to)

    stmt = stmt.order_by(Task.deadline.asc().nulls_last(), Task.id.desc())
    return list(db.execute(stmt).scalars().all())


def get_by_id(db: Session, task_id: int) -> Task | None:
    stmt = (
        select(Task)
        .options(joinedload(Task.assignee))
        .where(Task.id == task_id)
        .execution_options(populate_existing=True)
    )
    return db.execute(stmt).scalar_one_or_none()


def find_by_title(db: Session, title_query: str) -> list[Task]:
    pattern = f"%{title_query.strip()}%"
    stmt = (
        select(Task)
        .options(joinedload(Task.assignee))
        .where(Task.title.ilike(pattern))
        .order_by(Task.id.asc())
    )
    return list(db.execute(stmt).scalars().all())


def get_statistics(db: Session, *, today: date) -> dict[str, int]:
    stmt = select(
        func.count(Task.id).label("total"),
        func.coalesce(func.sum(case((Task.status == TaskStatus.TODO, 1), else_=0)), 0).label(
            "todo"
        ),
        func.coalesce(func.sum(case((Task.status == TaskStatus.IN_PROGRESS, 1), else_=0)), 0).label(
            "in_progress"
        ),
        func.coalesce(func.sum(case((Task.status == TaskStatus.DONE, 1), else_=0)), 0).label(
            "done"
        ),
        func.coalesce(
            func.sum(
                case(
                    (
                        (Task.status != TaskStatus.DONE)
                        & Task.deadline.is_not(None)
                        & (Task.deadline < today),
                        1,
                    ),
                    else_=0,
                )
            ),
            0,
        ).label("overdue"),
        func.coalesce(func.sum(case((Task.deadline == today, 1), else_=0)), 0).label("due_today"),
    )
    row = db.execute(stmt).one()
    total = int(row.total)
    done = int(row.done)
    return {
        "total": total,
        "todo": int(row.todo),
        "in_progress": int(row.in_progress),
        "done": done,
        "unfinished": total - done,
        "overdue": int(row.overdue),
        "due_today": int(row.due_today),
    }


def create(db: Session, *, data: dict[str, Any]) -> Task:
    task = Task(**data)
    db.add(task)
    db.commit()
    loaded = get_by_id(db, task.id)
    assert loaded is not None
    return loaded


def update(db: Session, task: Task, *, data: dict[str, Any]) -> Task:
    for key, value in data.items():
        setattr(task, key, value)
    task.updated_at = datetime.now(UTC)
    db.commit()
    db.expire(task)
    loaded = get_by_id(db, task.id)
    assert loaded is not None
    return loaded


def delete(db: Session, task: Task) -> None:
    db.delete(task)
    db.commit()

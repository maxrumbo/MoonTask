from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.task import Task, TaskStatus
from app.repositories import task_repository, user_repository
from app.schemas.task import TaskCreate, TaskStatusUpdate, TaskUpdate


def _ensure_assignee_exists(db: Session, assignee_id: int | None) -> None:
    if assignee_id is None:
        return
    assignee = user_repository.get_by_id(db, assignee_id)
    if assignee is None:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
            detail=f"Assignee with id {assignee_id} does not exist",
        )


def list_tasks(
    db: Session,
    *,
    status_filter: TaskStatus | None = None,
    assignee_id: int | None = None,
    search: str | None = None,
) -> list[Task]:
    return task_repository.list_tasks(
        db,
        status=status_filter,
        assignee_id=assignee_id,
        search=search,
    )


def get_task(db: Session, task_id: int) -> Task:
    task = task_repository.get_by_id(db, task_id)
    if task is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Task not found",
        )
    return task


def create_task(db: Session, payload: TaskCreate) -> Task:
    _ensure_assignee_exists(db, payload.assignee_id)
    return task_repository.create(db, data=payload.model_dump())


def update_task(db: Session, task_id: int, payload: TaskUpdate) -> Task:
    task = get_task(db, task_id)
    _ensure_assignee_exists(db, payload.assignee_id)
    return task_repository.update(db, task, data=payload.model_dump())


def update_task_status(db: Session, task_id: int, payload: TaskStatusUpdate) -> Task:
    task = get_task(db, task_id)
    return task_repository.update(db, task, data={"status": payload.status})


def delete_task(db: Session, task_id: int) -> None:
    task = get_task(db, task_id)
    task_repository.delete(db, task)

from fastapi import APIRouter, Depends, Query, Response, status
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.core.database import get_db
from app.models.task import Task, TaskStatus
from app.models.user import User
from app.schemas.task import TaskCreate, TaskResponse, TaskStatusUpdate, TaskUpdate
from app.services import task_service

router = APIRouter(prefix="/tasks", tags=["Tasks"])


@router.get(
    "",
    response_model=list[TaskResponse],
    status_code=status.HTTP_200_OK,
    summary="List tasks with optional status, assignee, and search filters",
    responses={401: {"description": "Authentication required"}},
)
def list_tasks(
    status_filter: TaskStatus | None = Query(default=None, alias="status"),
    assignee_id: int | None = Query(default=None, ge=1),
    search: str | None = Query(default=None, max_length=200),
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
) -> list[Task]:
    return task_service.list_tasks(
        db,
        status_filter=status_filter,
        assignee_id=assignee_id,
        search=search,
    )


@router.get(
    "/{task_id}",
    response_model=TaskResponse,
    status_code=status.HTTP_200_OK,
    summary="Get task details by ID",
    responses={
        401: {"description": "Authentication required"},
        404: {"description": "Task not found"},
    },
)
def get_task(
    task_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
) -> Task:
    return task_service.get_task(db, task_id)


@router.post(
    "",
    response_model=TaskResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Create a new task",
    responses={
        401: {"description": "Authentication required"},
        422: {"description": "Validation error or unknown assignee"},
    },
)
def create_task(
    payload: TaskCreate,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
) -> Task:
    return task_service.create_task(db, payload)


@router.put(
    "/{task_id}",
    response_model=TaskResponse,
    status_code=status.HTTP_200_OK,
    summary="Replace all editable fields of a task (supports explicit null to clear)",
    responses={
        401: {"description": "Authentication required"},
        404: {"description": "Task not found"},
        422: {"description": "Validation error or unknown assignee"},
    },
)
def update_task(
    task_id: int,
    payload: TaskUpdate,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
) -> Task:
    return task_service.update_task(db, task_id, payload)


@router.patch(
    "/{task_id}/status",
    response_model=TaskResponse,
    status_code=status.HTTP_200_OK,
    summary="Quickly update only a task's status",
    responses={
        401: {"description": "Authentication required"},
        404: {"description": "Task not found"},
        422: {"description": "Invalid status value"},
    },
)
def update_task_status(
    task_id: int,
    payload: TaskStatusUpdate,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
) -> Task:
    return task_service.update_task_status(db, task_id, payload)


@router.delete(
    "/{task_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Delete a task by ID",
    responses={
        401: {"description": "Authentication required"},
        404: {"description": "Task not found"},
    },
)
def delete_task(
    task_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
) -> Response:
    task_service.delete_task(db, task_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)

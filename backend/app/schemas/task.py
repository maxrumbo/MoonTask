from datetime import date, datetime

from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.models.task import TaskStatus
from app.schemas.user import UserSummary


class TaskPayload(BaseModel):
    title: str = Field(..., min_length=1, max_length=255, examples=["Implement Login Page"])
    description: str | None = Field(
        default=None,
        max_length=2000,
        examples=["Build login and register forms with JWT auth."],
    )
    status: TaskStatus = Field(default=TaskStatus.TODO, examples=[TaskStatus.TODO.value])
    deadline: date | None = Field(default=None, examples=["2026-12-31"])
    assignee_id: int | None = Field(default=None, ge=1, examples=[2])

    @field_validator("title")
    @classmethod
    def validate_title(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Title cannot be empty")
        return cleaned

    @field_validator("description")
    @classmethod
    def normalize_description(cls, value: str | None) -> str | None:
        if value is None:
            return None
        cleaned = value.strip()
        return cleaned if cleaned else None


class TaskCreate(TaskPayload):
    pass


class TaskUpdate(TaskPayload):
    pass


class TaskStatusUpdate(BaseModel):
    status: TaskStatus = Field(..., examples=[TaskStatus.IN_PROGRESS.value])


class TaskResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    description: str | None
    status: TaskStatus
    deadline: date | None
    assignee_id: int | None
    assignee: UserSummary | None
    created_at: datetime
    updated_at: datetime

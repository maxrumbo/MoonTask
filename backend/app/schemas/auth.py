import re
from typing import Literal

from pydantic import BaseModel, Field, field_validator

from app.schemas.user import UserResponse

USERNAME_PATTERN = re.compile(r"^[a-z0-9_.]+$")


class RegisterRequest(BaseModel):
    name: str = Field(..., min_length=2, max_length=120, examples=["Dewi Lestari"])
    username: str = Field(..., min_length=3, max_length=50, examples=["dewi"])
    password: str = Field(..., min_length=8, max_length=128, examples=["password123"])

    @field_validator("name")
    @classmethod
    def validate_name(cls, value: str) -> str:
        cleaned = value.strip()
        if len(cleaned) < 2:
            raise ValueError("Name must be at least 2 characters")
        return cleaned

    @field_validator("username")
    @classmethod
    def validate_username(cls, value: str) -> str:
        cleaned = value.strip().lower()
        if len(cleaned) < 3 or len(cleaned) > 50:
            raise ValueError("Username must be between 3 and 50 characters")
        if not USERNAME_PATTERN.match(cleaned):
            raise ValueError("Username may only contain letters, numbers, underscores, and dots")
        return cleaned


class LoginRequest(BaseModel):
    username: str = Field(..., min_length=1, max_length=50, examples=["admin"])
    password: str = Field(..., min_length=1, max_length=128, examples=["password123"])

    @field_validator("username")
    @classmethod
    def normalize_username(cls, value: str) -> str:
        cleaned = value.strip().lower()
        if not cleaned:
            raise ValueError("Username is required")
        return cleaned


class AuthResponse(BaseModel):
    access_token: str
    token_type: Literal["bearer"] = "bearer"
    expires_in: int
    user: UserResponse

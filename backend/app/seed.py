"""Idempotent database seeder for MoonTask.

Run with: python -m app.seed
"""

from datetime import datetime, timedelta

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.database import SessionLocal
from app.core.security import hash_password
from app.models import Task, TaskStatus, User

DEMO_USERS = [
    {"username": "admin", "name": "Admin", "password": "password123"},
    {"username": "budi", "name": "Budi Santoso", "password": "password123"},
    {"username": "siti", "name": "Siti Rahma", "password": "password123"},
    {"username": "andi", "name": "Andi Wijaya", "password": "password123"},
]


def seed_database(db: Session) -> dict[str, int]:
    """Ensure default users and initial sample tasks exist without duplicating data."""
    users_by_username: dict[str, User] = {}
    users_created = 0

    for item in DEMO_USERS:
        existing = db.execute(
            select(User).where(User.username == item["username"])
        ).scalar_one_or_none()
        if existing is None:
            user = User(
                username=item["username"],
                name=item["name"],
                password_hash=hash_password(item["password"]),
            )
            db.add(user)
            db.flush()
            users_by_username[user.username] = user
            users_created += 1
        else:
            users_by_username[existing.username] = existing

    task_count = db.execute(select(func.count()).select_from(Task)).scalar_one()
    tasks_created = 0

    if task_count == 0:
        today = datetime.now(settings.tzinfo).date()
        sample_tasks = [
            {
                "title": "Finalize API Documentation",
                "description": (
                    "Verify all Postman examples, error responses, and environment variables."
                ),
                "status": TaskStatus.IN_PROGRESS,
                "deadline": today,
                "assignee_id": users_by_username["budi"].id,
            },
            {
                "title": "Design Database Schema",
                "description": (
                    "Create PostgreSQL schema, Alembic migration, and matching ERD diagram."
                ),
                "status": TaskStatus.DONE,
                "deadline": today,
                "assignee_id": users_by_username["siti"].id,
            },
            {
                "title": "Implement JWT Authentication",
                "description": ("Build register, login, and bearer token verification middleware."),
                "status": TaskStatus.DONE,
                "deadline": today - timedelta(days=3),
                "assignee_id": users_by_username["admin"].id,
            },
            {
                "title": "Fix Login Session Redirect",
                "description": (
                    "Ensure invalid login credentials show inline errors without reloading."
                ),
                "status": TaskStatus.TODO,
                "deadline": today - timedelta(days=2),
                "assignee_id": users_by_username["andi"].id,
            },
            {
                "title": "Audit PostgreSQL Query Performance",
                "description": (
                    "Check eager loading on task assignee joins and confirm index usage."
                ),
                "status": TaskStatus.IN_PROGRESS,
                "deadline": today - timedelta(days=1),
                "assignee_id": users_by_username["budi"].id,
            },
            {
                "title": "Build Kanban Board UI",
                "description": (
                    "Implement 3-column task board with quick status switching and drag-and-drop."
                ),
                "status": TaskStatus.IN_PROGRESS,
                "deadline": today + timedelta(days=2),
                "assignee_id": users_by_username["siti"].id,
            },
            {
                "title": "Integrate AI Chatbot Assistant",
                "description": ("Connect Gemini function calling to live PostgreSQL task queries."),
                "status": TaskStatus.TODO,
                "deadline": today + timedelta(days=3),
                "assignee_id": users_by_username["budi"].id,
            },
            {
                "title": "Write Backend Unit Tests",
                "description": (
                    "Add pytest coverage for auth, task CRUD, query count, and chatbot tools."
                ),
                "status": TaskStatus.DONE,
                "deadline": today + timedelta(days=4),
                "assignee_id": users_by_username["andi"].id,
            },
            {
                "title": "Prepare Docker Compose Deployment",
                "description": (
                    "Containerize PostgreSQL, FastAPI, and Next.js for one-command startup."
                ),
                "status": TaskStatus.TODO,
                "deadline": None,
                "assignee_id": users_by_username["admin"].id,
            },
            {
                "title": "Draft Team Onboarding Guide",
                "description": (
                    "Document local setup steps, demo accounts, and troubleshooting notes."
                ),
                "status": TaskStatus.TODO,
                "deadline": today + timedelta(days=6),
                "assignee_id": None,
            },
        ]

        for payload in sample_tasks:
            db.add(Task(**payload))
        tasks_created = len(sample_tasks)

    db.commit()
    return {"users_created": users_created, "tasks_created": tasks_created}


def main() -> None:
    with SessionLocal() as db:
        result = seed_database(db)
        print(
            f"Seed complete: {result['users_created']} user(s) created, "
            f"{result['tasks_created']} task(s) created."
        )


if __name__ == "__main__":
    main()

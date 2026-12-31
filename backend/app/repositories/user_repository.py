from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.user import User


def get_by_id(db: Session, user_id: int) -> User | None:
    return db.execute(select(User).where(User.id == user_id)).scalar_one_or_none()


def get_by_username(db: Session, username: str) -> User | None:
    return db.execute(select(User).where(User.username == username)).scalar_one_or_none()


def list_all(db: Session) -> list[User]:
    stmt = select(User).order_by(User.name.asc(), User.id.asc())
    return list(db.execute(stmt).scalars().all())


def create(db: Session, *, name: str, username: str, password_hash: str) -> User:
    user = User(name=name, username=username, password_hash=password_hash)
    db.add(user)
    db.commit()
    db.refresh(user)
    return user

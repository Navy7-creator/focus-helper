from datetime import datetime, timedelta, timezone
from typing import Annotated

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from ..database import SessionLocal
from ..models import FocusSessions, Todos
from .auth import get_current_user

router = APIRouter(prefix="/analytics", tags=["analytics"])


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


db_dependency = Annotated[Session, Depends(get_db)]
user_dependency = Annotated[dict, Depends(get_current_user)]


@router.get("/summary")
async def get_summary(user: user_dependency, db: db_dependency):
    owner_id = user.get("id")
    todos = db.query(Todos).filter(Todos.owner_id == owner_id).all()
    since = datetime.now(timezone.utc) - timedelta(days=6)
    sessions = (
        db.query(FocusSessions)
        .filter(
            FocusSessions.owner_id == owner_id,
            FocusSessions.created_at >= since,
            FocusSessions.completed.is_(True),
        )
        .order_by(FocusSessions.created_at)
        .all()
    )

    days = {
        (datetime.now(timezone.utc).date() - timedelta(days=offset)).isoformat(): 0
        for offset in range(6, -1, -1)
    }
    for session in sessions:
        created_at = session.created_at
        if created_at.tzinfo is None:
            created_at = created_at.replace(tzinfo=timezone.utc)
        day = created_at.astimezone(timezone.utc).date().isoformat()
        if day in days:
            days[day] += session.duration_minutes

    completed = sum(1 for todo in todos if todo.complete)
    return {
        "total_tasks": len(todos),
        "completed_tasks": completed,
        "completion_rate": round(completed / len(todos) * 100) if todos else 0,
        "focus_minutes": sum(session.duration_minutes for session in sessions),
        "completed_sprints": sum(1 for session in sessions if session.mode == "pomodoro"),
        "weekly_focus": [{"date": day, "minutes": minutes} for day, minutes in days.items()],
    }

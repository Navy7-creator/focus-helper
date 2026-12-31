from typing import Annotated, Optional

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from ..database import SessionLocal
from ..models import FocusSessions, Todos
from .auth import get_current_user

router = APIRouter(prefix="/sessions", tags=["sessions"])


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


db_dependency = Annotated[Session, Depends(get_db)]
user_dependency = Annotated[dict, Depends(get_current_user)]


class FocusSessionRequest(BaseModel):
    duration_minutes: int = Field(gt=0, le=240)
    mode: str = "pomodoro"
    completed: bool = True
    todo_id: Optional[int] = Field(default=None, gt=0)


@router.post("/", status_code=201)
async def create_session(
    session_request: FocusSessionRequest,
    user: user_dependency,
    db: db_dependency,
):
    todo = None
    if session_request.completed and session_request.todo_id is not None:
        todo = (
            db.query(Todos)
            .filter(
                Todos.id == session_request.todo_id,
                Todos.owner_id == user.get("id"),
            )
            .first()
        )
        if todo is None:
            raise HTTPException(status_code=404, detail="Todo not found.")

    session = FocusSessions(
        duration_minutes=session_request.duration_minutes,
        mode=session_request.mode,
        completed=session_request.completed,
        owner_id=user.get("id"),
    )
    db.add(session)

    if todo is not None:
        todo.actual_pomodoros = (todo.actual_pomodoros or 0) + 1

    db.commit()
    db.refresh(session)
    return session

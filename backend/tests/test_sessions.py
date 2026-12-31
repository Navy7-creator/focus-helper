import asyncio
from datetime import date

import pytest
from fastapi import HTTPException
from sqlalchemy import create_engine
from sqlalchemy.orm import Session
from sqlalchemy.pool import StaticPool

from ..database import Base
from ..models import FocusSessions, Todos
from ..routers.sessions import FocusSessionRequest, create_session
from ..routers.todos import TodoRequest


@pytest.fixture
def db_session():
    engine = create_engine(
        "sqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    Base.metadata.create_all(bind=engine)
    with Session(engine) as session:
        yield session
    Base.metadata.drop_all(bind=engine)
    engine.dispose()


def test_todo_request_parses_planner_date():
    todo = TodoRequest(title="Plan work", scheduled_date="2026-12-25")

    assert todo.scheduled_date == date(2026, 12, 25)


def test_completed_session_increments_owned_todo(db_session):
    todo = Todos(
        title="Focus task",
        priority=2,
        complete=False,
        owner_id=3,
        actual_pomodoros=0,
    )
    db_session.add(todo)
    db_session.commit()
    db_session.refresh(todo)

    asyncio.run(create_session(
        FocusSessionRequest(duration_minutes=25, todo_id=todo.id),
        {"id": 3},
        db_session,
    ))

    assert todo.actual_pomodoros == 1
    assert db_session.query(FocusSessions).count() == 1


def test_session_rejects_another_users_todo(db_session):
    todo = Todos(
        title="Private task",
        priority=2,
        complete=False,
        owner_id=8,
        actual_pomodoros=0,
    )
    db_session.add(todo)
    db_session.commit()
    db_session.refresh(todo)

    with pytest.raises(HTTPException) as error:
        asyncio.run(create_session(
            FocusSessionRequest(duration_minutes=25, todo_id=todo.id),
            {"id": 3},
            db_session,
        ))

    assert error.value.status_code == 404
    assert db_session.query(FocusSessions).count() == 0

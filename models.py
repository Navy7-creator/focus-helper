from datetime import datetime, timezone
from sqlalchemy import Column, Integer, String, Boolean, ForeignKey, DateTime, Text, Date
from .database import Base


class Users(Base):
    __tablename__ = 'users'

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True)
    username = Column(String, unique=True)
    first_name = Column(String)
    last_name = Column(String)
    hashed_password = Column(String)
    is_active = Column(Boolean, default=True)
    role = Column(String)
    phone_number = Column(String, nullable=True)


class Todos(Base):
    __tablename__ = 'todos'

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, nullable=False)
    description = Column(String, nullable=True)
    priority = Column(Integer, default=1)
    complete = Column(Boolean, default=False)
    owner_id = Column(Integer, ForeignKey("users.id"))

    # --- Planner Fields ---
    scheduled_date = Column(Date, nullable=True)        # Target day (e.g., 2026-10-15)
    start_time = Column(String, nullable=True)          # Target timeblock (e.g., "09:30")
    estimated_pomodoros = Column(Integer, default=1)   # Expected 25m focus blocks
    actual_pomodoros = Column(Integer, default=0)      # Completed focus blocks


class FleetingNotes(Base):
    __tablename__ = 'fleeting_notes'

    id = Column(Integer, primary_key=True, index=True)
    content = Column(Text, nullable=False)
    is_processed = Column(Boolean, default=False)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    owner_id = Column(Integer, ForeignKey("users.id"))


class FocusSessions(Base):
    __tablename__ = 'focus_sessions'

    id = Column(Integer, primary_key=True, index=True)
    duration_minutes = Column(Integer, nullable=False)
    mode = Column(String, default="pomodoro")
    completed = Column(Boolean, default=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    owner_id = Column(Integer, ForeignKey("users.id"))
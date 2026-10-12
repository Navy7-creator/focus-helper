from typing import Annotated
from pydantic import BaseModel, Field
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from ..database import SessionLocal
from ..models import FleetingNotes
from .auth import get_current_user

router = APIRouter(prefix="/notes", tags=["notes"])

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

db_dep = Annotated[Session, Depends(get_db)]
user_dep = Annotated[dict, Depends(get_current_user)]

class NoteCreate(BaseModel):
    content: str = Field(min_length=1)

@router.get("/")
async def get_all_notes(user: user_dep, db: db_dep):
    return (
        db.query(FleetingNotes)
        .filter(FleetingNotes.owner_id == user.get("id"))
        .order_by(FleetingNotes.created_at.desc())
        .all()
    )

@router.post("/", status_code=status.HTTP_201_CREATED)
async def create_note(note_data: NoteCreate, user: user_dep, db: db_dep):
    new_note = FleetingNotes(
        content=note_data.content,
        owner_id=user.get("id"),
    )
    db.add(new_note)
    db.commit()
    db.refresh(new_note)
    return new_note

@router.delete("/{note_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_note(note_id: int, user: user_dep, db: db_dep):
    note = (
        db.query(FleetingNotes)
        .filter(FleetingNotes.id == note_id, FleetingNotes.owner_id == user.get("id"))
        .first()
    )
    if not note:
        raise HTTPException(status_code=404, detail="Note not found")
    db.delete(note)
    db.commit()
import difflib
from uuid import UUID

from sqlalchemy.orm import Session

from app.models import ActivityEvent


def unified_diff(path: str, old: str, new: str) -> str:
    return "".join(difflib.unified_diff(old.splitlines(True), new.splitlines(True), fromfile=f"a/{path}", tofile=f"b/{path}"))


def record_event(db: Session, session_id: UUID, event_type: str, data: dict | None = None, origin: str = "server_verified") -> ActivityEvent:
    event = ActivityEvent(session_id=session_id, event_type=event_type, event_data=data or {}, evidence_origin=origin)
    db.add(event)
    return event


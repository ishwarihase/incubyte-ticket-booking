"""Event routes.

Order matters: the literal ``/search`` path is declared before ``/{event_id}``
so it is never mistaken for an id.
"""

from __future__ import annotations

from fastapi import APIRouter, Depends, Response, status
from sqlalchemy.orm import Session

from app.core.deps import get_current_user, require_admin
from app.database import get_db
from app.models import Event, User
from app.schemas.event import EventCreate, EventPublic, EventUpdate
from app.services.event_service import EventService

router = APIRouter(prefix="/events", tags=["events"])


@router.get("", response_model=list[EventPublic])
def list_upcoming_events(
    session: Session = Depends(get_db),
    _: User = Depends(get_current_user),
) -> list[Event]:
    """Every event that has not started yet, soonest first."""
    return EventService(session).list_upcoming()


@router.get("/{event_id}", response_model=EventPublic)
def get_event(
    event_id: int,
    session: Session = Depends(get_db),
    _: User = Depends(get_current_user),
) -> Event:
    return EventService(session).get(event_id)


@router.post("", response_model=EventPublic, status_code=status.HTTP_201_CREATED)
def create_event(
    payload: EventCreate,
    session: Session = Depends(get_db),
    _: User = Depends(require_admin),
) -> Event:
    """Add a new event. Administrators only."""
    return EventService(session).create(payload)


@router.put("/{event_id}", response_model=EventPublic)
def update_event(
    event_id: int,
    payload: EventUpdate,
    session: Session = Depends(get_db),
    _: User = Depends(require_admin),
) -> Event:
    """Update any subset of an event's fields. Administrators only."""
    return EventService(session).update(event_id, payload)


@router.delete("/{event_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_event(
    event_id: int,
    session: Session = Depends(get_db),
    _: User = Depends(require_admin),
) -> Response:
    """Remove an event. Administrators only."""
    EventService(session).delete(event_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)

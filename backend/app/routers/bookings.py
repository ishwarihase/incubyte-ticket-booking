"""Booking routes that are not nested under an event."""

from __future__ import annotations

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.deps import get_current_user
from app.database import get_db
from app.models import Booking, User
from app.schemas.booking import BookingPublic
from app.services.booking_service import BookingService

router = APIRouter(prefix="/bookings", tags=["bookings"])


@router.get("/me", response_model=list[BookingPublic])
def my_bookings(
    session: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> list[Booking]:
    """Every booking the signed-in user has made, newest first."""
    return BookingService(session).list_for_user(user)

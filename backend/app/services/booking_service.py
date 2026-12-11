"""Booking rules.

Each rule lives in exactly one place here, so the router stays a thin adapter
and the rules can be tested without going through HTTP.
"""

from __future__ import annotations

from decimal import Decimal

from sqlalchemy.orm import Session

from app.core.errors import ConflictError, ForbiddenError, NotFoundError, ValidationError
from app.core.timeutils import utcnow
from app.models import Booking, BookingStatus, Event, User
from app.repositories.booking_repository import BookingRepository
from app.repositories.event_repository import EventRepository


class BookingService:
    """Books, lists and cancels tickets."""

    def __init__(self, session: Session) -> None:
        self._session = session
        self._bookings = BookingRepository(session)
        self._events = EventRepository(session)

    def book(self, user: User, event_id: int, tickets: int) -> Booking:
        event = self._get_event(event_id)
        self._reject_if_started(event, action="booked")

        if tickets > event.seats_available:
            raise ValidationError(
                f"Only {event.seats_available} seat(s) left for this event, "
                f"but {tickets} were requested."
            )

        event.seats_available -= tickets
        booking = Booking(
            user_id=user.id,
            event_id=event.id,
            tickets=tickets,
            total_price=(event.ticket_price * tickets).quantize(Decimal("0.01")),
            status=BookingStatus.CONFIRMED.value,
            booked_at=utcnow(),
        )
        self._events.save(event)
        return self._bookings.add(booking)

    def list_for_user(self, user: User) -> list[Booking]:
        return self._bookings.list_for_user(user.id)

    def cancel(self, user: User, booking_id: int) -> Booking:
        booking = self._bookings.get_by_id(booking_id)
        if booking is None:
            raise NotFoundError("Booking not found.")
        if booking.user_id != user.id:
            raise ForbiddenError("You can only cancel your own bookings.")
        if booking.is_cancelled:
            raise ConflictError("This booking has already been cancelled.")
        self._reject_if_started(booking.event, action="cancelled")

        booking.status = BookingStatus.CANCELLED.value
        booking.cancelled_at = utcnow()
        booking.event.seats_available += booking.tickets
        return self._bookings.save(booking)

    @staticmethod
    def _reject_if_started(event: Event, *, action: str) -> None:
        """One wording for "too late", shared by booking and cancelling."""
        if event.is_past:
            raise ValidationError(
                f"This event has already started, so tickets can no longer be {action}."
            )

    def _get_event(self, event_id: int) -> Event:
        event = self._events.get_by_id(event_id)
        if event is None:
            raise NotFoundError("Event not found.")
        return event

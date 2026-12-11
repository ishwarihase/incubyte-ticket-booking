"""Request and response bodies for bookings."""

from __future__ import annotations

from pydantic import BaseModel, ConfigDict, Field

from app.schemas.common import Money, UtcDatetime
from app.schemas.event import EventPublic


class BookingRequest(BaseModel):
    """Body of POST /api/events/:id/book."""

    tickets: int = Field(ge=1, le=1000, examples=[2], description="Whole number of tickets, 1 or more")


class BookingPublic(BaseModel):
    """A booking as the API returns it, with its event for display."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    tickets: int
    total_price: Money
    status: str
    booked_at: UtcDatetime
    cancelled_at: UtcDatetime | None
    can_cancel: bool
    event: EventPublic

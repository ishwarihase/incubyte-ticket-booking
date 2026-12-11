"""Request and response bodies for events."""

from __future__ import annotations

from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.core.timeutils import to_utc_naive
from app.schemas.common import Money, UtcDatetime


class EventBase(BaseModel):
    event_code: str = Field(min_length=3, max_length=40, examples=["CONC-2026-001"])
    name: str = Field(min_length=3, max_length=200, examples=["Midnight Fusion Live"])
    venue: str = Field(min_length=2, max_length=200, examples=["Phoenix Arena, Pune"])
    category: str = Field(min_length=2, max_length=60, examples=["concert"])
    starts_at: UtcDatetime = Field(examples=["2026-12-31T18:30:00+00:00"])
    ticket_price: Decimal = Field(ge=0, max_digits=10, decimal_places=2, examples=[1499.00])
    seats_available: int = Field(ge=0, le=1_000_000, examples=[120])

    @field_validator("starts_at")
    @classmethod
    def normalise_start(cls, value: datetime) -> datetime:
        """Store every start time as naive UTC, whatever offset arrived."""
        return to_utc_naive(value)

    @field_validator("event_code")
    @classmethod
    def normalise_code(cls, value: str) -> str:
        return value.strip().upper()

    @field_validator("category")
    @classmethod
    def normalise_category(cls, value: str) -> str:
        return value.strip().lower()

    @field_validator("name", "venue")
    @classmethod
    def strip_text(cls, value: str) -> str:
        return " ".join(value.split())


class EventCreate(EventBase):
    """Body of POST /api/events."""


class EventUpdate(BaseModel):
    """Body of PUT /api/events/:id. Every field is optional."""

    event_code: str | None = Field(default=None, min_length=3, max_length=40)
    name: str | None = Field(default=None, min_length=3, max_length=200)
    venue: str | None = Field(default=None, min_length=2, max_length=200)
    category: str | None = Field(default=None, min_length=2, max_length=60)
    starts_at: UtcDatetime | None = None
    ticket_price: Decimal | None = Field(default=None, ge=0, max_digits=10, decimal_places=2)
    seats_available: int | None = Field(default=None, ge=0, le=1_000_000)

    @field_validator("starts_at")
    @classmethod
    def normalise_start(cls, value: datetime | None) -> datetime | None:
        return to_utc_naive(value) if value is not None else None

    @field_validator("event_code")
    @classmethod
    def normalise_code(cls, value: str | None) -> str | None:
        return value.strip().upper() if value is not None else None

    @field_validator("category")
    @classmethod
    def normalise_category(cls, value: str | None) -> str | None:
        return value.strip().lower() if value is not None else None

    @field_validator("name", "venue")
    @classmethod
    def strip_text(cls, value: str | None) -> str | None:
        return " ".join(value.split()) if value is not None else None


class EventPublic(BaseModel):
    """An event as the API returns it."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    event_code: str
    name: str
    venue: str
    category: str
    starts_at: UtcDatetime
    ticket_price: Money
    seats_available: int
    is_past: bool
    is_sold_out: bool


class AddSeatsRequest(BaseModel):
    """Body of POST /api/events/:id/add-seats."""

    seats: int = Field(ge=1, le=100_000, examples=[50], description="Seats to add, 1 or more")

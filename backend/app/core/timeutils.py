"""Time helpers.

Every datetime inside the application is stored as naive UTC, because SQLite
has no timezone type. Values crossing the API boundary always carry an
explicit UTC offset so a browser cannot mistake them for local time.
"""

from __future__ import annotations

from datetime import datetime, timezone

UTC = timezone.utc


def utcnow() -> datetime:
    """Current UTC time, without tzinfo, for storage."""
    return datetime.now(UTC).replace(tzinfo=None)


def to_utc_naive(value: datetime) -> datetime:
    """Normalise any datetime to naive UTC for storage."""
    if value.tzinfo is None:
        return value
    return value.astimezone(UTC).replace(tzinfo=None)


def as_utc(value: datetime) -> datetime:
    """Attach UTC to a stored datetime for output."""
    return value.replace(tzinfo=UTC) if value.tzinfo is None else value.astimezone(UTC)

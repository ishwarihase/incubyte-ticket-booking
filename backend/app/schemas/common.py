"""Types shared by several response schemas."""

from __future__ import annotations

from datetime import datetime
from decimal import Decimal
from typing import Annotated

from pydantic import PlainSerializer

from app.core.timeutils import as_utc

#: Datetimes are always serialised with an explicit UTC offset.
UtcDatetime = Annotated[
    datetime,
    PlainSerializer(lambda value: as_utc(value).isoformat(), return_type=str, when_used="json"),
]

#: Money is stored as an exact decimal and serialised as a JSON number.
Money = Annotated[
    Decimal, PlainSerializer(lambda value: float(value), return_type=float, when_used="json")
]

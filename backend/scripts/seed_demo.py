"""Create a demo database: one admin, one regular user and a set of events.

Run it from the backend directory:

    python -m scripts.seed_demo

It is safe to run twice: if any events already exist it stops without
touching your data.
"""

from __future__ import annotations

import sys
from datetime import datetime, timedelta
from decimal import Decimal
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from sqlalchemy import select  # noqa: E402

from app.core.security import hash_password  # noqa: E402
from app.core.timeutils import utcnow  # noqa: E402
from app.database import SessionLocal, init_db  # noqa: E402
from app.models import Event, User, UserRole  # noqa: E402

ADMIN = ("Ishwari Hase", "admin@ticketbox.dev", "Admin@12345")
DEMO_USER = ("Ravi Kumar", "ravi@example.com", "User@12345")

EVENTS = [
    ("CONC-2026-01", "Midnight Fusion Live", "Phoenix Marketcity Arena, Pune", "concert", 4, 2499, 180),
    ("CONF-2026-02", "PyCon India", "Hyderabad International Convention Centre", "conference", 18, 4500, 320),
    ("SPRT-2026-03", "Ranji Trophy Final", "MCA Stadium, Pune", "sports", 9, 899, 64),
    ("THTR-2026-04", "The Mousetrap", "Rangsharda Auditorium, Pune", "theatre", 6, 650, 90),
    ("WORK-2026-05", "Clean Code Bootcamp", "Incubyte Studio, Ahmedabad", "workshop", 25, 1999, 40),
    ("COME-2026-06", "Late Night Laughs", "The Habitat, Mumbai", "comedy", 12, 499, 120),
    ("CONC-2026-07", "Indie Nights: Acoustic Sessions", "antiSOCIAL, Mumbai", "concert", 33, 799, 0),
    ("SPRT-2026-08", "Pune Half Marathon", "Balewadi Stadium, Pune", "sports", 48, 1200, 4),
]


def _evening(days_ahead: int) -> datetime:
    """19:30 IST on a future day, stored as naive UTC."""
    today = utcnow().replace(hour=14, minute=0, second=0, microsecond=0)
    return today + timedelta(days=days_ahead)


def ensure_user(session, name: str, email: str, password: str, role: str) -> User:
    user = session.execute(select(User).where(User.email == email)).scalar_one_or_none()
    if user is None:
        user = User(
            name=name,
            email=email,
            password_hash=hash_password(password),
            role=role,
        )
        session.add(user)
        session.commit()
    return user


def main() -> None:
    init_db()
    with SessionLocal() as session:
        ensure_user(session, *ADMIN, UserRole.ADMIN.value)
        ensure_user(session, *DEMO_USER, UserRole.USER.value)

        if session.execute(select(Event)).first() is not None:
            print("Events already exist, nothing to seed.")
        else:
            for code, name, venue, category, days, price, seats in EVENTS:
                session.add(
                    Event(
                        event_code=code,
                        name=name,
                        venue=venue,
                        category=category,
                        starts_at=_evening(days),
                        ticket_price=Decimal(str(price)),
                        seats_available=seats,
                    )
                )
            session.commit()
            print(f"Seeded {len(EVENTS)} events.")

        print("Admin:  admin@ticketbox.dev / Admin@12345")
        print("User:   ravi@example.com / User@12345")


if __name__ == "__main__":
    main()

"""Application settings.

Every value can be overridden with an environment variable so the same code
runs locally with zero setup and in a deployed environment without edits.
"""

from __future__ import annotations

import os
from dataclasses import dataclass
from functools import lru_cache


def _csv(value: str) -> tuple[str, ...]:
    return tuple(item.strip() for item in value.split(",") if item.strip())


@dataclass(frozen=True)
class Settings:
    """Immutable settings object handed to the rest of the application."""

    app_name: str
    api_prefix: str
    database_url: str
    secret_key: str
    jwt_algorithm: str
    access_token_expire_minutes: int
    cors_origins: tuple[str, ...]


@lru_cache
def get_settings() -> Settings:
    return Settings(
        app_name="TicketBox API",
        api_prefix="/api",
        database_url=os.getenv("DATABASE_URL", "sqlite:///./ticketbox.db"),
        secret_key=os.getenv("SECRET_KEY", "dev-only-secret-change-me-before-deploying-anywhere"),
        jwt_algorithm="HS256",
        access_token_expire_minutes=int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "120")),
        cors_origins=_csv(
            os.getenv(
                "CORS_ORIGINS",
                "http://localhost:5173,http://127.0.0.1:5173,"
                "http://localhost:4173,http://127.0.0.1:4173",
            )
        ),
    )


settings = get_settings()

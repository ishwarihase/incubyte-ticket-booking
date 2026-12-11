"""Domain errors and the single place they become HTTP responses.

Services raise these instead of HTTPException so the business layer stays
independent of the web framework; routers stay thin.
"""

from __future__ import annotations

from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse


class DomainError(Exception):
    """Base class for expected, user-facing failures."""

    status_code = 400
    default_detail = "Request could not be processed."

    def __init__(self, detail: str | None = None) -> None:
        self.detail = detail or self.default_detail
        super().__init__(self.detail)


class ValidationError(DomainError):
    status_code = 400
    default_detail = "Invalid request."


class UnauthorizedError(DomainError):
    status_code = 401
    default_detail = "Not authenticated."


class ForbiddenError(DomainError):
    status_code = 403
    default_detail = "You are not allowed to do that."


class NotFoundError(DomainError):
    status_code = 404
    default_detail = "Resource not found."


class ConflictError(DomainError):
    status_code = 409
    default_detail = "That conflicts with an existing record."


def register_exception_handlers(app: FastAPI) -> None:
    @app.exception_handler(DomainError)
    async def handle_domain_error(_: Request, exc: DomainError) -> JSONResponse:
        return JSONResponse(status_code=exc.status_code, content={"detail": exc.detail})

"""Registration, login and token issuing."""

from __future__ import annotations

from sqlalchemy.orm import Session

from app.core.errors import ConflictError, UnauthorizedError
from app.core.security import create_access_token, hash_password, verify_password
from app.models import User, UserRole
from app.repositories.user_repository import UserRepository
from app.schemas.auth import LoginRequest, RegisterRequest, TokenResponse, UserPublic


class AuthService:
    """Owns the rules for creating an account and proving who you are."""

    def __init__(self, session: Session) -> None:
        self._users = UserRepository(session)

    def register(self, payload: RegisterRequest) -> TokenResponse:
        email = payload.email.lower()
        if self._users.get_by_email(email) is not None:
            raise ConflictError("An account with this email already exists.")

        user = self._users.add(
            User(
                name=payload.name.strip(),
                email=email,
                password_hash=hash_password(payload.password),
                role=UserRole.USER.value,
            )
        )
        return self._token_response(user)

    def login(self, payload: LoginRequest) -> TokenResponse:
        user = self._users.get_by_email(payload.email.lower())
        # Same message for both failures so the endpoint cannot be used to
        # discover which emails are registered.
        if user is None or not verify_password(payload.password, user.password_hash):
            raise UnauthorizedError("Incorrect email or password.")
        return self._token_response(user)

    @staticmethod
    def _token_response(user: User) -> TokenResponse:
        return TokenResponse(
            access_token=create_access_token(user.id),
            user=UserPublic.model_validate(user),
        )

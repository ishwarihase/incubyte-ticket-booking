"""Request and response bodies for authentication."""

from __future__ import annotations

from pydantic import BaseModel, ConfigDict, EmailStr, Field


class RegisterRequest(BaseModel):
    name: str = Field(min_length=2, max_length=120, examples=["Asha Menon"])
    email: EmailStr = Field(examples=["asha@example.com"])
    password: str = Field(min_length=8, max_length=128, examples=["sup3rsecret"])


class LoginRequest(BaseModel):
    email: EmailStr = Field(examples=["asha@example.com"])
    password: str = Field(min_length=1, max_length=128)


class UserPublic(BaseModel):
    """A user as the API is willing to show it."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    email: EmailStr
    role: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserPublic

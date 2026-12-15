import re
from pydantic import BaseModel, EmailStr, Field, field_validator

USERNAME_REGEX = re.compile(r"^[a-zA-Z0-9_]{3,32}$")


class SignupRequest(BaseModel):
    username: str = Field(..., min_length=3, max_length=32)
    email: EmailStr
    password: str = Field(..., min_length=8, max_length=128)

    @field_validator("username")
    @classmethod
    def validate_username(cls, value: str) -> str:
        clean = value.strip()
        if not USERNAME_REGEX.match(clean):
            raise ValueError(
                "Username must be 3–32 characters using only letters, numbers, or underscores."
            )
        return clean

    @field_validator("email")
    @classmethod
    def normalize_email(cls, value: EmailStr) -> str:
        return str(value).strip().lower()


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=1, max_length=128)

    @field_validator("email")
    @classmethod
    def normalize_email(cls, value: EmailStr) -> str:
        return str(value).strip().lower()


class AuthUserOut(BaseModel):
    id: int
    username: str
    email: str
    fullName: str
    accountType: str


class AuthResponse(BaseModel):
    message: str
    user: AuthUserOut
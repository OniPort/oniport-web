import re
from typing import Literal, Optional
from pydantic import BaseModel, EmailStr, Field, field_validator

USERNAME_REGEX = re.compile(r"^[a-zA-Z0-9_]{3,32}$")
SAFE_DATA_IMAGE_REGEX = re.compile(
    r"^data:image/(png|jpeg|webp|gif);base64,[a-zA-Z0-9+/=]+$", re.IGNORECASE
)
MAX_AVATAR_LEN = 3_000_000  # ~2 MB binary base64-encoded


def _strip_html_brackets(value: str) -> str:
    return value.replace("<", "").replace(">", "").strip()


class UserProfileOut(BaseModel):
    accountType: Literal["individual", "company"] = "individual"
    fullName: str = ""
    username: str
    email: str
    organization: str = ""
    roleTitle: str = ""
    bio: str = ""
    avatarUrl: str = ""


class UserProfileUpdate(BaseModel):
    accountType: Literal["individual", "company"] = "individual"
    fullName: str = Field(default="", max_length=80)
    username: str = Field(..., min_length=3, max_length=32)
    email: EmailStr
    organization: str = Field(default="", max_length=100)
    roleTitle: str = Field(default="", max_length=100)
    bio: str = Field(default="", max_length=500)
    avatarUrl: Optional[str] = Field(default="", max_length=MAX_AVATAR_LEN)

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

    @field_validator("fullName", "organization", "roleTitle", "bio")
    @classmethod
    def sanitize_text_fields(cls, value: str) -> str:
        return _strip_html_brackets(value)

    @field_validator("avatarUrl")
    @classmethod
    def validate_avatar_url(cls, value: Optional[str]) -> str:
        if not value:
            return ""
        clean = value.strip()
        if SAFE_DATA_IMAGE_REGEX.match(clean):
            return clean
        if clean.startswith("https://") and len(clean) <= 512:
            return clean
        raise ValueError(
            "Invalid avatarUrl. Only PNG, JPEG, WEBP, or GIF data URIs or HTTPS URLs are permitted."
        )
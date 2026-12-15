from typing import List, Optional
from pydantic import field_validator, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=True,
        extra="ignore",
    )

    PROJECT_NAME: str = "OniPort API"
    API_V1_PREFIX: str = "/api/v1"
    ENVIRONMENT: str = "development"  # "development" | "production"

    # Database
    DATABASE_URL: str = (
        "postgresql+psycopg://oniport_user:change_me_local_password@localhost:5432/oniport_db"
    )

    # JWT & Session Security
    SECRET_KEY: str = "dev_only_insecure_secret_change_before_production_32chars"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7  # 7 days

    # Cookie Settings (HttpOnly session + double-submit CSRF cookie)
    AUTH_COOKIE_NAME: str = "oniport_session"
    CSRF_COOKIE_NAME: str = "csrf_token"
    COOKIE_SECURE: bool = False
    COOKIE_SAMESITE: str = "lax"
    COOKIE_DOMAIN: Optional[str] = None

    # CORS & Frontend Redirects
    CORS_ORIGINS: str = "http://localhost:5173,http://127.0.0.1:5173,http://localhost:8080"
    FRONTEND_URL: str = "http://localhost:5173"

    # Optional Google OAuth
    GOOGLE_CLIENT_ID: Optional[str] = None
    GOOGLE_CLIENT_SECRET: Optional[str] = None
    GOOGLE_REDIRECT_URI: str = "http://localhost:8000/api/v1/auth/google/callback"

    @field_validator("ENVIRONMENT")
    @classmethod
    def validate_environment(cls, value: str) -> str:
        normalized = value.strip().lower()
        if normalized not in {"development", "production", "staging"}:
            raise ValueError("ENVIRONMENT must be 'development', 'staging', or 'production'.")
        return normalized

    @field_validator("COOKIE_SAMESITE")
    @classmethod
    def validate_samesite(cls, value: str) -> str:
        normalized = value.strip().lower()
        if normalized not in {"lax", "strict", "none"}:
            raise ValueError("COOKIE_SAMESITE must be 'lax', 'strict', or 'none'.")
        return normalized

    @model_validator(mode="after")
    def enforce_production_security(self) -> "Settings":
        if self.ENVIRONMENT == "production":
            if (
                len(self.SECRET_KEY) < 32
                or "change_before_production" in self.SECRET_KEY
                or "replace_with" in self.SECRET_KEY
            ):
                raise ValueError(
                    "In production, SECRET_KEY must be a strong random secret of at least 32 characters."
                )
            # Force Secure cookies in production HTTPS
            self.COOKIE_SECURE = True
        return self

    @property
    def cors_origins_list(self) -> List[str]:
        return [origin.strip() for origin in self.CORS_ORIGINS.split(",") if origin.strip()]

    @property
    def google_oauth_enabled(self) -> bool:
        return bool(self.GOOGLE_CLIENT_ID and self.GOOGLE_CLIENT_SECRET)


settings = Settings()
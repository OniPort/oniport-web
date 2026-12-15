import re
import secrets
from urllib.parse import quote, urlencode

import httpx
from fastapi import APIRouter, Depends, HTTPException, Request, Response, status
from fastapi.responses import RedirectResponse
from sqlalchemy import or_, select
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.security import (
    clear_auth_cookies,
    create_access_token,
    hash_password,
    set_auth_cookies,
    verify_password,
)
from app.db.session import get_db
from app.models.models import User
from app.schemas.auth import AuthResponse, AuthUserOut, LoginRequest, SignupRequest

router = APIRouter(prefix="/auth", tags=["Authentication"])


def _to_auth_user_out(user: User) -> AuthUserOut:
    return AuthUserOut(
        id=user.id,
        username=user.username,
        email=user.email,
        fullName=user.full_name or user.username,
        accountType=user.account_type,
    )


@router.post("/signup", response_model=AuthResponse, status_code=status.HTTP_201_CREATED)
def signup(
    payload: SignupRequest,
    response: Response,
    db: Session = Depends(get_db),
) -> AuthResponse:
    existing = db.scalar(
        select(User).where(
            or_(User.email == payload.email, User.username == payload.username)
        )
    )
    if existing:
        if existing.email == payload.email:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="An account with this email already exists.",
            )
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="This username is already taken.",
        )

    user = User(
        username=payload.username,
        email=payload.email,
        hashed_password=hash_password(payload.password),
        full_name=payload.username,
        account_type="individual",
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    token = create_access_token(subject=str(user.id))
    set_auth_cookies(response, token)

    return AuthResponse(
        message="Workspace account created.",
        user=_to_auth_user_out(user),
    )


@router.post("/login", response_model=AuthResponse)
def login(
    payload: LoginRequest,
    response: Response,
    db: Session = Depends(get_db),
) -> AuthResponse:
    user = db.scalar(select(User).where(User.email == payload.email))
    if not user or not user.hashed_password or not verify_password(payload.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email address or password.",
        )

    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="This workspace account is disabled.",
        )

    token = create_access_token(subject=str(user.id))
    set_auth_cookies(response, token)

    return AuthResponse(
        message="Signed in successfully.",
        user=_to_auth_user_out(user),
    )


@router.post("/logout", status_code=status.HTTP_200_OK)
def logout(response: Response) -> dict:
    clear_auth_cookies(response)
    return {"message": "Signed out successfully."}


@router.get("/google")
def google_oauth_login() -> RedirectResponse:
    frontend_base = settings.FRONTEND_URL.rstrip("/")
    if not settings.google_oauth_enabled:
        error_msg = quote("Google OAuth is not configured on this server yet.")
        return RedirectResponse(url=f"{frontend_base}/?auth_error={error_msg}", status_code=302)

    state = secrets.token_urlsafe(24)
    params = urlencode(
        {
            "client_id": settings.GOOGLE_CLIENT_ID,
            "redirect_uri": settings.GOOGLE_REDIRECT_URI,
            "response_type": "code",
            "scope": "openid email profile",
            "state": state,
            "access_type": "online",
            "prompt": "select_account",
        }
    )
    redirect = RedirectResponse(
        url=f"https://accounts.google.com/o/oauth2/v2/auth?{params}",
        status_code=302,
    )
    redirect.set_cookie(
        key="oauth_state",
        value=state,
        max_age=600,
        httponly=True,
        secure=settings.COOKIE_SECURE,
        samesite="lax",
        path="/",
    )
    return redirect


@router.get("/google/callback")
async def google_oauth_callback(
    request: Request,
    code: str = "",
    state: str = "",
    db: Session = Depends(get_db),
) -> RedirectResponse:
    frontend_base = settings.FRONTEND_URL.rstrip("/")
    stored_state = request.cookies.get("oauth_state", "")

    if not code or not state or not stored_state or not secrets.compare_digest(state, stored_state):
        error_msg = quote("Google OAuth state verification failed.")
        return RedirectResponse(url=f"{frontend_base}/?auth_error={error_msg}", status_code=302)

    try:
        async with httpx.AsyncClient(timeout=15.0) as client:
            token_resp = await client.post(
                "https://oauth2.googleapis.com/token",
                data={
                    "code": code,
                    "client_id": settings.GOOGLE_CLIENT_ID,
                    "client_secret": settings.GOOGLE_CLIENT_SECRET,
                    "redirect_uri": settings.GOOGLE_REDIRECT_URI,
                    "grant_type": "authorization_code",
                },
            )
            token_resp.raise_for_status()
            google_tokens = token_resp.json()

            userinfo_resp = await client.get(
                "https://www.googleapis.com/oauth2/v3/userinfo",
                headers={"Authorization": f"Bearer {google_tokens['access_token']}"},
            )
            userinfo_resp.raise_for_status()
            userinfo = userinfo_resp.json()
    except Exception:
        error_msg = quote("Unable to complete Google sign-in.")
        return RedirectResponse(url=f"{frontend_base}/?auth_error={error_msg}", status_code=302)

    email = str(userinfo.get("email", "")).strip().lower()
    if not email or not userinfo.get("email_verified", False):
        error_msg = quote("Verified Google email address is required.")
        return RedirectResponse(url=f"{frontend_base}/?auth_error={error_msg}", status_code=302)

    user = db.scalar(select(User).where(User.email == email))
    if not user:
        raw_prefix = re.sub(r"[^a-zA-Z0-9_]", "_", email.split("@")[0])[:24] or "engineer"
        candidate = raw_prefix if len(raw_prefix) >= 3 else f"{raw_prefix}_usr"
        suffix = 1
        while db.scalar(select(User).where(User.username == candidate)):
            candidate = f"{raw_prefix[:26]}_{suffix}"
            suffix += 1

        user = User(
            username=candidate,
            email=email,
            hashed_password=None,
            oauth_provider="google",
            full_name=str(userinfo.get("name") or candidate)[:80],
            avatar_url=str(userinfo.get("picture") or "")[:512],
            account_type="individual",
        )
        db.add(user)
        db.commit()
        db.refresh(user)

    jwt_token = create_access_token(subject=str(user.id))
    redirect = RedirectResponse(url=f"{frontend_base}/", status_code=302)
    redirect.delete_cookie(key="oauth_state", path="/")
    set_auth_cookies(redirect, jwt_token)
    return redirect
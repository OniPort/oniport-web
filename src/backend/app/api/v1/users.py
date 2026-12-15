from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import and_, select
from sqlalchemy.orm import Session

from app.api.deps import get_current_user, verify_csrf
from app.db.session import get_db
from app.models.models import User
from app.schemas.user import UserProfileOut, UserProfileUpdate

router = APIRouter(prefix="/users", tags=["Users"])


def _serialize_profile(user: User) -> UserProfileOut:
    account_type = "company" if user.account_type == "company" else "individual"
    return UserProfileOut(
        accountType=account_type,
        fullName=user.full_name,
        username=user.username,
        email=user.email,
        organization=user.organization,
        roleTitle=user.role_title,
        bio=user.bio,
        avatarUrl=user.avatar_url,
    )


@router.get("/me", response_model=UserProfileOut)
def get_my_profile(current_user: User = Depends(get_current_user)) -> UserProfileOut:
    return _serialize_profile(current_user)


@router.put("/me", response_model=UserProfileOut, dependencies=[Depends(verify_csrf)])
def update_my_profile(
    payload: UserProfileUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> UserProfileOut:
    username_conflict = db.scalar(
        select(User).where(and_(User.username == payload.username, User.id != current_user.id))
    )
    if username_conflict:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="That username is already in use by another workspace.",
        )

    email_conflict = db.scalar(
        select(User).where(and_(User.email == payload.email, User.id != current_user.id))
    )
    if email_conflict:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="That email address is already registered to another account.",
        )

    current_user.account_type = payload.accountType
    current_user.full_name = payload.fullName
    current_user.username = payload.username
    current_user.email = payload.email
    current_user.organization = payload.organization
    current_user.role_title = payload.roleTitle
    current_user.bio = payload.bio
    current_user.avatar_url = payload.avatarUrl or ""

    db.add(current_user)
    db.commit()
    db.refresh(current_user)

    return _serialize_profile(current_user)
from datetime import datetime, timezone
from typing import List, Optional

from sqlalchemy import (
    Boolean,
    DateTime,
    ForeignKey,
    Integer,
    String,
    Text,
    UniqueConstraint,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


def utcnow() -> datetime:
    return datetime.now(timezone.utc)


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    username: Mapped[str] = mapped_column(String(32), unique=True, index=True, nullable=False)
    email: Mapped[str] = mapped_column(String(120), unique=True, index=True, nullable=False)
    hashed_password: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    oauth_provider: Mapped[Optional[str]] = mapped_column(String(32), nullable=True)

    # Profile metadata
    account_type: Mapped[str] = mapped_column(String(20), default="individual", nullable=False)
    full_name: Mapped[str] = mapped_column(String(80), default="", nullable=False)
    organization: Mapped[str] = mapped_column(String(100), default="", nullable=False)
    role_title: Mapped[str] = mapped_column(String(100), default="", nullable=False)
    bio: Mapped[str] = mapped_column(Text, default="", nullable=False)
    avatar_url: Mapped[str] = mapped_column(Text, default="", nullable=False)

    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=utcnow, onupdate=utcnow, nullable=False
    )

    nodes: Mapped[List["TopologyNode"]] = relationship(
        "TopologyNode", back_populates="owner", cascade="all, delete-orphan"
    )
    links: Mapped[List["TopologyLink"]] = relationship(
        "TopologyLink", back_populates="owner", cascade="all, delete-orphan"
    )


class TopologyNode(Base):
    __tablename__ = "topology_nodes"
    __table_args__ = (
        UniqueConstraint("user_id", "node_uid", name="uq_user_node_uid"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    user_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False
    )
    node_uid: Mapped[str] = mapped_column(String(64), index=True, nullable=False)
    device_type: Mapped[str] = mapped_column(String(32), nullable=False)
    role: Mapped[str] = mapped_column(String(64), default="", nullable=False)
    label: Mapped[str] = mapped_column(String(32), nullable=False)
    x: Mapped[int] = mapped_column(Integer, default=100, nullable=False)
    y: Mapped[int] = mapped_column(Integer, default=100, nullable=False)

    # Local CLI Bridge Metadata (raw passwords/passphrases are NEVER persisted in DB)
    cli_connected: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    ssh_host: Mapped[Optional[str]] = mapped_column(String(253), nullable=True)
    ssh_port: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    ssh_transport: Mapped[Optional[str]] = mapped_column(String(32), nullable=True)
    ssh_username: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)

    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=utcnow, onupdate=utcnow, nullable=False
    )

    owner: Mapped["User"] = relationship("User", back_populates="nodes")


class TopologyLink(Base):
    __tablename__ = "topology_links"
    __table_args__ = (
        UniqueConstraint("user_id", "link_uid", name="uq_user_link_uid"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    user_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False
    )
    link_uid: Mapped[str] = mapped_column(String(64), index=True, nullable=False)
    from_node_uid: Mapped[str] = mapped_column(String(64), index=True, nullable=False)
    to_node_uid: Mapped[str] = mapped_column(String(64), index=True, nullable=False)

    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, nullable=False)

    owner: Mapped["User"] = relationship("User", back_populates="links")
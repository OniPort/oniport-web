from fastapi import APIRouter, Depends
from sqlalchemy import and_, func, select
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.db.session import get_db
from app.models.models import TopologyLink, TopologyNode, User
from app.schemas.telemetry import TelemetryStagesOut, TelemetryStatusOut

router = APIRouter(prefix="/telemetry", tags=["Telemetry"])


@router.get("/status", response_model=TelemetryStatusOut)
def get_telemetry_status(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> TelemetryStatusOut:
    total_devices = (
        db.scalar(
            select(func.count(TopologyNode.id)).where(TopologyNode.user_id == current_user.id)
        )
        or 0
    )

    connected_bridges = (
        db.scalar(
            select(func.count(TopologyNode.id)).where(
                and_(
                    TopologyNode.user_id == current_user.id,
                    TopologyNode.cli_connected.is_(True),
                )
            )
        )
        or 0
    )

    total_links = (
        db.scalar(
            select(func.count(TopologyLink.id)).where(TopologyLink.user_id == current_user.id)
        )
        or 0
    )

    stage01_msg = (
        f"Ready ({connected_bridges} bridge{'s' if connected_bridges != 1 else ''} linked) — awaiting collector agent"
        if connected_bridges > 0
        else "Awaiting live collector stream"
    )

    return TelemetryStatusOut(
        totalDevices=total_devices,
        connectedBridges=connected_bridges,
        totalLinks=total_links,
        stages=TelemetryStagesOut(
            stage01=stage01_msg,
            stage02="Awaiting live collector stream",
            stage03="Awaiting live collector stream",
        ),
    )
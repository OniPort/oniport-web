from fastapi import APIRouter, Depends, HTTPException, Path, status
from sqlalchemy import and_, delete, or_, select
from sqlalchemy.orm import Session

from app.api.deps import get_current_user, verify_csrf
from app.db.session import get_db
from app.models.models import TopologyLink, TopologyNode, User
from app.schemas.topology import (
    CliConnectRequest,
    SshConfigMetadata,
    TopologyLinkCreate,
    TopologyLinkOut,
    TopologyNodeOut,
    TopologyNodeUpsert,
    TopologyWorkspaceOut,
)

router = APIRouter(prefix="/topology", tags=["Topology"])

SAFE_UID_PATTERN = r"^[a-zA-Z0-9_-]{3,64}$"


def _serialize_node(node: TopologyNode) -> TopologyNodeOut:
    ssh_cfg = None
    if node.ssh_host and node.ssh_username:
        transport_val = (
            node.ssh_transport
            if node.ssh_transport in {"SSHv2", "Local Agent", "Serial Console"}
            else "SSHv2"
        )
        ssh_cfg = SshConfigMetadata(
            hostIp=node.ssh_host,
            port=node.ssh_port or 22,
            transport=transport_val,
            protocol=transport_val,
            username=node.ssh_username,
        )

    return TopologyNodeOut(
        id=node.node_uid,
        type=node.device_type,
        role=node.role,
        label=node.label,
        x=node.x,
        y=node.y,
        cliConnected=node.cli_connected,
        sshConfig=ssh_cfg,
    )


def _serialize_link(link: TopologyLink) -> TopologyLinkOut:
    return TopologyLinkOut(
        id=link.link_uid,
        from_node=link.from_node_uid,
        to_node=link.to_node_uid,
    )


@router.get("", response_model=TopologyWorkspaceOut)
def get_topology(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> TopologyWorkspaceOut:
    nodes = db.scalars(
        select(TopologyNode)
        .where(TopologyNode.user_id == current_user.id)
        .order_by(TopologyNode.id.asc())
    ).all()

    links = db.scalars(
        select(TopologyLink)
        .where(TopologyLink.user_id == current_user.id)
        .order_by(TopologyLink.id.asc())
    ).all()

    return TopologyWorkspaceOut(
        nodes=[_serialize_node(n) for n in nodes],
        links=[_serialize_link(l) for l in links],
    )


@router.post("/nodes", response_model=TopologyNodeOut, dependencies=[Depends(verify_csrf)])
def save_topology_node(
    payload: TopologyNodeUpsert,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> TopologyNodeOut:
    node = db.scalar(
        select(TopologyNode).where(
            and_(
                TopologyNode.user_id == current_user.id,
                TopologyNode.node_uid == payload.id,
            )
        )
    )

    if not node:
        node = TopologyNode(
            user_id=current_user.id,
            node_uid=payload.id,
            device_type=payload.type,
            role=payload.role,
            label=payload.label,
            x=payload.x,
            y=payload.y,
            cli_connected=payload.cliConnected,
        )
        db.add(node)
    else:
        node.device_type = payload.type
        node.role = payload.role
        node.label = payload.label
        node.x = payload.x
        node.y = payload.y
        node.cli_connected = payload.cliConnected

    if payload.sshConfig:
        node.ssh_host = payload.sshConfig.hostIp
        node.ssh_port = payload.sshConfig.port
        node.ssh_transport = payload.sshConfig.transport
        node.ssh_username = payload.sshConfig.username

    db.commit()
    db.refresh(node)
    return _serialize_node(node)


@router.delete(
    "/nodes/{node_id}",
    status_code=status.HTTP_200_OK,
    dependencies=[Depends(verify_csrf)],
)
def delete_topology_node(
    node_id: str = Path(..., pattern=SAFE_UID_PATTERN),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> dict:
    node = db.scalar(
        select(TopologyNode).where(
            and_(
                TopologyNode.user_id == current_user.id,
                TopologyNode.node_uid == node_id,
            )
        )
    )
    if not node:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Topology device not found.",
        )

    # Remove attached connector wires first, then the device
    db.execute(
        delete(TopologyLink).where(
            and_(
                TopologyLink.user_id == current_user.id,
                or_(
                    TopologyLink.from_node_uid == node_id,
                    TopologyLink.to_node_uid == node_id,
                ),
            )
        )
    )
    db.delete(node)
    db.commit()
    return {"message": "Device removed from topology."}


@router.delete("", status_code=status.HTTP_200_OK, dependencies=[Depends(verify_csrf)])
def clear_topology_canvas(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> dict:
    db.execute(delete(TopologyLink).where(TopologyLink.user_id == current_user.id))
    db.execute(delete(TopologyNode).where(TopologyNode.user_id == current_user.id))
    db.commit()
    return {"message": "Topology canvas cleared."}


@router.post("/links", response_model=TopologyLinkOut, dependencies=[Depends(verify_csrf)])
def save_topology_link(
    payload: TopologyLinkCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> TopologyLinkOut:
    if payload.from_node == payload.to_node:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot connect a device to itself.",
        )

    # Ensure both endpoints belong to the authenticated user
    endpoint_count = db.scalars(
        select(TopologyNode.node_uid).where(
            and_(
                TopologyNode.user_id == current_user.id,
                TopologyNode.node_uid.in_([payload.from_node, payload.to_node]),
            )
        )
    ).all()
    if len(set(endpoint_count)) != 2:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Both connector wire endpoints must exist on your canvas.",
        )

    existing = db.scalar(
        select(TopologyLink).where(
            and_(
                TopologyLink.user_id == current_user.id,
                or_(
                    TopologyLink.link_uid == payload.id,
                    and_(
                        TopologyLink.from_node_uid == payload.from_node,
                        TopologyLink.to_node_uid == payload.to_node,
                    ),
                    and_(
                        TopologyLink.from_node_uid == payload.to_node,
                        TopologyLink.to_node_uid == payload.from_node,
                    ),
                ),
            )
        )
    )
    if existing:
        return _serialize_link(existing)

    link = TopologyLink(
        user_id=current_user.id,
        link_uid=payload.id,
        from_node_uid=payload.from_node,
        to_node_uid=payload.to_node,
    )
    db.add(link)
    db.commit()
    db.refresh(link)
    return _serialize_link(link)


@router.delete(
    "/links/{link_id}",
    status_code=status.HTTP_200_OK,
    dependencies=[Depends(verify_csrf)],
)
def delete_topology_link(
    link_id: str = Path(..., pattern=SAFE_UID_PATTERN),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> dict:
    link = db.scalar(
        select(TopologyLink).where(
            and_(
                TopologyLink.user_id == current_user.id,
                TopologyLink.link_uid == link_id,
            )
        )
    )
    if not link:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Connector wire not found.",
        )

    db.delete(link)
    db.commit()
    return {"message": "Connector wire removed."}


@router.post(
    "/nodes/{node_id}/connect-cli",
    response_model=TopologyNodeOut,
    dependencies=[Depends(verify_csrf)],
)
def connect_device_cli(
    payload: CliConnectRequest,
    node_id: str = Path(..., pattern=SAFE_UID_PATTERN),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> TopologyNodeOut:
    node = db.scalar(
        select(TopologyNode).where(
            and_(
                TopologyNode.user_id == current_user.id,
                TopologyNode.node_uid == node_id,
            )
        )
    )
    if not node:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Topology device not found.",
        )

    # Persist non-sensitive bridge metadata only; ephemeral payload.secret is never stored
    node.ssh_host = payload.hostIp
    node.ssh_port = payload.port
    node.ssh_transport = payload.transport
    node.ssh_username = payload.username
    node.cli_connected = True

    db.add(node)
    db.commit()
    db.refresh(node)
    return _serialize_node(node)


@router.post(
    "/nodes/{node_id}/disconnect-cli",
    response_model=TopologyNodeOut,
    dependencies=[Depends(verify_csrf)],
)
def disconnect_device_cli(
    node_id: str = Path(..., pattern=SAFE_UID_PATTERN),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> TopologyNodeOut:
    node = db.scalar(
        select(TopologyNode).where(
            and_(
                TopologyNode.user_id == current_user.id,
                TopologyNode.node_uid == node_id,
            )
        )
    )
    if not node:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Topology device not found.",
        )

    node.cli_connected = False
    db.add(node)
    db.commit()
    db.refresh(node)
    return _serialize_node(node)
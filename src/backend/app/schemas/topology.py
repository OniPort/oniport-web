import re
from typing import List, Literal, Optional
from pydantic import BaseModel, Field, field_validator

UID_REGEX = re.compile(r"^[a-zA-Z0-9_-]{3,64}$")
LABEL_REGEX = re.compile(r"^[a-zA-Z0-9._-]{1,32}$")
HOST_REGEX = re.compile(
    r"^(?:(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\.){3}(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)$"
    r"|^(?=.{1,253}$)(?:[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\.)*"
    r"[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?$"
)
CLI_USERNAME_REGEX = re.compile(r"^[a-zA-Z0-9._-]{1,64}$")


class SshConfigMetadata(BaseModel):
    hostIp: str = Field(..., min_length=1, max_length=253)
    port: int = Field(default=22, ge=1, le=65535)
    transport: Literal["SSHv2", "Local Agent", "Serial Console"] = "SSHv2"
    protocol: Optional[str] = Field(default="SSHv2", max_length=32)
    username: str = Field(..., min_length=1, max_length=64)

    @field_validator("hostIp")
    @classmethod
    def validate_host(cls, value: str) -> str:
        clean = value.strip()
        if not HOST_REGEX.match(clean):
            raise ValueError("Invalid IPv4 address or hostname.")
        return clean

    @field_validator("username")
    @classmethod
    def validate_cli_user(cls, value: str) -> str:
        clean = value.strip()
        if not CLI_USERNAME_REGEX.match(clean):
            raise ValueError("Invalid CLI username.")
        return clean


class CliConnectRequest(SshConfigMetadata):
    # Ephemeral secret used for session validation only; never stored in PostgreSQL
    secret: Optional[str] = Field(default=None, max_length=256)


class TopologyNodeUpsert(BaseModel):
    id: str = Field(..., min_length=3, max_length=64)
    type: str = Field(..., min_length=1, max_length=32)
    role: str = Field(default="", max_length=64)
    label: str = Field(..., min_length=1, max_length=32)
    x: int = Field(..., ge=0, le=5000)
    y: int = Field(..., ge=0, le=5000)
    cliConnected: bool = False
    sshConfig: Optional[SshConfigMetadata] = None

    @field_validator("id")
    @classmethod
    def validate_id(cls, value: str) -> str:
        clean = value.strip()
        if not UID_REGEX.match(clean):
            raise ValueError("Invalid node ID format.")
        return clean

    @field_validator("type")
    @classmethod
    def validate_type(cls, value: str) -> str:
        clean = value.strip().lower()
        if not re.match(r"^[a-z0-9_-]{1,32}$", clean):
            raise ValueError("Invalid equipment type.")
        return clean

    @field_validator("role")
    @classmethod
    def sanitize_role(cls, value: str) -> str:
        return value.replace("<", "").replace(">", "").strip()[:64]

    @field_validator("label")
    @classmethod
    def validate_label(cls, value: str) -> str:
        clean = value.strip()
        if not LABEL_REGEX.match(clean):
            raise ValueError(
                "Device label must be 1–32 characters using letters, numbers, dots, underscores, or hyphens."
            )
        return clean


class TopologyNodeOut(BaseModel):
    id: str
    type: str
    role: str
    label: str
    x: int
    y: int
    cliConnected: bool
    sshConfig: Optional[SshConfigMetadata] = None


class TopologyLinkCreate(BaseModel):
    id: str = Field(..., min_length=3, max_length=64)
    from_node: str = Field(..., alias="from", min_length=3, max_length=64)
    to_node: str = Field(..., alias="to", min_length=3, max_length=64)

    model_config = {"populate_by_name": True}

    @field_validator("id", "from_node", "to_node")
    @classmethod
    def validate_uids(cls, value: str) -> str:
        clean = value.strip()
        if not UID_REGEX.match(clean):
            raise ValueError("Invalid link or node UID format.")
        return clean


class TopologyLinkOut(BaseModel):
    id: str
    from_node: str = Field(..., serialization_alias="from")
    to_node: str = Field(..., serialization_alias="to")

    model_config = {"populate_by_name": True}


class TopologyWorkspaceOut(BaseModel):
    nodes: List[TopologyNodeOut]
    links: List[TopologyLinkOut]
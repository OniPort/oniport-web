from pydantic import BaseModel


class TelemetryStagesOut(BaseModel):
    stage01: str
    stage02: str
    stage03: str


class TelemetryStatusOut(BaseModel):
    totalDevices: int
    connectedBridges: int
    totalLinks: int
    stages: TelemetryStagesOut
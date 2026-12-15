from fastapi import APIRouter

from app.api.v1 import auth, telemetry, topology, users

api_router = APIRouter()
api_router.include_router(auth.router)
api_router.include_router(users.router)
api_router.include_router(topology.router)
api_router.include_router(telemetry.router)
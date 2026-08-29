from fastapi import APIRouter

from backend.schemas.health import HealthResponse
from backend.core.config import settings

router = APIRouter(tags=["health"])


@router.get("/health", response_model=HealthResponse)
async def health_check() -> HealthResponse:
    return HealthResponse(
        status="ok",
        gemini_configured=bool(settings.gemini_api_key),
        model=settings.gemini_model if settings.gemini_api_key else None,
    )

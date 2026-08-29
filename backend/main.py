from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from backend.routers.health import router as health_router
from backend.routers.scan import router as scan_router

app = FastAPI(title="PikAI Backend API")

# Configure CORS for the frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Update with frontend URL in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Support both with and without /api prefix for robust serverless/reverse-proxy routing
app.include_router(health_router)
app.include_router(health_router, prefix="/api")
app.include_router(scan_router)
app.include_router(scan_router, prefix="/api")

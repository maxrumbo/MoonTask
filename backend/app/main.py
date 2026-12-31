from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.router import api_router
from app.core.config import settings


def create_app() -> FastAPI:
    app = FastAPI(
        title="MoonTask API",
        description=(
            "REST API for MoonTask — Simple Task Management App with JWT authentication, "
            "PostgreSQL persistence, and Gemini AI Chatbot assistant."
        ),
        version="1.0.0",
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins_list,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    app.include_router(api_router, prefix="/api")

    @app.get("/", tags=["Health"], summary="API service info")
    def root() -> dict[str, str]:
        return {
            "name": "MoonTask API",
            "status": "running",
            "docs": "/docs",
        }

    return app


app = create_app()

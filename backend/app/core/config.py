from functools import lru_cache
from zoneinfo import ZoneInfo

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=("../.env", ".env"),
        env_file_encoding="utf-8",
        extra="ignore",
    )

    DATABASE_URL: str = "postgresql+psycopg://postgres:postgres@localhost:5432/moontask"
    JWT_SECRET_KEY: str = "change-me-to-a-long-random-secret-key"
    JWT_ALGORITHM: str = "HS256"
    JWT_EXPIRE_MINUTES: int = 60

    APP_TIMEZONE: str = "Asia/Jakarta"
    CORS_ORIGINS: str = "http://localhost:3000,http://127.0.0.1:3000,https://moontasks.vercel.app"

    GEMINI_API_KEY: str = ""
    GEMINI_MODEL: str = "gemini-3.5-flash-lite"
    GEMINI_FALLBACK_MODELS: str = "gemini-3.1-flash-lite,gemini-flash-lite-latest"

    @property
    def sqlalchemy_database_url(self) -> str:
        url = self.DATABASE_URL.strip()
        if url.startswith("postgres://"):
            return "postgresql+psycopg://" + url[len("postgres://") :]
        if url.startswith("postgresql://"):
            return "postgresql+psycopg://" + url[len("postgresql://") :]
        return url

    @property
    def gemini_models_chain(self) -> list[str]:
        candidates = [self.GEMINI_MODEL.strip()] + [
            m.strip() for m in self.GEMINI_FALLBACK_MODELS.split(",") if m.strip()
        ]
        seen: list[str] = []
        for model in candidates:
            if model and model not in seen:
                seen.append(model)
        return seen

    @property
    def cors_origins_list(self) -> list[str]:
        return [origin.strip() for origin in self.CORS_ORIGINS.split(",") if origin.strip()]

    @property
    def tzinfo(self) -> ZoneInfo:
        return ZoneInfo(self.APP_TIMEZONE)


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()

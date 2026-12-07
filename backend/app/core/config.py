
from functools import lru_cache

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    # Application
    app_name: str = "EduVision AI API"
    environment: str = "development"
    api_prefix: str = "/api"

    # Frontend
    frontend_origins: str = "http://localhost:5173"

    # MongoDB
    mongodb_uri: str = "mongodb://localhost:27017"
    mongodb_database: str = "eduvision"

    # File storage
    upload_dir: str = "uploads"
    max_upload_mb: int = Field(default=20, gt=0)

    # Gemini AI
    gemini_api_key: str | None = None
    gemini_model: str = "gemini-3.8-flash"

    # RAG embeddings
    embedding_model: str = "gemini-embedding-001"
    embedding_dimensions: int = Field(
        default=768,
        ge=128,
        le=3072,
    )

    # RAG retrieval
    rag_top_k: int = Field(default=5, gt=0, le=20)

    # Processing limits
    max_analysis_chars: int = Field(
        default=50_000,
        gt=0,
    )

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    @property
    def cors_origins(self) -> list[str]:
        return [
            origin.strip()
            for origin in self.frontend_origins.split(",")
            if origin.strip()
        ]


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    return Settings()


settings = get_settings()

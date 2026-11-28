from functools import lru_cache
from typing import Literal

from pydantic import Field, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    app_name: str = "InterviewForge AI"
    app_env: Literal["development", "test", "production"] = "development"
    database_url: str = ""
    gemini_api_key: str = ""
    gemini_model: str = ""
    secret_key: str = Field(default="development-only-change-me", min_length=16)
    admin_api_key: str = ""
    frontend_url: str = "http://localhost:5173"
    execution_timeout: int = Field(default=15, ge=1, le=60)
    execution_memory_limit: str = "128m"
    execution_cpu_limit: float = Field(default=0.5, ge=0.1, le=2)
    execution_pids_limit: int = Field(default=64, ge=16, le=256)
    max_output_bytes: int = Field(default=65536, ge=1024, le=1048576)
    max_concurrent_executions: int = Field(default=2, ge=1, le=10)
    sandbox_image: str = "interview-python-sandbox:latest"
    interview_duration_minutes: int = Field(default=30, ge=5, le=180)

    @field_validator("database_url")
    @classmethod
    def normalize_database_url(cls, value: str) -> str:
        if value.startswith("postgresql://"):
            return value.replace("postgresql://", "postgresql+psycopg://", 1)
        if value.startswith("postgres://"):
            return value.replace("postgres://", "postgresql+psycopg://", 1)
        return value


@lru_cache
def get_settings() -> Settings:
    return Settings()


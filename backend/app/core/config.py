from functools import lru_cache
from pathlib import Path
from typing import Literal

from pydantic import Field, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


REPOSITORY_ROOT = Path(__file__).resolve().parents[3]
DEFAULT_MODEL_PATH = REPOSITORY_ROOT / "models" / "distilbert" / "seed_123"

MAX_SEQUENCE_LENGTH = 200
MAX_INPUT_CHARACTERS = 10_000
MAX_BATCH_SIZE = 32

CLASSIFICATION_LABELS = (
    "App Features & Usability",
    "Pricing & Access",
    "Response Quality",
    "Technical Reliability",
)
Category = Literal[
    "App Features & Usability",
    "Pricing & Access",
    "Response Quality",
    "Technical Reliability",
]


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=REPOSITORY_ROOT / ".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    app_name: str = "ProductReviewLens AI"
    app_version: str = "1.0.0"
    api_v1_prefix: str = "/api/v1"

    model_path: Path = DEFAULT_MODEL_PATH
    max_sequence_length: int = Field(
        default=MAX_SEQUENCE_LENGTH,
        ge=1,
        le=MAX_SEQUENCE_LENGTH,
    )
    batch_size_limit: int = Field(
        default=MAX_BATCH_SIZE,
        ge=1,
        le=MAX_BATCH_SIZE,
    )

    model_device: Literal["auto", "cpu", "cuda"] = "auto"
    log_level: Literal["DEBUG", "INFO", "WARNING", "ERROR", "CRITICAL"] = "INFO"

    cors_origins: list[str] = Field(
        default_factory=lambda: [
            "http://localhost:3000",
            "http://127.0.0.1:3000",
        ]
    )
    cors_allow_credentials: bool = False
    cors_allow_methods: list[str] = Field(
        default_factory=lambda: ["GET", "POST", "OPTIONS"]
    )
    cors_allow_headers: list[str] = Field(default_factory=lambda: ["*"])

    host: str = "0.0.0.0"
    port: int = Field(default=8000, ge=1, le=65535)

    @field_validator(
        "cors_origins",
        "cors_allow_methods",
        "cors_allow_headers",
        mode="before",
    )
    @classmethod
    def parse_list_setting(cls, value: object) -> object:
        if isinstance(value, str):
            value = value.strip()
            if not value:
                return []
            if value.startswith("["):
                import json

                parsed = json.loads(value)
                if not isinstance(parsed, list):
                    raise ValueError("List environment variables must contain a JSON array")
                return parsed
            return [item.strip() for item in value.split(",") if item.strip()]
        return value

    @field_validator("model_path", mode="after")
    @classmethod
    def resolve_model_path(cls, value: Path) -> Path:
        if not value.is_absolute():
            return (REPOSITORY_ROOT / value).resolve()
        return value.resolve()


@lru_cache
def get_settings() -> Settings:
    return Settings()

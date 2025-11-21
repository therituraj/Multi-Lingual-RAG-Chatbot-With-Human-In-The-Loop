from pydantic_settings import BaseSettings, SettingsConfigDict
from pydantic import AnyUrl
from functools import lru_cache

class Settings(BaseSettings):

    Environment: str = "developement"

    BASE_DOCS_DIR: str = "backend/src/data/docs"

    JWT_SECRET_KEY: str | None = None
    JWT_ALGORITHM: str = "HS256"

    DATABASE_URL: AnyUrl | None = None

    MAX_UPLOAD_SIZE_MB: int = 30

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore"
    )

@lru_cache
def get_settings():
    return Settings()
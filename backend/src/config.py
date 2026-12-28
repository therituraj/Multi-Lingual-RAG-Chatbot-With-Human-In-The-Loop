from functools import lru_cache
from pathlib import Path

from dotenv import load_dotenv
from pydantic_settings import BaseSettings, SettingsConfigDict

BACKEND_DIR = Path(__file__).resolve().parent.parent

# Exported variables win over .env, so docker compose can override hosts.
load_dotenv(BACKEND_DIR / ".env")


class Settings(BaseSettings):
    # "LLM_PROVIDER=" left blank in .env means not set.
    model_config = SettingsConfigDict(env_ignore_empty=True)

    DATABASE_URL: str = "postgresql://postgres:example@localhost:5432/authdb"

    # Celery talks to RabbitMQ; Redis only holds cached answers.
    CELERY_BROKER_URL: str = "amqp://admin:admin@localhost:5672//"
    REDIS_URL: str | None = None
    REDIS_HOST: str = "localhost"
    REDIS_PORT: int = 6379
    REDIS_PASSWORD: str | None = None

    # Uploaded PDFs. The API and the worker must both see this directory.
    BASE_DOCS_DIR: str = str(BACKEND_DIR / "data" / "docs")
    MAX_UPLOAD_SIZE_MB: int = 10

    HF_TOKEN: str | None = None

    # The model that writes answers and translates. Any provider works; see
    # services/ai.py. Without LLM_API_KEY, HF_TOKEN is used.
    LLM_API_KEY: str | None = None
    LLM_MODEL: str | None = None
    LLM_PROVIDER: str | None = None  # worked out from the token when possible
    LLM_BASE_URL: str | None = None
    # Unset means the provider's default; some models reject any other value.
    LLM_TEMPERATURE: float | None = None

    # Optional second model, used whenever the first one fails.
    LLM_FALLBACK_API_KEY: str | None = None
    LLM_FALLBACK_MODEL: str | None = None
    LLM_FALLBACK_PROVIDER: str | None = None
    LLM_FALLBACK_BASE_URL: str | None = None

    # Must be multilingual and return 1024 numbers (see models/vector.py).
    # After changing it, run the tasks.reindex_all job (see README).
    EMBEDDING_MODEL: str = "BAAI/bge-m3"
    EMBEDDING_API_KEY: str | None = None
    EMBEDDING_PROVIDER: str | None = None
    EMBEDDING_BASE_URL: str | None = None

    # With bge-m3, relevant text scores about 0.58+ and unrelated text below 0.48.
    SIMILARITY_THRESHOLD: float = 0.5
    # Extra score a brand-new item gets; it halves every RECENCY_HALF_LIFE_DAYS.
    NOTICE_RECENCY_WEIGHT: float = 0.15
    REFERENCE_RECENCY_WEIGHT: float = 0.03
    RECENCY_HALF_LIFE_DAYS: float = 30

    # An answer is cached once the same question has been asked this many times.
    CACHE_AFTER_ASKS: int = 2
    CACHE_TTL_SECONDS: int = 24 * 60 * 60

    @property
    def redis_url(self) -> str:
        if self.REDIS_URL:
            return self.REDIS_URL
        auth = f":{self.REDIS_PASSWORD}@" if self.REDIS_PASSWORD else ""
        return f"redis://{auth}{self.REDIS_HOST}:{self.REDIS_PORT}/0"


@lru_cache
def get_settings() -> Settings:
    return Settings()

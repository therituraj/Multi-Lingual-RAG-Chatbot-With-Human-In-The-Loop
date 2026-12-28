"""Redis cache for answers to repeated questions.

Redis being down only makes answers slower, so every error is a cache miss.
"""
import json
import logging
from functools import lru_cache

import redis

from config import get_settings

logger = logging.getLogger(__name__)


@lru_cache
def _client() -> redis.Redis:
    return redis.Redis.from_url(
        get_settings().redis_url, socket_timeout=1, socket_connect_timeout=1, decode_responses=True
    )


def _key(workspace_id: str, kb_version: int, question_key: str) -> str:
    return f"answer:{workspace_id}:{kb_version}:{question_key}"


def get(workspace_id: str, kb_version: int, question_key: str) -> dict | None:
    try:
        cached = _client().get(_key(workspace_id, kb_version, question_key))
    except redis.RedisError as error:
        logger.warning("Answer cache read failed: %s", error)
        return None
    return json.loads(cached) if cached else None


def put(
    workspace_id: str, kb_version: int, question_key: str, payload: dict, ttl_seconds: int
) -> None:
    if ttl_seconds <= 0:
        return
    try:
        _client().set(
            _key(workspace_id, kb_version, question_key), json.dumps(payload), ex=ttl_seconds
        )
    except redis.RedisError as error:
        logger.warning("Answer cache write failed: %s", error)

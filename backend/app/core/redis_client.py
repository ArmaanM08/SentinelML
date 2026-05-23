from redis import Redis
from app.core.config import settings

_redis_client: Redis | None = None


def get_redis_client() -> Redis:
    """Get or create a Redis client instance."""
    global _redis_client
    if _redis_client is None:
        _redis_client = Redis.from_url(settings.redis_url, decode_responses=True)
    return _redis_client


def close_redis_client() -> None:
    """Close the Redis client connection."""
    global _redis_client
    if _redis_client is not None:
        _redis_client.close()
        _redis_client = None


from pymongo import AsyncMongoClient
from pymongo.errors import PyMongoError

from app.core.config import settings


_client: AsyncMongoClient | None = None


async def connect_to_mongo() -> None:
    global _client

    if _client is not None:
        return

    client = AsyncMongoClient(
        settings.mongodb_uri,
        serverSelectionTimeoutMS=5000,
        connectTimeoutMS=5000,
        maxPoolSize=50,
        minPoolSize=5,
    )

    try:
        await client.admin.command("ping")
        _client = client
        print("MongoDB connected successfully.")

    except PyMongoError:
        await client.close()
        _client = None
        raise


async def close_mongo_connection() -> None:
    global _client

    if _client is not None:
        await _client.close()
        _client = None
        print("MongoDB connection closed.")


def get_database():
    if _client is None:
        raise RuntimeError(
            "MongoDB client is not initialized. "
            "Call connect_to_mongo() first."
        )

    return _client[settings.mongodb_database]

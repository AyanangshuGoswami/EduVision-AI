
import asyncio

from app.db.mongo import (
    connect_to_mongo,
    close_mongo_connection,
    get_database,
)


async def main():
    try:
        await connect_to_mongo()

        db = get_database()

        print("Database connection successful!")
        print("Database name:", db.name)

    except Exception as e:
        print("MongoDB connection failed:", e)

    finally:
        await close_mongo_connection()


if __name__ == "__main__":
    asyncio.run(main())

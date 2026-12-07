
import asyncio

from app.db.mongo import connect_to_mongo, close_mongo_connection
from app.services.rag_service import retrieve_relevant_chunks


async def main():
    await connect_to_mongo()

    try:
        results = await retrieve_relevant_chunks(
            project_id="6b0f554b677e97a1728baf4b",
            question="What is the role of chlorophyll in photosynthesis?",
            top_k=3,
        )

        print("\nRETRIEVAL RESULTS")
        print("=================")

        if not results:
            print("No matching chunks found.")
            return

        for index, result in enumerate(results, start=1):
            print(f"\nResult {index}")
            print("Score:", result.get("score"))
            print("Pages:", result.get("source_pages"))
            print("Text:", result.get("text"))

    finally:
        await close_mongo_connection()


if __name__ == "__main__":
    asyncio.run(main())

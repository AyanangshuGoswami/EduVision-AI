import asyncio

from app.db.mongo import connect_to_mongo, close_mongo_connection
from app.services.rag_service import answer_question


async def main():
    await connect_to_mongo()

    try:
        result = await answer_question(
        project_id="6b0f554b677e97a1728baf4b",
        question="What is the role of chlorophyll in photosynthesis?",
        top_k=3,
    )

        print("\nRAG ANSWER")
        print("==========")
        print("Answer:", result["answer"])
        print("Source pages:", result["source_pages"])
        print("Insufficient context:", result["insufficient_context"])

    finally:
        await close_mongo_connection()


if __name__ == "__main__":
    asyncio.run(main())
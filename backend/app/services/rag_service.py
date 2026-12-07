
import asyncio
import re

from datetime import datetime, timezone

from app.db.mongo import get_database
from app.core.config import settings

from app.services.embedding_service import (
    DOCUMENT_TASK,
    embed_text,
    embed_texts,
)
from app.services.gemini_service import generate_rag_answer


# Keep chunks comfortably below Gemini's input-token limit.
CHUNK_SIZE = 3500
CHUNK_OVERLAP = 400


def _extract_pages(document_text: str) -> list[dict]:
    """Extract page numbers and text from PDF page markers."""

    matches = list(
        re.finditer(r"\[PAGE\s+(\d+)\]", document_text)
    )

    if not matches:
        return [{"page_number": 1, "text": document_text.strip()}]

    pages = []

    for index, match in enumerate(matches):
        start = match.end()
        end = (
            matches[index + 1].start()
            if index + 1 < len(matches)
            else len(document_text)
        )

        page_text = document_text[start:end].strip()

        if page_text:
            pages.append({
                "page_number": int(match.group(1)),
                "text": page_text,
            })

    return pages


def _split_page_into_chunks(
    text: str,
    page_number: int,
) -> list[dict]:
    """Split a page into overlapping text chunks."""

    text = re.sub(r"\s+", " ", text).strip()

    if not text:
        return []

    chunks = []
    start = 0

    while start < len(text):
        end = min(start + CHUNK_SIZE, len(text))

        if end < len(text):
            boundary = text.rfind(" ", start, end)

            if boundary > start:
                end = boundary

        chunk_text = text[start:end].strip()

        if chunk_text:
            chunks.append({
                "text": chunk_text,
                "source_pages": [page_number],
            })

        if end >= len(text):
            break

        start = max(end - CHUNK_OVERLAP, start + 1)

    return chunks


def chunk_document_text(document_text: str) -> list[dict]:
    """Create page-aware chunks from extracted PDF text."""

    if not isinstance(document_text, str) or not document_text.strip():
        raise ValueError("Document text cannot be empty.")

    pages = _extract_pages(document_text)
    chunks = []

    for page in pages:
        chunks.extend(
            _split_page_into_chunks(
                page["text"],
                page["page_number"],
            )
        )

    if not chunks:
        raise ValueError("No readable text chunks were created.")

    return chunks


async def store_document_chunks(
    project_id: str,
    document_text: str,
) -> int:
    """
    Generate embeddings and store PDF chunks in MongoDB Atlas.

    Existing chunks for this project are replaced only after
    the new embeddings have been generated successfully.
    """

    if not isinstance(project_id, str) or not project_id.strip():
        raise ValueError("A valid project ID is required.")

    chunks = chunk_document_text(document_text)

    texts = [chunk["text"] for chunk in chunks]

    # Gemini embedding generation is synchronous, so run it
    # in a worker thread to avoid blocking the async event loop.
    embeddings = await asyncio.to_thread(
        embed_texts,
        texts,
        DOCUMENT_TASK,
    )

    if len(embeddings) != len(chunks):
        raise RuntimeError(
            "The number of embeddings does not match the chunks."
        )

    now = datetime.now(timezone.utc)

    documents = []

    for index, (chunk, embedding) in enumerate(
        zip(chunks, embeddings)
    ):
        documents.append({
            "project_id": project_id,
            "chunk_index": index,
            "text": chunk["text"],
            "source_pages": chunk["source_pages"],
            "embedding": embedding,
            "created_at": now,
        })

    database = get_database()
    collection = database["document_chunks"]

    await collection.delete_many({
        "project_id": project_id,
    })

    result = await collection.insert_many(documents)

    print(
        f"Stored {len(result.inserted_ids)} document chunks "
        f"for project {project_id}."
    )

    return len(result.inserted_ids)


async def retrieve_relevant_chunks(
    project_id: str,
    question: str,
    top_k: int | None = None,
) -> list[dict]:
    """
    Retrieve the most relevant PDF chunks using MongoDB Atlas Vector Search.
    """

    if not isinstance(project_id, str) or not project_id.strip():
        raise ValueError("A valid project ID is required.")

    if not isinstance(question, str) or not question.strip():
        raise ValueError("A valid question is required.")

    limit = top_k if top_k is not None else settings.rag_top_k

    if not isinstance(limit, int) or isinstance(limit, bool):
        raise ValueError("top_k must be an integer.")

    if limit < 1 or limit > 20:
        raise ValueError("top_k must be between 1 and 20.")

    # Generate the embedding for the student's question.
    query_embedding = await asyncio.to_thread(
        embed_text,
        question.strip(),
    )

    database = get_database()
    collection = database["document_chunks"]

    pipeline = [
        {
            "$vectorSearch": {
                "index": "embedding_vector_index",
                "path": "embedding",
                "queryVector": query_embedding,
                "numCandidates": max(limit * 10, 50),
                "limit": limit,
                "filter": {
                    "project_id": project_id,
                },
            }
        },
        {
            "$project": {
                "_id": 0,
                "text": 1,
                "source_pages": 1,
                "score": {
                    "$meta": "vectorSearchScore"
                },
            }
        },
    ]

    cursor = await collection.aggregate(pipeline)

    results = []

    async for document in cursor:
        results.append(document)

    return results

async def answer_question(
    project_id: str,
    question: str,
    top_k: int | None = None,
) -> dict:
    """Retrieve relevant PDF chunks and generate a grounded answer."""

    chunks = await retrieve_relevant_chunks(
        project_id=project_id,
        question=question,
        top_k=top_k,
    )

    print("DEBUG: Retrieved chunks:", len(chunks))

    for index, chunk in enumerate(chunks, start=1):
        print(f"DEBUG: Chunk {index}:", chunk.get("text", "")[:200])

    if not chunks:
        return {
            "answer": (
                "I couldn't find relevant information in this PDF "
                "to answer your question."
            ),
            "source_pages": [],
            "insufficient_context": True,
        }

    result = await asyncio.to_thread(
        generate_rag_answer,
        question,
        chunks,
    )

    print("DEBUG: Gemini result:", result)

    return result
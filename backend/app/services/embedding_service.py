
from google import genai
from google.genai import types

from app.core.config import settings


# Separate embedding task types for better retrieval performance.
DOCUMENT_TASK = "RETRIEVAL_DOCUMENT"
QUERY_TASK = "RETRIEVAL_QUERY"

# Keep API requests manageable.
EMBEDDING_BATCH_SIZE = 32


def _get_client():
    """Create a Gemini client using the configured API key."""

    if not settings.gemini_api_key:
        raise RuntimeError(
            "GEMINI_API_KEY is not configured in backend/.env"
        )

    return genai.Client(api_key=settings.gemini_api_key)


def _validate_task_type(task_type: str):
    """Ensure that only supported retrieval task types are used."""

    if task_type not in {DOCUMENT_TASK, QUERY_TASK}:
        raise ValueError(
            f"Unsupported embedding task type: {task_type}"
        )


def embed_texts(
    texts: list[str],
    task_type: str = DOCUMENT_TASK,
) -> list[list[float]]:
    """
    Generate embeddings for multiple text inputs.

    DOCUMENT_TASK is used when storing PDF chunks.
    QUERY_TASK is used when embedding student questions.

    Returns one embedding vector for each input text,
    preserving the original order.
    """

    if not texts:
        return []

    _validate_task_type(task_type)

    if any(not isinstance(text, str) or not text.strip() for text in texts):
        raise ValueError(
            "All embedding inputs must be non-empty strings."
        )

    client = _get_client()
    all_embeddings = []

    for start in range(0, len(texts), EMBEDDING_BATCH_SIZE):
        batch = texts[start:start + EMBEDDING_BATCH_SIZE]

        response = client.models.embed_content(
            model=settings.embedding_model,
            contents=batch,
            config=types.EmbedContentConfig(
                task_type=task_type,
                output_dimensionality=settings.embedding_dimensions,
            ),
        )

        if not response.embeddings:
            raise RuntimeError(
                "Gemini returned no embeddings."
            )

        if len(response.embeddings) != len(batch):
            raise RuntimeError(
                "Gemini returned an unexpected number of embeddings."
            )

        for embedding in response.embeddings:
            values = embedding.values

            if not values:
                raise RuntimeError(
                    "Gemini returned an empty embedding vector."
                )

            if len(values) != settings.embedding_dimensions:
                raise RuntimeError(
                    "Embedding dimension mismatch. "
                    f"Expected {settings.embedding_dimensions}, "
                    f"received {len(values)}."
                )

            all_embeddings.append(values)

    return all_embeddings


def embed_text(text: str) -> list[float]:
    """
    Generate an embedding for a single student question.
    """

    if not isinstance(text, str) or not text.strip():
        raise ValueError(
            "Embedding input must be a non-empty string."
        )

    embeddings = embed_texts(
        [text],
        task_type=QUERY_TASK,
    )

    return embeddings[0]

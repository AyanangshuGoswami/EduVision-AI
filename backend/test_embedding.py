from app.services.embedding_service import embed_text, embed_texts


def main():
    # Test a single student question
    question_vector = embed_text(
        "What is photosynthesis?"
    )

    print("Single embedding test passed!")
    print("Vector dimensions:", len(question_vector))

    # Test multiple document chunks
    document_vectors = embed_texts([
        "Photosynthesis is the process by which plants make food.",
        "Chlorophyll absorbs light energy from the Sun.",
    ])

    print("\nBatch embedding test passed!")
    print("Number of vectors:", len(document_vectors))
    print("Dimensions per vector:", len(document_vectors[0]))


if __name__ == "__main__":
    main()
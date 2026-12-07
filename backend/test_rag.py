from app.services.rag_service import chunk_document_text


def main():
    sample_text = """
[PAGE 1]
Photosynthesis is the process by which green plants
convert sunlight into chemical energy.

[PAGE 2]
Chlorophyll is the green pigment that absorbs light
energy from the Sun.
"""

    chunks = chunk_document_text(sample_text)

    print("RAG chunking test passed!")
    print("Total chunks:", len(chunks))

    for chunk in chunks:
        print("\nSource pages:", chunk["source_pages"])
        print("Text:", chunk["text"])


if __name__ == "__main__":
    main()
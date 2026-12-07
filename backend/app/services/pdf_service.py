
from pathlib import Path

import fitz


MAX_PDF_PAGES = 200
RENDER_SCALE = 1.5


def _open_pdf(pdf_path: str | Path):
    """Open and validate a PDF document."""

    try:
        document = fitz.open(str(pdf_path))

        if document.is_encrypted:
            document.close()
            raise ValueError("Password-protected PDFs are not supported.")

        if len(document) == 0:
            document.close()
            raise ValueError("The PDF contains no pages.")

        if len(document) > MAX_PDF_PAGES:
            document.close()
            raise ValueError(
                f"PDF exceeds the maximum limit of {MAX_PDF_PAGES} pages."
            )

        return document

    except (fitz.FileDataError, fitz.EmptyFileError) as exc:
        raise ValueError("The uploaded file is not a valid readable PDF.") from exc


def extract_pdf_pages(pdf_path: str | Path) -> tuple[int, list[dict]]:
    """
    Extract text and rendered images from every PDF page.
    """

    document = _open_pdf(pdf_path)
    pages = []

    try:
        page_count = len(document)

        for page_number, page in enumerate(document, start=1):
            page_text = page.get_text("text").strip()

            pixmap = page.get_pixmap(
                matrix=fitz.Matrix(RENDER_SCALE, RENDER_SCALE),
                alpha=False,
            )

            page_image = pixmap.tobytes("png")

            pages.append({
                "page_number": page_number,
                "text": page_text,
                "image": page_image,
            })

        return page_count, pages

    finally:
        document.close()


def extract_pdf_text(pdf_path: str | Path) -> tuple[int, str]:
    """
    Extract selectable text while preserving original page numbers.
    """

    document = _open_pdf(pdf_path)

    try:
        page_count = len(document)
        chunks = []

        for page_number, page in enumerate(document, start=1):
            page_text = page.get_text("text").strip()

            if page_text:
                chunks.append(
                    f"[PAGE {page_number}]\n{page_text}"
                )

        return page_count, "\n\n".join(chunks)

    finally:
        document.close()

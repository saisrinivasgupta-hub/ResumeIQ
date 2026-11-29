"""PDF text extraction service using PyMuPDF (fitz)."""

from dataclasses import dataclass
import os
import pymupdf

MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024  # 5 MB
LOW_TEXT_WORD_THRESHOLD = 15


class PdfExtractionError(Exception):
    """Raised when a PDF cannot be validated or extracted."""

    def __init__(self, message: str, status_code: int = 400) -> None:
        super().__init__(message)
        self.message = message
        self.status_code = status_code


@dataclass
class ExtractedPdfResult:
    """Structured result returned after successful PDF text extraction."""

    extracted_text: str
    page_count: int
    word_count: int
    character_count: int
    warning: str | None = None


def extract_text_from_pdf(file_path: str, max_bytes: int = MAX_FILE_SIZE_BYTES) -> ExtractedPdfResult:
    """Validate a temporary PDF file and extract its text content."""
    if not os.path.exists(file_path):
        raise PdfExtractionError("Uploaded file could not be found for processing.", 400)

    file_size = os.path.getsize(file_path)
    if file_size == 0:
        raise PdfExtractionError("The uploaded PDF file is empty (0 bytes).", 400)

    if file_size > max_bytes:
        limit_mb = max_bytes // (1024 * 1024)
        raise PdfExtractionError(f"File size exceeds the {limit_mb} MB limit.", 413)

    # Check PDF magic bytes before opening
    with open(file_path, "rb") as handle:
        header = handle.read(5)
    if header != b"%PDF-":
        raise PdfExtractionError("Invalid PDF file. Please upload a valid PDF document.", 400)

    try:
        doc = pymupdf.open(file_path)
    except Exception as exc:
        raise PdfExtractionError("Could not read the uploaded PDF. The file may be corrupted.", 400) from exc

    try:
        if doc.is_encrypted:
            raise PdfExtractionError(
                "Password-protected PDFs are not supported. Please upload an unlocked PDF.",
                422,
            )

        page_count = doc.page_count
        if page_count == 0:
            raise PdfExtractionError("The uploaded PDF has no pages.", 422)

        pages_text: list[str] = []
        for page in doc:
            text = page.get_text("text") or ""
            cleaned = "\n".join(line.rstrip() for line in text.splitlines()).strip()
            if cleaned:
                pages_text.append(cleaned)

        extracted_text = "\n\n".join(pages_text).strip()
        if not extracted_text:
            raise PdfExtractionError(
                "No extractable text was found in this PDF. It may be a scanned image or blank document.",
                422,
            )

        words = extracted_text.split()
        word_count = len(words)
        character_count = len(extracted_text)

        warning = None
        if word_count < LOW_TEXT_WORD_THRESHOLD:
            warning = (
                "Very little text was extracted from this PDF. "
                "Make sure your resume uses selectable text rather than scanned images."
            )

        return ExtractedPdfResult(
            extracted_text=extracted_text,
            page_count=page_count,
            word_count=word_count,
            character_count=character_count,
            warning=warning,
        )
    finally:
        doc.close()

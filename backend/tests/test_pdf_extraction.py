"""Automated tests for ResumeIQ Phase 4 PDF text extraction."""

import io
import os
import sys
import tempfile
from pathlib import Path

import pymupdf
import pytest

BACKEND_DIR = Path(__file__).resolve().parents[1]
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from app import create_app


def make_pdf_bytes(pages: list[str]) -> bytes:
    """Create an in-memory PDF with the provided page text strings."""
    doc = pymupdf.open()
    for text in pages:
        page = doc.new_page()
        if text:
            page.insert_text((72, 72), text, fontsize=12)
    pdf_bytes = doc.tobytes()
    doc.close()
    return pdf_bytes


@pytest.fixture()
def client():
    app = create_app()
    app.config["TESTING"] = True
    return app.test_client()


def test_valid_single_page_pdf(client):
    sample_text = "Aarav Sharma\nBTech CSE AIML Student\nSkills: Python Flask SQLite HTML CSS"
    pdf_bytes = make_pdf_bytes([sample_text])

    response = client.post(
        "/api/extract-pdf",
        data={"file": (io.BytesIO(pdf_bytes), "resume.pdf")},
        content_type="multipart/form-data",
    )

    assert response.status_code == 200
    payload = response.get_json()
    assert payload["success"] is True
    assert payload["filename"] == "resume.pdf"
    assert "Aarav Sharma" in payload["extracted_text"]
    assert payload["page_count"] == 1
    assert payload["word_count"] >= 10
    assert payload["character_count"] == len(payload["extracted_text"])


def test_invalid_file_type_rejected(client):
    response = client.post(
        "/api/extract-pdf",
        data={"file": (io.BytesIO(b"not a pdf"), "resume.txt")},
        content_type="multipart/form-data",
    )

    assert response.status_code == 400
    payload = response.get_json()
    assert payload["success"] is False
    assert "Only PDF files" in payload["error"]


def test_corrupted_pdf_rejected(client):
    response = client.post(
        "/api/extract-pdf",
        data={"file": (io.BytesIO(b"corrupted non pdf bytes"), "fake.pdf")},
        content_type="multipart/form-data",
    )

    assert response.status_code == 400
    payload = response.get_json()
    assert payload["success"] is False


def test_empty_pdf_rejected(client):
    response = client.post(
        "/api/extract-pdf",
        data={"file": (io.BytesIO(b""), "empty.pdf")},
        content_type="multipart/form-data",
    )

    assert response.status_code == 400
    payload = response.get_json()
    assert payload["success"] is False
    assert "empty" in payload["error"].lower()


def test_pdf_exceeding_5mb_rejected(client):
    oversized_bytes = b"%PDF-" + (b"0" * (5 * 1024 * 1024 + 1024))
    response = client.post(
        "/api/extract-pdf",
        data={"file": (io.BytesIO(oversized_bytes), "large.pdf")},
        content_type="multipart/form-data",
    )

    assert response.status_code == 413
    payload = response.get_json()
    assert payload["success"] is False
    assert "5 MB" in payload["error"]


def test_multi_page_pdf_extraction(client):
    pdf_bytes = make_pdf_bytes([
        "Page One: Education and Coursework in Computer Science",
        "Page Two: Projects using Python, Flask, and SQLite",
        "Page Three: Hackathon Awards and Technical Skills",
    ])

    response = client.post(
        "/api/extract-pdf",
        data={"file": (io.BytesIO(pdf_bytes), "multipage.pdf")},
        content_type="multipart/form-data",
    )

    assert response.status_code == 200
    payload = response.get_json()
    assert payload["success"] is True
    assert payload["page_count"] == 3
    assert "Page One" in payload["extracted_text"]
    assert "Page Two" in payload["extracted_text"]
    assert "Page Three" in payload["extracted_text"]


def test_no_extractable_text_pdf_rejected(client):
    blank_pdf = make_pdf_bytes([""])
    response = client.post(
        "/api/extract-pdf",
        data={"file": (io.BytesIO(blank_pdf), "scanned_blank.pdf")},
        content_type="multipart/form-data",
    )

    assert response.status_code == 422
    payload = response.get_json()
    assert payload["success"] is False
    assert "No extractable text" in payload["error"]


def test_little_extractable_text_returns_warning(client):
    minimal_pdf = make_pdf_bytes(["John Doe\nSkills: Python\nEducation: B.Tech"])
    response = client.post(
        "/api/extract-pdf",
        data={"file": (io.BytesIO(minimal_pdf), "minimal.pdf")},
        content_type="multipart/form-data",
    )

    assert response.status_code == 200
    payload = response.get_json()
    assert payload["success"] is True
    assert payload["word_count"] == 6
    assert payload["warning"] is not None
    assert "Very little text" in payload["warning"]


def test_temp_files_are_cleaned_up(client):
    temp_dir = tempfile.gettempdir()
    before_pdfs = {f for f in os.listdir(temp_dir) if f.endswith(".pdf")}

    pdf_bytes = make_pdf_bytes(["Aarav Sharma\nEducation: B.Tech CSE\nSkills: Python, Flask, SQLite\nProjects: Cleanup Check App"])
    response = client.post(
        "/api/extract-pdf",
        data={"file": (io.BytesIO(pdf_bytes), "cleanup.pdf")},
        content_type="multipart/form-data",
    )

    assert response.status_code == 200
    after_pdfs = {f for f in os.listdir(temp_dir) if f.endswith(".pdf")}
    assert after_pdfs == before_pdfs

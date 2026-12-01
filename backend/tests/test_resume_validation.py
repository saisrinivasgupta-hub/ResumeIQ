"""Tests for strict Resume / CV validation across upload and analysis APIs."""

import io
import sys
from pathlib import Path

import pymupdf
import pytest

BACKEND_DIR = Path(__file__).resolve().parents[1]
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from app import create_app
from services.resume_validator import REJECTION_MESSAGE


def make_pdf(text: str, password: str | None = None) -> bytes:
    """Create an in-memory PDF with optional owner/user password encryption."""
    doc = pymupdf.open()
    page = doc.new_page()
    if text:
        page.insert_text((72, 72), text, fontsize=11)
    if password:
        perm = pymupdf.PDF_PERM_ACCESSIBILITY
        pdf_bytes = doc.tobytes(
            encryption=pymupdf.PDF_ENCRYPT_AES_256,
            owner_pw=password,
            user_pw=password,
            permissions=perm,
        )
    else:
        pdf_bytes = doc.tobytes()
    doc.close()
    return pdf_bytes


@pytest.fixture()
def client(tmp_path):
    app = create_app()
    app.config["TESTING"] = True
    app.config["DATABASE_PATH"] = str(tmp_path / "test_resume_validation.db")
    from services.history_db import init_db
    init_db(app.config["DATABASE_PATH"])
    return app.test_client()


@pytest.mark.parametrize(
    "label,resume_text",
    [
        (
            "student_fresher_no_experience",
            "Riya Deshmukh\nriya@example.com | +91 9876543210\n"
            "Career Objective: Seeking an entry-level software role.\n"
            "Education: B.Tech Computer Science, 2026, CGPA 8.7\n"
            "Skills: Python, SQL, HTML, CSS, Git\n"
            "Projects: Built a student attendance tracker with Flask and SQLite.",
        ),
        (
            "projects_and_technical_skills",
            "Arjun Verma | github.com/arjunv | arjun@mail.com\n"
            "Technical Skills: Java, Spring Boot, PostgreSQL, Docker, REST APIs\n"
            "Academic Projects: E-commerce Microservice — Implemented cart and order APIs.\n"
            "Certifications: AWS Cloud Practitioner",
        ),
        (
            "experienced_candidate",
            "Neha Kapoor\nneha.kapoor@example.com | linkedin.com/in/nehakapoor\n"
            "Professional Summary: Senior Backend Engineer with 5+ years of experience.\n"
            "Work Experience: Software Engineer at Acme Tech (2021-2025). Led API scaling.\n"
            "Skills: Python, Go, Kubernetes, Redis, PostgreSQL\n"
            "Education: B.E. Information Technology, Mumbai University",
        ),
        (
            "different_section_layout",
            "CURRICULUM VITAE\n"
            "Name: Kiran Rao\n"
            "Core Competencies: Data Analysis, Python, Pandas, Tableau\n"
            "Employment History: Data Analyst Intern at FinData (2024)\n"
            "Qualifications: B.Sc Data Science, 2025\n"
            "Achievements: Winner of Smart Campus Hackathon 2024",
        ),
        (
            "minimal_fresher_resume",
            "Vikram Singh\nvikram@example.com\nEducation: BCA, 2025\nSkills: Python, HTML, CSS, SQL",
        ),
        (
            "poor_quality_genuine_resume",
            "Suresh Babu\nsuresh@example.com\nEducation: B.Tech CSE\nSkills: Python\nProjects: worked on website",
        ),
    ],
)
def test_genuine_resumes_accepted(client, label, resume_text):
    pdf_bytes = make_pdf(resume_text)
    resp = client.post(
        "/api/extract-pdf",
        data={"file": (io.BytesIO(pdf_bytes), f"{label}.pdf")},
        content_type="multipart/form-data",
    )
    assert resp.status_code == 200, f"{label} unexpectedly rejected: {resp.get_json()}"
    assert resp.get_json()["success"] is True

    analyze_resp = client.post(
        "/api/analyze-resume",
        json={"filename": f"{label}.pdf", "resume_text": resume_text},
    )
    assert analyze_resp.status_code == 200, f"{label} analyze failed: {analyze_resp.get_json()}"


@pytest.mark.parametrize(
    "label,doc_text,expected_code",
    [
        (
            "textbook_pdf",
            "Chapter 1: Introduction to Operating Systems\n"
            "Table of Contents\n1.1 Process Management\n1.2 Memory Allocation\n"
            "Review Questions and Exercises\nISBN 978-0-12-345678-9\nAll rights reserved.",
            "not_a_resume",
        ),
        (
            "college_assignment",
            "Department of Computer Science\nAssignment No: 3\nRoll No: 22CS045\n"
            "Submission Date: 12 Nov 2026\nMax Marks: 20\n"
            "Question 1: Explain normalization in relational databases. Answer all questions.",
            "not_a_resume",
        ),
        (
            "project_report",
            "A Project Report on Smart Traffic Control\n"
            "Submitted in partial fulfillment of the requirements for the degree.\n"
            "Bonafide Certificate\nAcknowledgement\nLiterature Survey\n"
            "System Architecture\nConclusion and Future Scope",
            "not_a_resume",
        ),
        (
            "invoice",
            "TAX INVOICE\nInvoice No: INV-2026-0891\nBill To: ABC Traders\n"
            "Qty: 4 | Unit Price: 500 | Subtotal: 2000\nGST 18%: 360\nAmount Due: 2360",
            "not_a_resume",
        ),
        (
            "certificate",
            "Certificate of Completion\nThis is to certify that Priya Nair has successfully completed\n"
            "the 6-week Python Bootcamp. Certificate ID: PY-9921.\nAuthorized Signatory",
            "not_a_resume",
        ),
        (
            "newspaper",
            "Daily Edition — Breaking News\nEditorial: Urban Transit Reforms\n"
            "By Chief Correspondent\nSubscribe now for full digital coverage.",
            "not_a_resume",
        ),
        (
            "general_notes",
            "Lecture Notes: Photosynthesis converts light energy into chemical energy in plants. "
            "Chlorophyll absorbs blue and red wavelengths efficiently during daylight hours.",
            "not_a_resume",
        ),
        (
            "research_paper",
            "Abstract: We propose a scalable consensus protocol for distributed ledgers.\n"
            "Keywords: consensus, fault tolerance, distributed systems.\n"
            "1. Introduction\nAs shown by Smith et al., latency increases.\nDOI: 10.1109/example.2026",
            "not_a_resume",
        ),
        (
            "schedule_checklist",
            "Daily Schedule & Packing Checklist\n08:00 AM - Departure\n10:30 AM - Hotel Check-in\n"
            "Checklist: Passport, Charger, Boarding Pass, Itinerary printout.",
            "not_a_resume",
        ),
        (
            "isolated_generic_keywords",
            "education skills experience project date name profile summary objective",
            "uncertain_resume",
        ),
        (
            "random_text",
            "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt.",
            "uncertain_resume",
        ),
        (
            "marvel_watchlist_guide",
            "Marvel watchlist for Avengers: Doomsday\nPage 1\n"
            "THE MARVEL CINEMATIC UNIVERSE\nComplete Watchlist Before AVENGERS: DOOMSDAY\n"
            "Movies • Disney+ series • Specials • X-Men • Deadpool • Fantastic Four\n"
            "Beginner-friendly guide\n"
            "This guide collects the titles from your requested watchlist and arranges them by release date.\n"
            "How to use this guide\n"
            "1. Start with the MCU movie list in Part 1.\n"
            "2. Watch the Marvel Studios series in Part 2. Prioritize WandaVision and Loki.\n"
            "Note: Agent Phil Coulson appears as a consultant in early projects to be watched later.",
            "not_a_resume",
        ),
    ],
)
def test_non_resume_pdfs_rejected_and_not_saved(client, label, doc_text, expected_code):
    pdf_bytes = make_pdf(doc_text)
    resp = client.post(
        "/api/extract-pdf",
        data={"file": (io.BytesIO(pdf_bytes), f"{label}.pdf")},
        content_type="multipart/form-data",
    )
    assert resp.status_code == 422, f"{label} was NOT rejected: {resp.get_json()}"
    payload = resp.get_json()
    assert payload["success"] is False
    assert payload["code"] == expected_code

    # Direct API bypass attempts must also fail and not persist to history
    for endpoint, body in [
        ("/api/analyze-resume", {"filename": f"{label}.pdf", "resume_text": doc_text}),
        ("/api/skills-gap", {"resume_text": doc_text, "target_role": "Python Developer"}),
        ("/api/job-match", {"resume_text": doc_text, "job_description": "Python Flask SQL developer"}),
        ("/api/job-recommendations", {"resume_text": doc_text}),
        ("/api/resume-improvement", {"resume_text": doc_text}),
        ("/api/improve-section", {"resume_text": doc_text, "section_name": "Skills"}),
    ]:
        r = client.post(endpoint, json=body)
        assert r.status_code == 422, f"{endpoint} allowed non-resume {label}: {r.get_json()}"
        assert r.get_json()["code"] == expected_code

    hist = client.get("/api/history").get_json()
    assert hist["items"] == []


def test_empty_corrupted_and_password_protected_pdfs_rejected(client):
    # Empty PDF (0 bytes)
    r_empty = client.post(
        "/api/extract-pdf",
        data={"file": (io.BytesIO(b""), "empty.pdf")},
        content_type="multipart/form-data",
    )
    assert r_empty.status_code == 400

    # Corrupted PDF
    r_corrupt = client.post(
        "/api/extract-pdf",
        data={"file": (io.BytesIO(b"%PDF-1.4 corrupted-garbage"), "corrupt.pdf")},
        content_type="multipart/form-data",
    )
    assert r_corrupt.status_code == 400

    # Password-protected PDF
    locked_bytes = make_pdf("Aarav Sharma\nSkills: Python\nEducation: B.Tech", password="secret123")
    r_locked = client.post(
        "/api/extract-pdf",
        data={"file": (io.BytesIO(locked_bytes), "locked.pdf")},
        content_type="multipart/form-data",
    )
    assert r_locked.status_code == 422
    assert "password" in r_locked.get_json()["error"].lower()

"""Automated tests for ResumeIQ Phase 5 AI Resume Analysis."""

import json
import sys
from pathlib import Path
from types import SimpleNamespace

import pytest

BACKEND_DIR = Path(__file__).resolve().parents[1]
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from app import create_app
from services.ai_analyzer import (
    MAX_RESUME_TEXT_CHARS,
    AiAnalysisError,
    analyze_resume_text,
    redact_sensitive_contact_info,
    validate_and_normalize_report,
)


def valid_ai_payload(scores=None) -> dict:
    """Return a valid structured AI JSON payload matching ResumeAnalysisReport."""
    s = scores or {
        "structure": 17,
        "skills": 16,
        "projects": 20,
        "education": 13,
        "experience": 5,
        "clarity": 8,
    }
    total = sum(s.values())
    return {
        "overall_score": total,
        "summary": "Solid 2nd-year CSE AIML student resume with clear academic projects.",
        "score_breakdown": {
            "structure_and_organization": {
                "score": s["structure"],
                "max_score": 20,
                "rationale": "Clear section headings for Education, Skills, and Projects.",
            },
            "skills": {
                "score": s["skills"],
                "max_score": 20,
                "rationale": "Explicitly lists Python, Flask, SQLite, HTML, and CSS.",
            },
            "projects": {
                "score": s["projects"],
                "max_score": 25,
                "rationale": "Includes ResumeIQ web app with clear stack details.",
            },
            "education": {
                "score": s["education"],
                "max_score": 15,
                "rationale": "B.Tech CSE AIML degree and year are clearly stated.",
            },
            "experience": {
                "score": s["experience"],
                "max_score": 10,
                "rationale": "No formal internships listed yet; expected for a 2nd-year student.",
            },
            "clarity_and_presentation": {
                "score": s["clarity"],
                "max_score": 10,
                "rationale": "Concise bullet points; some outcomes can be quantified.",
            },
        },
        "strengths": [
            {
                "title": "Relevant Full-Stack & Python Skills",
                "explanation": "Clearly demonstrates Python, Flask, and SQLite experience.",
            }
        ],
        "weaknesses": [
            {
                "title": "Limited Quantified Project Outcomes",
                "explanation": "Project bullets describe features but lack measurable metrics.",
            }
        ],
        "skills_analysis": {
            "technical_skills": [
                {"category": "Languages & Web", "items": ["Python", "HTML", "CSS", "JavaScript"]},
                {"category": "Backend & Database", "items": ["Flask", "SQLite"]},
            ],
            "soft_skills": [
                {
                    "skill": "Problem Solving",
                    "evidence": "Built an end-to-end PDF extraction and analysis workflow.",
                }
            ],
        },
        "education_analysis": {
            "summary": "B.Tech in CSE (AI & ML), currently in 2nd year.",
            "details_found": ["Degree: B.Tech CSE (AI & ML)", "Year: 2nd Year"],
            "notes": "GPA/CGPA and institution name were not present in the extracted text.",
        },
        "project_analysis": {
            "summary": "One major full-stack project reviewed.",
            "projects": [
                {
                    "name": "ResumeIQ",
                    "review": "Strong alignment with backend and frontend fundamentals.",
                    "improvements": ["Add test counts and response latency metrics."],
                }
            ],
        },
        "missing_information": [
            {
                "item": "Work / Internship Experience",
                "status": "missing",
                "explanation": "No internship or work experience section appears in the resume.",
            },
            {
                "item": "Portfolio / GitHub Links",
                "status": "possibly_not_extracted",
                "explanation": "Hyperlinks in PDF headers sometimes do not appear in plain text extraction.",
            },
        ],
        "improvement_suggestions": [
            {
                "priority": "High",
                "title": "Quantify Project Impact",
                "recommendation": "Add concrete numbers such as test cases passed or file limits enforced.",
            }
        ],
    }


@pytest.fixture()
def client():
    app = create_app()
    app.config["TESTING"] = True
    return app.test_client()


def test_demo_mode_default_requires_no_api_key(client, monkeypatch):
    monkeypatch.delenv("AI_API_KEY", raising=False)
    monkeypatch.delenv("GEMINI_API_KEY", raising=False)
    monkeypatch.delenv("ANALYSIS_MODE", raising=False)
    monkeypatch.delenv("ENABLE_REAL_AI", raising=False)

    def fail_if_called(*args, **kwargs):
        raise AssertionError("External AI API should never be called in Demo Mode")

    monkeypatch.setattr("services.ai_analyzer.genai.Client", fail_if_called)

    response = client.post(
        "/api/analyze-resume",
        json={
            "filename": "student_resume.pdf",
            "resume_text": "BTech CSE Student | Skills: Python, Flask, SQLite | Project: ResumeIQ",
        },
    )
    assert response.status_code == 200
    payload = response.get_json()
    assert payload["success"] is True
    assert payload["report"]["is_demo_mode"] is True
    assert payload["report"]["demo_label"] == "DEMO MODE — Simulated Results"
    assert "DEMO MODE" in payload["report"]["disclaimer"]
    assert len(payload["report"]["score_breakdown"]) == 6


def test_real_api_stays_disabled_without_explicit_opt_in(client, monkeypatch):
    monkeypatch.setenv("AI_API_KEY", "some-key-present")
    monkeypatch.delenv("ANALYSIS_MODE", raising=False)
    monkeypatch.delenv("ENABLE_REAL_AI", raising=False)

    response = client.post(
        "/api/analyze-resume",
        json={"filename": "resume.pdf", "resume_text": "Python Flask SQLite BTech CSE Student Projects"},
    )
    assert response.status_code == 200
    assert response.get_json()["report"]["is_demo_mode"] is True


def test_missing_api_key_returns_503(client, monkeypatch):
    monkeypatch.setenv("ANALYSIS_MODE", "live")
    monkeypatch.setenv("ENABLE_REAL_AI", "true")
    monkeypatch.delenv("AI_API_KEY", raising=False)
    monkeypatch.delenv("GEMINI_API_KEY", raising=False)

    response = client.post(
        "/api/analyze-resume",
        json={"filename": "resume.pdf", "resume_text": "Python Flask SQLite BTech CSE Student Projects"},
    )
    assert response.status_code == 503
    payload = response.get_json()
    assert payload["success"] is False
    assert payload["code"] == "missing_api_key"


def test_placeholder_api_key_rejected(client, monkeypatch):
    monkeypatch.setenv("ANALYSIS_MODE", "live")
    monkeypatch.setenv("ENABLE_REAL_AI", "true")
    monkeypatch.setenv("AI_API_KEY", "your_ai_api_key_here")

    response = client.post(
        "/api/analyze-resume",
        json={"filename": "resume.pdf", "resume_text": "Python Flask SQLite BTech CSE Student Projects"},
    )
    assert response.status_code == 503
    assert response.get_json()["code"] == "missing_api_key"


def test_empty_resume_text_rejected(client, monkeypatch):
    monkeypatch.delenv("AI_API_KEY", raising=False)
    response = client.post("/api/analyze-resume", json={"filename": "resume.pdf", "resume_text": "   "})
    assert response.status_code == 400
    assert response.get_json()["code"] == "empty_resume_text"


def test_long_resume_text_rejected(client, monkeypatch):
    monkeypatch.delenv("AI_API_KEY", raising=False)
    too_long = "A" * (MAX_RESUME_TEXT_CHARS + 1)
    response = client.post("/api/analyze-resume", json={"filename": "resume.pdf", "resume_text": too_long})
    assert response.status_code == 400
    assert response.get_json()["code"] == "resume_text_too_long"


def test_valid_analysis_result_via_endpoint(client, monkeypatch):
    monkeypatch.setenv("ANALYSIS_MODE", "live")
    monkeypatch.setenv("ENABLE_REAL_AI", "true")
    monkeypatch.setenv("AI_API_KEY", "test-real-looking-key")

    class FakeInteractions:
        def create(self, **kwargs):
            assert kwargs["store"] is False
            return SimpleNamespace(output_text=json.dumps(valid_ai_payload()))

    class FakeClient:
        def __init__(self, api_key):
            self.interactions = FakeInteractions()

    monkeypatch.setattr("services.ai_analyzer.genai.Client", FakeClient)

    response = client.post(
        "/api/analyze-resume",
        json={
            "filename": "student_resume.pdf",
            "resume_text": "Aarav Sharma | BTech CSE AIML | Skills: Python, Flask, SQLite | Project: ResumeIQ",
        },
    )
    assert response.status_code == 200
    data = response.get_json()
    assert data["success"] is True
    assert data["filename"] == "student_resume.pdf"
    assert data["report"]["overall_score"] == 79
    assert "disclaimer" in data["report"]
    assert len(data["report"]["score_breakdown"]) == 6


def test_invalid_ai_json_response_handled(monkeypatch):
    monkeypatch.setenv("ANALYSIS_MODE", "live")
    monkeypatch.setenv("ENABLE_REAL_AI", "true")
    monkeypatch.setenv("AI_API_KEY", "test-key")

    class FakeInteractions:
        def create(self, **kwargs):
            return SimpleNamespace(output_text="{not valid json")

    class FakeClient:
        def __init__(self, api_key):
            self.interactions = FakeInteractions()

    with pytest.raises(AiAnalysisError) as exc_info:
        analyze_resume_text(
            "Valid length resume text with Python and Flask projects.",
            client_factory=lambda key: FakeClient(key),
        )
    assert exc_info.value.status_code == 502
    assert exc_info.value.code == "invalid_ai_response"


def test_api_rate_limit_and_timeout_handled(monkeypatch):
    monkeypatch.setenv("ANALYSIS_MODE", "live")
    monkeypatch.setenv("ENABLE_REAL_AI", "true")
    monkeypatch.setenv("AI_API_KEY", "test-key")

    class RateLimitClient:
        class interactions:
            @staticmethod
            def create(**kwargs):
                raise RuntimeError("429 RESOURCE_EXHAUSTED")

    with pytest.raises(AiAnalysisError) as rate_exc:
        analyze_resume_text(
            "Valid length resume text with Python and Flask projects.",
            client_factory=lambda key: RateLimitClient(),
        )
    assert rate_exc.value.status_code == 429
    assert rate_exc.value.code == "rate_limit"

    class TimeoutClient:
        class interactions:
            @staticmethod
            def create(**kwargs):
                raise TimeoutError("timed out")

    with pytest.raises(AiAnalysisError) as timeout_exc:
        analyze_resume_text(
            "Valid length resume text with Python and Flask projects.",
            client_factory=lambda key: TimeoutClient(),
        )
    assert timeout_exc.value.status_code == 504
    assert timeout_exc.value.code == "ai_timeout"


def test_score_validation_clamps_and_recomputes_sum():
    # Even if the model returns out-of-bounds category score or mismatched overall_score,
    # validate_and_normalize_report enforces rubric caps and recomputes exact sum.
    payload = valid_ai_payload({
        "structure": 99,   # max 20 -> clamped to 20
        "skills": 15,      # max 20 -> 15
        "projects": 22,    # max 25 -> 22
        "education": 12,   # max 15 -> 12
        "experience": 4,   # max 10 -> 4
        "clarity": 7,      # max 10 -> 7
    })
    payload["overall_score"] = 10  # intentionally wrong

    normalized = validate_and_normalize_report(json.dumps(payload))
    assert normalized["score_breakdown"]["structure_and_organization"]["score"] == 20
    assert normalized["overall_score"] == 20 + 15 + 22 + 12 + 4 + 7


def test_sensitive_contact_info_redacted():
    raw = "Contact: student@example.com | Phone: +91-9876543210 | Skills: Python"
    redacted = redact_sensitive_contact_info(raw)
    assert "student@example.com" not in redacted
    assert "9876543210" not in redacted
    assert "[EMAIL_REDACTED]" in redacted
    assert "Python" in redacted

"""Tests for Phase 8 — Rule-Based Resume Improvement & Content Improver."""

import os
import sys
import pytest

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

from services.resume_improver import (
    SECTION_PATTERNS,
    analyze_resume_improvement,
    improve_section,
)
from services.skill_matcher import SkillMatcherError


COMPLETE_RESUME = (
    "Aarav Sharma\n"
    "aarav.sharma@email.com | +91-9876543210\n"
    "Career Objective\n"
    "Motivated Computer Science undergraduate with Python and Flask experience.\n"
    "Seeking a Software Engineer Intern role.\n"
    "Education\n"
    "B.Tech in Computer Science, ABC Institute (2021-2025)\n"
    "CGPA: 8.7/10\n"
    "Technical Skills\n"
    "Languages: Python, Java, SQL, JavaScript\n"
    "Web: HTML, CSS, Flask, REST APIs\n"
    "Tools: Git, GitHub, Pytest\n"
    "Projects\n"
    "ResumeIQ Web App (Python, Flask, JavaScript)\n"
    "Built a PDF text extractor and rule-based career analyzer.\n"
    "Implemented responsive frontend pages and automated tests.\n"
    "Deployed local server with validation and error handling.\n"
    "Work Experience\n"
    "Software Intern at TechCorp (Jun 2024 - Aug 2024)\n"
    "Developed REST APIs with Flask and SQLite.\n"
    "Wrote automated pytest suites for backend endpoints.\n"
    "Certifications\n"
    "Python for Data Science - Coursera (2024)\n"
)

WEAK_PHRASE_RESUME = (
    "Jane Doe\n"
    "jane@example.com\n"
    "Education\n"
    "B.Sc Computer Science (2024)\n"
    "Projects\n"
    "I am a hardworking team player. I have worked on a web app.\n"
    "Duties included responsible for database queries, etc.\n"
)


class TestAnalyzeResumeImprovement:

    def test_complete_resume_returns_expected_structure(self):
        result = analyze_resume_improvement(COMPLETE_RESUME)
        assert "Rule-Based" in result["method"]
        assert "not by AI" in result["disclaimer"]
        assert 0 <= result["completion_score"] <= 100
        assert len(result["sections"]) == len(SECTION_PATTERNS)
        assert len(result["checklist"]) == len(SECTION_PATTERNS)
        assert "action_verbs" in result
        assert "technical" in result["action_verbs"]

    def test_missing_sections_are_flagged_as_missing(self):
        result = analyze_resume_improvement(WEAK_PHRASE_RESUME)
        by_name = {s["section"]: s for s in result["sections"]}
        assert by_name["Certifications"]["status"] == "missing"
        assert by_name["Career Objective"]["status"] == "missing"

    def test_weak_phrases_are_detected(self):
        result = analyze_resume_improvement(WEAK_PHRASE_RESUME)
        detected = [p["phrase"].lower() for p in result["weak_phrases"]]
        assert any("worked on" in p for p in detected)
        assert any("responsible for" in p for p in detected)
        assert any("hardworking" in p for p in detected)

    def test_empty_or_short_resume_raises_error(self):
        with pytest.raises(SkillMatcherError) as exc_info:
            analyze_resume_improvement("Too short")
        assert exc_info.value.code == "empty_resume_text"

    def test_non_string_resume_raises_error(self):
        with pytest.raises(SkillMatcherError) as exc_info:
            analyze_resume_improvement(None)
        assert exc_info.value.code == "invalid_resume_text"


class TestImproveSection:

    def test_improve_existing_section_removes_weak_phrases(self):
        result = improve_section(WEAK_PHRASE_RESUME, "Projects")
        assert result["section"] == "Projects"
        assert "Rule-Based" in result["method"]
        assert result["original"]
        assert "worked on" not in result["suggested"].lower()
        assert "responsible for" not in result["suggested"].lower()

    def test_improve_missing_section_returns_template(self):
        result = improve_section(WEAK_PHRASE_RESUME, "Certifications")
        assert result["original"] == ""
        assert result["suggested"] == result["template"]
        assert "does not appear to have" in result["note"]

    def test_invalid_section_name_raises_error(self):
        with pytest.raises(SkillMatcherError) as exc_info:
            improve_section(COMPLETE_RESUME, "Hobbies")
        assert exc_info.value.code == "invalid_section"


@pytest.fixture()
def flask_client():
    sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", ".."))
    from app import create_app
    app = create_app()
    app.config["TESTING"] = True
    with app.test_client() as client:
        yield client


class TestResumeImprovementEndpoints:

    def test_resume_improvement_200(self, flask_client):
        resp = flask_client.post(
            "/api/resume-improvement",
            json={"resume_text": COMPLETE_RESUME},
        )
        assert resp.status_code == 200
        body = resp.get_json()
        assert body["success"] is True
        assert "sections" in body["data"]
        assert "checklist" in body["data"]

    def test_resume_improvement_400_on_empty(self, flask_client):
        resp = flask_client.post("/api/resume-improvement", json={"resume_text": ""})
        assert resp.status_code == 400
        assert resp.get_json()["success"] is False

    def test_resume_improvement_400_on_non_json(self, flask_client):
        resp = flask_client.post("/api/resume-improvement", data="bad", content_type="text/plain")
        assert resp.status_code == 400

    def test_resume_improvement_options_204(self, flask_client):
        resp = flask_client.options("/api/resume-improvement")
        assert resp.status_code == 204

    def test_improve_section_200(self, flask_client):
        resp = flask_client.post(
            "/api/improve-section",
            json={"resume_text": COMPLETE_RESUME, "section_name": "Projects"},
        )
        assert resp.status_code == 200
        body = resp.get_json()
        assert body["success"] is True
        assert body["data"]["section"] == "Projects"

    def test_improve_section_400_invalid_section(self, flask_client):
        resp = flask_client.post(
            "/api/improve-section",
            json={"resume_text": COMPLETE_RESUME, "section_name": "UnknownSection"},
        )
        assert resp.status_code == 400
        assert resp.get_json()["code"] == "invalid_section"

    def test_improve_section_options_204(self, flask_client):
        resp = flask_client.options("/api/improve-section")
        assert resp.status_code == 204

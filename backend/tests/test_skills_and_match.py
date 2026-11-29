"""Automated tests for ResumeIQ Phase 6 Skills Gap Analysis & Job Description Matching."""

import sys
from pathlib import Path

import pytest

BACKEND_DIR = Path(__file__).resolve().parents[1]
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from app import create_app

SAMPLE_RESUME_TEXT = (
    "Aarav Sharma - B.Tech CSE (AI & ML) Student\n"
    "Skills: Python, Flask, HTML, CSS, JavaScript, SQLite, Git, GitHub\n"
    "Projects: Built ResumeIQ web application with REST APIs and responsive design.\n"
    "Coursework: Data Structures, DBMS, Machine Learning Basics."
)


@pytest.fixture()
def client():
    app = create_app()
    app.config["TESTING"] = True
    return app.test_client()


def test_different_selected_job_roles(client):
    for role in ["Python Developer", "Web Developer", "Data Analyst", "AI/ML Intern", "Java Developer", "Software Developer Intern"]:
        res = client.post(
            "/api/skills-gap",
            json={"resume_text": SAMPLE_RESUME_TEXT, "target_role": role},
        )
        assert res.status_code == 200
        data = res.get_json()
        assert data["success"] is True
        assert data["analysis"]["target_role"] == role
        assert len(data["analysis"]["category_breakdown"]) == 5


def test_resume_with_matching_and_missing_skills(client):
    res = client.post(
        "/api/skills-gap",
        json={"resume_text": SAMPLE_RESUME_TEXT, "target_role": "Python Developer"},
    )
    assert res.status_code == 200
    analysis = res.get_json()["analysis"]
    assert "Python" in analysis["relevant_skills_detected"]
    assert "Flask" in analysis["relevant_skills_detected"]
    assert "SQLite" in analysis["relevant_skills_detected"]
    assert "Django" in analysis["skills_not_detected"]
    assert len(analysis["suggested_learning_topics"]) == len(analysis["skills_not_detected"])


def test_custom_job_role_with_skills(client):
    res = client.post(
        "/api/skills-gap",
        json={
            "resume_text": SAMPLE_RESUME_TEXT,
            "target_role": "Custom Job Role",
            "custom_role_title": "Backend Flask Intern",
            "custom_skills": "Python, Flask, Docker, SQLite",
        },
    )
    assert res.status_code == 200
    analysis = res.get_json()["analysis"]
    assert analysis["target_role"] == "Backend Flask Intern"
    assert set(analysis["relevant_skills_detected"]) == {"Python", "Flask", "SQLite"}
    assert analysis["skills_not_detected"] == ["Docker"]
    assert analysis["coverage_percentage"] == 75


def test_custom_job_role_missing_skills_returns_400(client):
    res = client.post(
        "/api/skills-gap",
        json={
            "resume_text": SAMPLE_RESUME_TEXT,
            "target_role": "Custom Job Role",
            "custom_role_title": "Cloud Intern",
            "custom_skills": "",
        },
    )
    assert res.status_code == 400
    assert res.get_json()["code"] == "missing_custom_skills"


def test_empty_job_description_rejected(client):
    res = client.post(
        "/api/job-match",
        json={"resume_text": SAMPLE_RESUME_TEXT, "job_title": "Python Intern", "job_description": "   "},
    )
    assert res.status_code == 400
    assert res.get_json()["code"] == "empty_job_description"


def test_job_description_with_no_recognizable_skills(client):
    res = client.post(
        "/api/job-match",
        json={
            "resume_text": SAMPLE_RESUME_TEXT,
            "job_title": "Office Assistant",
            "job_description": "Must be punctual, organized, and able to coordinate team meetings and schedules.",
        },
    )
    assert res.status_code == 200
    match = res.get_json()["match"]
    assert match["has_recognizable_skills"] is False
    assert match["match_percentage"] is None
    assert "No recognizable technical skills" in match["skills_coverage_summary"]


def test_job_match_percentage_calculation(client):
    jd = (
        "Looking for a Backend Intern with Python, Flask, SQLite, and Docker experience. "
        "Knowledge of REST APIs and automated testing is helpful."
    )
    # Detected in JD: Python, Flask, SQLite, Docker, REST APIs -> 5 skills
    # Present in SAMPLE_RESUME_TEXT: Python, Flask, SQLite, REST APIs -> 4 of 5 = 80%
    res = client.post(
        "/api/job-match",
        json={"resume_text": SAMPLE_RESUME_TEXT, "job_title": "Backend Intern", "job_description": jd},
    )
    assert res.status_code == 200
    match = res.get_json()["match"]
    assert match["has_recognizable_skills"] is True
    assert match["match_percentage"] == 80
    assert set(match["matching_skills"]) == {"Python", "Flask", "SQLite", "REST APIs"}
    assert match["missing_skills"] == ["Docker"]

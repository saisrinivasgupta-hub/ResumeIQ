"""Tests for Phase 7 — Job Role Recommendations (rule-based, no AI)."""

import sys
import os
import pytest

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

from services.skill_matcher import (
    get_job_recommendations,
    JOB_RECOMMENDATION_PROFILES,
    SkillMatcherError,
)

# ---------------------------------------------------------------------------
# Fixtures
# ---------------------------------------------------------------------------

PYTHON_RESUME = (
    "John Doe | Python Developer\n"
    "Skills: Python, Flask, REST APIs, SQL, SQLite, Git, GitHub, Unit Testing, Pandas, NumPy\n"
    "Projects: Built a Flask API with SQLite backend. Applied unit testing with pytest.\n"
    "Education: B.Tech Computer Science"
)

JAVA_RESUME = (
    "Jane Smith\n"
    "Skills: Java, Spring Boot, MySQL, PostgreSQL, REST APIs, SQL, DBMS, Git, GitHub, Unit Testing\n"
    "Projects: Developed a Spring Boot microservice with MySQL integration.\n"
    "Education: B.E. Information Technology"
)

ML_RESUME = (
    "AI Enthusiast\n"
    "Skills: Python, Machine Learning, Deep Learning, TensorFlow, Pandas, NumPy, Statistics, "
    "Scikit-learn, Jupyter Notebook, NLP, PyTorch, SQL, Git\n"
    "Projects: Image classification CNN, sentiment analysis NLP pipeline.\n"
)

EMPTY_RESUME = "Resume\nName: Student"  # Has almost no detectable technical skills

# ---------------------------------------------------------------------------
# Service-level tests
# ---------------------------------------------------------------------------

class TestGetJobRecommendations:

    def test_valid_resume_returns_recommendations(self):
        result = get_job_recommendations(PYTHON_RESUME)
        recs = result["recommendations"]
        assert isinstance(recs, list), "recommendations should be a list"
        assert len(recs) >= 1, "At least one recommendation expected"

    def test_all_roles_are_evaluated(self):
        """Every role in JOB_RECOMMENDATION_PROFILES appears in the output."""
        result = get_job_recommendations(PYTHON_RESUME)
        returned_titles = {r["title"] for r in result["recommendations"]}
        for role_name in JOB_RECOMMENDATION_PROFILES:
            assert role_name in returned_titles, f"Role '{role_name}' missing from recommendations"

    def test_recommendation_scores_are_valid_range(self):
        result = get_job_recommendations(PYTHON_RESUME)
        for rec in result["recommendations"]:
            score = rec["match_score"]
            assert 0 <= score <= 100, f"Score {score} out of range for role {rec['title']}"

    def test_python_resume_recommends_python_developer_highly(self):
        result = get_job_recommendations(PYTHON_RESUME)
        py_role = next((r for r in result["recommendations"] if r["title"] == "Python Developer"), None)
        assert py_role is not None, "Python Developer should be in recommendations"
        assert py_role["match_score"] >= 50, (
            f"Python Developer score should be >=50 for a Python-heavy resume, got {py_role['match_score']}"
        )

    def test_java_resume_recommends_java_developer_highly(self):
        result = get_job_recommendations(JAVA_RESUME)
        java_role = next((r for r in result["recommendations"] if r["title"] == "Java Developer"), None)
        assert java_role is not None
        assert java_role["match_score"] >= 60, (
            f"Java Developer score should be >=60 for a Java resume, got {java_role['match_score']}"
        )

    def test_ml_resume_recommends_ml_intern_highly(self):
        result = get_job_recommendations(ML_RESUME)
        ml_role = next(
            (r for r in result["recommendations"] if r["title"] in ("Machine Learning Intern", "AI/ML Intern", "AI Intern")),
            None,
        )
        assert ml_role is not None
        assert ml_role["match_score"] >= 50, (
            f"ML-related intern score should be >=50 for an ML resume, got {ml_role['match_score']}"
        )

    def test_missing_skills_do_not_overlap_with_matched_skills(self):
        result = get_job_recommendations(PYTHON_RESUME)
        for rec in result["recommendations"]:
            overlap = set(rec["matched_skills"]) & set(rec["missing_skills"])
            assert not overlap, (
                f"Overlap between matched and missing skills in role '{rec['title']}': {overlap}"
            )

    def test_all_matched_plus_missing_equals_required(self):
        result = get_job_recommendations(PYTHON_RESUME)
        for rec in result["recommendations"]:
            total = len(rec["matched_skills"]) + len(rec["missing_skills"])
            required = len(rec["required_skills"])
            assert total == required, (
                f"matched+missing ({total}) != required ({required}) for role '{rec['title']}'"
            )

    def test_empty_or_short_resume_raises_error(self):
        with pytest.raises(SkillMatcherError) as exc_info:
            get_job_recommendations("Hi")
        assert exc_info.value.code == "empty_resume_text"

    def test_non_string_resume_raises_error(self):
        with pytest.raises(SkillMatcherError) as exc_info:
            get_job_recommendations(None)
        assert exc_info.value.code == "invalid_resume_text"

    def test_result_includes_disclaimer_and_method(self):
        result = get_job_recommendations(PYTHON_RESUME)
        assert "disclaimer" in result
        assert "method" in result
        assert "Rule-Based" in result["method"]

    def test_low_skill_resume_has_low_scores(self):
        result = get_job_recommendations(EMPTY_RESUME)
        for rec in result["recommendations"]:
            # At most a small fraction of skills can match from a near-empty resume
            assert rec["match_score"] <= 30, (
                f"Expected low score for sparse resume but got {rec['match_score']} for {rec['title']}"
            )

    def test_recommendations_sorted_by_score_descending(self):
        result = get_job_recommendations(PYTHON_RESUME)
        scores = [r["match_score"] for r in result["recommendations"]]
        assert scores == sorted(scores, reverse=True), "Recommendations should be sorted by score descending"


# ---------------------------------------------------------------------------
# Flask endpoint tests
# ---------------------------------------------------------------------------

@pytest.fixture()
def flask_client():
    sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", ".."))
    from app import create_app
    app = create_app()
    app.config["TESTING"] = True
    with app.test_client() as client:
        yield client


class TestJobRecommendationsEndpoint:

    def test_endpoint_returns_200_for_valid_resume(self, flask_client):
        resp = flask_client.post(
            "/api/job-recommendations",
            json={"resume_text": PYTHON_RESUME},
        )
        assert resp.status_code == 200
        data = resp.get_json()
        assert data["success"] is True
        assert "data" in data
        assert "recommendations" in data["data"]

    def test_endpoint_returns_400_for_missing_resume_text(self, flask_client):
        resp = flask_client.post(
            "/api/job-recommendations",
            json={},
        )
        assert resp.status_code == 400
        data = resp.get_json()
        assert data["success"] is False

    def test_endpoint_returns_400_for_non_json(self, flask_client):
        resp = flask_client.post(
            "/api/job-recommendations",
            data="not json",
            content_type="text/plain",
        )
        assert resp.status_code == 400

    def test_endpoint_options_returns_204(self, flask_client):
        resp = flask_client.options("/api/job-recommendations")
        assert resp.status_code == 204

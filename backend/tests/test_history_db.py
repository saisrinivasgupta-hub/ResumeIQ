"""Tests for Phase 9 — Resume History & Local SQLite Database Integration."""

import os
import sys
import time
import pytest

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

from app import create_app
from services.history_db import (
    delete_analysis,
    get_analysis_by_id,
    get_dashboard_stats,
    init_db,
    list_analyses,
    save_analysis,
)

SAMPLE_RESUME_A = (
    "Aarav Sharma\n"
    "aarav@example.com\n"
    "Education: B.Tech Computer Science\n"
    "Skills: Python, Flask, SQL, Git, GitHub\n"
    "Projects: Built ResumeIQ web application with PDF extraction.\n"
)

SAMPLE_RESUME_B = (
    "Priya Nair\n"
    "priya@example.com\n"
    "Education: B.E. Information Technology\n"
    "Skills: Java, Spring Boot, MySQL, Docker, Unit Testing\n"
    "Projects: Built REST API microservice with Spring Boot.\n"
)


@pytest.fixture()
def temp_db(tmp_path):
    db_file = tmp_path / "test_resumeiq.db"
    init_db(db_file)
    return db_file


@pytest.fixture()
def client(tmp_path, monkeypatch):
    db_file = tmp_path / "api_test_resumeiq.db"
    monkeypatch.setenv("RESUMEIQ_DB_PATH", str(db_file))
    monkeypatch.setenv("ANALYSIS_MODE", "demo")
    monkeypatch.setenv("ENABLE_REAL_AI", "false")
    app = create_app()
    app.config["TESTING"] = True
    app.config["DATABASE_PATH"] = db_file
    with app.test_client() as test_client:
        yield test_client, db_file


class TestHistoryDatabaseService:

    def test_save_and_retrieve_by_id(self, temp_db):
        report = {
            "overall_score": 82,
            "is_demo_mode": True,
            "model_used": "DEMO_MODE",
            "summary": "Solid Python and Flask project base.",
            "skills_analysis": {"technical_skills": ["Python", "Flask"], "soft_skills": ["Teamwork"]},
        }
        saved = save_analysis("aarav_resume.pdf", report, SAMPLE_RESUME_A, db_path=temp_db)
        assert saved["id"]
        assert saved["score"] == 82
        assert "Python" in saved["skills"]

        fetched = get_analysis_by_id(saved["id"], db_path=temp_db)
        assert fetched is not None
        assert fetched["filename"] == "aarav_resume.pdf"
        assert fetched["report"]["overall_score"] == 82
        assert fetched["report"]["summary"] == "Solid Python and Flask project base."

    def test_deduplication_prevents_accidental_refresh_duplicates(self, temp_db):
        report = {
            "overall_score": 78,
            "is_demo_mode": True,
            "summary": "Consistent structure.",
            "skills_analysis": {"technical_skills": ["Python"], "soft_skills": []},
        }
        first = save_analysis("same.pdf", report, SAMPLE_RESUME_A, db_path=temp_db)
        second = save_analysis("same.pdf", report, SAMPLE_RESUME_A, db_path=temp_db)

        assert first["id"] == second["id"]
        assert second["deduplicated"] is True
        assert len(list_analyses(db_path=temp_db)) == 1

    def test_search_and_sort_newest_oldest(self, temp_db):
        r1 = {"overall_score": 70, "is_demo_mode": True, "summary": "First", "skills_analysis": {"technical_skills": ["Python"], "soft_skills": []}}
        r2 = {"overall_score": 90, "is_demo_mode": True, "summary": "Second", "skills_analysis": {"technical_skills": ["Java"], "soft_skills": []}}

        first = save_analysis("alpha_resume.pdf", r1, SAMPLE_RESUME_A, db_path=temp_db, allow_duplicate=True)
        time.sleep(0.02)
        second = save_analysis("beta_cv.pdf", r2, SAMPLE_RESUME_B, db_path=temp_db, allow_duplicate=True)

        newest = list_analyses(sort="newest", db_path=temp_db)
        assert [x["id"] for x in newest] == [second["id"], first["id"]]

        oldest = list_analyses(sort="oldest", db_path=temp_db)
        assert [x["id"] for x in oldest] == [first["id"], second["id"]]

        filtered = list_analyses(search="alpha", db_path=temp_db)
        assert len(filtered) == 1
        assert filtered[0]["filename"] == "alpha_resume.pdf"

    def test_delete_updates_history_and_stats(self, temp_db):
        r1 = {"overall_score": 60, "is_demo_mode": True, "summary": "R1", "skills_analysis": {"technical_skills": [], "soft_skills": []}}
        r2 = {"overall_score": 80, "is_demo_mode": True, "summary": "R2", "skills_analysis": {"technical_skills": [], "soft_skills": []}}

        a = save_analysis("one.pdf", r1, SAMPLE_RESUME_A, db_path=temp_db, allow_duplicate=True)
        b = save_analysis("two.pdf", r2, SAMPLE_RESUME_B, db_path=temp_db, allow_duplicate=True)

        stats_before = get_dashboard_stats(db_path=temp_db)
        assert stats_before["total_analyses"] == 2
        assert stats_before["average_score"] == 70
        assert stats_before["best_score"] == 80

        assert delete_analysis(a["id"], db_path=temp_db) is True
        assert delete_analysis(a["id"], db_path=temp_db) is False
        assert get_analysis_by_id(a["id"], db_path=temp_db) is None

        stats_after = get_dashboard_stats(db_path=temp_db)
        assert stats_after["total_analyses"] == 1
        assert stats_after["average_score"] == 80
        assert stats_after["best_score"] == 80
        assert len(stats_after["recent_analyses"]) == 1
        assert stats_after["recent_analyses"][0]["id"] == b["id"]


class TestHistoryApiAndPersistence:

    def test_analyze_resume_auto_saves_to_sqlite(self, client):
        test_client, _ = client
        resp = test_client.post(
            "/api/analyze-resume",
            json={"filename": "student_cv.pdf", "resume_text": SAMPLE_RESUME_A},
        )
        assert resp.status_code == 200
        body = resp.get_json()
        assert body["success"] is True
        assert body["analysis_id"]

        hist_resp = test_client.get("/api/history")
        assert hist_resp.status_code == 200
        hist = hist_resp.get_json()
        assert len(hist["items"]) == 1
        assert hist["items"][0]["id"] == body["analysis_id"]
        assert hist["items"][0]["filename"] == "student_cv.pdf"

    def test_open_specific_saved_report_and_404_missing(self, client):
        test_client, _ = client
        r1 = test_client.post("/api/analyze-resume", json={"filename": "first.pdf", "resume_text": SAMPLE_RESUME_A}).get_json()
        r2 = test_client.post("/api/analyze-resume", json={"filename": "second.pdf", "resume_text": SAMPLE_RESUME_B}).get_json()

        item1 = test_client.get(f"/api/history/{r1['analysis_id']}").get_json()["item"]
        item2 = test_client.get(f"/api/history/{r2['analysis_id']}").get_json()["item"]
        assert item1["filename"] == "first.pdf"
        assert item2["filename"] == "second.pdf"
        assert item1["id"] != item2["id"]

        missing = test_client.get("/api/history/nonexistent-id")
        assert missing.status_code == 404

    def test_delete_endpoint_and_dashboard_stats(self, client):
        test_client, _ = client
        created = test_client.post(
            "/api/analyze-resume",
            json={"filename": "delete_me.pdf", "resume_text": SAMPLE_RESUME_A},
        ).get_json()
        aid = created["analysis_id"]

        stats_before = test_client.get("/api/dashboard/stats").get_json()["stats"]
        assert stats_before["total_analyses"] == 1

        del_resp = test_client.delete(f"/api/history/{aid}")
        assert del_resp.status_code == 200
        assert del_resp.get_json()["deleted_id"] == aid

        stats_after = test_client.get("/api/dashboard/stats").get_json()["stats"]
        assert stats_after["total_analyses"] == 0
        assert stats_after["average_score"] is None
        assert stats_after["best_score"] is None

    def test_persistence_across_app_restart(self, client):
        test_client, db_file = client
        created = test_client.post(
            "/api/analyze-resume",
            json={"filename": "persisted.pdf", "resume_text": SAMPLE_RESUME_A},
        ).get_json()
        aid = created["analysis_id"]

        # Simulate backend restart by creating a brand new Flask app pointed at the same SQLite DB
        new_app = create_app()
        new_app.config["TESTING"] = True
        new_app.config["DATABASE_PATH"] = db_file
        with new_app.test_client() as restarted_client:
            hist = restarted_client.get("/api/history").get_json()
            assert len(hist["items"]) == 1
            assert hist["items"][0]["id"] == aid
            assert hist["items"][0]["filename"] == "persisted.pdf"

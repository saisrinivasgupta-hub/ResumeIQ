"""Tests for Career Tools: Job Application Tracker, Resume Versions, Career Roadmap, and ATS Checks."""

import os
import sys
import pytest

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

from app import create_app


@pytest.fixture()
def client(tmp_path, monkeypatch):
    db_file = tmp_path / "career_test.db"
    monkeypatch.setenv("RESUMEIQ_DB_PATH", str(db_file))
    app = create_app()
    app.config["TESTING"] = True
    app.config["DATABASE_PATH"] = db_file
    with app.test_client() as test_client:
        yield test_client, db_file


class TestJobTrackerApi:

    def test_create_list_update_delete_application(self, client):
        test_client, db_file = client
        # Create
        r = test_client.post(
            "/api/applications",
            json={"company": "Acme Corp", "role": "Python Intern", "status": "Applied", "location": "Remote"},
        )
        assert r.status_code == 200
        item = r.get_json()["item"]
        assert item["company"] == "Acme Corp"
        app_id = item["id"]

        # Update status
        r2 = test_client.post(
            "/api/applications",
            json={"id": app_id, "company": "Acme Corp", "role": "Python Intern", "status": "Interview", "follow_up_date": "2026-12-05"},
        )
        assert r2.status_code == 200
        assert r2.get_json()["item"]["status"] == "Interview"

        # Filter & search
        listed = test_client.get("/api/applications?search=Acme&status=Interview").get_json()
        assert len(listed["items"]) == 1
        assert listed["stats"]["by_status"]["Interview"] == 1

        # Persistence across restart
        new_app = create_app()
        new_app.config["TESTING"] = True
        new_app.config["DATABASE_PATH"] = db_file
        with new_app.test_client() as restarted:
            dash = restarted.get("/api/dashboard/stats").get_json()
            assert dash["application_stats"]["total_applications"] == 1

        # Delete
        del_r = test_client.delete(f"/api/applications/{app_id}")
        assert del_r.status_code == 200
        assert test_client.delete(f"/api/applications/{app_id}").status_code == 404

    def test_invalid_application_rejected(self, client):
        test_client, _ = client
        assert test_client.post("/api/applications", json={"company": "", "role": "Dev"}).status_code == 400
        assert test_client.post("/api/applications", json={"company": "X", "role": "Dev", "status": "Invalid"}).status_code == 400


class TestResumeVersionsApi:

    def test_save_list_delete_version(self, client):
        test_client, _ = client
        r = test_client.post(
            "/api/resume-versions",
            json={"version_name": "Backend v1", "target_role": "Python Developer", "data": {"skills": "Python, Flask"}},
        )
        assert r.status_code == 200
        ver = r.get_json()["item"]
        assert ver["version_name"] == "Backend v1"

        listed = test_client.get("/api/resume-versions").get_json()
        assert len(listed["items"]) == 1

        assert test_client.delete(f"/api/resume-versions/{ver['id']}").status_code == 200
        assert test_client.get("/api/resume-versions").get_json()["items"] == []


class TestRoadmapAndAtsApi:

    def test_roadmap_save_and_load(self, client):
        test_client, _ = client
        save_r = test_client.post(
            "/api/roadmap",
            json={"role_name": "Python Developer", "completed_topics": ["Python", "SQL"], "custom_goals": ["Learn Flask"], "practice_projects": ["Todo API"]},
        )
        assert save_r.status_code == 200
        got = test_client.get("/api/roadmap?role=Python+Developer").get_json()["progress"]
        assert got["completed_topics"] == ["Python", "SQL"]
        assert got["custom_goals"] == ["Learn Flask"]

    def test_ats_checks_in_resume_improvement(self, client):
        test_client, _ = client
        resp = test_client.post(
            "/api/resume-improvement",
            json={"resume_text": "Aarav\naarav@example.com\nEducation\nB.Tech CS\nSkills\nPython, SQL, Git\nProjects\n• Built Flask app\n"},
        )
        assert resp.status_code == 200
        data = resp.get_json()["data"]
        assert "ats_checks" in data
        assert len(data["ats_checks"]) >= 5

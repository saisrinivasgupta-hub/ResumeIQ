"""Local SQLite persistence for Career Tools: Job Applications, Resume Versions, and Roadmap Progress.

Reuses the single local SQLite database (backend/database/resumeiq.db) via history_db.
"""

from __future__ import annotations

import json
import sqlite3
import uuid
from datetime import datetime, timezone
from pathlib import Path

from services.history_db import HistoryDatabaseError, _get_connection

VALID_APP_STATUSES = [
    "Saved",
    "Applied",
    "Assessment",
    "Interview",
    "Offer",
    "Rejected",
]


def init_career_db(db_path: str | Path | None = None) -> None:
    """Create tables for job_applications, resume_versions, and roadmap_progress."""
    try:
        with _get_connection(db_path) as conn:
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS job_applications (
                    id TEXT PRIMARY KEY,
                    company TEXT NOT NULL,
                    role TEXT NOT NULL,
                    job_link TEXT NOT NULL DEFAULT '',
                    location TEXT NOT NULL DEFAULT '',
                    status TEXT NOT NULL DEFAULT 'Saved',
                    date_saved TEXT NOT NULL,
                    date_applied TEXT NOT NULL DEFAULT '',
                    follow_up_date TEXT NOT NULL DEFAULT '',
                    notes TEXT NOT NULL DEFAULT '',
                    updated_at TEXT NOT NULL
                )
                """
            )
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS resume_versions (
                    id TEXT PRIMARY KEY,
                    version_name TEXT NOT NULL,
                    target_role TEXT NOT NULL DEFAULT '',
                    data_json TEXT NOT NULL,
                    created_at TEXT NOT NULL,
                    updated_at TEXT NOT NULL
                )
                """
            )
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS roadmap_progress (
                    role_name TEXT PRIMARY KEY,
                    completed_topics_json TEXT NOT NULL DEFAULT '[]',
                    custom_goals_json TEXT NOT NULL DEFAULT '[]',
                    practice_projects_json TEXT NOT NULL DEFAULT '[]',
                    updated_at TEXT NOT NULL
                )
                """
            )
            conn.commit()
    except sqlite3.Error as exc:
        raise HistoryDatabaseError(f"Failed to initialize career tables: {exc}") from exc


# ── Job Application Tracker ─────────────────────────────────────────────────


def list_applications(
    search: str = "",
    status: str = "",
    sort: str = "newest",
    db_path: str | Path | None = None,
) -> list[dict]:
    init_career_db(db_path)
    order = "ORDER BY date_saved ASC, rowid ASC" if sort == "oldest" else "ORDER BY date_saved DESC, rowid DESC"
    clauses: list[str] = []
    params: list[str] = []

    if (search or "").strip():
        q = f"%{(search or '').strip()}%"
        clauses.append("(LOWER(company) LIKE LOWER(?) OR LOWER(role) LIKE LOWER(?) OR LOWER(location) LIKE LOWER(?))")
        params.extend([q, q, q])
    if (status or "").strip() and status in VALID_APP_STATUSES:
        clauses.append("status = ?")
        params.append(status)

    where_sql = f"WHERE {' AND '.join(clauses)}" if clauses else ""
    try:
        with _get_connection(db_path) as conn:
            rows = conn.execute(f"SELECT * FROM job_applications {where_sql} {order}", params).fetchall()
            return [dict(r) for r in rows]
    except sqlite3.Error as exc:
        raise HistoryDatabaseError(f"Failed to list job applications: {exc}") from exc


def save_application(payload: dict, db_path: str | Path | None = None) -> dict:
    init_career_db(db_path)
    company = str(payload.get("company") or "").strip()[:160]
    role = str(payload.get("role") or "").strip()[:160]
    if not company or not role:
        raise HistoryDatabaseError("Company name and job role are required.", 400, "missing_fields")

    status = str(payload.get("status") or "Saved").strip()
    if status not in VALID_APP_STATUSES:
        raise HistoryDatabaseError(f"Invalid application status: '{status}'.", 400, "invalid_status")

    now_iso = datetime.now(timezone.utc).isoformat()
    app_id = str(payload.get("id") or "").strip() or str(uuid.uuid4())
    date_saved = str(payload.get("date_saved") or now_iso[:10]).strip()[:20]
    date_applied = str(payload.get("date_applied") or "").strip()[:20]
    follow_up_date = str(payload.get("follow_up_date") or "").strip()[:20]
    job_link = str(payload.get("job_link") or "").strip()[:500]
    location = str(payload.get("location") or "").strip()[:160]
    notes = str(payload.get("notes") or "").strip()[:2000]

    try:
        with _get_connection(db_path) as conn:
            existing = conn.execute("SELECT id FROM job_applications WHERE id = ?", (app_id,)).fetchone()
            if existing:
                conn.execute(
                    """
                    UPDATE job_applications
                    SET company=?, role=?, job_link=?, location=?, status=?,
                        date_saved=?, date_applied=?, follow_up_date=?, notes=?, updated_at=?
                    WHERE id=?
                    """,
                    (company, role, job_link, location, status, date_saved, date_applied, follow_up_date, notes, now_iso, app_id),
                )
            else:
                conn.execute(
                    """
                    INSERT INTO job_applications (
                        id, company, role, job_link, location, status,
                        date_saved, date_applied, follow_up_date, notes, updated_at
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                    """,
                    (app_id, company, role, job_link, location, status, date_saved, date_applied, follow_up_date, notes, now_iso),
                )
            conn.commit()
            row = conn.execute("SELECT * FROM job_applications WHERE id = ?", (app_id,)).fetchone()
            return dict(row)
    except sqlite3.Error as exc:
        raise HistoryDatabaseError(f"Failed to save job application: {exc}") from exc


def delete_application(app_id: str, db_path: str | Path | None = None) -> bool:
    init_career_db(db_path)
    try:
        with _get_connection(db_path) as conn:
            cur = conn.execute("DELETE FROM job_applications WHERE id = ?", (app_id.strip(),))
            conn.commit()
            return cur.rowcount > 0
    except sqlite3.Error as exc:
        raise HistoryDatabaseError(f"Failed to delete job application: {exc}") from exc


def get_application_stats(db_path: str | Path | None = None) -> dict:
    init_career_db(db_path)
    try:
        with _get_connection(db_path) as conn:
            rows = conn.execute("SELECT * FROM job_applications ORDER BY date_saved DESC, rowid DESC").fetchall()
            items = [dict(r) for r in rows]
            by_status = {s: 0 for s in VALID_APP_STATUSES}
            follow_ups = []
            for item in items:
                st = item.get("status", "Saved")
                if st in by_status:
                    by_status[st] += 1
                if item.get("follow_up_date"):
                    follow_ups.append(item)
            follow_ups.sort(key=lambda x: x["follow_up_date"])
            return {
                "total_applications": len(items),
                "by_status": by_status,
                "recent_applications": items[:5],
                "upcoming_follow_ups": follow_ups[:5],
            }
    except sqlite3.Error as exc:
        raise HistoryDatabaseError(f"Failed to compute application stats: {exc}") from exc


# ── Resume Versions ─────────────────────────────────────────────────────────


def list_resume_versions(db_path: str | Path | None = None) -> list[dict]:
    init_career_db(db_path)
    try:
        with _get_connection(db_path) as conn:
            rows = conn.execute("SELECT * FROM resume_versions ORDER BY updated_at DESC, rowid DESC").fetchall()
            out = []
            for r in rows:
                d = dict(r)
                d["data"] = json.loads(d.pop("data_json") or "{}")
                out.append(d)
            return out
    except sqlite3.Error as exc:
        raise HistoryDatabaseError(f"Failed to list resume versions: {exc}") from exc


def save_resume_version(payload: dict, db_path: str | Path | None = None) -> dict:
    init_career_db(db_path)
    version_name = str(payload.get("version_name") or "").strip()[:120]
    if not version_name:
        raise HistoryDatabaseError("Version name is required.", 400, "missing_version_name")
    target_role = str(payload.get("target_role") or "").strip()[:120]
    data = payload.get("data") or {}
    if not isinstance(data, dict):
        raise HistoryDatabaseError("Resume version data must be a JSON object.", 400, "invalid_data")

    now_iso = datetime.now(timezone.utc).isoformat()
    ver_id = str(payload.get("id") or "").strip() or str(uuid.uuid4())

    try:
        with _get_connection(db_path) as conn:
            existing = conn.execute("SELECT created_at FROM resume_versions WHERE id = ?", (ver_id,)).fetchone()
            if existing:
                conn.execute(
                    "UPDATE resume_versions SET version_name=?, target_role=?, data_json=?, updated_at=? WHERE id=?",
                    (version_name, target_role, json.dumps(data), now_iso, ver_id),
                )
            else:
                conn.execute(
                    "INSERT INTO resume_versions (id, version_name, target_role, data_json, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)",
                    (ver_id, version_name, target_role, json.dumps(data), now_iso, now_iso),
                )
            conn.commit()
            row = conn.execute("SELECT * FROM resume_versions WHERE id = ?", (ver_id,)).fetchone()
            d = dict(row)
            d["data"] = json.loads(d.pop("data_json") or "{}")
            return d
    except sqlite3.Error as exc:
        raise HistoryDatabaseError(f"Failed to save resume version: {exc}") from exc


def delete_resume_version(ver_id: str, db_path: str | Path | None = None) -> bool:
    init_career_db(db_path)
    try:
        with _get_connection(db_path) as conn:
            cur = conn.execute("DELETE FROM resume_versions WHERE id = ?", (ver_id.strip(),))
            conn.commit()
            return cur.rowcount > 0
    except sqlite3.Error as exc:
        raise HistoryDatabaseError(f"Failed to delete resume version: {exc}") from exc


# ── Career Roadmap Progress ─────────────────────────────────────────────────


def get_roadmap_progress(role_name: str, db_path: str | Path | None = None) -> dict:
    init_career_db(db_path)
    clean_role = (role_name or "").strip()
    if not clean_role:
        raise HistoryDatabaseError("Role name is required.", 400, "missing_role")
    try:
        with _get_connection(db_path) as conn:
            row = conn.execute("SELECT * FROM roadmap_progress WHERE role_name = ?", (clean_role,)).fetchone()
            if not row:
                return {
                    "role_name": clean_role,
                    "completed_topics": [],
                    "custom_goals": [],
                    "practice_projects": [],
                }
            return {
                "role_name": row["role_name"],
                "completed_topics": json.loads(row["completed_topics_json"] or "[]"),
                "custom_goals": json.loads(row["custom_goals_json"] or "[]"),
                "practice_projects": json.loads(row["practice_projects_json"] or "[]"),
                "updated_at": row["updated_at"],
            }
    except sqlite3.Error as exc:
        raise HistoryDatabaseError(f"Failed to load roadmap progress: {exc}") from exc


def save_roadmap_progress(payload: dict, db_path: str | Path | None = None) -> dict:
    init_career_db(db_path)
    clean_role = str(payload.get("role_name") or "").strip()[:120]
    if not clean_role:
        raise HistoryDatabaseError("Role name is required.", 400, "missing_role")
    completed = payload.get("completed_topics") or []
    goals = payload.get("custom_goals") or []
    projects = payload.get("practice_projects") or []
    now_iso = datetime.now(timezone.utc).isoformat()

    try:
        with _get_connection(db_path) as conn:
            conn.execute(
                """
                INSERT INTO roadmap_progress (role_name, completed_topics_json, custom_goals_json, practice_projects_json, updated_at)
                VALUES (?, ?, ?, ?, ?)
                ON CONFLICT(role_name) DO UPDATE SET
                    completed_topics_json=excluded.completed_topics_json,
                    custom_goals_json=excluded.custom_goals_json,
                    practice_projects_json=excluded.practice_projects_json,
                    updated_at=excluded.updated_at
                """,
                (clean_role, json.dumps(completed), json.dumps(goals), json.dumps(projects), now_iso),
            )
            conn.commit()
        return get_roadmap_progress(clean_role, db_path=db_path)
    except sqlite3.Error as exc:
        raise HistoryDatabaseError(f"Failed to save roadmap progress: {exc}") from exc

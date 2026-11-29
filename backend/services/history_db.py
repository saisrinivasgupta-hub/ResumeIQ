"""Local SQLite database service for ResumeIQ analysis history.

All data is stored locally in backend/database/resumeiq.db using parameterized
queries. No external services are contacted.
"""

from __future__ import annotations

import hashlib
import json
import os
import sqlite3
import uuid
from datetime import datetime, timezone
from pathlib import Path

DEFAULT_DB_PATH = Path(__file__).resolve().parent.parent / "database" / "resumeiq.db"
MAX_EXTRACTED_TEXT_STORE = 25000


class HistoryDatabaseError(Exception):
    """Raised when a history database operation fails or receives invalid input."""

    def __init__(self, message: str, status_code: int = 500, code: str = "database_error") -> None:
        super().__init__(message)
        self.message = message
        self.status_code = status_code
        self.code = code


def resolve_db_path(db_path: str | Path | None = None) -> Path:
    """Resolve the SQLite database file path."""
    if db_path:
        return Path(db_path)
    env_path = os.getenv("RESUMEIQ_DB_PATH") or os.getenv("DATABASE_PATH")
    if env_path:
        candidate = Path(env_path)
        if not candidate.is_absolute():
            return Path(__file__).resolve().parent.parent / candidate
        return candidate
    return DEFAULT_DB_PATH


def _get_connection(db_path: str | Path | None = None) -> sqlite3.Connection:
    path = resolve_db_path(db_path)
    path.parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(str(path), timeout=10)
    conn.row_factory = sqlite3.Row
    return conn


def init_db(db_path: str | Path | None = None) -> None:
    """Create the resume_analyses table and indexes if they do not exist."""
    try:
        with _get_connection(db_path) as conn:
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS resume_analyses (
                    id TEXT PRIMARY KEY,
                    filename TEXT NOT NULL,
                    analyzed_at TEXT NOT NULL,
                    content_hash TEXT NOT NULL,
                    score INTEGER NOT NULL,
                    is_demo_mode INTEGER NOT NULL DEFAULT 1,
                    model_used TEXT NOT NULL DEFAULT '',
                    skills_json TEXT NOT NULL,
                    summary TEXT NOT NULL,
                    report_json TEXT NOT NULL,
                    extracted_text TEXT NOT NULL DEFAULT ''
                )
                """
            )
            conn.execute(
                """
                CREATE INDEX IF NOT EXISTS idx_resume_analyses_date
                ON resume_analyses (analyzed_at DESC)
                """
            )
            conn.execute(
                """
                CREATE INDEX IF NOT EXISTS idx_resume_analyses_hash
                ON resume_analyses (content_hash)
                """
            )
            conn.commit()
    except sqlite3.Error as exc:
        raise HistoryDatabaseError(f"Failed to initialize SQLite database: {exc}") from exc


def _extract_skills_from_report(report: dict) -> list[str]:
    skills_section = report.get("skills_analysis") or {}
    tech = skills_section.get("technical_skills") or []
    soft = skills_section.get("soft_skills") or []
    combined: list[str] = []
    seen: set[str] = set()
    for item in list(tech) + list(soft):
        name = str(item).strip()
        if name and name.lower() not in seen:
            combined.append(name)
            seen.add(name.lower())
    return combined


def _compute_content_hash(filename: str, resume_text: str, is_demo: bool) -> str:
    raw = f"{filename.strip().lower()}::{int(is_demo)}::{resume_text.strip()}"
    return hashlib.sha256(raw.encode("utf-8")).hexdigest()


def save_analysis(
    filename: str,
    report: dict,
    resume_text: str = "",
    db_path: str | Path | None = None,
    allow_duplicate: bool = False,
) -> dict:
    """Persist a completed resume analysis report to SQLite.

    Avoids accidental duplicate rows when the exact same resume is re-submitted
    within a short refresh window unless allow_duplicate=True.
    """
    if not isinstance(report, dict) or "overall_score" not in report:
        raise HistoryDatabaseError("Invalid analysis report payload.", 400, "invalid_report")

    clean_filename = (filename or "resume.pdf").strip()[:255] or "resume.pdf"
    score = max(0, min(100, int(report.get("overall_score", 0))))
    is_demo = bool(report.get("is_demo_mode", True))
    model_used = str(report.get("model_used") or ("DEMO_MODE" if is_demo else ""))[:120]
    summary = str(report.get("summary") or "").strip()
    skills = _extract_skills_from_report(report)
    stored_text = (resume_text or "")[:MAX_EXTRACTED_TEXT_STORE]
    content_hash = _compute_content_hash(clean_filename, stored_text, is_demo)
    now_iso = datetime.now(timezone.utc).isoformat()

    init_db(db_path)

    try:
        with _get_connection(db_path) as conn:
            if not allow_duplicate:
                existing = conn.execute(
                    """
                    SELECT id, filename, analyzed_at, score, is_demo_mode, model_used, skills_json, summary
                    FROM resume_analyses
                    WHERE content_hash = ? AND score = ?
                    ORDER BY analyzed_at DESC, rowid DESC
                    LIMIT 1
                    """,
                    (content_hash, score),
                ).fetchone()

                if existing is not None:
                    # Reuse the existing record if saved within the last 10 minutes (prevents refresh duplicates)
                    try:
                        prev_dt = datetime.fromisoformat(existing["analyzed_at"])
                        now_dt = datetime.fromisoformat(now_iso)
                        if abs((now_dt - prev_dt).total_seconds()) < 600:
                            return {
                                "id": existing["id"],
                                "filename": existing["filename"],
                                "analyzed_at": existing["analyzed_at"],
                                "score": existing["score"],
                                "is_demo_mode": bool(existing["is_demo_mode"]),
                                "model_used": existing["model_used"],
                                "skills": json.loads(existing["skills_json"]),
                                "summary": existing["summary"],
                                "deduplicated": True,
                            }
                    except ValueError:
                        pass

            analysis_id = str(uuid.uuid4())
            conn.execute(
                """
                INSERT INTO resume_analyses (
                    id, filename, analyzed_at, content_hash, score,
                    is_demo_mode, model_used, skills_json, summary,
                    report_json, extracted_text
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    analysis_id,
                    clean_filename,
                    now_iso,
                    content_hash,
                    score,
                    int(is_demo),
                    model_used,
                    json.dumps(skills),
                    summary,
                    json.dumps(report),
                    stored_text,
                ),
            )
            conn.commit()

            return {
                "id": analysis_id,
                "filename": clean_filename,
                "analyzed_at": now_iso,
                "score": score,
                "is_demo_mode": is_demo,
                "model_used": model_used,
                "skills": skills,
                "summary": summary,
                "deduplicated": False,
            }
    except sqlite3.Error as exc:
        raise HistoryDatabaseError(f"Failed to save resume analysis: {exc}") from exc


def _row_to_summary(row: sqlite3.Row) -> dict:
    return {
        "id": row["id"],
        "filename": row["filename"],
        "analyzed_at": row["analyzed_at"],
        "score": row["score"],
        "is_demo_mode": bool(row["is_demo_mode"]),
        "model_used": row["model_used"],
        "skills": json.loads(row["skills_json"] or "[]"),
        "summary": row["summary"],
    }


def list_analyses(
    search: str = "",
    sort: str = "newest",
    db_path: str | Path | None = None,
) -> list[dict]:
    """List saved resume analyses filtered by filename and sorted by date."""
    init_db(db_path)

    order_clause = (
        "ORDER BY analyzed_at ASC, rowid ASC"
        if (sort or "").strip().lower() == "oldest"
        else "ORDER BY analyzed_at DESC, rowid DESC"
    )
    clean_search = (search or "").strip()

    try:
        with _get_connection(db_path) as conn:
            if clean_search:
                escaped = (
                    clean_search.replace("\\", "\\\\")
                    .replace("%", "\\%")
                    .replace("_", "\\_")
                )
                rows = conn.execute(
                    f"""
                    SELECT id, filename, analyzed_at, score, is_demo_mode, model_used, skills_json, summary
                    FROM resume_analyses
                    WHERE LOWER(filename) LIKE LOWER(?) ESCAPE '\\'
                    {order_clause}
                    """,
                    (f"%{escaped}%",),
                ).fetchall()
            else:
                rows = conn.execute(
                    f"""
                    SELECT id, filename, analyzed_at, score, is_demo_mode, model_used, skills_json, summary
                    FROM resume_analyses
                    {order_clause}
                    """
                ).fetchall()

            return [_row_to_summary(r) for r in rows]
    except sqlite3.Error as exc:
        raise HistoryDatabaseError(f"Failed to load resume history: {exc}") from exc


def get_analysis_by_id(analysis_id: str, db_path: str | Path | None = None) -> dict | None:
    """Fetch a single saved analysis record including its full JSON report."""
    clean_id = (analysis_id or "").strip()
    if not clean_id or len(clean_id) > 80:
        raise HistoryDatabaseError("Invalid analysis ID.", 400, "invalid_id")

    init_db(db_path)

    try:
        with _get_connection(db_path) as conn:
            row = conn.execute(
                """
                SELECT id, filename, analyzed_at, score, is_demo_mode, model_used,
                       skills_json, summary, report_json
                FROM resume_analyses
                WHERE id = ?
                LIMIT 1
                """,
                (clean_id,),
            ).fetchone()

            if row is None:
                return None

            item = _row_to_summary(row)
            item["report"] = json.loads(row["report_json"])
            return item
    except sqlite3.Error as exc:
        raise HistoryDatabaseError(f"Failed to retrieve analysis report: {exc}") from exc


def delete_analysis(analysis_id: str, db_path: str | Path | None = None) -> bool:
    """Delete a saved analysis record by ID. Returns True if a row was deleted."""
    clean_id = (analysis_id or "").strip()
    if not clean_id or len(clean_id) > 80:
        raise HistoryDatabaseError("Invalid analysis ID.", 400, "invalid_id")

    init_db(db_path)

    try:
        with _get_connection(db_path) as conn:
            cursor = conn.execute(
                "DELETE FROM resume_analyses WHERE id = ?",
                (clean_id,),
            )
            conn.commit()
            return cursor.rowcount > 0
    except sqlite3.Error as exc:
        raise HistoryDatabaseError(f"Failed to delete analysis record: {exc}") from exc


def get_dashboard_stats(db_path: str | Path | None = None) -> dict:
    """Compute aggregate statistics and recent analyses from SQLite."""
    init_db(db_path)

    try:
        with _get_connection(db_path) as conn:
            agg = conn.execute(
                """
                SELECT COUNT(*) AS total,
                       AVG(score) AS avg_score,
                       MAX(score) AS best_score
                FROM resume_analyses
                """
            ).fetchone()

            recent_rows = conn.execute(
                """
                SELECT id, filename, analyzed_at, score, is_demo_mode, model_used, skills_json, summary
                FROM resume_analyses
                ORDER BY analyzed_at DESC, rowid DESC
                LIMIT 5
                """
            ).fetchall()

            total = int(agg["total"] or 0)
            avg_score = round(float(agg["avg_score"])) if total > 0 and agg["avg_score"] is not None else None
            best_score = int(agg["best_score"]) if total > 0 and agg["best_score"] is not None else None

            return {
                "total_analyses": total,
                "average_score": avg_score,
                "best_score": best_score,
                "recent_analyses": [_row_to_summary(r) for r in recent_rows],
            }
    except sqlite3.Error as exc:
        raise HistoryDatabaseError(f"Failed to compute dashboard statistics: {exc}") from exc

"""API routes for resume PDF upload and text extraction."""

import os
import tempfile
from flask import Blueprint, current_app, jsonify, request
from werkzeug.utils import secure_filename

from services.ai_analyzer import MAX_RESUME_TEXT_CHARS, AiAnalysisError, analyze_resume_text
from services.history_db import (
    HistoryDatabaseError,
    delete_analysis,
    get_analysis_by_id,
    get_dashboard_stats,
    list_analyses,
    save_analysis,
)
from services.career_db import (
    delete_application,
    delete_resume_version,
    get_application_stats,
    get_roadmap_progress,
    list_applications,
    list_resume_versions,
    save_application,
    save_roadmap_progress,
    save_resume_version,
)
from services.pdf_extractor import (
    MAX_FILE_SIZE_BYTES,
    PdfExtractionError,
    extract_text_from_pdf,
)
from services.skill_matcher import (
    SkillMatcherError,
    analyze_skills_gap,
    get_available_roles,
    get_job_recommendations,
    match_job_description,
)
from services.resume_improver import (
    analyze_resume_improvement,
    improve_section,
)
from services.resume_validator import ResumeValidationError, validate_resume_content

resume_bp = Blueprint("resume", __name__, url_prefix="/api")


@resume_bp.route("/health", methods=["GET"])
def health_check():
    """Simple health check endpoint for the backend API."""
    return jsonify({"status": "ok"}), 200


@resume_bp.route("/extract-pdf", methods=["POST", "OPTIONS"])
def extract_pdf():
    """Accept a PDF upload temporarily, extract text, and clean up the temp file."""
    if request.method == "OPTIONS":
        return ("", 204)

    if "file" not in request.files:
        return jsonify({"success": False, "error": "No file was included in the request."}), 400

    uploaded_file = request.files["file"]
    raw_filename = uploaded_file.filename or ""
    filename = secure_filename(raw_filename)

    if not filename:
        return jsonify({"success": False, "error": "Please select a PDF file to upload."}), 400

    if not filename.lower().endswith(".pdf"):
        return jsonify(
            {"success": False, "error": "Invalid file format. Only PDF files are supported."}
        ), 400

    max_bytes = current_app.config.get("MAX_UPLOAD_BYTES", MAX_FILE_SIZE_BYTES)
    temp_path = None

    try:
        with tempfile.NamedTemporaryFile(delete=False, suffix=".pdf") as temp_file:
            temp_path = temp_file.name
            uploaded_file.save(temp_file)

        result = extract_text_from_pdf(temp_path, max_bytes=max_bytes)
        validate_resume_content(result.extracted_text)

        return (
            jsonify(
                {
                    "success": True,
                    "filename": filename,
                    "extracted_text": result.extracted_text,
                    "page_count": result.page_count,
                    "word_count": result.word_count,
                    "character_count": result.character_count,
                    "warning": result.warning,
                }
            ),
            200,
        )
    except ResumeValidationError as exc:
        return jsonify({"success": False, "error": exc.message, "code": exc.code}), exc.status_code
    except PdfExtractionError as exc:
        return jsonify({"success": False, "error": exc.message}), exc.status_code
    except Exception:
        return (
            jsonify(
                {
                    "success": False,
                    "error": "An unexpected error occurred while extracting text from the PDF.",
                }
            ),
            500,
        )
    finally:
        if temp_path and os.path.exists(temp_path):
            try:
                os.remove(temp_path)
            except OSError:
                pass


@resume_bp.route("/analyze-resume", methods=["POST", "OPTIONS"])
def analyze_resume():
    """Analyze extracted resume text using the configured AI model."""
    if request.method == "OPTIONS":
        return ("", 204)

    payload = request.get_json(silent=True)
    if not isinstance(payload, dict):
        return (
            jsonify(
                {
                    "success": False,
                    "error": "Request body must be valid JSON containing 'resume_text'.",
                    "code": "invalid_json",
                }
            ),
            400,
        )

    resume_text = payload.get("resume_text", "")
    filename = secure_filename(str(payload.get("filename") or "resume.pdf")) or "resume.pdf"

    try:
        if isinstance(resume_text, str) and resume_text.strip() and len(resume_text.strip()) <= MAX_RESUME_TEXT_CHARS:
            validate_resume_content(resume_text)
        report = analyze_resume_text(resume_text)
        db_path = current_app.config.get("DATABASE_PATH")
        saved_record = save_analysis(
            filename=filename,
            report=report,
            resume_text=resume_text,
            db_path=db_path,
        )
        return (
            jsonify(
                {
                    "success": True,
                    "filename": filename,
                    "analysis_id": saved_record["id"],
                    "analyzed_at": saved_record["analyzed_at"],
                    "report": report,
                }
            ),
            200,
        )
    except ResumeValidationError as exc:
        return jsonify({"success": False, "error": exc.message, "code": exc.code}), exc.status_code
    except AiAnalysisError as exc:
        return (
            jsonify(
                {
                    "success": False,
                    "error": exc.message,
                    "code": exc.code,
                }
            ),
            exc.status_code,
        )
    except Exception:
        return (
            jsonify(
                {
                    "success": False,
                    "error": "An unexpected error occurred during AI resume analysis.",
                    "code": "internal_error",
                }
            ),
            500,
        )


@resume_bp.route("/skills-gap/roles", methods=["GET"])
def list_skills_gap_roles():
    """Return available target roles for rule-based skills gap analysis."""
    return jsonify({"success": True, "roles": get_available_roles()}), 200


@resume_bp.route("/skills-gap", methods=["POST", "OPTIONS"])
def skills_gap_endpoint():
    """Run rule-based skills gap analysis comparing extracted resume text against a role."""
    if request.method == "OPTIONS":
        return ("", 204)

    payload = request.get_json(silent=True)
    if not isinstance(payload, dict):
        return jsonify({"success": False, "error": "Request body must be valid JSON.", "code": "invalid_json"}), 400

    try:
        resume_text = payload.get("resume_text", "")
        if isinstance(resume_text, str) and resume_text.strip():
            validate_resume_content(resume_text)
        result = analyze_skills_gap(
            resume_text=resume_text,
            target_role=payload.get("target_role", ""),
            custom_role_title=payload.get("custom_role_title", ""),
            custom_skills=payload.get("custom_skills", ""),
        )
        return jsonify({"success": True, "analysis": result}), 200
    except ResumeValidationError as exc:
        return jsonify({"success": False, "error": exc.message, "code": exc.code}), exc.status_code
    except SkillMatcherError as exc:
        return jsonify({"success": False, "error": exc.message, "code": exc.code}), exc.status_code
    except Exception:
        return jsonify({"success": False, "error": "Unexpected error during skills gap analysis.", "code": "internal_error"}), 500


@resume_bp.route("/job-match", methods=["POST", "OPTIONS"])
def job_match_endpoint():
    """Run rule-based job description matching against extracted resume text."""
    if request.method == "OPTIONS":
        return ("", 204)

    payload = request.get_json(silent=True)
    if not isinstance(payload, dict):
        return jsonify({"success": False, "error": "Request body must be valid JSON.", "code": "invalid_json"}), 400

    try:
        resume_text = payload.get("resume_text", "")
        if isinstance(resume_text, str) and resume_text.strip():
            validate_resume_content(resume_text)
        result = match_job_description(
            resume_text=resume_text,
            job_description=payload.get("job_description", ""),
            job_title=payload.get("job_title", ""),
        )
        return jsonify({"success": True, "match": result}), 200
    except ResumeValidationError as exc:
        return jsonify({"success": False, "error": exc.message, "code": exc.code}), exc.status_code
    except SkillMatcherError as exc:
        return jsonify({"success": False, "error": exc.message, "code": exc.code}), exc.status_code
    except Exception:
        return jsonify({"success": False, "error": "Unexpected error during job description matching.", "code": "internal_error"}), 500


@resume_bp.route("/job-recommendations", methods=["POST", "OPTIONS"])
def job_recommendations_endpoint():
    """Return rule-based job role recommendations based on skills detected in resume text."""
    if request.method == "OPTIONS":
        return ("", 204)

    payload = request.get_json(silent=True)
    if not isinstance(payload, dict):
        return jsonify({"success": False, "error": "Request body must be valid JSON.", "code": "invalid_json"}), 400

    try:
        resume_text = payload.get("resume_text", "")
        if isinstance(resume_text, str) and resume_text.strip():
            validate_resume_content(resume_text)
        result = get_job_recommendations(resume_text=resume_text)
        return jsonify({"success": True, "data": result}), 200
    except ResumeValidationError as exc:
        return jsonify({"success": False, "error": exc.message, "code": exc.code}), exc.status_code
    except SkillMatcherError as exc:
        return jsonify({"success": False, "error": exc.message, "code": exc.code}), exc.status_code
    except Exception:
        return jsonify({"success": False, "error": "Unexpected error during job recommendations.", "code": "internal_error"}), 500



@resume_bp.route("/resume-improvement", methods=["POST", "OPTIONS"])
def resume_improvement_endpoint():
    """Return rule-based resume improvement analysis."""
    if request.method == "OPTIONS":
        return ("", 204)

    payload = request.get_json(silent=True)
    if not isinstance(payload, dict):
        return jsonify({"success": False, "error": "Request body must be valid JSON.", "code": "invalid_json"}), 400

    try:
        resume_text = payload.get("resume_text", "")
        if isinstance(resume_text, str) and resume_text.strip():
            validate_resume_content(resume_text)
        result = analyze_resume_improvement(resume_text=resume_text)
        return jsonify({"success": True, "data": result}), 200
    except ResumeValidationError as exc:
        return jsonify({"success": False, "error": exc.message, "code": exc.code}), exc.status_code
    except SkillMatcherError as exc:
        return jsonify({"success": False, "error": exc.message, "code": exc.code}), exc.status_code
    except Exception:
        return jsonify({"success": False, "error": "Unexpected error during resume improvement analysis.", "code": "internal_error"}), 500


@resume_bp.route("/improve-section", methods=["POST", "OPTIONS"])
def improve_section_endpoint():
    """Return rule-based improvement for a specific resume section."""
    if request.method == "OPTIONS":
        return ("", 204)

    payload = request.get_json(silent=True)
    if not isinstance(payload, dict):
        return jsonify({"success": False, "error": "Request body must be valid JSON.", "code": "invalid_json"}), 400

    try:
        resume_text = payload.get("resume_text", "")
        if isinstance(resume_text, str) and resume_text.strip():
            validate_resume_content(resume_text)
        result = improve_section(
            resume_text=resume_text,
            section_name=payload.get("section_name", ""),
        )
        return jsonify({"success": True, "data": result}), 200
    except ResumeValidationError as exc:
        return jsonify({"success": False, "error": exc.message, "code": exc.code}), exc.status_code
    except SkillMatcherError as exc:
        return jsonify({"success": False, "error": exc.message, "code": exc.code}), exc.status_code
    except Exception:
        return jsonify({"success": False, "error": "Unexpected error during section improvement.", "code": "internal_error"}), 500



@resume_bp.route("/history", methods=["GET"])
def history_list_endpoint():
    """Return saved resume analysis history with optional filename search and date sort."""
    search = request.args.get("search", "")
    sort = request.args.get("sort", "newest")
    db_path = current_app.config.get("DATABASE_PATH")

    try:
        items = list_analyses(search=search, sort=sort, db_path=db_path)
        stats = get_dashboard_stats(db_path=db_path)
        return jsonify({"success": True, "items": items, "stats": stats}), 200
    except HistoryDatabaseError as exc:
        return jsonify({"success": False, "error": exc.message, "code": exc.code}), exc.status_code


@resume_bp.route("/history/<analysis_id>", methods=["GET", "DELETE", "OPTIONS"])
def history_item_endpoint(analysis_id: str):
    """Fetch or delete an individual saved resume analysis record."""
    if request.method == "OPTIONS":
        return ("", 204)

    db_path = current_app.config.get("DATABASE_PATH")

    try:
        if request.method == "GET":
            item = get_analysis_by_id(analysis_id, db_path=db_path)
            if item is None:
                return jsonify({"success": False, "error": "Analysis record not found.", "code": "not_found"}), 404
            return jsonify({"success": True, "item": item}), 200

        deleted = delete_analysis(analysis_id, db_path=db_path)
        if not deleted:
            return jsonify({"success": False, "error": "Analysis record not found.", "code": "not_found"}), 404
        return jsonify({"success": True, "deleted_id": analysis_id}), 200
    except HistoryDatabaseError as exc:
        return jsonify({"success": False, "error": exc.message, "code": exc.code}), exc.status_code


@resume_bp.route("/dashboard/stats", methods=["GET"])
def dashboard_stats_endpoint():
    """Return aggregate resume statistics, application stats, and recent analyses from SQLite."""
    db_path = current_app.config.get("DATABASE_PATH")
    try:
        stats = get_dashboard_stats(db_path=db_path)
        app_stats = get_application_stats(db_path=db_path)
        return jsonify({"success": True, "stats": stats, "application_stats": app_stats}), 200
    except HistoryDatabaseError as exc:
        return jsonify({"success": False, "error": exc.message, "code": exc.code}), exc.status_code



# ---------------------------------------------------------------------------
# Career Tools Endpoints (Job Tracker, Resume Versions, Career Roadmap)
# ---------------------------------------------------------------------------


@resume_bp.route("/applications", methods=["GET", "POST", "OPTIONS"])
def applications_collection_endpoint():
    if request.method == "OPTIONS":
        return ("", 204)

    db_path = current_app.config.get("DATABASE_PATH")
    try:
        if request.method == "GET":
            items = list_applications(
                search=request.args.get("search", ""),
                status=request.args.get("status", ""),
                sort=request.args.get("sort", "newest"),
                db_path=db_path,
            )
            stats = get_application_stats(db_path=db_path)
            return jsonify({"success": True, "items": items, "stats": stats}), 200

        payload = request.get_json(silent=True)
        if not isinstance(payload, dict):
            return jsonify({"success": False, "error": "Request body must be valid JSON.", "code": "invalid_json"}), 400
        saved = save_application(payload, db_path=db_path)
        return jsonify({"success": True, "item": saved}), 200
    except HistoryDatabaseError as exc:
        return jsonify({"success": False, "error": exc.message, "code": exc.code}), exc.status_code


@resume_bp.route("/applications/<app_id>", methods=["DELETE", "OPTIONS"])
def applications_item_endpoint(app_id: str):
    if request.method == "OPTIONS":
        return ("", 204)

    db_path = current_app.config.get("DATABASE_PATH")
    try:
        deleted = delete_application(app_id, db_path=db_path)
        if not deleted:
            return jsonify({"success": False, "error": "Application not found.", "code": "not_found"}), 404
        return jsonify({"success": True, "deleted_id": app_id}), 200
    except HistoryDatabaseError as exc:
        return jsonify({"success": False, "error": exc.message, "code": exc.code}), exc.status_code


@resume_bp.route("/resume-versions", methods=["GET", "POST", "OPTIONS"])
def resume_versions_collection_endpoint():
    if request.method == "OPTIONS":
        return ("", 204)

    db_path = current_app.config.get("DATABASE_PATH")
    try:
        if request.method == "GET":
            items = list_resume_versions(db_path=db_path)
            return jsonify({"success": True, "items": items}), 200

        payload = request.get_json(silent=True)
        if not isinstance(payload, dict):
            return jsonify({"success": False, "error": "Request body must be valid JSON.", "code": "invalid_json"}), 400
        saved = save_resume_version(payload, db_path=db_path)
        return jsonify({"success": True, "item": saved}), 200
    except HistoryDatabaseError as exc:
        return jsonify({"success": False, "error": exc.message, "code": exc.code}), exc.status_code


@resume_bp.route("/resume-versions/<ver_id>", methods=["DELETE", "OPTIONS"])
def resume_versions_item_endpoint(ver_id: str):
    if request.method == "OPTIONS":
        return ("", 204)

    db_path = current_app.config.get("DATABASE_PATH")
    try:
        deleted = delete_resume_version(ver_id, db_path=db_path)
        if not deleted:
            return jsonify({"success": False, "error": "Resume version not found.", "code": "not_found"}), 404
        return jsonify({"success": True, "deleted_id": ver_id}), 200
    except HistoryDatabaseError as exc:
        return jsonify({"success": False, "error": exc.message, "code": exc.code}), exc.status_code


@resume_bp.route("/roadmap", methods=["GET", "POST", "OPTIONS"])
def roadmap_endpoint():
    if request.method == "OPTIONS":
        return ("", 204)

    db_path = current_app.config.get("DATABASE_PATH")
    try:
        if request.method == "GET":
            role = request.args.get("role", "Python Developer")
            progress = get_roadmap_progress(role, db_path=db_path)
            return jsonify({"success": True, "progress": progress}), 200

        payload = request.get_json(silent=True)
        if not isinstance(payload, dict):
            return jsonify({"success": False, "error": "Request body must be valid JSON.", "code": "invalid_json"}), 400
        saved = save_roadmap_progress(payload, db_path=db_path)
        return jsonify({"success": True, "progress": saved}), 200
    except HistoryDatabaseError as exc:
        return jsonify({"success": False, "error": exc.message, "code": exc.code}), exc.status_code

"""Flask application entry point for ResumeIQ."""

import logging
import os
import secrets
from pathlib import Path
from dotenv import load_dotenv
from flask import Flask, jsonify, send_from_directory
from werkzeug.exceptions import RequestEntityTooLarge

from routes.resume_routes import resume_bp
from services.career_db import init_career_db
from services.history_db import init_db

BASE_DIR = Path(__file__).resolve().parent
FRONTEND_DIR = BASE_DIR.parent / "frontend"
logger = logging.getLogger(__name__)

load_dotenv(BASE_DIR / ".env")


def _is_production() -> bool:
    """Return True when running in a hosted/production environment."""
    return os.getenv("FLASK_ENV", "").lower() == "production" or bool(os.getenv("PORT"))


def create_app() -> Flask:
    """Create and configure the Flask application."""
    max_mb = int(os.getenv("MAX_UPLOAD_MB", "5"))
    max_bytes = max_mb * 1024 * 1024
    is_prod = _is_production()

    app = Flask(
        __name__,
        static_folder=str(FRONTEND_DIR),
        static_url_path="",
    )

    raw_secret = (os.getenv("SECRET_KEY") or "").strip()
    if not raw_secret or raw_secret in {"your_secret_key_here", "dev-secret-key"}:
        if is_prod:
            logger.warning("SECRET_KEY is not set for production; using an ephemeral random key.")
            app.config["SECRET_KEY"] = secrets.token_hex(32)
        else:
            app.config["SECRET_KEY"] = "dev-secret-key"
    else:
        app.config["SECRET_KEY"] = raw_secret

    db_env = (os.getenv("DATABASE_PATH") or "").strip()
    if db_env:
        db_path = Path(db_env)
        app.config["DATABASE_PATH"] = str(db_path if db_path.is_absolute() else (BASE_DIR / db_path))

    app.config["DEBUG"] = (not is_prod) and (
        os.getenv("FLASK_ENV", "development").lower() == "development"
        or os.getenv("FLASK_DEBUG", "").lower() in {"1", "true", "yes"}
    )
    app.config["MAX_UPLOAD_BYTES"] = max_bytes
    # Allow slightly above 5 MB for multipart form overhead so our route returns a clean 413 JSON message
    app.config["MAX_CONTENT_LENGTH"] = max_bytes + (256 * 1024)

    app.register_blueprint(resume_bp)
    init_db(app.config.get("DATABASE_PATH"))
    init_career_db(app.config.get("DATABASE_PATH"))

    @app.after_request
    def add_cors_headers(response):
        response.headers["Access-Control-Allow-Origin"] = "*"
        response.headers["Access-Control-Allow-Methods"] = "GET, POST, DELETE, OPTIONS"
        response.headers["Access-Control-Allow-Headers"] = "Content-Type"
        return response

    @app.errorhandler(RequestEntityTooLarge)
    def handle_file_too_large(_error):
        return (
            jsonify(
                {
                    "success": False,
                    "error": f"File size exceeds the {max_mb} MB limit.",
                }
            ),
            413,
        )

    @app.route("/")
    def serve_index():
        return send_from_directory(FRONTEND_DIR, "index.html")

    return app


app = create_app()

if __name__ == "__main__":
    is_prod = _is_production()
    host = os.getenv("FLASK_HOST") or ("0.0.0.0" if is_prod else "127.0.0.1")
    port = int(os.getenv("PORT") or os.getenv("FLASK_PORT", "5000"))
    debug = app.config.get("DEBUG", False)
    app.run(host=host, port=port, debug=debug)

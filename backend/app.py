"""Flask application entry point for ResumeIQ."""

import os
from pathlib import Path
from dotenv import load_dotenv
from flask import Flask, jsonify, send_from_directory
from werkzeug.exceptions import RequestEntityTooLarge

from routes.resume_routes import resume_bp
from services.career_db import init_career_db
from services.history_db import init_db

BASE_DIR = Path(__file__).resolve().parent
FRONTEND_DIR = BASE_DIR.parent / "frontend"

load_dotenv(BASE_DIR / ".env")


def create_app() -> Flask:
    """Create and configure the Flask application."""
    max_mb = int(os.getenv("MAX_UPLOAD_MB", "5"))
    max_bytes = max_mb * 1024 * 1024

    app = Flask(
        __name__,
        static_folder=str(FRONTEND_DIR),
        static_url_path="",
    )
    app.config["SECRET_KEY"] = os.getenv("SECRET_KEY", "dev-secret-key")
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
    host = os.getenv("FLASK_HOST", "127.0.0.1")
    port = int(os.getenv("FLASK_PORT", "5000"))
    debug = os.getenv("FLASK_ENV", "development") == "development"
    app.run(host=host, port=port, debug=debug)

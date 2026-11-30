# ResumeIQ Deployment Guide

This guide explains how to run **ResumeIQ** locally and prepare it for deployment on a Python web hosting platform (such as Render, Railway, or Heroku) without changing the existing design or SQLite architecture.

---

## 1. Local Development

From the `ResumeIQ` project root:

```powershell
# 1. Activate the virtual environment (Windows)
backend\.venv\Scripts\Activate.ps1

# 2. Install dependencies (if needed)
pip install -r requirements.txt

# 3. Run the Flask development server
python backend\app.py
```

Open `http://127.0.0.1:5000` in your browser.

---

## 2. Production Entry Point & Server

- **Flask Entry Point**: `backend/app.py` (exposes `app = create_app()`).
- **Production WSGI Server**: `gunicorn` (listed in `backend/requirements.txt`, included via root `requirements.txt`).
- **Start Command** (defined in `Procfile`):
  ```bash
  gunicorn --chdir backend app:app --bind 0.0.0.0:$PORT
  ```
  > Note: Gunicorn targets Linux/Unix hosting containers. On Windows, use `python backend\app.py` for local development.

---

## 3. Production Environment Variables

Configure these in your hosting provider's dashboard (do **not** commit a `.env` file):

| Variable | Recommended Production Value | Purpose |
|---|---|---|
| `FLASK_ENV` | `production` | Disables Flask debug mode and binds `0.0.0.0` |
| `SECRET_KEY` | Strong random 32+ char string | Secures Flask session/app signing |
| `PORT` | Injected automatically by host | Port `app.py` / Gunicorn listens on |
| `ANALYSIS_MODE` | `demo` | Keeps rule-based Demo Mode active (no API key needed) |
| `ENABLE_REAL_AI` | `false` | Keeps external AI API calls disabled |
| `MAX_UPLOAD_MB` | `5` | Maximum PDF upload size (MB) |
| `DATABASE_PATH` | e.g. `/var/data/resumeiq.db` (if persistent disk mounted) | Optional custom SQLite file location |

---

## 4. SQLite Hosting Limitations (Important)

ResumeIQ uses a local SQLite database (`backend/database/resumeiq.db` by default). Before deploying to a cloud host, keep these limitations in mind:

1. **Ephemeral Filesystems**: Many free/container platforms (Render free tier, Heroku, etc.) reset the container filesystem on every redeploy, sleep, or restart—meaning saved Resume History, Job Tracker, Roadmap, and Resume Builder versions will be lost unless a **Persistent Disk / Volume** is attached and `DATABASE_PATH` points to it.
2. **Single-Writer Concurrency**: SQLite supports one writer at a time, so it works well for a single web worker/demo instance, but is not suited for multi-instance horizontal scaling.
3. **Future Upgrade Path**: If you later scale to multiple workers or ephemeral containers without persistent disks, migrate the `history_db.py` and `career_db.py` layers to a managed PostgreSQL database.

---

## 5. Pre-Deployment Security Checklist

- `.env`, `*.db`, `uploads/`, and `*.pdf` are excluded by `.gitignore` and not tracked in Git.
- `FLASK_ENV=production` is set (ensuring `DEBUG` is `False`).
- A unique `SECRET_KEY` is configured in the hosting environment (never reuse `your_secret_key_here` or `dev-secret-key`).
- Do not commit personal resumes or local SQLite database files.

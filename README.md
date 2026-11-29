# ResumeIQ – AI Resume Analyzer & Career Assistant

ResumeIQ is a local-first career-tech web application built with HTML, CSS, vanilla JavaScript, Python Flask, PyMuPDF, and SQLite. It helps students and early-career job seekers extract text from PDF resumes, inspect resume structure in Demo Mode, check ATS formatting quality, analyze skill gaps, match job descriptions, build tailored resume versions, track job applications, prepare for interviews, and plan learning roadmaps.

---

## Features

- **Resume Upload & PDF Text Extraction** (`analyze.html`, `preview.html`) — Drag-and-drop PDF upload (5 MB limit) using PyMuPDF with automatic temporary file cleanup.
- **Resume Analysis Report (Demo Mode)** (`report.html`) — Score breakdown, strengths, weaknesses, detected skills, and improvement suggestions.
- **ATS & Resume Improvement Assistant** (`resume-improvement.html`) — Local 6-point ATS & formatting checklist, section completeness score, weak-phrase warnings, clickable action verb bank, and editable section improver.
- **Resume Builder & Multiple Versions** (`resume-builder.html`) — ATS Clean / Modern Accent / Creative Header templates, font & accent color options, section toggles, SQLite-backed version saving/duplicating/comparing, and Print / Save as PDF.
- **Skills Gap Analysis & Job Description Match** (`skills-gap.html`, `job-match.html`) — Rule-based skill matching against target roles or pasted job descriptions with transparent percentage formulas.
- **Job Role Recommendations & Portals** (`job-recommendations.html`) — Rule-based matching across 11 entry-level roles with search/filter and external links to LinkedIn Jobs, Naukri, Indeed, Internshala, and Wellfound.
- **Resume History (SQLite)** (`resume-history.html`) — Local persistence, refresh deduplication, filename search, newest/oldest sorting, viewing past reports, and deletion with confirmation.
- **Career Command Center Dashboard** (`dashboard.html`) — Live resume stats, job application totals, status breakdown, upcoming follow-ups, and quick actions from SQLite.
- **Job Application Tracker** (`job-tracker.html`) — Table & Kanban views (`Saved`, `Applied`, `Assessment`, `Interview`, `Offer`, `Rejected`) persisted in SQLite.
- **Cover Letter Builder** (`cover-letter.html`) — Local rule-based templates using verified resume skills, editable draft, copy, and Print / Save as PDF.
- **Interview Preparation** (`interview-prep.html`) — Beginner-friendly HR, Technical, Behavioral, and General questions with answer structure tips, self-rating, notes, and resettable progress.
- **Career Roadmap & Learning Planner** (`career-roadmap.html`) — Skill sequence matched against your resume, custom goals, practice projects, and SQLite progress tracking.
- **Portfolio Website Builder & Resume Examples** (`portfolio-builder.html`, `resume-examples.html`) — 3 portfolio themes with standalone HTML export, plus 9 searchable role resume examples.
- **Light / Dark Theme & 23 Languages** — System-aware Light/Dark toggle and searchable language selector supporting English + all 22 Scheduled Languages of India (with RTL support for Urdu, Kashmiri, and Sindhi).

---

## Technology Stack

- **Frontend:** HTML5, CSS3, Vanilla JavaScript (no frontend frameworks)
- **Backend:** Python 3, Flask, PyMuPDF (`pymupdf`), `python-dotenv`, Pydantic, `google-genai` (live AI disabled by default)
- **Database:** Local SQLite (`sqlite3`, stored in `backend/database/resumeiq.db`)
- **Testing & Validation:** `pytest`, `backend/scripts/validate_i18n.py`

---

## Installation (Windows)

1. Open PowerShell in the project root (`ResumeIQ/`):
   ```powershell
   cd ResumeIQ
   ```
2. Create and activate a Python virtual environment inside `backend\`:
   ```powershell
   python -m venv backend\.venv
   .\backend\.venv\Scripts\Activate.ps1
   ```
3. Install dependencies:
   ```powershell
   pip install -r backend\requirements.txt
   ```
4. *(Optional)* Create your local `.env` file from `.env.example`:
   ```powershell
   Copy-Item backend\.env.example backend\.env
   ```
   > Demo Mode works out of the box with no API keys required.

---

## Running the Project

From the **project root** (`ResumeIQ/`):
```powershell
backend\.venv\Scripts\python.exe backend\app.py
```
Then open **`http://127.0.0.1:5000`** in your browser.

For production/non-debug execution, set `FLASK_ENV=production` in `backend/.env` before starting.

### Running Tests & Translation Validator
From the **project root** (`ResumeIQ/`):
```powershell
backend\.venv\Scripts\python.exe -m pytest backend\tests -v
backend\.venv\Scripts\python.exe backend\scripts\validate_i18n.py
```

---

## Folder Structure

```text
ResumeIQ/
├── frontend/                   # HTML pages, CSS stylesheets, and Vanilla JS modules
│   ├── css/                    # Design system (style.css, theme.css, landing.css, page styles)
│   └── js/                     # Feature scripts + centralized i18n.js & platform.js
├── backend/
│   ├── app.py                  # Flask entry point & static frontend server
│   ├── requirements.txt        # Python dependencies
│   ├── .env.example            # Safe environment variable template (no secrets)
│   ├── database/               # Local SQLite database directory (gitignored)
│   ├── routes/resume_routes.py # REST API endpoints
│   ├── services/               # PDF extraction, Demo Mode analyzer, skill matcher, SQLite DBs
│   ├── scripts/validate_i18n.py# Translation coverage validator
│   └── tests/                  # Automated pytest suite (74 tests)
├── .gitignore                  # Excludes .venv, __pycache__, .env, *.db, and *.pdf
└── README.md
```

---

## Demo Mode Disclosure

By default (`ANALYSIS_MODE=demo`, `ENABLE_REAL_AI=false`), ResumeIQ **does not call any external AI API**.
- **Resume Analysis Report** displays clearly labelled **Demo Mode — Simulated Results**.
- **Skills Gap, Job Description Match, Job Recommendations, ATS Checklist, Cover Letter Templates, and Resume Improvement** use local rule-based keyword and structure logic.
- Results are helpful estimates and **not** guarantees of ATS acceptance or job offers.

---

## Languages & Translation Coverage

ResumeIQ supports **English + all 22 Scheduled Languages of India** (23 total) with native scripts and RTL support (`ur`, `ks`, `sd`):
- **English (`en`):** 100% Core Keys (52/52) | 100% UI Phrases
- **Telugu (`te`) & Hindi (`hi`):** 100% Core Keys (52/52) | 100% UI Phrases (73/73)
- **Assamese (`as`), Bengali (`bn`), Bodo (`brx`), Dogri (`doi`), Gujarati (`gu`), Kannada (`kn`), Kashmiri (`ks`), Konkani (`kok`), Maithili (`mai`), Malayalam (`ml`), Manipuri/Meitei (`mni`), Marathi (`mr`), Nepali (`ne`), Odia (`or`), Punjabi (`pa`), Sanskrit (`sa`), Santali (`sat`), Sindhi (`sd`), Tamil (`ta`), Urdu (`ur`):** 100% Core Keys (52/52 — navigation, sidebar, actions, hero, dashboard welcome, theme & modal labels); page-specific body paragraphs fall back cleanly to English.
- Private user resume text and job descriptions are **never** automatically translated.

---

## Screenshots

> Add your own screenshots inside a `docs/screenshots/` folder before publishing if desired:
> - `![ResumeIQ Homepage](docs/screenshots/homepage.png)`
> - `![ResumeIQ Dashboard](docs/screenshots/dashboard.png)`
> - `![ResumeIQ Resume Builder](docs/screenshots/resume-builder.png)`

---

## Limitations

- Single-user local SQLite storage (no multi-user authentication/login accounts yet).
- PDF extraction works on text-based PDFs; scanned image-only PDFs without embedded text require OCR.
- Rule-based skill matching relies on ResumeIQ's built-in keyword dictionary and cannot infer unstated skills.
- Live AI mode (`ai_analyzer.py`) is disabled by default until an approved API key and verified model ID are configured.

---

## Future Enhancements

- User authentication and multi-profile workspaces.
- Expanded page-level `UI_PHRASES` dictionaries and native-speaker review for all 22 Scheduled Languages.
- OCR support for scanned image-based PDF resumes.
- Direct `.docx` export alongside browser Print / Save as PDF.

---

## License

Choose and add a license file (for example, the MIT License) in the repository root before publishing on GitHub.

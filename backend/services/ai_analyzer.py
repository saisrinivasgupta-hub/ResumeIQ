"""AI Resume Analysis service using Google Gemini (google-genai)."""

import json
import os
import re
from typing import Literal

from google import genai
from pydantic import BaseModel, Field, ValidationError

MAX_RESUME_TEXT_CHARS = 25000
MIN_RESUME_TEXT_CHARS = 20
# NOTE: Real AI integration is disabled by default until an approved provider and
# verified model name are confirmed against official provider documentation.
# Flagged for review: 'gemini-4-hydrogen' has not been verified against live official docs.
DEFAULT_AI_MODEL = "gemini-4-hydrogen"
REQUEST_TIMEOUT_SECONDS = 45.0
DEMO_MODE_LABEL = "DEMO MODE — Simulated Results"

SCORING_RUBRIC = [
    {"key": "structure_and_organization", "label": "Structure & Organization", "max_score": 20},
    {"key": "skills", "label": "Skills", "max_score": 20},
    {"key": "projects", "label": "Projects", "max_score": 25},
    {"key": "education", "label": "Education", "max_score": 15},
    {"key": "experience", "label": "Experience", "max_score": 10},
    {"key": "clarity_and_presentation", "label": "Clarity & Presentation", "max_score": 10},
]

PLACEHOLDER_KEYS = {"", "your_ai_api_key_here", "your_gemini_api_key_here", "replace_me"}


class AiAnalysisError(Exception):
    """Raised when AI resume analysis fails or cannot be configured."""

    def __init__(self, message: str, status_code: int = 500, code: str = "analysis_error") -> None:
        super().__init__(message)
        self.message = message
        self.status_code = status_code
        self.code = code


class CategoryScore(BaseModel):
    score: int = Field(ge=0)
    max_score: int = Field(gt=0)
    rationale: str = Field(min_length=1)


class ScoreBreakdown(BaseModel):
    structure_and_organization: CategoryScore
    skills: CategoryScore
    projects: CategoryScore
    education: CategoryScore
    experience: CategoryScore
    clarity_and_presentation: CategoryScore


class StrengthOrWeakness(BaseModel):
    title: str = Field(min_length=1)
    explanation: str = Field(min_length=1)


class TechnicalSkillGroup(BaseModel):
    category: str = Field(min_length=1)
    items: list[str] = Field(default_factory=list)


class SoftSkillEvidence(BaseModel):
    skill: str = Field(min_length=1)
    evidence: str = Field(min_length=1)


class SkillsAnalysis(BaseModel):
    technical_skills: list[TechnicalSkillGroup] = Field(default_factory=list)
    soft_skills: list[SoftSkillEvidence] = Field(default_factory=list)


class EducationAnalysis(BaseModel):
    summary: str = Field(min_length=1)
    details_found: list[str] = Field(default_factory=list)
    notes: str = ""


class ProjectItemReview(BaseModel):
    name: str = Field(min_length=1)
    review: str = Field(min_length=1)
    improvements: list[str] = Field(default_factory=list)


class ProjectAnalysis(BaseModel):
    summary: str = Field(min_length=1)
    projects: list[ProjectItemReview] = Field(default_factory=list)


class MissingInformationItem(BaseModel):
    item: str = Field(min_length=1)
    status: Literal["missing", "possibly_not_extracted"]
    explanation: str = Field(min_length=1)


class ImprovementSuggestion(BaseModel):
    priority: Literal["High", "Medium", "Low"]
    title: str = Field(min_length=1)
    recommendation: str = Field(min_length=1)


class ResumeAnalysisReport(BaseModel):
    overall_score: int = Field(ge=0, le=100)
    summary: str = Field(min_length=1)
    score_breakdown: ScoreBreakdown
    strengths: list[StrengthOrWeakness] = Field(default_factory=list)
    weaknesses: list[StrengthOrWeakness] = Field(default_factory=list)
    skills_analysis: SkillsAnalysis
    education_analysis: EducationAnalysis
    project_analysis: ProjectAnalysis
    missing_information: list[MissingInformationItem] = Field(default_factory=list)
    improvement_suggestions: list[ImprovementSuggestion] = Field(default_factory=list)


def redact_sensitive_contact_info(text: str) -> str:
    """Redact common email addresses and phone numbers before sending text to external AI."""
    redacted = re.sub(
        r"\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b",
        "[EMAIL_REDACTED]",
        text,
    )
    redacted = re.sub(
        r"(?:\+?\d{1,3}[\s.-]?)?(?:\(?\d{3,4}\)?[\s.-]?)?\d{3,4}[\s.-]?\d{4}",
        "[PHONE_REDACTED]",
        redacted,
    )
    return redacted


def _get_api_key() -> str:
    raw_key = (os.getenv("AI_API_KEY") or os.getenv("GEMINI_API_KEY") or "").strip()
    if raw_key.lower() in PLACEHOLDER_KEYS:
        raise AiAnalysisError(
            "AI API key is not configured. Add a valid AI_API_KEY in backend/.env and restart the Flask server.",
            status_code=503,
            code="missing_api_key",
        )
    return raw_key


def _build_system_instruction() -> str:
    return (
        "You are ResumeIQ, an honest, analytical career assistant reviewing extracted resume text.\n"
        "STRICT RULES:\n"
        "1. Base every claim strictly on the provided resume text. NEVER invent degrees, GPAs, universities, "
        "companies, dates, projects, or technologies that are not explicitly written.\n"
        "2. For soft skills, only include a soft skill if there is concrete evidence in the resume text.\n"
        "3. For missing_information, distinguish clearly between 'missing' (clearly absent from a standard resume) "
        "and 'possibly_not_extracted' (could be missing due to PDF layout, graphics, or extraction limits).\n"
        "4. Score strictly using this 100-point rubric:\n"
        "   - structure_and_organization (0-20): clear headings, logical flow, section completeness\n"
        "   - skills (0-20): clarity and relevance of listed technical and evidence-backed soft skills\n"
        "   - projects (0-25): concrete projects, tech stack clarity, and measurable impact\n"
        "   - education (0-15): degree, institution, dates/status, relevant coursework if present\n"
        "   - experience (0-10): internships, work, or technical activities if present\n"
        "   - clarity_and_presentation (0-10): concise bullets, action verbs, readability\n"
        "5. overall_score MUST equal the exact sum of the 6 category scores.\n"
        "6. Return ONLY valid JSON matching the requested schema."
    )


def _strip_json_fences(raw_text: str) -> str:
    cleaned = raw_text.strip()
    if cleaned.startswith("```"):
        cleaned = re.sub(r"^```(?:json)?\s*", "", cleaned)
        cleaned = re.sub(r"\s*```$", "", cleaned)
    return cleaned.strip()


def validate_and_normalize_report(raw_json_text: str) -> dict:
    """Parse, validate, and enforce rubric bounds on the AI JSON response."""
    cleaned = _strip_json_fences(raw_json_text)
    try:
        parsed = json.loads(cleaned)
    except json.JSONDecodeError as exc:
        raise AiAnalysisError(
            "The AI model returned an invalid JSON response. Please retry analysis.",
            status_code=502,
            code="invalid_ai_response",
        ) from exc

    try:
        report = ResumeAnalysisReport.model_validate(parsed)
    except ValidationError as exc:
        raise AiAnalysisError(
            "The AI response did not match the required report format. Please retry analysis.",
            status_code=502,
            code="invalid_ai_response",
        ) from exc

    # Enforce exact rubric max scores and clamp each category score to [0, max_score]
    total_score = 0
    breakdown_dict = report.score_breakdown.model_dump()
    for rubric_item in SCORING_RUBRIC:
        key = rubric_item["key"]
        max_val = rubric_item["max_score"]
        cat = breakdown_dict[key]
        clamped_score = max(0, min(int(cat["score"]), max_val))
        cat["score"] = clamped_score
        cat["max_score"] = max_val
        cat["label"] = rubric_item["label"]
        total_score += clamped_score

    result = report.model_dump()
    result["score_breakdown"] = breakdown_dict
    result["overall_score"] = total_score
    result["rubric"] = SCORING_RUBRIC
    result["is_demo_mode"] = False
    result["demo_label"] = ""
    result["disclaimer"] = (
        "Scores reflect the extracted resume text against ResumeIQ's transparent 100-point rubric. "
        "This report provides educational guidance and does not guarantee ATS compatibility or job selection."
    )
    return result


def generate_demo_analysis_report(resume_text: str) -> dict:
    """Generate clearly labeled simulated analysis data for UI development and testing."""
    lower = resume_text.lower()
    word_count = len(resume_text.split())

    known_tech = [
        ("Languages", ["python", "java", "c++", "c", "javascript", "typescript", "sql"]),
        ("Web & Frameworks", ["html", "css", "flask", "django", "react", "node"]),
        ("Tools & Databases", ["sqlite", "git", "github", "mysql", "postgresql", "docker"]),
    ]
    detected_groups = []
    for category, keywords in known_tech:
        matched = [kw.upper() if kw in {"html", "css", "sql"} else kw.title() for kw in keywords if f" {kw}" in f" {lower}" or f"{kw}," in lower or f"{kw}\n" in lower]
        if matched:
            detected_groups.append({"category": f"{category} (Simulated Match)", "items": matched})

    has_education = any(term in lower for term in ["education", "b.tech", "btech", "bachelor", "university", "college", "degree"])
    has_projects = any(term in lower for term in ["project", "projects", "built", "developed"])
    has_experience = any(term in lower for term in ["experience", "intern", "internship", "work"])

    demo_payload = {
        "overall_score": 0,
        "summary": (
            f"{DEMO_MODE_LABEL}: This is a simulated placeholder report generated from your "
            f"uploaded PDF ({word_count} extracted words) for UI testing. No external AI API was called."
        ),
        "score_breakdown": {
            "structure_and_organization": {
                "score": 16 if word_count >= 80 else 11,
                "max_score": 20,
                "rationale": "Simulated UI placeholder: evaluates section order and readability.",
            },
            "skills": {
                "score": 15 if detected_groups else 9,
                "max_score": 20,
                "rationale": "Simulated UI placeholder: reflects basic keyword detection only, not AI judgment.",
            },
            "projects": {
                "score": 18 if has_projects else 10,
                "max_score": 25,
                "rationale": "Simulated UI placeholder: checks whether project-related terms appear in text.",
            },
            "education": {
                "score": 12 if has_education else 7,
                "max_score": 15,
                "rationale": "Simulated UI placeholder: checks for common education keywords.",
            },
            "experience": {
                "score": 7 if has_experience else 4,
                "max_score": 10,
                "rationale": "Simulated UI placeholder: checks for internship or work keywords.",
            },
            "clarity_and_presentation": {
                "score": 8 if word_count >= 60 else 5,
                "max_score": 10,
                "rationale": "Simulated UI placeholder: basic length-based placeholder score.",
            },
        },
        "strengths": [
            {
                "title": "Simulated Strength: Text Successfully Extracted",
                "explanation": "Your PDF produced selectable text that can be inspected cleanly on the report UI.",
            },
            {
                "title": "Simulated Strength: Core Resume Keywords Present" if detected_groups else "Simulated Strength: Ready for Expansion",
                "explanation": "Placeholder feedback showing how strengths will appear once an approved AI provider is enabled.",
            },
        ],
        "weaknesses": [
            {
                "title": "Simulated Notice: Not a Real AI Evaluation",
                "explanation": "Because Demo Mode is active, specific writing weaknesses cannot be evaluated by an AI model yet.",
            }
        ],
        "skills_analysis": {
            "technical_skills": detected_groups,
            "soft_skills": [
                {
                    "skill": "Simulated Placeholder (Communication / Teamwork)",
                    "evidence": "Demo Mode placeholder — real evidence-based soft skill extraction requires an approved AI provider.",
                }
            ],
        },
        "education_analysis": {
            "summary": (
                "Simulated summary: Education-related terms were detected in your extracted text."
                if has_education
                else "Simulated summary: No common education keywords were detected in this quick demo check."
            ),
            "details_found": ["Demo Mode placeholder — real degree and institution parsing is disabled."],
            "notes": "No grades, university names, or dates are inferred in Demo Mode.",
        },
        "project_analysis": {
            "summary": (
                "Simulated summary: Project-related terms were detected in your resume text."
                if has_projects
                else "Simulated summary: No project section keywords were detected in this demo check."
            ),
            "projects": [
                {
                    "name": "Simulated Project Review Item",
                    "review": "Placeholder review card for UI testing. Real project critique will run when an approved AI provider is enabled.",
                    "improvements": [
                        "Placeholder tip: Include measurable outcomes (e.g., latency, users, or test coverage).",
                        "Placeholder tip: List the exact tools and frameworks used in each project.",
                    ],
                }
            ],
        },
        "missing_information": [
            {
                "item": "Real AI Content Gap Check",
                "status": "possibly_not_extracted",
                "explanation": "Demo Mode does not run real AI gap detection. Verify extracted text on the Preview page.",
            }
        ],
        "improvement_suggestions": [
            {
                "priority": "High",
                "title": "Simulated Suggestion: Quantify Project Results",
                "recommendation": "Demo placeholder: Add concrete metrics to your academic projects so recruiters can see impact.",
            },
            {
                "priority": "Medium",
                "title": "Simulated Suggestion: Group Technical Skills",
                "recommendation": "Demo placeholder: Organize skills into Languages, Frameworks, and Databases for quick scanning.",
            },
        ],
    }

    report = validate_and_normalize_report(json.dumps(demo_payload))
    report["is_demo_mode"] = True
    report["demo_label"] = DEMO_MODE_LABEL
    report["model_used"] = "Simulated Demo Mode (No AI API)"
    report["disclaimer"] = (
        f"{DEMO_MODE_LABEL}: These scores, skills, and suggestions are simulated placeholders for UI "
        "development and testing only. They are NOT real AI analysis and do not reflect actual resume quality."
    )
    return report


def _is_real_ai_enabled() -> bool:
    """Real external AI calls remain disabled unless explicitly opted in."""
    mode = os.getenv("ANALYSIS_MODE", "demo").strip().lower()
    explicit_enable = os.getenv("ENABLE_REAL_AI", "false").strip().lower() == "true"
    return mode == "live" and explicit_enable


def analyze_resume_text(
    resume_text: str,
    client_factory=None,
) -> dict:
    """Validate resume text and return Demo Mode output (or call AI API only when explicitly enabled)."""
    if not isinstance(resume_text, str):
        raise AiAnalysisError("Resume text must be a string.", status_code=400, code="invalid_input")

    cleaned_text = resume_text.strip()
    if not cleaned_text or len(cleaned_text) < MIN_RESUME_TEXT_CHARS:
        raise AiAnalysisError(
            "Resume text is too short or empty to analyze. Please upload a complete PDF resume.",
            status_code=400,
            code="empty_resume_text",
        )

    if len(cleaned_text) > MAX_RESUME_TEXT_CHARS:
        raise AiAnalysisError(
            f"Resume text exceeds the {MAX_RESUME_TEXT_CHARS:,} character limit for analysis.",
            status_code=400,
            code="resume_text_too_long",
        )

    if not _is_real_ai_enabled():
        return generate_demo_analysis_report(cleaned_text)

    api_key = _get_api_key()
    model_name = (os.getenv("AI_MODEL") or DEFAULT_AI_MODEL).strip() or DEFAULT_AI_MODEL
    safe_resume_text = redact_sensitive_contact_info(cleaned_text)

    try:
        client = client_factory(api_key) if client_factory else genai.Client(api_key=api_key)
        interaction = client.interactions.create(
            model=model_name,
            system_instruction=_build_system_instruction(),
            input=(
                "Analyze the following extracted resume text and produce a structured JSON report.\n\n"
                f"RESUME TEXT:\n{safe_resume_text}"
            ),
            response_format=ResumeAnalysisReport.model_json_schema(),
            response_mime_type="application/json",
            store=False,
            timeout=REQUEST_TIMEOUT_SECONDS,
        )
    except AiAnalysisError:
        raise
    except TimeoutError as exc:
        raise AiAnalysisError(
            "The AI analysis request timed out. Please try again.",
            status_code=504,
            code="ai_timeout",
        ) from exc
    except Exception as exc:
        err_msg = str(exc).lower()
        if "timeout" in err_msg or "timed out" in err_msg:
            raise AiAnalysisError(
                "The AI analysis request timed out. Please try again.",
                status_code=504,
                code="ai_timeout",
            ) from exc
        if "429" in err_msg or "rate limit" in err_msg or "resource_exhausted" in err_msg or "quota" in err_msg:
            raise AiAnalysisError(
                "AI API rate limit or quota reached. Please wait a moment and retry.",
                status_code=429,
                code="rate_limit",
            ) from exc
        if "401" in err_msg or "403" in err_msg or "api key" in err_msg or "permission" in err_msg:
            raise AiAnalysisError(
                "AI API authentication failed. Please verify your AI_API_KEY in backend/.env.",
                status_code=502,
                code="invalid_api_key",
            ) from exc
        raise AiAnalysisError(
            "Failed to complete AI resume analysis due to an upstream API error.",
            status_code=502,
            code="ai_api_error",
        ) from exc

    output_text = getattr(interaction, "output_text", None)
    if not output_text:
        raise AiAnalysisError(
            "The AI model returned an empty response. Please retry analysis.",
            status_code=502,
            code="empty_ai_response",
        )

    report = validate_and_normalize_report(output_text)
    report["model_used"] = model_name
    return report

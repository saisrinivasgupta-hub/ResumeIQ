"""Strict Resume / CV validation pipeline with 3-state classification.

Outcomes:
- VALID_RESUME: Coherent resume structure, profile consistency, and CV content.
- NOT_A_RESUME: Strong evidence of an unrelated document (rejected).
- UNCERTAIN: Insufficient or isolated-keyword evidence to confirm a resume (rejected).
"""

from __future__ import annotations

import re
from typing import Literal

ValidationDecision = Literal["VALID_RESUME", "NOT_A_RESUME", "UNCERTAIN"]

REJECTION_MESSAGE = (
    "This document doesn't appear to be a resume. "
    "Please upload a valid resume or CV in PDF format."
)
UNCERTAIN_MESSAGE = (
    "We could not confirm that this document is a resume. "
    "Please upload a proper resume or CV in PDF format."
)


class ResumeValidationError(Exception):
    """Raised when uploaded/submitted content is NOT_A_RESUME or UNCERTAIN."""

    def __init__(
        self,
        message: str = REJECTION_MESSAGE,
        code: str = "not_a_resume",
        status_code: int = 422,
        decision: ValidationDecision = "NOT_A_RESUME",
    ) -> None:
        super().__init__(message)
        self.message = message
        self.code = code
        self.status_code = status_code
        self.decision = decision


_EMAIL_RE = re.compile(r"[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}")
_PHONE_RE = re.compile(r"(?:\+?\d{1,3}[\s.-]?)?(?:\(?\d{3,5}\)?[\s.-]?)?\d{3,5}[\s.-]?\d{4}")
_PROFILE_LINK_RE = re.compile(
    r"(?:linkedin\.com/in/|github\.com/[a-zA-Z0-9_-]+|gitlab\.com/|behance\.net/|kaggle\.com/)",
    re.IGNORECASE,
)

# Explicit resume section headings (standalone line or "Heading:" label)
_SECTION_HEADING_PATTERNS: dict[str, re.Pattern[str]] = {
    "education": re.compile(
        r"(?im)(?:^|\n|\|)\s*(?:education|academic\s+background|qualifications?)\s*(?::|-|\n|$)"
    ),
    "skills": re.compile(
        r"(?im)(?:^|\n|\|)\s*(?:technical\s+skills|core\s+competencies|skills|tech\s+stack|technologies)\s*(?::|-|\n|$)"
    ),
    "experience": re.compile(
        r"(?im)(?:^|\n|\|)\s*(?:work\s+experience|professional\s+experience|employment\s+history|internships?|experience)\s*(?::|-|\n|$)"
    ),
    "projects": re.compile(
        r"(?im)(?:^|\n|\|)\s*(?:academic\s+projects|personal\s+projects|key\s+projects|projects?)\s*(?::|-|\n|$)"
    ),
    "summary": re.compile(
        r"(?im)(?:^|\n|\|)\s*(?:career\s+objective|professional\s+summary|profile\s+summary|objective|summary)\s*(?::|-|\n|$)"
    ),
    "credentials": re.compile(
        r"(?im)(?:^|\n|\|)\s*(?:certifications?|achievements?|awards?|curriculum\s+vitae)\s*(?::|-|\n|$)"
    ),
}

# Resume-specific content evidence (beyond isolated generic words)
_DEGREE_RE = re.compile(
    r"\b(?:B\.?Tech|M\.?Tech|B\.?Sc|M\.?Sc|B\.?Com|M\.?Com|BCA|MCA|MBA|Ph\.?D|"
    r"Bachelor\s+of|Master\s+of|CGPA|GPA|University|Institute\s+of\s+Technology)\b",
    re.IGNORECASE,
)
_EXACT_CASE_DEGREE_RE = re.compile(r"\b(?:B\.E\.?|M\.E\.?|B\.A\.?|M\.A\.?)\b")
_CV_HEADER_RE = re.compile(r"\b(?:curriculum\s+vitae|resume)\b", re.IGNORECASE)
_SKILLS_CONTENT_RE = re.compile(
    r"\b(?:technical\s+skills|core\s+competencies|skills\s*:)\s*[a-zA-Z0-9+#./-]+",
    re.IGNORECASE,
)
_PROJECTS_CONTENT_RE = re.compile(
    r"\b(?:academic\s+projects|personal\s+projects|student\s+projects?|projects?\s*:|projects?\s+using)\b",
    re.IGNORECASE,
)
_EDUCATION_CONTENT_RE = re.compile(
    r"\b(?:education\s*:|qualifications?\s*:|coursework\s+in)\b",
    re.IGNORECASE,
)
_EXPERIENCE_CONTENT_RE = re.compile(
    r"\b(?:work\s+experience|professional\s+experience|employment\s+history|internship)\b",
    re.IGNORECASE,
)
_TECH_OR_ROLE_EVIDENCE_RE = re.compile(
    r"\b(?:python|java|javascript|typescript|flask|django|react|sql|sqlite|postgresql|"
    r"mysql|docker|kubernetes|git|html|css|aws|pandas|numpy|spring|c\+\+|node\.js|"
    r"software\s+engineer|developer|data\s+analyst|intern)\b",
    re.IGNORECASE,
)
_CANDIDATE_NAME_LINE_RE = re.compile(r"^[A-Z][a-z]+(?:\s+[A-Z][a-z]+){1,3}$")

# Priority Stage 3: Non-resume document indicators (NOT_A_RESUME)
_NON_RESUME_PATTERNS: tuple[re.Pattern[str], ...] = (
    # Movie / TV watchlists & entertainment guides
    re.compile(r"\b(?:watchlist|watch\s+order|release\s+order|chronological\s+order|movie\s+list)\b", re.IGNORECASE),
    re.compile(r"\b(?:marvel\s+cinematic\s+universe|disney\+|netflix|post-credits|box\s+office)\b", re.IGNORECASE),
    re.compile(r"\b(?:season\s+\d+|episode\s+\d+|tv\s+series|television\s+universes|films)\b", re.IGNORECASE),
    # Manuals, guides, checklists, schedules
    re.compile(r"\b(?:how\s+to\s+use\s+this\s+guide|beginner-friendly\s+guide|user\s+manual|user\s+guide|quick\s+start\s+guide)\b", re.IGNORECASE),
    re.compile(r"\b(?:part\s+\d+\s*:|timetable|itinerary|daily\s+schedule|weekly\s+schedule|checklist|minutes\s+of\s+meeting)\b", re.IGNORECASE),
    # Invoice / Receipt / Financial Bill
    re.compile(r"\b(?:invoice\s*(?:no|number|#)?|bill\s+to|ship\s+to|amount\s+due|payment\s+terms)\b", re.IGNORECASE),
    re.compile(r"\b(?:subtotal|grand\s+total|unit\s+price|qty|gst|vat|tax\s+invoice|receipt\s+no)\b", re.IGNORECASE),
    # Textbook / Lecture Notes / Research Paper
    re.compile(r"\b(?:chapter\s+\d+|table\s+of\s+contents|review\s+questions|exercises|isbn)\b", re.IGNORECASE),
    re.compile(r"\b(?:theorem\s+\d*|lemma\s+\d*|bibliography|all\s+rights\s+reserved|lecture\s+notes|syllabus)\b", re.IGNORECASE),
    re.compile(r"\b(?:doi\s*:|abstract\s*:|keywords\s*:)\b", re.IGNORECASE),
    re.compile(r"\bet\s+al\.", re.IGNORECASE),
    # Assignment / Exam / Lab Manual
    re.compile(r"\b(?:assignment\s*(?:no|#|\d+)?|submission\s+date|due\s+date|roll\s+no|reg(?:istration)?\s+no)\b", re.IGNORECASE),
    re.compile(r"\b(?:answer\s+all\s+questions|max(?:imum)?\s+marks|question\s+\d+|lab\s+manual|experiment\s+no)\b", re.IGNORECASE),
    # Certificate
    re.compile(r"\b(?:this\s+is\s+to\s+certify\s+that|certificate\s+of\s+(?:completion|achievement|participation|appreciation))\b", re.IGNORECASE),
    re.compile(r"\b(?:has\s+successfully\s+completed|awarded\s+to|authorized\s+signatory|certificate\s+id)\b", re.IGNORECASE),
    # Project Report / Thesis
    re.compile(r"\b(?:bonafide\s+certificate|certificate\s+of\s+approval|submitted\s+in\s+partial\s+fulfillment)\b", re.IGNORECASE),
    re.compile(r"\b(?:literature\s+survey|system\s+architecture|conclusion\s+and\s+future\s+scope|acknowledgement)\b", re.IGNORECASE),
    # Newspaper / Editorial / Press Release
    re.compile(r"\b(?:breaking\s+news|editorial|chief\s+correspondent|press\s+release|subscribe\s+now|daily\s+edition)\b", re.IGNORECASE),
)


def _check_profile_consistency(cleaned: str, has_contact: bool) -> bool:
    """Check top lines for a plausible candidate identity/header or CV title."""
    if has_contact or _CV_HEADER_RE.search(cleaned):
        return True
    top_lines = [line.strip() for line in cleaned.splitlines()[:5] if line.strip()]
    for line in top_lines:
        first_segment = re.split(r"[|\-–—]", line)[0].strip()
        if _CANDIDATE_NAME_LINE_RE.match(first_segment):
            return True
    return False


def classify_resume_document(text: str) -> dict:
    """Run the multi-stage resume validation pipeline and return classification details."""
    if not isinstance(text, str) or not text.strip():
        raise ResumeValidationError(
            "No text was found in the document. Please upload a valid resume or CV in PDF format.",
            code="empty_resume_text",
            status_code=400,
            decision="NOT_A_RESUME",
        )

    cleaned = text.strip()
    words = cleaned.split()
    word_count = len(words)
    if len(cleaned) < 20 or word_count < 4:
        return {"decision": "UNCERTAIN", "matched_categories": [], "matched_headings": [], "non_resume_hits": 0}

    # Contact & profile consistency
    has_email = bool(_EMAIL_RE.search(cleaned))
    has_phone = bool(_PHONE_RE.search(cleaned))
    has_profile_link = bool(_PROFILE_LINK_RE.search(cleaned))
    has_strong_contact = has_email or has_phone or has_profile_link
    has_profile_consistency = _check_profile_consistency(cleaned, has_strong_contact)

    # Resume structure (explicit section headings)
    heading_matches = {
        name for name, pat in _SECTION_HEADING_PATTERNS.items() if pat.search(cleaned)
    }

    # Resume-specific content verification
    categories: set[str] = set(heading_matches)
    if has_strong_contact:
        categories.add("contact")
    if _DEGREE_RE.search(cleaned) or _EXACT_CASE_DEGREE_RE.search(cleaned) or _EDUCATION_CONTENT_RE.search(cleaned):
        categories.add("education")
    if _SKILLS_CONTENT_RE.search(cleaned):
        categories.add("skills")
    if _PROJECTS_CONTENT_RE.search(cleaned):
        categories.add("projects")
    if _EXPERIENCE_CONTENT_RE.search(cleaned):
        categories.add("experience")
    if _CV_HEADER_RE.search(cleaned):
        categories.add("credentials")

    has_substance = bool(
        has_strong_contact
        or _DEGREE_RE.search(cleaned)
        or _EXACT_CASE_DEGREE_RE.search(cleaned)
        or _TECH_OR_ROLE_EVIDENCE_RE.search(cleaned)
    )

    # Stage 3 (Priority): Non-resume document detection -> NOT_A_RESUME
    non_resume_hits = sum(1 for pat in _NON_RESUME_PATTERNS if pat.search(cleaned))
    if non_resume_hits >= 2 and not (len(heading_matches) >= 3 and (has_email or has_phone)):
        return {
            "decision": "NOT_A_RESUME",
            "matched_categories": sorted(categories),
            "matched_headings": sorted(heading_matches),
            "has_profile_consistency": has_profile_consistency,
            "non_resume_hits": non_resume_hits,
        }

    if non_resume_hits >= 1 and len(heading_matches) < 2 and not (has_email or has_phone):
        return {
            "decision": "NOT_A_RESUME",
            "matched_categories": sorted(categories),
            "matched_headings": sorted(heading_matches),
            "has_profile_consistency": has_profile_consistency,
            "non_resume_hits": non_resume_hits,
        }

    # Stage 4-7: Confidence & structure decision -> UNCERTAIN if insufficient
    if len(categories) < 2 or not has_substance:
        return {
            "decision": "UNCERTAIN",
            "matched_categories": sorted(categories),
            "matched_headings": sorted(heading_matches),
            "has_profile_consistency": has_profile_consistency,
            "non_resume_hits": non_resume_hits,
        }

    if word_count >= 60 and not ((has_strong_contact and len(categories) >= 2) or len(heading_matches) >= 2):
        return {
            "decision": "UNCERTAIN",
            "matched_categories": sorted(categories),
            "matched_headings": sorted(heading_matches),
            "has_profile_consistency": has_profile_consistency,
            "non_resume_hits": non_resume_hits,
        }

    if word_count >= 150 and not has_strong_contact and len(heading_matches) < 3:
        return {
            "decision": "UNCERTAIN",
            "matched_categories": sorted(categories),
            "matched_headings": sorted(heading_matches),
            "has_profile_consistency": has_profile_consistency,
            "non_resume_hits": non_resume_hits,
        }

    return {
        "decision": "VALID_RESUME",
        "is_valid_resume": True,
        "matched_categories": sorted(categories),
        "matched_headings": sorted(heading_matches),
        "has_profile_consistency": has_profile_consistency,
        "non_resume_hits": non_resume_hits,
    }


def validate_resume_content(text: str) -> dict:
    """Validate document text; raise ResumeValidationError unless VALID_RESUME."""
    result = classify_resume_document(text)
    decision = result["decision"]
    if decision == "NOT_A_RESUME":
        raise ResumeValidationError(
            REJECTION_MESSAGE,
            code="not_a_resume",
            status_code=422,
            decision="NOT_A_RESUME",
        )
    if decision == "UNCERTAIN":
        raise ResumeValidationError(
            UNCERTAIN_MESSAGE,
            code="uncertain_resume",
            status_code=422,
            decision="UNCERTAIN",
        )
    return result

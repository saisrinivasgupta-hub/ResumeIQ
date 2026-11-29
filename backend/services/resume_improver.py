"""Rule-based Resume Improvement service.

Analyses extracted resume text to identify sections, assess completeness,
and provide improvement suggestions.  All logic is local — no API keys,
no external AI services.  Suggestions are always labelled as rule-based.
"""

import re
from services.skill_matcher import detect_skills_in_text, SkillMatcherError, MAX_TEXT_CHARS, MIN_RESUME_CHARS

# ── Section detection patterns ──────────────────────────────────────────────

SECTION_PATTERNS: dict[str, list[str]] = {
    "Career Objective": [
        r"\b(?:career|professional)\s*objectives?\b",
        r"\b(?:objective|summary|profile)\b",
        r"\babout\s+me\b",
    ],
    "Education": [
        r"\beducation(?:al)?\b",
        r"\bacademic\b",
        r"\bqualification\b",
    ],
    "Skills": [
        r"\btechnical\s+skills?\b",
        r"\bskills?\b",
        r"\bcore\s+competenc(?:ies|y)\b",
    ],
    "Projects": [
        r"\bprojects?\b",
        r"\bacademic\s+projects?\b",
        r"\bpersonal\s+projects?\b",
    ],
    "Experience": [
        r"\bexperience\b",
        r"\bwork\s+experience\b",
        r"\bprofessional\s+experience\b",
        r"\binternship\b",
    ],
    "Certifications": [
        r"\bcertifications?\b",
        r"\bcertificates?\b",
        r"\blicen[cs]es?\b",
    ],
    "Contact Information": [
        r"\b[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}\b",
        r"\b(?:phone|mobile|contact|tel)\b",
        r"\b\+?\d[\d\s\-]{7,14}\d\b",
    ],
}

# ── Action verb bank ────────────────────────────────────────────────────────

ACTION_VERBS = {
    "general": [
        "Developed", "Designed", "Implemented", "Built", "Created",
        "Established", "Managed", "Coordinated", "Led", "Facilitated",
    ],
    "technical": [
        "Engineered", "Architected", "Automated", "Optimized", "Integrated",
        "Deployed", "Debugged", "Refactored", "Configured", "Programmed",
    ],
    "analytical": [
        "Analyzed", "Evaluated", "Researched", "Investigated", "Assessed",
        "Measured", "Interpreted", "Identified", "Forecasted", "Modeled",
    ],
    "leadership": [
        "Spearheaded", "Mentored", "Directed", "Supervised", "Orchestrated",
        "Championed", "Delegated", "Guided", "Inspired", "Motivated",
    ],
}

# ── Weak / generic patterns ─────────────────────────────────────────────────

WEAK_PHRASES = [
    (r"\bresponsible for\b", "Replace 'Responsible for' with an action verb like 'Managed', 'Led', or 'Developed'."),
    (r"\bworked on\b", "Replace 'Worked on' with a specific verb like 'Built', 'Implemented', or 'Designed'."),
    (r"\bhelped with\b", "Replace 'Helped with' with 'Contributed to' or 'Supported' and describe your contribution."),
    (r"\bi am\b", "Avoid first-person pronouns. Write in implied first person: 'Developed…' instead of 'I am developing…'."),
    (r"\bi have\b", "Remove 'I have'. State accomplishments directly: 'Built…' not 'I have built…'."),
    (r"\bduties included\b", "Replace 'Duties included' with specific accomplishments using action verbs."),
    (r"\bhardworking\b", "Remove generic adjectives like 'hardworking'. Instead show evidence through achievements."),
    (r"\bteam player\b", "Replace 'team player' with a concrete teamwork example."),
    (r"\bgood communication skills\b", "Replace with a specific example like 'Presented project demos to 50+ students'."),
    (r"\bvarious\b", "Replace 'various' with specific details."),
    (r"\betc\.?\b", "Remove 'etc.' — be specific about what you did."),
]

# ── Section-specific advice templates ────────────────────────────────────────

SECTION_ADVICE: dict[str, dict] = {
    "Career Objective": {
        "ideal_lines": (2, 4),
        "tips": [
            "Keep it 2–3 sentences — concise and tailored to your target role.",
            "Mention your field of study, key skills, and what you are seeking.",
            "Avoid vague statements like 'seeking a challenging role'.",
        ],
        "template": "Goal-oriented [Your Field] graduate with hands-on experience in [Key Skill 1] and [Key Skill 2], seeking a [Target Role] to contribute to [Value You Bring].",
    },
    "Education": {
        "ideal_lines": (2, 6),
        "tips": [
            "Include degree name, institution, year of graduation, and GPA/CGPA if strong.",
            "List in reverse chronological order (most recent first).",
            "Add relevant coursework if you lack work experience.",
        ],
        "template": "B.Tech in Computer Science — [University Name] (2021–2025) | CGPA: 8.5/10",
    },
    "Skills": {
        "ideal_lines": (3, 8),
        "tips": [
            "Group skills by category: Programming, Web Development, Databases, Tools.",
            "List only skills you can demonstrate — interviewers will test you.",
            "Put your strongest and most relevant skills first.",
        ],
        "template": "Programming: Python, Java, C++ | Web: HTML, CSS, JavaScript, Flask | Databases: MySQL, SQLite | Tools: Git, VS Code",
    },
    "Projects": {
        "ideal_lines": (4, 15),
        "tips": [
            "Include 2–4 projects. Each should have a title, description, tech stack, and your contribution.",
            "Start each bullet with an action verb: Built, Developed, Implemented.",
            "Add a one-line outcome or impact where possible.",
        ],
        "template": "ResumeIQ — AI Resume Analyzer (Python, Flask, JavaScript)\n• Built a web application that extracts text from PDF resumes and provides rule-based career analysis.\n• Implemented file validation, skill detection across 40+ technologies, and responsive UI.",
    },
    "Experience": {
        "ideal_lines": (3, 12),
        "tips": [
            "List company name, your role, and duration.",
            "Describe what you accomplished, not just what you were assigned.",
            "Use quantifiable results: 'Reduced load time by 30%' beats 'improved performance'.",
        ],
        "template": "Software Intern — [Company Name] (Jun 2024 – Aug 2024)\n• Developed REST APIs using Flask, reducing response time by 25%.\n• Wrote unit tests with pytest, achieving 90% code coverage.",
    },
    "Certifications": {
        "ideal_lines": (1, 5),
        "tips": [
            "Include the certification name, issuing organization, and date.",
            "Only include relevant certifications — quality over quantity.",
            "Online course certificates (Coursera, Udemy, NPTEL) count if relevant.",
        ],
        "template": "AWS Cloud Practitioner — Amazon Web Services (Jan 2025)\nPython for Data Science — Coursera / IBM (Sep 2024)",
    },
    "Contact Information": {
        "ideal_lines": (2, 4),
        "tips": [
            "Include: Full Name, Email, Phone, LinkedIn, GitHub (if applicable).",
            "Use a professional email address (avoid nicknames).",
            "Place contact information at the top of your resume.",
        ],
        "template": "John Doe | john.doe@email.com | +91-9876543210 | linkedin.com/in/johndoe | github.com/johndoe",
    },
}

# ── Core analysis function ──────────────────────────────────────────────────


def _validate(resume_text: str) -> str:
    if not isinstance(resume_text, str):
        raise SkillMatcherError("Resume text must be a string.", 400, "invalid_resume_text")
    cleaned = resume_text.strip()
    if len(cleaned) < MIN_RESUME_CHARS:
        raise SkillMatcherError(
            "Resume text is too short. Please upload a valid PDF resume first.",
            400,
            "empty_resume_text",
        )
    if len(cleaned) > MAX_TEXT_CHARS:
        raise SkillMatcherError(
            f"Resume text exceeds the {MAX_TEXT_CHARS:,} character limit.",
            400,
            "resume_text_too_long",
        )
    return cleaned


def _detect_sections(text: str) -> dict[str, dict]:
    """Detect which resume sections are present and extract their approximate content."""
    lowered = text.lower()
    lines = text.split("\n")
    results: dict[str, dict] = {}

    for section_name, patterns in SECTION_PATTERNS.items():
        found = False
        for pat in patterns:
            if re.search(pat, lowered):
                found = True
                break

        # Try to extract content around the section heading
        section_lines: list[str] = []
        if found:
            for i, line in enumerate(lines):
                for pat in patterns:
                    if re.search(pat, line.lower()):
                        # Grab up to 15 lines after the heading
                        end = min(i + 16, len(lines))
                        for j in range(i, end):
                            stripped = lines[j].strip()
                            if stripped:
                                section_lines.append(stripped)
                            # Stop if we hit another section heading
                            if j > i and any(
                                re.search(p, lines[j].lower())
                                for other_name, other_pats in SECTION_PATTERNS.items()
                                if other_name != section_name
                                for p in other_pats
                            ):
                                break
                        break
                if section_lines:
                    break

        results[section_name] = {
            "found": found,
            "line_count": len(section_lines),
            "content_preview": "\n".join(section_lines[:10]) if section_lines else "",
        }

    return results


def _assess_section(section_name: str, section_info: dict) -> dict:
    """Assess a single section and produce status + suggestions."""
    advice = SECTION_ADVICE.get(section_name, {})
    tips = list(advice.get("tips", []))
    min_lines, max_lines = advice.get("ideal_lines", (2, 8))
    template = advice.get("template", "")

    if not section_info["found"]:
        return {
            "section": section_name,
            "status": "missing",
            "status_label": "Missing",
            "summary": f"No '{section_name}' section was detected in your resume.",
            "suggestions": [f"Add a '{section_name}' section to your resume."] + tips,
            "template": template,
            "content_preview": "",
        }

    line_count = section_info["line_count"]
    content = section_info["content_preview"]

    if line_count < min_lines:
        status = "incomplete"
        status_label = "Needs Improvement"
        summary = f"Your '{section_name}' section appears too brief ({line_count} line{'s' if line_count != 1 else ''})."
        suggestions = [f"Expand this section to at least {min_lines} meaningful lines."] + tips
    elif line_count > max_lines + 5:
        status = "verbose"
        status_label = "Too Verbose"
        summary = f"Your '{section_name}' section may be too long ({line_count} lines). Consider trimming."
        suggestions = [f"Keep this section between {min_lines}–{max_lines} lines for maximum impact."] + tips
    else:
        status = "good"
        status_label = "Good"
        summary = f"Your '{section_name}' section looks well-structured."
        suggestions = tips

    return {
        "section": section_name,
        "status": status,
        "status_label": status_label,
        "summary": summary,
        "suggestions": suggestions,
        "template": template,
        "content_preview": content,
    }


def _find_weak_phrases(text: str) -> list[dict]:
    """Identify weak or generic phrases and suggest replacements."""
    findings: list[dict] = []
    lowered = text.lower()
    for pattern, suggestion in WEAK_PHRASES:
        matches = list(re.finditer(pattern, lowered))
        if matches:
            # Get the original-case version from text
            for m in matches[:3]:  # limit to 3 per pattern
                original = text[m.start():m.end()]
                findings.append({
                    "phrase": original,
                    "suggestion": suggestion,
                })
    return findings


def analyze_resume_improvement(resume_text: str) -> dict:
    """Full rule-based resume improvement analysis.

    Returns section assessments, weak-phrase warnings, action verb
    suggestions, an overall checklist, and detected skills.
    """
    cleaned = _validate(resume_text)
    sections = _detect_sections(cleaned)
    assessments = []
    checklist = []

    for section_name in SECTION_PATTERNS:
        info = sections[section_name]
        assessment = _assess_section(section_name, info)
        assessments.append(assessment)

        # Checklist entry
        if assessment["status"] == "good":
            checklist.append({"item": f"{section_name} section", "done": True})
        else:
            checklist.append({"item": f"{section_name} section", "done": False})

    # Weak phrases
    weak_phrases = _find_weak_phrases(cleaned)

    # Skills detected
    skills_detected = detect_skills_in_text(cleaned)

    # Completion score
    total = len(assessments)
    good_count = sum(1 for a in assessments if a["status"] == "good")
    score = round(good_count / total * 100) if total else 0

    # Rule-based ATS & Formatting Quality Checklist (not a real ATS guarantee)
    word_count = len(cleaned.split())
    bullet_count = len(re.findall(r"(?m)^\s*(?:[•\-\*]|\d+\.)\s+", cleaned))
    has_email = bool(re.search(r"\b[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}\b", cleaned))
    has_phone = bool(re.search(r"\b\+?\d[\d\s\-]{7,14}\d\b", cleaned))
    ats_checks = [
        {"check": "Contact Email Present", "passed": has_email, "detail": "Email detected" if has_email else "Add a professional email address."},
        {"check": "Phone Number Present", "passed": has_phone, "detail": "Phone detected" if has_phone else "Add a reachable phone number."},
        {"check": "Standard Section Headings", "passed": good_count >= 3, "detail": f"{good_count} of {total} sections well-structured."},
        {"check": "Readable Word Count (150–900 words)", "passed": 150 <= word_count <= 900, "detail": f"Detected {word_count} words."},
        {"check": "Action-Oriented Bullet Points", "passed": bullet_count >= 2, "detail": f"Detected {bullet_count} bullet points."},
        {"check": "Technical Keyword Coverage", "passed": len(skills_detected["skills"]) >= 3, "detail": f"{len(skills_detected['skills'])} recognizable skills found."},
    ]

    return {
        "method": "Rule-Based Resume Analysis (No AI)",
        "disclaimer": (
            "These suggestions are generated by local rule-based logic, not by AI. "
            "ATS checks are a basic local structural estimate and not a guarantee of ATS acceptance. "
            "No qualifications, experience, or skills have been invented."
        ),
        "completion_score": score,
        "sections": assessments,
        "checklist": checklist,
        "ats_checks": ats_checks,
        "weak_phrases": weak_phrases,
        "action_verbs": ACTION_VERBS,
        "skills_detected": skills_detected["skills"],
    }


def improve_section(resume_text: str, section_name: str) -> dict:
    """Provide an improved version for a specific resume section.

    Returns original content and a rule-based suggested rewrite.
    """
    cleaned = _validate(resume_text)
    sections = _detect_sections(cleaned)

    if section_name not in SECTION_PATTERNS:
        raise SkillMatcherError(
            f"Unknown section: '{section_name}'. Valid sections: {', '.join(SECTION_PATTERNS.keys())}",
            400,
            "invalid_section",
        )

    info = sections[section_name]
    advice = SECTION_ADVICE.get(section_name, {})
    template = advice.get("template", "")
    tips = advice.get("tips", [])

    original = info["content_preview"] if info["found"] else ""

    # Build a rule-based suggestion
    if not info["found"]:
        suggested = template
        note = f"Your resume does not appear to have a '{section_name}' section. Here is a template to get started."
    else:
        # Clean up weak phrases in original
        suggested = original
        for pattern, _ in WEAK_PHRASES:
            suggested = re.sub(pattern, "", suggested, flags=re.IGNORECASE)
        suggested = re.sub(r"  +", " ", suggested).strip()

        if suggested == original:
            note = f"Your '{section_name}' section looks reasonable. Review the tips below for further refinement."
        else:
            note = f"Weak phrases have been removed. Review and add specific details to strengthen this section."

    return {
        "method": "Rule-Based Section Improvement (No AI)",
        "section": section_name,
        "original": original,
        "suggested": suggested if suggested else template,
        "note": note,
        "tips": list(tips),
        "template": template,
    }

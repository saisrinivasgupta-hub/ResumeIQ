"""Rule-based Skills Gap Analysis and Job Description Matching service."""

import re

MAX_TEXT_CHARS = 25000
MIN_RESUME_CHARS = 20
MIN_JD_CHARS = 20

SKILL_CATEGORIES = [
    "Programming",
    "Web Development",
    "Database",
    "AI/ML",
    "Tools",
]

# Canonical skill -> { category, patterns, learning_topic }
SKILL_DICTIONARY: dict[str, dict] = {
    # Programming
    "Python": {
        "category": "Programming",
        "patterns": [r"\bpython\b"],
        "learning_topic": "Python syntax, data structures, functions, OOP, and virtual environments",
    },
    "Java": {
        "category": "Programming",
        "patterns": [r"\bjava\b"],
        "learning_topic": "Core Java, OOP principles, collections framework, and exception handling",
    },
    "C": {
        "category": "Programming",
        "patterns": [r"(?<![A-Za-z0-9_+])c(?![A-Za-z0-9_+#])"],
        "learning_topic": "C fundamentals, pointers, memory management, and modular programming",
    },
    "C++": {
        "category": "Programming",
        "patterns": [r"(?<![A-Za-z0-9_])c\+\+(?![A-Za-z0-9_])", r"\bcpp\b"],
        "learning_topic": "C++ STL, object-oriented programming, and algorithmic problem solving",
    },
    "JavaScript": {
        "category": "Programming",
        "patterns": [r"\bjavascript\b", r"\bjs\b"],
        "learning_topic": "Modern ES6+ JavaScript, DOM manipulation, async/await, and Fetch API",
    },
    "TypeScript": {
        "category": "Programming",
        "patterns": [r"\btypescript\b"],
        "learning_topic": "TypeScript static types, interfaces, and type-safe frontend/backend code",
    },
    "SQL": {
        "category": "Programming",
        "patterns": [r"\bsql\b"],
        "learning_topic": "SELECT queries, JOINs, aggregations, indexing, and schema normalization",
    },
    "Data Structures": {
        "category": "Programming",
        "patterns": [r"\bdata structures\b", r"\bdsa\b"],
        "learning_topic": "Arrays, linked lists, stacks, queues, trees, hash maps, and graphs",
    },
    "Algorithms": {
        "category": "Programming",
        "patterns": [r"\balgorithms\b"],
        "learning_topic": "Sorting, searching, recursion, dynamic programming, and complexity analysis",
    },
    # Web Development
    "HTML": {
        "category": "Web Development",
        "patterns": [r"\bhtml5?\b"],
        "learning_topic": "Semantic HTML5 elements, forms, and accessible document structure",
    },
    "CSS": {
        "category": "Web Development",
        "patterns": [r"\bcss3?\b"],
        "learning_topic": "CSS Flexbox, Grid, custom properties, and responsive media queries",
    },
    "React": {
        "category": "Web Development",
        "patterns": [r"\breact(?:\.js|js)?\b"],
        "learning_topic": "React components, props, state hooks, and client-side routing",
    },
    "Node.js": {
        "category": "Web Development",
        "patterns": [r"\bnode\.?js\b"],
        "learning_topic": "Node.js event loop, Express routing, and server-side JavaScript",
    },
    "Express": {
        "category": "Web Development",
        "patterns": [r"\bexpress(?:\.js)?\b"],
        "learning_topic": "Express middleware, RESTful routing, and request validation",
    },
    "Flask": {
        "category": "Web Development",
        "patterns": [r"\bflask\b"],
        "learning_topic": "Flask blueprints, routing, request handling, and JSON APIs",
    },
    "Django": {
        "category": "Web Development",
        "patterns": [r"\bdjango\b"],
        "learning_topic": "Django ORM, views, templates, and REST framework fundamentals",
    },
    "FastAPI": {
        "category": "Web Development",
        "patterns": [r"\bfastapi\b"],
        "learning_topic": "FastAPI async endpoints, Pydantic schemas, and OpenAPI docs",
    },
    "Spring Boot": {
        "category": "Web Development",
        "patterns": [r"\bspring\s*boot\b", r"\bspring\b"],
        "learning_topic": "Spring Boot REST controllers, dependency injection, and JPA",
    },
    "REST APIs": {
        "category": "Web Development",
        "patterns": [r"\brest\s*apis?\b", r"\brestful\b"],
        "learning_topic": "HTTP methods, status codes, JSON contracts, and endpoint design",
    },
    "Responsive Design": {
        "category": "Web Development",
        "patterns": [r"\bresponsive\s+(?:web\s+)?design\b", r"\bresponsive\s+layout\b"],
        "learning_topic": "Mobile-first layouts, breakpoints, and fluid CSS grids",
    },
    # Database
    "SQLite": {
        "category": "Database",
        "patterns": [r"\bsqlite3?\b"],
        "learning_topic": "Lightweight relational schemas, SQLite queries, and Python sqlite3",
    },
    "MySQL": {
        "category": "Database",
        "patterns": [r"\bmysql\b"],
        "learning_topic": "MySQL tables, foreign keys, joins, and query optimization",
    },
    "PostgreSQL": {
        "category": "Database",
        "patterns": [r"\bpostgres(?:ql)?\b"],
        "learning_topic": "PostgreSQL schemas, indexing, constraints, and transactions",
    },
    "MongoDB": {
        "category": "Database",
        "patterns": [r"\bmongodb\b"],
        "learning_topic": "NoSQL document modeling, CRUD operations, and aggregation pipelines",
    },
    "DBMS": {
        "category": "Database",
        "patterns": [r"\bdbms\b", r"\bdatabase management\b"],
        "learning_topic": "Relational algebra, normalization, ACID properties, and transactions",
    },
    # AI/ML
    "Machine Learning": {
        "category": "AI/ML",
        "patterns": [r"\bmachine\s+learning\b", r"\bml\b"],
        "learning_topic": "Supervised/unsupervised learning, train-test splits, and evaluation metrics",
    },
    "Deep Learning": {
        "category": "AI/ML",
        "patterns": [r"\bdeep\s+learning\b", r"\bneural\s+networks?\b"],
        "learning_topic": "Backpropagation, CNNs/RNNs, and training regularization",
    },
    "Pandas": {
        "category": "AI/ML",
        "patterns": [r"\bpandas\b"],
        "learning_topic": "DataFrames, data cleaning, grouping, and merging tabular datasets",
    },
    "NumPy": {
        "category": "AI/ML",
        "patterns": [r"\bnumpy\b"],
        "learning_topic": "Vectorized arrays, broadcasting, and numerical operations",
    },
    "Scikit-learn": {
        "category": "AI/ML",
        "patterns": [r"\bscikit-?learn\b", r"\bsklearn\b"],
        "learning_topic": "Regression, classification pipelines, cross-validation, and preprocessing",
    },
    "TensorFlow": {
        "category": "AI/ML",
        "patterns": [r"\btensorflow\b", r"\bkeras\b"],
        "learning_topic": "Building and training neural network models with TensorFlow/Keras",
    },
    "PyTorch": {
        "category": "AI/ML",
        "patterns": [r"\bpytorch\b"],
        "learning_topic": "Tensors, autograd, DataLoaders, and custom PyTorch training loops",
    },
    "Statistics": {
        "category": "AI/ML",
        "patterns": [r"\bstatistics\b", r"\bprobability\b"],
        "learning_topic": "Descriptive statistics, distributions, hypothesis testing, and correlation",
    },
    "Data Visualization": {
        "category": "AI/ML",
        "patterns": [r"\bdata\s+visualization\b", r"\bmatplotlib\b", r"\bseaborn\b"],
        "learning_topic": "Creating clear charts with Matplotlib, Seaborn, or BI dashboards",
    },
    "NLP": {
        "category": "AI/ML",
        "patterns": [r"\bnlp\b", r"\bnatural\s+language\s+processing\b"],
        "learning_topic": "Tokenization, TF-IDF, text classification, and embeddings",
    },
    # Tools
    "Git": {
        "category": "Tools",
        "patterns": [r"\bgit\b"],
        "learning_topic": "Branching, committing, merging, and resolving merge conflicts",
    },
    "GitHub": {
        "category": "Tools",
        "patterns": [r"\bgithub\b"],
        "learning_topic": "Pull requests, issue tracking, and collaborative code reviews",
    },
    "Docker": {
        "category": "Tools",
        "patterns": [r"\bdocker\b"],
        "learning_topic": "Dockerfiles, container images, and local environment reproducibility",
    },
    "Linux": {
        "category": "Tools",
        "patterns": [r"\blinux\b", r"\bbash\b"],
        "learning_topic": "Command-line navigation, permissions, processes, and shell basics",
    },
    "Excel": {
        "category": "Tools",
        "patterns": [r"\bexcel\b", r"\bspreadsheets?\b"],
        "learning_topic": "Pivot tables, VLOOKUP/XLOOKUP, and data cleaning in Excel",
    },
    "Power BI": {
        "category": "Tools",
        "patterns": [r"\bpower\s*bi\b"],
        "learning_topic": "Data modeling, DAX basics, and interactive Power BI dashboards",
    },
    "Tableau": {
        "category": "Tools",
        "patterns": [r"\btableau\b"],
        "learning_topic": "Calculated fields, visual storytelling, and Tableau dashboards",
    },
    "Unit Testing": {
        "category": "Tools",
        "patterns": [r"\bunit\s+testing\b", r"\bpytest\b", r"\bjunit\b"],
        "learning_topic": "Writing automated unit tests and edge-case assertions",
    },
    "Jupyter Notebook": {
        "category": "Tools",
        "patterns": [r"\bjupyter\b"],
        "learning_topic": "Interactive data exploration and reproducible notebooks",
    },
}

ROLE_PROFILES: dict[str, dict] = {
    "Python Developer": {
        "description": "Backend and scripting development using Python, web frameworks, databases, and testing.",
        "required_skills": ["Python", "Flask", "Django", "REST APIs", "SQL", "SQLite", "PostgreSQL", "Git", "GitHub", "Unit Testing"],
    },
    "Java Developer": {
        "description": "Object-oriented backend engineering with Java, Spring Boot, relational databases, and Git.",
        "required_skills": ["Java", "Spring Boot", "REST APIs", "SQL", "MySQL", "PostgreSQL", "DBMS", "Git", "GitHub", "Unit Testing"],
    },
    "Web Developer": {
        "description": "Frontend and full-stack web development using HTML, CSS, JavaScript, and modern frameworks.",
        "required_skills": ["HTML", "CSS", "JavaScript", "TypeScript", "React", "Node.js", "REST APIs", "Responsive Design", "SQL", "Git"],
    },
    "Frontend Developer": {
        "description": "Building responsive, accessible browser interfaces with HTML, CSS, JavaScript, and component frameworks.",
        "required_skills": ["HTML", "CSS", "JavaScript", "TypeScript", "React", "Responsive Design", "Git", "GitHub"],
    },
    "Backend Developer": {
        "description": "Server-side API development, database integration, and scalable service architecture.",
        "required_skills": ["Python", "Java", "Node.js", "REST APIs", "SQL", "PostgreSQL", "MySQL", "Docker", "Git", "Unit Testing"],
    },
    "Data Analyst": {
        "description": "Data cleaning, SQL querying, statistical analysis, and visual reporting.",
        "required_skills": ["Python", "SQL", "Pandas", "NumPy", "Statistics", "Data Visualization", "Excel", "Power BI", "Tableau", "MySQL"],
    },
    "AI/ML Intern": {
        "description": "Foundational machine learning, Python data stack, statistics, and reproducible experimentation.",
        "required_skills": ["Python", "Machine Learning", "Pandas", "NumPy", "Scikit-learn", "Statistics", "Data Visualization", "Jupyter Notebook", "SQL", "Git"],
    },
    "Machine Learning Intern": {
        "description": "Applying ML algorithms, Python data libraries, and deep learning frameworks in supervised/unsupervised experiments.",
        "required_skills": ["Python", "Machine Learning", "Deep Learning", "TensorFlow", "PyTorch", "Scikit-learn", "Pandas", "NumPy", "Statistics", "Jupyter Notebook"],
    },
    "AI Intern": {
        "description": "AI research assistance, NLP, model experimentation, and Python-based data pipelines.",
        "required_skills": ["Python", "Machine Learning", "NLP", "Deep Learning", "TensorFlow", "PyTorch", "Pandas", "NumPy", "Jupyter Notebook", "Git"],
    },
    "Software Engineer Intern": {
        "description": "Full software development lifecycle: design, code, test, and iterate using industry tools.",
        "required_skills": ["Python", "Java", "Data Structures", "Algorithms", "SQL", "Git", "GitHub", "Unit Testing", "Linux", "REST APIs"],
    },
    "Software Developer Intern": {
        "description": "Core CS fundamentals, programming, web/API basics, databases, and version control.",
        "required_skills": ["Python", "Java", "Data Structures", "Algorithms", "HTML", "CSS", "JavaScript", "SQL", "Git", "GitHub"],
    },
}

# Profiles used specifically for the job recommendation feature (all 9 target roles)
JOB_RECOMMENDATION_PROFILES: dict[str, dict] = {k: v for k, v in ROLE_PROFILES.items()}

DOMAIN_KEYWORDS = [
    "backend", "frontend", "full-stack", "api", "database", "testing", "debugging",
    "deployment", "automation", "analytics", "dashboard", "agile", "oop",
    "object-oriented", "cloud", "security", "documentation", "problem-solving",
]


class SkillMatcherError(Exception):
    """Raised when inputs for skills gap or job matching are invalid."""

    def __init__(self, message: str, status_code: int = 400, code: str = "validation_error") -> None:
        super().__init__(message)
        self.message = message
        self.status_code = status_code
        self.code = code


def detect_skills_in_text(text: str) -> dict:
    """Detect canonical skills from SKILL_DICTIONARY in text, grouped by category."""
    lowered = text.lower()
    found_flat: list[str] = []
    by_category: dict[str, list[str]] = {cat: [] for cat in SKILL_CATEGORIES}

    for skill_name, meta in SKILL_DICTIONARY.items():
        if any(re.search(pattern, lowered) for pattern in meta["patterns"]):
            found_flat.append(skill_name)
            by_category[meta["category"]].append(skill_name)

    return {
        "skills": found_flat,
        "by_category": by_category,
    }


def _validate_resume_text(resume_text: str) -> str:
    if not isinstance(resume_text, str):
        raise SkillMatcherError("Resume text must be a string.", 400, "invalid_resume_text")
    cleaned = resume_text.strip()
    if len(cleaned) < MIN_RESUME_CHARS:
        raise SkillMatcherError(
            "Extracted resume text is too short or missing. Please upload a valid PDF resume first.",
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


def _parse_custom_skills(custom_role_title: str, custom_skills_raw: str) -> list[str]:
    """Resolve custom required skills against dictionary or preserve explicit comma-separated items."""
    detected_from_input = detect_skills_in_text(f"{custom_role_title} {custom_skills_raw}")["skills"]
    explicit_tokens = [
        token.strip()
        for token in re.split(r"[,;\n]+", custom_skills_raw or "")
        if token.strip()
    ]

    # Map known tokens to canonical names, keep unknown explicit tokens cleanly
    canonical_lower_map = {name.lower(): name for name in SKILL_DICTIONARY}
    combined: list[str] = []
    seen_lower: set[str] = set()

    for skill in detected_from_input:
        if skill.lower() not in seen_lower:
            combined.append(skill)
            seen_lower.add(skill.lower())

    for token in explicit_tokens:
        canon = canonical_lower_map.get(token.lower(), token)
        if canon.lower() not in seen_lower:
            combined.append(canon)
            seen_lower.add(canon.lower())

    return combined


def get_available_roles() -> list[dict]:
    """Return preset role names and descriptions for frontend dropdowns."""
    return [
        {
            "name": name,
            "description": info["description"],
            "required_skill_count": len(info["required_skills"]),
        }
        for name, info in ROLE_PROFILES.items()
    ]


def analyze_skills_gap(
    resume_text: str,
    target_role: str,
    custom_role_title: str = "",
    custom_skills: str = "",
) -> dict:
    """Compare skills detected in resume text against a preset or custom job role."""
    cleaned_resume = _validate_resume_text(resume_text)
    role_name = (target_role or "").strip()

    if not role_name:
        raise SkillMatcherError("Please select a target job role.", 400, "missing_role")

    if role_name == "Custom Job Role":
        display_role = (custom_role_title or "").strip()
        if not display_role:
            raise SkillMatcherError(
                "Please enter a custom job role title.",
                400,
                "missing_custom_role",
            )
        required_skills = _parse_custom_skills(display_role, custom_skills or "")
        if not required_skills:
            raise SkillMatcherError(
                "Please enter at least one required skill (comma-separated) for your custom job role.",
                400,
                "missing_custom_skills",
            )
        role_description = "Custom target role defined by you."
    elif role_name in ROLE_PROFILES:
        display_role = role_name
        required_skills = list(ROLE_PROFILES[role_name]["required_skills"])
        role_description = ROLE_PROFILES[role_name]["description"]
    else:
        raise SkillMatcherError(f"Unsupported target role: '{role_name}'.", 400, "invalid_role")

    resume_detected = detect_skills_in_text(cleaned_resume)
    resume_lower_set = {s.lower() for s in resume_detected["skills"]}
    cleaned_resume_lower = cleaned_resume.lower()

    relevant_skills: list[str] = []
    missing_skills: list[str] = []

    for req in required_skills:
        if req in SKILL_DICTIONARY:
            is_present = req.lower() in resume_lower_set
        else:
            # Custom skill not in dictionary: check whole-term match in resume text
            is_present = bool(re.search(rf"(?<!\w){re.escape(req.lower())}(?!\w)", cleaned_resume_lower))

        if is_present:
            relevant_skills.append(req)
        else:
            missing_skills.append(req)

    # Category breakdown across the 5 standard categories
    category_breakdown = []
    for cat in SKILL_CATEGORIES:
        req_in_cat = [
            s for s in required_skills
            if SKILL_DICTIONARY.get(s, {}).get("category", "Tools") == cat
        ]
        found_in_cat = resume_detected["by_category"][cat]
        matched_in_cat = [s for s in req_in_cat if s in relevant_skills]
        missing_in_cat = [s for s in req_in_cat if s in missing_skills]
        category_breakdown.append(
            {
                "category": cat,
                "found_in_resume": found_in_cat,
                "required_for_role": req_in_cat,
                "matched": matched_in_cat,
                "missing": missing_in_cat,
            }
        )

    learning_topics = []
    for skill in missing_skills:
        meta = SKILL_DICTIONARY.get(skill)
        learning_topics.append(
            {
                "skill": skill,
                "category": meta["category"] if meta else "Custom Requirement",
                "topic": meta["learning_topic"]
                if meta
                else f"Core fundamentals, hands-on practice, and a mini project using {skill}",
            }
        )

    coverage_pct = round((len(relevant_skills) / len(required_skills)) * 100) if required_skills else 0

    return {
        "method": "Rule-Based Skill Dictionary Matching (No AI)",
        "target_role": display_role,
        "role_description": role_description,
        "required_skills_count": len(required_skills),
        "skills_found_in_resume": resume_detected["skills"],
        "skills_by_category": resume_detected["by_category"],
        "relevant_skills_detected": relevant_skills,
        "skills_not_detected": missing_skills,
        "category_breakdown": category_breakdown,
        "suggested_learning_topics": learning_topics,
        "coverage_percentage": coverage_pct,
        "summary": (
            f"Detected {len(relevant_skills)} of {len(required_skills)} required skills "
            f"({coverage_pct}%) for {display_role} based on rule-based keyword matching against your extracted resume text."
        ),
    }


def match_job_description(
    resume_text: str,
    job_description: str,
    job_title: str = "",
) -> dict:
    """Compare extracted resume text against a pasted job description using transparent rules."""
    cleaned_resume = _validate_resume_text(resume_text)

    if not isinstance(job_description, str) or not job_description.strip():
        raise SkillMatcherError("Please paste a job description before matching.", 400, "empty_job_description")

    cleaned_jd = job_description.strip()
    if len(cleaned_jd) < MIN_JD_CHARS:
        raise SkillMatcherError(
            "Job description is too short to analyze. Please paste a fuller job description.",
            400,
            "short_job_description",
        )
    if len(cleaned_jd) > MAX_TEXT_CHARS:
        raise SkillMatcherError(
            f"Job description exceeds the {MAX_TEXT_CHARS:,} character limit.",
            400,
            "jd_too_long",
        )

    display_title = (job_title or "").strip() or "Target Role"
    resume_detected = detect_skills_in_text(cleaned_resume)
    jd_detected = detect_skills_in_text(cleaned_jd)

    resume_skill_set = set(resume_detected["skills"])
    jd_skills = jd_detected["skills"]

    matching_skills = [s for s in jd_skills if s in resume_skill_set]
    missing_skills = [s for s in jd_skills if s not in resume_skill_set]

    # Domain keywords present in JD
    jd_lower = cleaned_jd.lower()
    resume_lower = cleaned_resume.lower()
    jd_keywords = [kw for kw in DOMAIN_KEYWORDS if re.search(rf"\b{re.escape(kw)}\b", jd_lower)]
    matched_keywords = [kw for kw in jd_keywords if re.search(rf"\b{re.escape(kw)}\b", resume_lower)]
    missing_keywords = [kw for kw in jd_keywords if kw not in matched_keywords]

    if not jd_skills:
        return {
            "method": "Rule-Based Skill & Keyword Matching (No AI)",
            "job_title": display_title,
            "has_recognizable_skills": False,
            "match_percentage": None,
            "matching_skills": [],
            "missing_skills": [],
            "required_skills_detected": [],
            "relevant_keywords": {
                "matched": matched_keywords,
                "missing": missing_keywords,
            },
            "methodology": (
                "Match percentage = (Matching Skills ÷ Detected Required Skills in Job Description) × 100. "
                "Because no recognizable technical skills from ResumeIQ's skill dictionary were detected in "
                "this job description, no percentage is calculated."
            ),
            "skills_coverage_summary": (
                "No recognizable technical skills were detected in the pasted job description. "
                "Try pasting the technical requirements or skills section of the posting."
            ),
            "suggestions": [
                "Paste the full 'Requirements' or 'Qualifications' section from the job posting so technical skills can be detected.",
                "Ensure skill names (such as Python, SQL, HTML, CSS, Git, or Flask) appear in the job description text.",
            ],
        }

    match_pct = round((len(matching_skills) / len(jd_skills)) * 100)

    suggestions = []
    if missing_skills:
        missing_preview = ", ".join(missing_skills[:5])
        suggestions.append(
            f"If you already have experience with {missing_preview}, make sure those exact terms appear clearly in your Skills or Projects sections."
        )
        suggestions.append(
            f"For skills you haven't learned yet ({missing_preview}), consider building a small practice project or coursework before applying."
        )
    else:
        suggestions.append(
            "All detected technical skills from the job description already appear in your resume. Review bullet points to highlight measurable project outcomes."
        )

    if missing_keywords:
        suggestions.append(
            f"Relevant role keywords in the posting ({', '.join(missing_keywords[:4])}) were not detected in your resume—incorporate them only where truthful to your work."
        )

    return {
        "method": "Rule-Based Skill & Keyword Matching (No AI)",
        "job_title": display_title,
        "has_recognizable_skills": True,
        "match_percentage": match_pct,
        "matching_skills": matching_skills,
        "missing_skills": missing_skills,
        "required_skills_detected": jd_skills,
        "relevant_keywords": {
            "matched": matched_keywords,
            "missing": missing_keywords,
        },
        "methodology": (
            f"Rule-based formula: ({len(matching_skills)} matching skills ÷ "
            f"{len(jd_skills)} detected required skills) × 100 = {match_pct}%."
        ),
        "skills_coverage_summary": (
            f"Your resume matched {len(matching_skills)} out of {len(jd_skills)} recognizable "
            f"technical skills found in the job description for {display_title}."
        ),
        "suggestions": suggestions,
    }


# ---------------------------------------------------------------------------
# Phase 7 — Job Role Recommendations
# ---------------------------------------------------------------------------

JOB_RECOMMENDATION_PROFILES: dict[str, dict] = {k: v for k, v in ROLE_PROFILES.items()}


def get_job_recommendations(resume_text: str) -> dict:
    """Return rule-based job role recommendations derived from the resume's detected skills.

    For every role in JOB_RECOMMENDATION_PROFILES the function computes a match
    score (0-100) = matched_required / total_required * 100 and returns all
    roles sorted by score descending.  Results are always labelled as
    rule-based estimates -- not AI, not guaranteed job matches.
    """
    cleaned_resume = _validate_resume_text(resume_text)
    detected = detect_skills_in_text(cleaned_resume)
    resume_skill_set: set[str] = {s.lower() for s in detected["skills"]}

    recommendations: list[dict] = []

    for role_name, profile in JOB_RECOMMENDATION_PROFILES.items():
        required: list[str] = list(profile["required_skills"])
        if not required:
            continue

        matched: list[str] = []
        missing: list[str] = []

        for skill in required:
            if skill in SKILL_DICTIONARY:
                if skill.lower() in resume_skill_set:
                    matched.append(skill)
                else:
                    missing.append(skill)
            else:
                # Fallback: whole-word match in resume text
                if re.search(rf"(?<!\w){re.escape(skill.lower())}(?!\w)", cleaned_resume.lower()):
                    matched.append(skill)
                else:
                    missing.append(skill)

        match_score = round(len(matched) / len(required) * 100)

        # Build plain-language "why it matches" sentences from matched skills
        why_it_matches: list[str] = []
        for skill in matched[:5]:  # top 5 to keep card concise
            meta = SKILL_DICTIONARY.get(skill)
            cat = meta["category"] if meta else "skill"
            why_it_matches.append(f"{skill} ({cat})")

        # Learning suggestions for missing skills
        learning_suggestions: list[dict] = []
        for skill in missing:
            meta = SKILL_DICTIONARY.get(skill)
            if meta:
                learning_suggestions.append(
                    {
                        "skill": skill,
                        "category": meta["category"],
                        "topic": meta["learning_topic"],
                    }
                )
            else:
                learning_suggestions.append(
                    {
                        "skill": skill,
                        "category": "General",
                        "topic": f"Core fundamentals and a hands-on project using {skill}",
                    }
                )

        recommendations.append(
            {
                "title": role_name,
                "description": profile["description"],
                "match_score": match_score,
                "matched_skills": matched,
                "missing_skills": missing,
                "required_skills": required,
                "why_it_matches": why_it_matches,
                "learning_suggestions": learning_suggestions,
            }
        )

    # Sort by score descending, then alphabetically for ties
    recommendations.sort(key=lambda r: (-r["match_score"], r["title"]))

    return {
        "method": "Rule-Based Skill Keyword Matching (No AI)",
        "disclaimer": (
            "These are rule-based recommendations derived from skills detected in your "
            "uploaded resume. They are not guaranteed job matches and do not represent "
            "real job offers. Always verify role requirements on official job portals."
        ),
        "skills_detected_in_resume": detected["skills"],
        "recommendations": recommendations,
    }

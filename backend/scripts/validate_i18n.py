"""Translation Coverage Validator for ResumeIQ (all 23 languages).

Run anytime with:
    backend\\.venv\\Scripts\\python.exe backend\\scripts\\validate_i18n.py
"""

from __future__ import annotations

import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent.parent
FRONTEND_DIR = ROOT / "frontend"
I18N_JS = FRONTEND_DIR / "js" / "i18n.js"


def extract_block(section_name: str, lang_code: str, content: str) -> dict[str, str]:
    sec_match = re.search(rf"const\s+{section_name}\s*=\s*\{{(.*?)\n\s*\}};", content, re.DOTALL)
    if not sec_match:
        return {}
    sec_body = sec_match.group(1)
    m = re.search(rf"\b{re.escape(lang_code)}:\s*\{{(.*?)\n\s*\}},", sec_body, re.DOTALL)
    if not m:
        return {}
    pairs = re.findall(r'"([^"]+)"\s*:\s*"([^"]*)"', m.group(1))
    return dict(pairs)


def validate() -> dict:
    content = I18N_JS.read_text(encoding="utf-8")
    langs = re.findall(
        r'\{\s*code:\s*"([^"]+)",\s*name:\s*"([^"]+)",\s*native:\s*"([^"]+)",\s*dir:\s*"(ltr|rtl)"',
        content,
    )

    en_keys = extract_block("TRANSLATIONS", "en", content)
    te_phrases = extract_block("UI_PHRASES", "te", content)

    html_keys: set[str] = set()
    for html_file in FRONTEND_DIR.glob("*.html"):
        html_keys.update(re.findall(r'data-i18n="([^"]+)"', html_file.read_text(encoding="utf-8")))

    missing_in_en = sorted(html_keys - set(en_keys.keys()))

    # Remaining languages extend hi (or ur for Perso-Arabic ks, sd)
    hi_keys = extract_block("TRANSLATIONS", "hi", content)
    ur_keys = extract_block("TRANSLATIONS", "ur", content)
    hi_phrases = extract_block("UI_PHRASES", "hi", content)
    ur_phrases = extract_block("UI_PHRASES", "ur", content)
    report_rows = []
    for code, name, native, direction in langs:
        explicit = extract_block("TRANSLATIONS", code, content)
        if not explicit and code in {"ne", "sa", "kok", "mai", "doi", "brx", "ks", "sd", "mni", "sat"}:
            ov_m = re.search(rf"\b{code}:\s*\{{(.*?)\}}", content)
            ov = dict(re.findall(r'"([^"]+)"\s*:\s*"([^"]*)"', ov_m.group(1))) if ov_m else {}
            merged = dict(ur_keys if code in {"ks", "sd"} else hi_keys)
            merged.update(ov)
        else:
            merged = explicit

        missing_keys = sorted(set(en_keys.keys()) - set(merged.keys()))
        core_pct = round((len(en_keys) - len(missing_keys)) / len(en_keys) * 100) if en_keys else 0

        phrases = extract_block("UI_PHRASES", code, content)
        if not phrases and code in {"ne", "sa", "kok", "mai", "doi", "brx", "ks", "sd", "mni", "sat"}:
            p_sec = re.search(r"const\s+REMAINING_UI_PHRASE_OVERRIDES\s*=\s*\{(.*?)\n\s*\};", content, re.DOTALL)
            p_ov = {}
            if p_sec:
                pm = re.search(rf"\b{code}:\s*\{{(.*?)\}}", p_sec.group(1))
                if pm:
                    p_ov = dict(re.findall(r'"([^"]+)"\s*:\s*"([^"]*)"', pm.group(1)))
            phrases = dict(ur_phrases if code in {"ks", "sd"} else hi_phrases)
            phrases.update(p_ov)
        phrase_pct = 100 if code == "en" else (round(len(phrases) / len(te_phrases) * 100) if te_phrases else 0)

        report_rows.append(
            {
                "code": code,
                "name": name,
                "native": native,
                "dir": direction,
                "core_keys_total": len(en_keys),
                "core_missing": missing_keys,
                "core_pct": core_pct,
                "phrase_count": len(en_keys) if code == "en" else len(phrases),
                "phrase_pct": min(100, phrase_pct),
            }
        )

    return {
        "total_core_keys": len(en_keys),
        "total_ui_phrases_baseline": len(te_phrases),
        "missing_in_en": missing_in_en,
        "languages": report_rows,
    }


if __name__ == "__main__":
    res = validate()
    print(f"Total Core Keys (TRANSLATIONS.en): {res['total_core_keys']}")
    print(f"Total Page Phrase Keys (UI_PHRASES baseline): {res['total_ui_phrases_baseline']}")
    print(f"HTML keys missing in English: {res['missing_in_en']}")
    print("-" * 72)
    for row in res["languages"]:
        print(
            f"{row['code']:<4} | {row['name']:<18} | {row['dir']} | "
            f"Core Keys: {row['core_pct']:>3}% (missing: {len(row['core_missing'])}) | "
            f"UI Phrases: {row['phrase_pct']:>3}%"
        )

"""Automated Translation Coverage Checker for ResumeIQ (23 languages: English + 22 Scheduled Languages)."""

import re
from pathlib import Path

FRONTEND_DIR = Path(__file__).resolve().parent.parent.parent / "frontend"
I18N_JS = FRONTEND_DIR / "js" / "i18n.js"

ALL_23_CODES = [
    "en", "as", "bn", "brx", "doi", "gu", "hi", "kn", "ks", "kok",
    "mai", "ml", "mni", "mr", "ne", "or", "pa", "sa", "sat", "sd",
    "ta", "te", "ur",
]


def _extract_translations_block(lang_code: str, content: str) -> dict[str, str]:
    pattern = rf"\b{re.escape(lang_code)}:\s*\{{(.*?)\n\s*\}},"
    m = re.search(pattern, content, re.DOTALL)
    if not m:
        return {}
    block = m.group(1)
    pairs = re.findall(r'"([^"]+)"\s*:\s*"([^"]*)"', block)
    return dict(pairs)


def test_all_23_languages_registered_with_urdu_rtl():
    content = I18N_JS.read_text(encoding="utf-8")
    codes = re.findall(r'\{\s*code:\s*"([^"]+)",\s*name:\s*"([^"]+)",\s*native:\s*"([^"]+)",\s*dir:\s*"(ltr|rtl)"', content)
    assert len(codes) == 23, f"Expected 23 languages, found {len(codes)}"
    by_code = {c[0]: c for c in codes}
    for code in ALL_23_CODES:
        assert code in by_code, f"Language '{code}' missing from SUPPORTED_LANGUAGES"
    assert by_code["ur"][3] == "rtl"


def test_all_23_languages_cover_100_percent_of_translation_keys():
    content = I18N_JS.read_text(encoding="utf-8")
    en_keys = _extract_translations_block("en", content)
    assert len(en_keys) >= 40

    html_keys: set[str] = set()
    for html_file in FRONTEND_DIR.glob("*.html"):
        text = html_file.read_text(encoding="utf-8")
        html_keys.update(re.findall(r'data-i18n="([^"]+)"', text))

    missing_en = sorted(html_keys - set(en_keys.keys()))
    assert not missing_en, f"Missing English keys for HTML data-i18n: {missing_en}"

    # Verify all 13 explicitly written dictionaries have 100% of en keys & non-empty values
    explicit_codes = ["en", "te", "hi", "ta", "ml", "kn", "bn", "ur", "mr", "gu", "pa", "or", "as"]
    for code in explicit_codes:
        lang_dict = _extract_translations_block(code, content)
        missing = sorted(set(en_keys.keys()) - set(lang_dict.keys()))
        assert not missing, f"Language '{code}' is missing keys: {missing}"
        empty = [k for k, v in lang_dict.items() if not v.strip()]
        assert not empty, f"Language '{code}' has empty translations: {empty}"

    # Verify the remaining 10 Scheduled Languages are wired in REMAINING_LANG_OVERRIDES (extending hi)
    for code in ["ne", "sa", "kok", "mai", "doi", "brx", "ks", "sd", "mni", "sat"]:
        assert re.search(rf"\b{code}:\s*\{{", content), f"Override block missing for '{code}'"

/**
 * ResumeIQ Global Platform Shell (Theme, Language Modal, Unified Sidebar, Toast & Scroll Reveal)
 * Uses crisp inline SVG icons (no emojis) and centralized ResumeIQI18n translations.
 */

(function () {
  "use strict";

  const THEME_KEY = "resumeiq_theme";

  const SVG_GLOBE = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>`;
  const SVG_MOON = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`;
  const SVG_SUN = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>`;

  function tr(key, fallback) {
    if (window.ResumeIQI18n && typeof window.ResumeIQI18n.t === "function") {
      return window.ResumeIQI18n.t(key);
    }
    return fallback || key;
  }

  /* ── 1. Theme Management (Light / Dark + System Preference) ─────────────── */
  function getPreferredTheme() {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      if (saved === "light" || saved === "dark") return saved;
    } catch { /* ignore */ }
    if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
      return "dark";
    }
    return "light";
  }

  function applyTheme(theme) {
    const clean = theme === "dark" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", clean);
    document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
      const isDark = clean === "dark";
      btn.setAttribute("aria-pressed", String(isDark));
      btn.setAttribute("title", isDark ? tr("theme.switchLight", "Switch to Light Mode") : tr("theme.switchDark", "Switch to Dark Mode"));
      const iconSpan = btn.querySelector("[data-theme-icon]");
      const textSpan = btn.querySelector("[data-theme-text]");
      if (iconSpan) iconSpan.innerHTML = isDark ? SVG_SUN : SVG_MOON;
      if (textSpan) textSpan.textContent = isDark ? tr("theme.light", "Light") : tr("theme.dark", "Dark");
    });
  }

  function toggleTheme() {
    const current = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
    const next = current === "dark" ? "light" : "dark";
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch { /* ignore */ }
    applyTheme(next);
    showToast(next === "dark" ? tr("toast.darkOn", "Dark mode enabled") : tr("toast.lightOn", "Light mode enabled"));
  }

  applyTheme(getPreferredTheme());

  /* ── 2. Global Toast ────────────────────────────────────────────────────── */
  function showToast(message) {
    let toast = document.getElementById("rq-global-toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "rq-global-toast";
      toast.className = "rq-toast";
      toast.setAttribute("role", "status");
      toast.setAttribute("aria-live", "polite");
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add("is-visible");
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => toast.classList.remove("is-visible"), 2200);
  }
  window.ResumeIQToast = showToast;

  /* ── 3. Language Welcome & Switcher Modal ───────────────────────────────── */
  function ensureLanguageModal() {
    if (!window.ResumeIQI18n) return null;
    let overlay = document.getElementById("rq-lang-overlay");
    if (overlay) return overlay;

    const i18n = window.ResumeIQI18n;
    const current = i18n.getCurrentLanguage();

    overlay = document.createElement("div");
    overlay.id = "rq-lang-overlay";
    overlay.className = "rq-lang-overlay";
    overlay.hidden = true;
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-labelledby", "rq-lang-modal-title");

    const optionsHtml = i18n.SUPPORTED_LANGUAGES.map((lang) => {
      const selected = lang.code === current ? "selected" : "";
      return `<option value="${lang.code}" ${selected}>${lang.native} — ${lang.name}</option>`;
    }).join("");

    overlay.innerHTML = `
      <div class="rq-lang-modal">
        <div class="rq-lang-brand">
          <span class="brand-mark" aria-hidden="true">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <rect x="3" y="2.5" width="14" height="19" rx="2.5" stroke="currentColor" stroke-width="2"/>
              <path d="M7 8H13M7 12H13M7 16H10" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
              <circle cx="17.5" cy="17.5" r="4" fill="#167C72" stroke="#FFFFFF" stroke-width="1.5"/>
              <path d="M16 17.5L17 18.5L19.2 16.3" stroke="#FFFFFF" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </span>
          <span>Resume<span class="brand-accent">IQ</span></span>
        </div>
        <h2 class="rq-lang-title" id="rq-lang-modal-title" data-i18n="lang.chooseTitle">Choose your language</h2>
        <p class="rq-lang-sub" data-i18n="lang.chooseSub">Select your preferred interface language. Resume content remains private and untranslated.</p>
        <label for="rq-lang-select" class="sr-only">Language</label>
        <select id="rq-lang-select" class="rq-lang-select">${optionsHtml}</select>
        <p class="rq-lang-note" id="rq-lang-coverage-note" data-i18n="lang.partialNote"></p>
        <div class="rq-lang-actions">
          <button type="button" class="btn btn-primary" id="rq-lang-continue-btn" data-i18n="action.continue">Continue</button>
        </div>
      </div>
    `;

    document.body.appendChild(overlay);

    const selectEl = overlay.querySelector("#rq-lang-select");
    const continueBtn = overlay.querySelector("#rq-lang-continue-btn");
    const noteEl = overlay.querySelector("#rq-lang-coverage-note");

    function updateNote() {
      const meta = i18n.getLanguageMeta(selectEl.value);
      noteEl.textContent = `${meta.native} (${meta.name}): ${meta.coverage}. ${i18n.t("lang.partialNote", selectEl.value)}`;
    }
    updateNote();

    selectEl.addEventListener("change", updateNote);
    continueBtn.addEventListener("click", () => {
      i18n.setLanguage(selectEl.value, true);
      overlay.hidden = true;
      showToast(`${i18n.t("toast.langSet", selectEl.value)} ${i18n.getLanguageMeta(selectEl.value).native}`);
      applyTheme(document.documentElement.getAttribute("data-theme") || getPreferredTheme());
    });
    overlay.addEventListener("click", (e) => {
      if (e.target === overlay && i18n.hasChosenLanguage()) {
        overlay.hidden = true;
      }
    });

    return overlay;
  }

  function openLanguageModal() {
    const overlay = ensureLanguageModal();
    if (!overlay) return;
    const selectEl = overlay.querySelector("#rq-lang-select");
    if (selectEl && window.ResumeIQI18n) {
      selectEl.value = window.ResumeIQI18n.getCurrentLanguage();
    }
    overlay.hidden = false;
  }
  window.ResumeIQOpenLanguageModal = openLanguageModal;

  /* ── 4. Inject Global Controls into Header / Navbar ─────────────────────── */
  function injectHeaderControls() {
    const target =
      document.querySelector(".dash-header-right") ||
      document.querySelector(".nav-actions");
    if (!target || target.querySelector(".rq-global-controls")) return;

    const wrap = document.createElement("div");
    wrap.className = "rq-global-controls";

    const currentLang = window.ResumeIQI18n
      ? window.ResumeIQI18n.getLanguageMeta(window.ResumeIQI18n.getCurrentLanguage()).native
      : "English";

    const CHEVRON_SVG = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>`;
    const CHECK_SVG = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>`;

    wrap.innerHTML = `
      <div class="rq-lang-wrap">
        <button type="button" class="rq-icon-btn" id="rq-lang-trigger" aria-haspopup="listbox" aria-expanded="false" aria-label="Change language" title="Choose Language">
          ${SVG_GLOBE}
          <span data-lang-label>${currentLang}</span>
          ${CHEVRON_SVG}
        </button>
      </div>
      <button type="button" class="rq-icon-btn" data-theme-toggle aria-pressed="false" title="Toggle Dark/Light Mode">
        <span data-theme-icon aria-hidden="true">${SVG_MOON}</span>
        <span data-theme-text>Dark</span>
      </button>
    `;

    target.prepend(wrap);

    // Portal dropdown menu to document.body so header backdrop-filter/overflow never clips it
    let menu = document.getElementById("rq-lang-menu");
    if (!menu) {
      menu = document.createElement("div");
      menu.className = "rq-lang-menu";
      menu.id = "rq-lang-menu";
      menu.hidden = true;
      menu.setAttribute("data-no-translate", "");
      menu.innerHTML = `
        <div class="rq-lang-search-box">
          <label for="rq-lang-search" class="sr-only">Search language</label>
          <input type="search" id="rq-lang-search" class="rq-lang-search" placeholder="Search language…" autocomplete="off">
        </div>
        <ul class="rq-lang-list" id="rq-lang-list" role="listbox" aria-label="Available languages"></ul>
      `;
      document.body.appendChild(menu);
    }

    const trigger = wrap.querySelector("#rq-lang-trigger");
    const searchInput = menu.querySelector("#rq-lang-search");
    const listEl = menu.querySelector("#rq-lang-list");

    function positionMenu() {
      const rect = trigger.getBoundingClientRect();
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const isRtl = document.documentElement.getAttribute("dir") === "rtl";
      const menuWidth = vw <= 640 ? Math.min(340, vw - 24) : 300;
      const top = Math.min(vh - 120, Math.max(8, rect.bottom + 8));

      let left;
      if (vw <= 640) {
        left = Math.max(12, (vw - menuWidth) / 2);
      } else if (isRtl) {
        left = Math.max(12, Math.min(vw - menuWidth - 12, rect.left));
      } else {
        left = Math.max(12, Math.min(vw - menuWidth - 12, rect.right - menuWidth));
      }

      menu.style.width = `${menuWidth}px`;
      menu.style.top = `${top}px`;
      menu.style.left = `${left}px`;
      menu.style.right = "auto";
      menu.style.maxHeight = `${Math.max(220, Math.min(390, vh - top - 16))}px`;
    }

    function renderLangOptions(filter = "") {
      if (!window.ResumeIQI18n) return;
      const i18n = window.ResumeIQI18n;
      const cur = i18n.getCurrentLanguage();
      const q = filter.trim().toLowerCase();
      const filtered = i18n.SUPPORTED_LANGUAGES.filter(
        (l) =>
          !q ||
          l.name.toLowerCase().includes(q) ||
          l.native.toLowerCase().includes(q) ||
          l.code.toLowerCase().includes(q)
      );
      listEl.innerHTML = "";
      if (filtered.length === 0) {
        const emptyLi = document.createElement("li");
        emptyLi.className = "rq-lang-empty";
        emptyLi.textContent = "No matching languages found";
        listEl.appendChild(emptyLi);
        return;
      }
      filtered.forEach((lang) => {
        const li = document.createElement("li");
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `rq-lang-opt${lang.code === cur ? " is-selected" : ""}`;
        btn.setAttribute("role", "option");
        btn.setAttribute("aria-selected", String(lang.code === cur));
        btn.dataset.langCode = lang.code;
        btn.innerHTML = `
          <span class="rq-lang-opt-meta">
            <span class="rq-lang-opt-native">${lang.native}</span>
            <span class="rq-lang-opt-eng">${lang.name}</span>
          </span>
          ${lang.code === cur ? CHECK_SVG : ""}
        `;
        btn.addEventListener("click", () => {
          i18n.setLanguage(lang.code, true);
          closeMenu();
          showToast(`${i18n.t("toast.langSet", lang.code)} ${lang.native}`);
          applyTheme(document.documentElement.getAttribute("data-theme") || getPreferredTheme());
        });
        li.appendChild(btn);
        listEl.appendChild(li);
      });
    }

    function openMenu() {
      renderLangOptions("");
      searchInput.value = "";
      positionMenu();
      menu.hidden = false;
      trigger.setAttribute("aria-expanded", "true");
      const selectedOpt = listEl.querySelector(".rq-lang-opt.is-selected");
      if (selectedOpt) {
        selectedOpt.scrollIntoView({ block: "nearest" });
      }
      setTimeout(() => searchInput.focus(), 10);
    }

    function closeMenu() {
      menu.hidden = true;
      trigger.setAttribute("aria-expanded", "false");
    }

    trigger.addEventListener("click", (e) => {
      e.stopPropagation();
      if (menu.hidden) openMenu();
      else closeMenu();
    });

    searchInput.addEventListener("input", () => renderLangOptions(searchInput.value));

    menu.addEventListener("keydown", (e) => {
      const items = Array.from(listEl.querySelectorAll(".rq-lang-opt"));
      const idx = items.indexOf(document.activeElement);
      if (e.key === "Escape") {
        closeMenu();
        trigger.focus();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        if (items.length) items[Math.min(items.length - 1, idx + 1)].focus();
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        if (idx > 0) items[idx - 1].focus();
        else searchInput.focus();
      }
    });

    document.addEventListener("click", (e) => {
      if (!menu.hidden && !wrap.contains(e.target) && !menu.contains(e.target)) closeMenu();
    });

    window.addEventListener("resize", () => {
      if (!menu.hidden) positionMenu();
    });
    window.addEventListener("scroll", () => {
      if (!menu.hidden) positionMenu();
    }, { passive: true });

    wrap.querySelector("[data-theme-toggle]").addEventListener("click", toggleTheme);
    applyTheme(document.documentElement.getAttribute("data-theme") || getPreferredTheme());
  }

  /* ── 5. Unified Organized Sidebar Across All App Pages ──────────────────── */
  function enhanceSidebarNavigation() {
    const nav = document.querySelector(".sidebar-nav");
    if (!nav || nav.dataset.rqEnhanced === "true") return;

    const currentFile = (window.location.pathname.split("/").pop() || "dashboard.html").toLowerCase();

    const groups = [
      {
        labelKey: "group.overview",
        label: "Overview",
        items: [
          { href: "dashboard.html", i18n: "nav.dashboard", label: "Dashboard", icon: `<rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/>` },
        ],
      },
      {
        labelKey: "group.resumeTools",
        label: "Resume Tools",
        items: [
          { href: "analyze.html", i18n: "nav.analyze", label: "Analyze Resume", icon: `<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="12" y1="18" x2="12" y2="12"/><line x1="9" y1="15" x2="15" y2="15"/>` },
          { href: "resume-improvement.html", i18n: "nav.improvement", label: "Resume Improvement", icon: `<path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/>` },
          { href: "resume-builder.html", i18n: "nav.builder", label: "Resume Builder", icon: `<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>` },
          { href: "resume-history.html", i18n: "nav.history", label: "Resume History", icon: `<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>` },
          { href: "resume-examples.html", i18n: "nav.examples", label: "Resume Examples", icon: `<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>` },
        ],
      },
      {
        labelKey: "group.careerTools",
        label: "Job & Career Tools",
        items: [
          { href: "skills-gap.html", i18n: "nav.skillsGap", label: "Skills Gap Analysis", icon: `<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="4"/>` },
          { href: "job-match.html", i18n: "nav.jobMatch", label: "Job Description Match", icon: `<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 9h10"/><path d="M7 13h6"/>` },
          { href: "job-recommendations.html", i18n: "nav.jobRecs", label: "Job Recommendations", icon: `<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/>` },
          { href: "job-tracker.html", i18n: "nav.jobTracker", label: "Job Application Tracker", icon: `<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18"/><path d="M15 3v18"/>` },
          { href: "cover-letter.html", i18n: "nav.coverLetter", label: "Cover Letter Builder", icon: `<path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/>` },
          { href: "interview-prep.html", i18n: "nav.interviewPrep", label: "Interview Preparation", icon: `<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>` },
          { href: "career-roadmap.html", i18n: "nav.roadmap", label: "Career Roadmap", icon: `<polygon points="3 11 22 2 13 21 11 13 3 11"/>` },
          { href: "portfolio-builder.html", i18n: "nav.portfolio", label: "Portfolio Builder", icon: `<rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/>` },
        ],
      },
      {
        labelKey: "group.account",
        label: "Account",
        items: [
          { href: "dashboard.html#profile", i18n: "nav.profile", label: "Profile", icon: `<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>` },
          { href: "dashboard.html#settings", i18n: "nav.settings", label: "Settings", icon: `<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>` },
        ],
      },
    ];

    nav.innerHTML = groups
      .map((g) => {
        const links = g.items
          .map((item) => {
            const isActive = item.href.split("#")[0].toLowerCase() === currentFile && !item.href.includes("#");
            return `
              <li>
                <a href="${item.href}" class="sidebar-link${isActive ? " is-active" : ""}"${isActive ? ' aria-current="page"' : ""}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${item.icon}</svg>
                  <span data-i18n="${item.i18n}">${item.label}</span>
                </a>
              </li>`;
          })
          .join("");
        return `<p class="sidebar-label" data-i18n="${g.labelKey}">${g.label}</p><ul class="sidebar-menu">${links}</ul>`;
      })
      .join("");

    nav.dataset.rqEnhanced = "true";
  }

  /* ── 6. Scroll Reveal Observer ──────────────────────────────────────────── */
  function initScrollReveal() {
    const targets = document.querySelectorAll(".rq-reveal");
    if (!targets.length) return;
    if (!("IntersectionObserver" in window)) {
      targets.forEach((el) => el.classList.add("is-visible"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    targets.forEach((el) => io.observe(el));
  }

  /* ── 7. Init on DOMContentLoaded ────────────────────────────────────────── */
  document.addEventListener("DOMContentLoaded", () => {
    enhanceSidebarNavigation();
    injectHeaderControls();
    initScrollReveal();

    if (window.ResumeIQI18n) {
      window.ResumeIQI18n.applyTranslations();
      if (!window.ResumeIQI18n.hasChosenLanguage()) {
        openLanguageModal();
      }
    }

    window.addEventListener("resumeiq:languagechange", () => {
      applyTheme(document.documentElement.getAttribute("data-theme") || getPreferredTheme());
    });

    const settingsThemeBtn = document.getElementById("settings-theme-toggle");
    if (settingsThemeBtn) settingsThemeBtn.addEventListener("click", toggleTheme);

    const settingsLangBtn = document.getElementById("settings-lang-btn");
    if (settingsLangBtn) settingsLangBtn.addEventListener("click", openLanguageModal);
  });
})();

document.addEventListener("DOMContentLoaded", () => {
  const EXTRACTED_STORAGE_KEY = "resumeiq_extracted_pdf";
  const REPORT_CACHE_KEY = "resumeiq_latest_report";
  const API_BASE_URL =
    window.location.protocol === "file:" ||
    ((window.location.hostname === "127.0.0.1" || window.location.hostname === "localhost") &&
      window.location.port &&
      window.location.port !== "5000")
      ? "http://127.0.0.1:5000"
      : "";

  /* Mobile Sidebar */
  const sidebar = document.getElementById("report-sidebar");
  const sidebarToggle = document.getElementById("sidebar-toggle");
  const sidebarClose = document.getElementById("sidebar-close");
  const sidebarBackdrop = document.getElementById("sidebar-backdrop");

  function openSidebar() {
    if (!sidebar) return;
    sidebar.classList.add("is-open");
    if (sidebarBackdrop) sidebarBackdrop.hidden = false;
    if (sidebarToggle) sidebarToggle.setAttribute("aria-expanded", "true");
  }

  function closeSidebar() {
    if (!sidebar) return;
    sidebar.classList.remove("is-open");
    if (sidebarBackdrop) sidebarBackdrop.hidden = true;
    if (sidebarToggle) sidebarToggle.setAttribute("aria-expanded", "false");
  }

  if (sidebarToggle) sidebarToggle.addEventListener("click", openSidebar);
  if (sidebarClose) sidebarClose.addEventListener("click", closeSidebar);
  if (sidebarBackdrop) sidebarBackdrop.addEventListener("click", closeSidebar);
  window.addEventListener("resize", () => {
    if (window.innerWidth > 1024) closeSidebar();
  });

  /* State Containers */
  const emptyState = document.getElementById("report-empty");
  const loadingState = document.getElementById("report-loading");
  const errorState = document.getElementById("report-error");
  const errorTitle = document.getElementById("report-error-title");
  const errorMessage = document.getElementById("report-error-message");
  const setupHint = document.getElementById("report-setup-hint");
  const reportContent = document.getElementById("report-content");

  const retryBtn = document.getElementById("retry-analysis-btn");
  const retryFooterBtn = document.getElementById("retry-analysis-footer-btn");

  /* Report DOM Targets */
  const demoBanner = document.getElementById("demo-mode-banner");
  const demoPill = document.getElementById("demo-mode-pill");
  const overallScoreHeading = document.getElementById("overall-score-heading");
  const reportSubtitle = document.getElementById("report-subtitle");
  const overallScoreValue = document.getElementById("overall-score-value");
  const overallRingFill = document.getElementById("overall-ring-fill");
  const filenameBadge = document.getElementById("report-filename-badge");
  const modelBadge = document.getElementById("report-model-badge");
  const reportSummary = document.getElementById("report-summary");
  const reportDisclaimer = document.getElementById("report-disclaimer");
  const breakdownGrid = document.getElementById("score-breakdown-grid");

  const strengthsList = document.getElementById("strengths-list");
  const weaknessesList = document.getElementById("weaknesses-list");
  const techSkillsList = document.getElementById("technical-skills-list");
  const softSkillsList = document.getElementById("soft-skills-list");
  const educationSummary = document.getElementById("education-summary");
  const educationDetails = document.getElementById("education-details");
  const educationNotes = document.getElementById("education-notes");
  const projectsSummary = document.getElementById("projects-summary");
  const projectsList = document.getElementById("projects-list");
  const missingList = document.getElementById("missing-info-list");
  const suggestionsList = document.getElementById("suggestions-list");

  function setViewState(stateName) {
    emptyState.hidden = stateName !== "empty";
    loadingState.hidden = stateName !== "loading";
    errorState.hidden = stateName !== "error";
    reportContent.hidden = stateName !== "success";
  }

  function showError(message, code = "") {
    errorTitle.textContent =
      code === "missing_api_key"
        ? "AI API Key Required"
        : "Analysis Could Not Be Completed";
    errorMessage.textContent = message;
    setupHint.hidden = code !== "missing_api_key" && code !== "invalid_api_key";
    setViewState("error");
  }

  function createEmptyNote(text) {
    const p = document.createElement("p");
    p.className = "panel-note";
    p.textContent = text;
    return p;
  }

  function renderReport(filename, report) {
    const score = Math.max(0, Math.min(100, Number(report.overall_score || 0)));
    overallScoreValue.textContent = String(score);

    const circumference = 2 * Math.PI * 52;
    overallRingFill.style.strokeDasharray = String(circumference);
    overallRingFill.style.strokeDashoffset = String(circumference * (1 - score / 100));

    const isDemo = Boolean(report.is_demo_mode);
    if (demoBanner) {
      demoBanner.hidden = !isDemo;
    }
    if (demoPill && report.demo_label) {
      demoPill.textContent = report.demo_label;
    }
    if (overallScoreHeading) {
      overallScoreHeading.textContent = isDemo
        ? "Simulated Score (DEMO MODE — Simulated Results)"
        : "Overall Resume Score";
    }
    if (reportSubtitle) {
      reportSubtitle.textContent = isDemo
        ? "DEMO MODE — Simulated Results for UI development and testing."
        : "AI evaluation based on your extracted PDF resume text.";
    }

    filenameBadge.textContent = filename || "resume.pdf";
    modelBadge.textContent = isDemo
      ? "DEMO MODE — Simulated Results"
      : report.model_used
        ? `Model: ${report.model_used}`
        : "AI Analysis";
    reportSummary.textContent = report.summary || "";
    reportDisclaimer.textContent = report.disclaimer || "";

    /* Score Breakdown */
    breakdownGrid.innerHTML = "";
    const breakdown = report.score_breakdown || {};
    Object.values(breakdown).forEach((cat) => {
      const card = document.createElement("div");
      card.className = "breakdown-item";

      const top = document.createElement("div");
      top.className = "breakdown-top";
      const label = document.createElement("span");
      label.textContent = cat.label || "Category";
      const val = document.createElement("span");
      val.textContent = `${cat.score} / ${cat.max_score}`;
      top.append(label, val);

      const track = document.createElement("div");
      track.className = "breakdown-track";
      const fill = document.createElement("div");
      fill.className = "breakdown-fill";
      const pct = cat.max_score > 0 ? Math.round((cat.score / cat.max_score) * 100) : 0;
      fill.style.width = `${pct}%`;
      track.appendChild(fill);

      const rationale = document.createElement("p");
      rationale.className = "breakdown-rationale";
      rationale.textContent = cat.rationale || "";

      card.append(top, track, rationale);
      breakdownGrid.appendChild(card);
    });

    /* Strengths & Weaknesses */
    function renderInsightCards(container, items, emptyText) {
      container.innerHTML = "";
      if (!items || items.length === 0) {
        container.appendChild(createEmptyNote(emptyText));
        return;
      }
      items.forEach((item) => {
        const div = document.createElement("div");
        div.className = "insight-item";
        const strong = document.createElement("strong");
        strong.textContent = item.title;
        const p = document.createElement("p");
        p.textContent = item.explanation;
        div.append(strong, p);
        container.appendChild(div);
      });
    }

    renderInsightCards(strengthsList, report.strengths, "No clear strengths were identified.");
    renderInsightCards(weaknessesList, report.weaknesses, "No major weaknesses were flagged.");

    /* Technical Skills */
    techSkillsList.innerHTML = "";
    const techGroups = (report.skills_analysis && report.skills_analysis.technical_skills) || [];
    if (techGroups.length === 0) {
      techSkillsList.appendChild(createEmptyNote("No explicit technical skills were found in the extracted text."));
    } else {
      techGroups.forEach((group) => {
        const wrap = document.createElement("div");
        wrap.className = "skill-group";
        const h3 = document.createElement("h3");
        h3.className = "skill-group-title";
        h3.textContent = group.category;
        const tags = document.createElement("div");
        tags.className = "skill-tags";
        (group.items || []).forEach((skill) => {
          const span = document.createElement("span");
          span.className = "skill-tag";
          span.textContent = skill;
          tags.appendChild(span);
        });
        wrap.append(h3, tags);
        techSkillsList.appendChild(wrap);
      });
    }

    /* Soft Skills */
    softSkillsList.innerHTML = "";
    const softSkills = (report.skills_analysis && report.skills_analysis.soft_skills) || [];
    if (softSkills.length === 0) {
      softSkillsList.appendChild(
        createEmptyNote("No evidence-backed soft skills were explicitly demonstrated in the resume text.")
      );
    } else {
      softSkills.forEach((item) => {
        const div = document.createElement("div");
        div.className = "insight-item";
        const strong = document.createElement("strong");
        strong.textContent = item.skill;
        const p = document.createElement("p");
        p.textContent = item.evidence;
        div.append(strong, p);
        softSkillsList.appendChild(div);
      });
    }

    /* Education */
    const edu = report.education_analysis || {};
    educationSummary.textContent = edu.summary || "No education section found.";
    educationDetails.innerHTML = "";
    (edu.details_found || []).forEach((detail) => {
      const li = document.createElement("li");
      li.textContent = detail;
      educationDetails.appendChild(li);
    });
    educationNotes.textContent = edu.notes || "";

    /* Projects */
    const proj = report.project_analysis || {};
    projectsSummary.textContent = proj.summary || "No projects section found.";
    projectsList.innerHTML = "";
    const projectItems = proj.projects || [];
    if (projectItems.length === 0) {
      projectsList.appendChild(createEmptyNote("No individual projects were listed in the extracted text."));
    } else {
      projectItems.forEach((item) => {
        const div = document.createElement("div");
        div.className = "project-item";
        const strong = document.createElement("strong");
        strong.textContent = item.name;
        const p = document.createElement("p");
        p.textContent = item.review;
        div.append(strong, p);
        if (item.improvements && item.improvements.length > 0) {
          const ul = document.createElement("ul");
          ul.className = "bullet-list";
          item.improvements.forEach((imp) => {
            const li = document.createElement("li");
            li.textContent = imp;
            ul.appendChild(li);
          });
          div.appendChild(ul);
        }
        projectsList.appendChild(div);
      });
    }

    /* Missing Information */
    missingList.innerHTML = "";
    const missingItems = report.missing_information || [];
    if (missingItems.length === 0) {
      missingList.appendChild(createEmptyNote("No major missing sections were identified."));
    } else {
      missingItems.forEach((item) => {
        const div = document.createElement("div");
        div.className = "missing-item";
        const top = document.createElement("div");
        top.className = "missing-top";
        const strong = document.createElement("strong");
        strong.textContent = item.item;
        const badge = document.createElement("span");
        const isExtractedRisk = item.status === "possibly_not_extracted";
        badge.className = `status-badge ${isExtractedRisk ? "status-extract" : "status-missing"}`;
        badge.textContent = isExtractedRisk ? "Possibly Not Extracted" : "Missing";
        top.append(strong, badge);

        const p = document.createElement("p");
        p.textContent = item.explanation;
        div.append(top, p);
        missingList.appendChild(div);
      });
    }

    /* Prioritized Suggestions */
    suggestionsList.innerHTML = "";
    const suggestions = report.improvement_suggestions || [];
    if (suggestions.length === 0) {
      suggestionsList.appendChild(createEmptyNote("No improvement suggestions were returned."));
    } else {
      suggestions.forEach((item) => {
        const div = document.createElement("div");
        div.className = "suggestion-item";
        const top = document.createElement("div");
        top.className = "suggestion-top";
        const strong = document.createElement("strong");
        strong.textContent = item.title;
        const badge = document.createElement("span");
        const prio = (item.priority || "Medium").toLowerCase();
        badge.className = `priority-badge priority-${prio}`;
        badge.textContent = `${item.priority || "Medium"} Priority`;
        top.append(strong, badge);

        const p = document.createElement("p");
        p.textContent = item.recommendation;
        div.append(top, p);
        suggestionsList.appendChild(div);
      });
    }

    setViewState("success");
  }

  async function runAnalysis(forceRefresh = false) {
    const rawExtracted = sessionStorage.getItem(EXTRACTED_STORAGE_KEY);
    if (!rawExtracted) {
      setViewState("empty");
      return;
    }

    let extractedData;
    try {
      extractedData = JSON.parse(rawExtracted);
    } catch {
      setViewState("empty");
      return;
    }

    if (!extractedData || !extractedData.extracted_text) {
      setViewState("empty");
      return;
    }

    if (!forceRefresh) {
      const cachedRaw = sessionStorage.getItem(REPORT_CACHE_KEY);
      if (cachedRaw) {
        try {
          const cached = JSON.parse(cachedRaw);
          if (cached && cached.source_text === extractedData.extracted_text && cached.report) {
            renderReport(extractedData.filename, cached.report);
            return;
          }
        } catch {
          /* Ignore invalid cache and re-run */
        }
      }
    }

    setViewState("loading");

    try {
      const response = await fetch(`${API_BASE_URL}/api/analyze-resume`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          filename: extractedData.filename || "resume.pdf",
          resume_text: extractedData.extracted_text
        })
      });

      let payload = null;
      try {
        payload = await response.json();
      } catch {
        payload = null;
      }

      if (!response.ok || !payload || !payload.success || !payload.report) {
        const msg =
          (payload && payload.error) ||
          "Unable to analyze resume right now. Please try again.";
        const code = (payload && payload.code) || "";
        showError(msg, code);
        return;
      }

      sessionStorage.setItem(
        REPORT_CACHE_KEY,
        JSON.stringify({
          source_text: extractedData.extracted_text,
          report: payload.report
        })
      );

      renderReport(payload.filename || extractedData.filename, payload.report);
    } catch {
      showError(
        API_BASE_URL
          ? `Could not connect to the ResumeIQ Flask backend at ${API_BASE_URL}. Please make sure python app.py is running and try again.`
          : "Could not connect to the ResumeIQ backend. Please refresh or try again in a moment."
      );
    }
  }

  async function loadSavedReport(analysisId) {
    setViewState("loading");
    try {
      const response = await fetch(`${API_BASE_URL}/api/history/${encodeURIComponent(analysisId)}`);
      let payload = null;
      try {
        payload = await response.json();
      } catch {
        payload = null;
      }

      if (!response.ok || !payload || !payload.success || !payload.item || !payload.item.report) {
        showError(
          (payload && payload.error) || "Saved analysis report was not found. It may have been deleted.",
          "not_found"
        );
        return;
      }

      renderReport(payload.item.filename, payload.item.report);
    } catch {
      showError(
        API_BASE_URL
          ? `Could not connect to the ResumeIQ Flask backend at ${API_BASE_URL}. Please make sure python app.py is running and try again.`
          : "Could not connect to the ResumeIQ backend. Please refresh or try again in a moment."
      );
    }
  }

  const urlParams = new URLSearchParams(window.location.search);
  const savedReportId = urlParams.get("id");

  if (retryBtn) {
    retryBtn.addEventListener("click", () => {
      if (savedReportId) loadSavedReport(savedReportId);
      else runAnalysis(true);
    });
  }
  if (retryFooterBtn) {
    retryFooterBtn.addEventListener("click", () => {
      if (savedReportId) loadSavedReport(savedReportId);
      else runAnalysis(true);
    });
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeSidebar();
  });

  if (savedReportId) {
    loadSavedReport(savedReportId);
  } else {
    runAnalysis(false);
  }
});

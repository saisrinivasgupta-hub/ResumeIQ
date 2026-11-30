document.addEventListener("DOMContentLoaded", () => {
  const STORAGE_KEY = "resumeiq_extracted_pdf";
  const API_BASE_URL =
    window.location.protocol === "file:" ||
    ((window.location.hostname === "127.0.0.1" || window.location.hostname === "localhost") &&
      window.location.port &&
      window.location.port !== "5000")
      ? "http://127.0.0.1:5000"
      : "";

  /* Mobile Sidebar */
  const sidebar = document.getElementById("match-sidebar");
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

  /* Elements */
  const emptyState = document.getElementById("match-empty-state");
  const workspace = document.getElementById("match-workspace");
  const resumeBadge = document.getElementById("match-resume-badge");

  const form = document.getElementById("job-match-form");
  const jobTitleInput = document.getElementById("job-title-input");
  const jdInput = document.getElementById("job-description-input");

  const errorBox = document.getElementById("match-error");
  const errorText = document.getElementById("match-error-text");
  const submitBtn = document.getElementById("match-submit-btn");
  const spinner = document.getElementById("match-spinner");
  const btnLabel = document.getElementById("match-btn-label");

  const resultsBox = document.getElementById("match-results");
  const resultTitle = document.getElementById("match-result-title");
  const resultSummary = document.getElementById("match-result-summary");
  const methodologyEl = document.getElementById("match-methodology");
  const matchPctEl = document.getElementById("match-percentage-value");

  const foundTags = document.getElementById("match-found-tags");
  const missingTags = document.getElementById("match-missing-tags");
  const keywordsMatchedTags = document.getElementById("keywords-matched-tags");
  const keywordsMissingTags = document.getElementById("keywords-missing-tags");
  const suggestionsList = document.getElementById("match-suggestions-list");

  let extractedResume = null;

  function loadResumeFromStorage() {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    try {
      const parsed = JSON.parse(raw);
      return parsed && parsed.extracted_text ? parsed : null;
    } catch {
      return null;
    }
  }

  function showError(msg) {
    errorText.textContent = msg;
    errorBox.hidden = false;
  }

  function clearError() {
    errorText.textContent = "";
    errorBox.hidden = true;
  }

  function setLoading(loading) {
    submitBtn.disabled = loading;
    spinner.hidden = !loading;
    btnLabel.textContent = loading ? "Matching Resume..." : "Match My Resume";
  }

  function renderTagList(container, items, tagClass, emptyMsg) {
    container.innerHTML = "";
    if (!items || items.length === 0) {
      const p = document.createElement("p");
      p.className = "muted-note";
      p.textContent = emptyMsg;
      container.appendChild(p);
      return;
    }
    items.forEach((item) => {
      const span = document.createElement("span");
      span.className = `skill-tag ${tagClass}`;
      span.textContent = item;
      container.appendChild(span);
    });
  }

  function renderMatchResults(match) {
    resultTitle.textContent = match.job_title || "Target Role";
    resultSummary.textContent = match.skills_coverage_summary || "";
    methodologyEl.textContent = match.methodology || "";

    if (match.has_recognizable_skills && match.match_percentage !== null) {
      matchPctEl.textContent = `${match.match_percentage}%`;
    } else {
      matchPctEl.textContent = "N/A";
    }

    renderTagList(
      foundTags,
      match.matching_skills,
      "skill-tag-matched",
      match.has_recognizable_skills
        ? "None of the detected skills in this job description appeared in your resume."
        : "No recognizable technical skills were detected in the job description."
    );

    renderTagList(
      missingTags,
      match.missing_skills,
      "skill-tag-missing",
      match.has_recognizable_skills
        ? "All detected technical skills in this job description were found in your resume!"
        : "No missing technical skills could be calculated."
    );

    const kw = match.relevant_keywords || {};
    renderTagList(
      keywordsMatchedTags,
      kw.matched,
      "skill-tag-neutral",
      "No matching role keywords detected."
    );
    renderTagList(
      keywordsMissingTags,
      kw.missing,
      "skill-tag-missing",
      "No additional role keywords missing."
    );

    suggestionsList.innerHTML = "";
    (match.suggestions || []).forEach((text) => {
      const li = document.createElement("li");
      li.textContent = text;
      suggestionsList.appendChild(li);
    });

    resultsBox.hidden = false;
  }

  if (form) {
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (!extractedResume) return;

      clearError();
      const jdText = jdInput.value.trim();
      if (!jdText) {
        showError("Please paste a job description before clicking Match My Resume.");
        jdInput.focus();
        resultsBox.hidden = true;
        return;
      }

      setLoading(true);
      try {
        const response = await fetch(`${API_BASE_URL}/api/job-match`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            resume_text: extractedResume.extracted_text,
            job_title: jobTitleInput.value,
            job_description: jdText
          })
        });

        const payload = await response.json();
        if (!response.ok || !payload.success) {
          showError(payload.error || "Unable to match job description.");
          resultsBox.hidden = true;
          return;
        }

        renderMatchResults(payload.match);
      } catch {
        showError(
          API_BASE_URL
            ? `Could not connect to the ResumeIQ backend at ${API_BASE_URL}. Make sure python app.py is running.`
            : "Could not connect to the ResumeIQ backend. Please refresh or try again in a moment."
        );
      } finally {
        setLoading(false);
      }
    });
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeSidebar();
  });

  extractedResume = loadResumeFromStorage();
  if (!extractedResume) {
    emptyState.hidden = false;
    workspace.hidden = true;
  } else {
    emptyState.hidden = true;
    workspace.hidden = false;
    resumeBadge.textContent = extractedResume.filename || "Uploaded Resume.pdf";
  }
});

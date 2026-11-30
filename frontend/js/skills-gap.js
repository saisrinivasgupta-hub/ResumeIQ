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
  const sidebar = document.getElementById("skills-sidebar");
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
  const emptyState = document.getElementById("skills-empty-state");
  const workspace = document.getElementById("skills-workspace");
  const resumeBadge = document.getElementById("loaded-resume-badge");

  const form = document.getElementById("skills-gap-form");
  const roleSelect = document.getElementById("target-role-select");
  const customTitleGroup = document.getElementById("custom-role-title-group");
  const customTitleInput = document.getElementById("custom-role-title");
  const customSkillsGroup = document.getElementById("custom-skills-group");
  const customSkillsInput = document.getElementById("custom-skills-input");

  const errorBox = document.getElementById("skills-error");
  const errorText = document.getElementById("skills-error-text");
  const submitBtn = document.getElementById("run-skills-gap-btn");
  const spinner = document.getElementById("skills-spinner");
  const btnLabel = document.getElementById("skills-btn-label");

  const resultsBox = document.getElementById("skills-results");
  const resultRole = document.getElementById("skills-result-role");
  const resultSummary = document.getElementById("skills-result-summary");
  const coveragePct = document.getElementById("skills-coverage-pct");
  const relevantTags = document.getElementById("relevant-skills-tags");
  const missingTags = document.getElementById("missing-skills-tags");
  const categoriesGrid = document.getElementById("categories-grid");
  const learningList = document.getElementById("learning-topics-list");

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
    btnLabel.textContent = loading ? "Checking Skills..." : "Check Skills Gap";
  }

  function toggleCustomFields() {
    const isCustom = roleSelect.value === "Custom Job Role";
    customTitleGroup.hidden = !isCustom;
    customSkillsGroup.hidden = !isCustom;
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
    items.forEach((skill) => {
      const span = document.createElement("span");
      span.className = `skill-tag ${tagClass}`;
      span.textContent = skill;
      container.appendChild(span);
    });
  }

  function renderResults(analysis) {
    resultRole.textContent = analysis.target_role;
    resultSummary.textContent = analysis.summary;
    coveragePct.textContent = `${analysis.coverage_percentage}%`;

    renderTagList(
      relevantTags,
      analysis.relevant_skills_detected,
      "skill-tag-matched",
      "None of the required skills for this role were detected in your resume text."
    );
    renderTagList(
      missingTags,
      analysis.skills_not_detected,
      "skill-tag-missing",
      "All required skills for this role were detected in your resume!"
    );

    categoriesGrid.innerHTML = "";
    (analysis.category_breakdown || []).forEach((cat) => {
      const card = document.createElement("div");
      card.className = "category-card";
      const h3 = document.createElement("h3");
      h3.textContent = cat.category;
      const tagsWrap = document.createElement("div");
      tagsWrap.className = "skill-tags";
      renderTagList(
        tagsWrap,
        cat.found_in_resume,
        "skill-tag-neutral",
        "No skills detected in this category."
      );
      card.append(h3, tagsWrap);
      categoriesGrid.appendChild(card);
    });

    learningList.innerHTML = "";
    const topics = analysis.suggested_learning_topics || [];
    if (topics.length === 0) {
      const p = document.createElement("p");
      p.className = "muted-note";
      p.textContent = "No missing required skills to suggest learning topics for.";
      learningList.appendChild(p);
    } else {
      topics.forEach((item) => {
        const div = document.createElement("div");
        div.className = "learning-item";
        const top = document.createElement("div");
        top.className = "learning-item-top";
        const strong = document.createElement("strong");
        strong.textContent = item.skill;
        const badge = document.createElement("span");
        badge.className = "status-badge status-demo";
        badge.textContent = item.category;
        top.append(strong, badge);

        const p = document.createElement("p");
        p.textContent = item.topic;
        div.append(top, p);
        learningList.appendChild(div);
      });
    }

    resultsBox.hidden = false;
  }

  async function runSkillsGap() {
    if (!extractedResume) return;
    clearError();

    if (roleSelect.value === "Custom Job Role") {
      if (!customTitleInput.value.trim()) {
        showError("Please enter a custom job role title.");
        customTitleInput.focus();
        return;
      }
      if (!customSkillsInput.value.trim()) {
        showError("Please enter comma-separated required skills for your custom job role.");
        customSkillsInput.focus();
        return;
      }
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/skills-gap`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resume_text: extractedResume.extracted_text,
          target_role: roleSelect.value,
          custom_role_title: customTitleInput.value,
          custom_skills: customSkillsInput.value
        })
      });

      const payload = await response.json();
      if (!response.ok || !payload.success) {
        showError(payload.error || "Unable to complete skills gap analysis.");
        resultsBox.hidden = true;
        return;
      }

      renderResults(payload.analysis);
    } catch {
      showError(
        API_BASE_URL
          ? `Could not connect to the ResumeIQ backend at ${API_BASE_URL}. Make sure python app.py is running.`
          : "Could not connect to the ResumeIQ backend. Please refresh or try again in a moment."
      );
    } finally {
      setLoading(false);
    }
  }

  if (roleSelect) {
    roleSelect.addEventListener("change", toggleCustomFields);
  }

  if (form) {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      runSkillsGap();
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
    toggleCustomFields();
    runSkillsGap();
  }
});

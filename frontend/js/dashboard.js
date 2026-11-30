document.addEventListener("DOMContentLoaded", () => {
  /* Clearly labelled static demo data (not live AI output) */
  const DEMO_ANALYSES = [
    {
      id: "sample-1",
      name: "Aarav_CSE_Internship_Resume.pdf",
      targetRole: "Software Engineering Intern",
      date: "Nov 24, 2026",
      score: 86,
      status: "Sample Report",
      statusClass: "status-sample",
      strengths: [
        "Clear Skills and Academic Projects sections with consistent formatting.",
        "Highlights Python, Flask, SQLite, and Git effectively for an internship draft."
      ],
      suggestions: [
        "Add measurable results (such as request latency or test count) to two project bullets.",
        "Include REST API testing keywords if targeting backend internship roles."
      ]
    },
    {
      id: "sample-2",
      name: "Resume_Backend_Draft_v2.pdf",
      targetRole: "Python / Flask Developer Intern",
      date: "Nov 18, 2026",
      score: 79,
      status: "Sample Report",
      statusClass: "status-sample",
      strengths: [
        "Concise one-page structure suitable for campus internship applications.",
        "Lists relevant coursework in Data Structures, DBMS, and Machine Learning."
      ],
      suggestions: [
        "Replace generic action verbs ('worked on') with stronger engineering verbs ('built', 'designed').",
        "Add GitHub repository links next to each academic project title."
      ]
    },
    {
      id: "sample-3",
      name: "First_Year_Resume_Draft.docx",
      targetRole: "Junior AIML Intern",
      date: "Nov 10, 2026",
      score: 69,
      status: "Draft Reviewed",
      statusClass: "status-demo",
      strengths: [
        "Clean contact header and legible section headings.",
        "Includes hackathon participation and academic achievements."
      ],
      suggestions: [
        "Expand project descriptions to explain what problem was solved and tools used.",
        "Group technical skills into Languages, Frameworks, and Databases for faster scanning."
      ]
    }
  ];

  const API_BASE_URL =
    window.location.protocol === "file:" ||
    ((window.location.hostname === "127.0.0.1" || window.location.hostname === "localhost") &&
      window.location.port &&
      window.location.port !== "5000")
      ? "http://127.0.0.1:5000"
      : "";

  let currentMode = "empty";
  let dbStats = null;
  let lastFocusedElement = null;

  /* Sidebar Elements */
  const sidebar = document.getElementById("dashboard-sidebar");
  const sidebarToggle = document.getElementById("sidebar-toggle");
  const sidebarClose = document.getElementById("sidebar-close");
  const sidebarBackdrop = document.getElementById("sidebar-backdrop");
  const viewLinks = document.querySelectorAll("[data-view-target]");
  const views = document.querySelectorAll(".dash-view");

  /* Overview & History Elements */
  const statTotal = document.getElementById("stat-total");
  const statTotalNote = document.getElementById("stat-total-note");
  const statAverage = document.getElementById("stat-average");
  const statAverageNote = document.getElementById("stat-average-note");
  const statBest = document.getElementById("stat-best");
  const statBestNote = document.getElementById("stat-best-note");

  const recentTableWrapper = document.getElementById("recent-table-wrapper");
  const recentTbody = document.getElementById("recent-analyses-tbody");
  const overviewEmptyState = document.getElementById("overview-empty-state");
  const viewAllHistoryBtn = document.getElementById("view-all-history-btn");

  const historyTableWrapper = document.getElementById("history-table-wrapper");
  const historyTbody = document.getElementById("history-analyses-tbody");
  const historyEmptyState = document.getElementById("history-empty-state");
  const historySearch = document.getElementById("history-search");
  const historyNoMatch = document.getElementById("history-no-match");

  const stateButtons = document.querySelectorAll("[data-state-mode]");
  const restoreDemoBtns = [
    document.getElementById("restore-demo-btn"),
    document.getElementById("history-restore-demo-btn")
  ];

  /* Modals */
  const reportModal = document.getElementById("report-modal");
  const reportModalTitle = document.getElementById("report-modal-title");
  const reportModalMeta = document.getElementById("report-modal-meta");
  const reportModalScore = document.getElementById("report-modal-score");
  const reportModalStatus = document.getElementById("report-modal-status");
  const reportModalStrengths = document.getElementById("report-modal-strengths");
  const reportModalSuggestions = document.getElementById("report-modal-suggestions");
  const reportModalClose = document.getElementById("report-modal-close");
  const reportModalDismiss = document.getElementById("report-modal-dismiss");

  const actionModal = document.getElementById("action-modal");
  const actionModalEyebrow = document.getElementById("action-modal-eyebrow");
  const actionModalTitle = document.getElementById("action-modal-title");
  const actionModalDesc = document.getElementById("action-modal-desc");
  const actionModalPrimary = document.getElementById("action-modal-primary");
  const actionModalClose = document.getElementById("action-modal-close");
  const actionModalDismiss = document.getElementById("action-modal-dismiss");
  const analyzeTriggers = document.querySelectorAll("[data-analyze-trigger]");
  const logoutBtn = document.getElementById("logout-btn");

  /* 1. Mobile Sidebar Open / Close */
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
    if (window.innerWidth > 1024) {
      closeSidebar();
    }
  });

  /* 2. View Switching (Dashboard / History / Profile / Settings) */
  function switchView(targetView) {
    views.forEach((view) => {
      const isMatch = view.id === `view-${targetView}`;
      view.hidden = !isMatch;
      view.classList.toggle("is-active", isMatch);
    });

    document.querySelectorAll(".sidebar-link[data-view-target]").forEach((btn) => {
      btn.classList.toggle("is-active", btn.getAttribute("data-view-target") === targetView);
    });

    document.querySelectorAll(".sidebar-nav .sidebar-link").forEach((link) => {
      const href = (link.getAttribute("href") || "").toLowerCase();
      if (targetView === "overview") {
        link.classList.toggle("is-active", href === "dashboard.html");
      } else {
        link.classList.toggle("is-active", href === `dashboard.html#${targetView}`);
      }
    });

    closeSidebar();
  }

  viewLinks.forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const target = trigger.getAttribute("data-view-target");
      if (target) {
        switchView(target);
      }
    });
  });

  /* 3. Render Overview Stats & Tables */
  function createReportRow(item, includeRoleColumn) {
    const tr = document.createElement("tr");

    const nameTd = document.createElement("td");
    nameTd.className = "resume-name-cell";
    const strongName = document.createElement("strong");
    strongName.textContent = item.name;
    nameTd.appendChild(strongName);
    if (!includeRoleColumn) {
      const roleSpan = document.createElement("span");
      roleSpan.textContent = item.targetRole;
      nameTd.appendChild(roleSpan);
    }
    tr.appendChild(nameTd);

    if (includeRoleColumn) {
      const roleTd = document.createElement("td");
      roleTd.textContent = item.targetRole;
      tr.appendChild(roleTd);
    }

    const dateTd = document.createElement("td");
    dateTd.textContent = item.date;
    tr.appendChild(dateTd);

    const scoreTd = document.createElement("td");
    const scorePill = document.createElement("div");
    scorePill.className = "score-pill";
    const scoreText = document.createElement("span");
    scoreText.textContent = `${item.score} / 100`;
    const miniBar = document.createElement("div");
    miniBar.className = "score-mini-bar";
    miniBar.setAttribute("aria-hidden", "true");
    const miniFill = document.createElement("div");
    miniFill.className = "score-mini-fill";
    miniFill.style.width = `${item.score}%`;
    miniBar.appendChild(miniFill);
    scorePill.appendChild(scoreText);
    scorePill.appendChild(miniBar);
    scoreTd.appendChild(scorePill);
    tr.appendChild(scoreTd);

    const statusTd = document.createElement("td");
    const statusBadge = document.createElement("span");
    statusBadge.className = `status-badge ${item.statusClass}`;
    statusBadge.textContent = item.status;
    statusTd.appendChild(statusBadge);
    tr.appendChild(statusTd);

    const actionTd = document.createElement("td");
    actionTd.className = "col-action";
    const viewBtn = document.createElement("button");
    viewBtn.type = "button";
    viewBtn.className = "btn btn-outline btn-sm";
    viewBtn.textContent = "View Report";
    viewBtn.addEventListener("click", () => {
      if (item.isDbRecord) {
        window.location.href = `report.html?id=${encodeURIComponent(item.id)}`;
      } else {
        openReportModal(item);
      }
    });
    actionTd.appendChild(viewBtn);
    tr.appendChild(actionTd);

    return tr;
  }

  function formatDbDate(isoString) {
    if (!isoString) return "—";
    const d = new Date(isoString);
    if (Number.isNaN(d.getTime())) return isoString;
    return d.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
  }

  function getActiveItems() {
    if (currentMode === "live" && dbStats && Array.isArray(dbStats.recent_analyses)) {
      return dbStats.recent_analyses.map((rec) => ({
        id: rec.id,
        name: rec.filename,
        targetRole: rec.skills && rec.skills.length ? rec.skills.slice(0, 3).join(", ") : "Analyzed Resume",
        date: formatDbDate(rec.analyzed_at),
        score: rec.score,
        status: rec.is_demo_mode ? "Demo Mode" : "AI Report",
        statusClass: rec.is_demo_mode ? "status-demo" : "status-sample",
        isDbRecord: true,
      }));
    }
    return currentMode === "demo" ? DEMO_ANALYSES : [];
  }

  function renderTables(filterText = "") {
    const items = getActiveItems();
    const isEmpty = items.length === 0;

    /* Overview Table & Empty State */
    recentTbody.innerHTML = "";
    recentTableWrapper.hidden = isEmpty;
    overviewEmptyState.hidden = !isEmpty;
    if (viewAllHistoryBtn) viewAllHistoryBtn.hidden = isEmpty;

    items.forEach((item) => {
      recentTbody.appendChild(createReportRow(item, false));
    });

    /* History Table & Empty State */
    historyTbody.innerHTML = "";
    historyTableWrapper.hidden = isEmpty;
    historyEmptyState.hidden = !isEmpty;

    if (!isEmpty) {
      const normalized = filterText.trim().toLowerCase();
      const filtered = items.filter(
        (item) =>
          item.name.toLowerCase().includes(normalized) ||
          item.targetRole.toLowerCase().includes(normalized)
      );

      filtered.forEach((item) => {
        historyTbody.appendChild(createReportRow(item, true));
      });

      historyNoMatch.hidden = filtered.length > 0;
    } else {
      historyNoMatch.hidden = true;
    }
  }

  function renderStats() {
    if (currentMode === "live" && dbStats && dbStats.total_analyses > 0) {
      statTotal.textContent = String(dbStats.total_analyses);
      statTotalNote.textContent = "Saved in local SQLite database";
      statAverage.innerHTML = `${dbStats.average_score}<span class="stat-unit"> / 100</span>`;
      statAverageNote.textContent = "Average across saved analyses";
      statBest.innerHTML = `${dbStats.best_score}<span class="stat-unit"> / 100</span>`;
      statBestNote.textContent = "Highest saved resume score";
    } else if (currentMode === "demo") {
      const scores = DEMO_ANALYSES.map((item) => item.score);
      const avg = Math.round(scores.reduce((sum, val) => sum + val, 0) / scores.length);
      const best = Math.max(...scores);

      statTotal.textContent = String(DEMO_ANALYSES.length);
      statTotalNote.textContent = "Sample records in demo mode";
      statAverage.innerHTML = `${avg}<span class="stat-unit"> / 100</span>`;
      statAverageNote.textContent = "Sample placeholder average";
      statBest.innerHTML = `${best}<span class="stat-unit"> / 100</span>`;
      statBestNote.textContent = "Highest sample draft score";
    } else {
      statTotal.textContent = "0";
      statTotalNote.textContent = "No resumes analyzed yet";
      statAverage.innerHTML = `--<span class="stat-unit"> / 100</span>`;
      statAverageNote.textContent = "Available after your first analysis";
      statBest.innerHTML = `--<span class="stat-unit"> / 100</span>`;
      statBestNote.textContent = "Available after your first analysis";
    }
  }

  function setMode(mode) {
    if (mode === "live") {
      currentMode = "live";
    } else {
      currentMode = mode === "empty" ? "empty" : "demo";
    }

    stateButtons.forEach((btn) => {
      const active = btn.getAttribute("data-state-mode") === currentMode;
      btn.classList.toggle("is-active", active);
      if (btn.hasAttribute("aria-pressed")) {
        btn.setAttribute("aria-pressed", String(active));
      }
    });

    renderStats();
    renderTables(historySearch ? historySearch.value : "");
  }

  async function loadDashboardFromDb() {
    try {
      const resp = await fetch(`${API_BASE_URL}/api/dashboard/stats`);
      if (!resp.ok) throw new Error("Backend unavailable");
      const data = await resp.json();
      if (data && data.success && data.stats) {
        dbStats = data.stats;
        const appStats = data.application_stats || {};
        const appsTotalEl = document.getElementById("stat-apps-total");
        const appsNoteEl = document.getElementById("stat-apps-note");
        const breakdownEl = document.getElementById("dash-app-breakdown");
        const followupsEl = document.getElementById("dash-followups");

        if (appsTotalEl) appsTotalEl.textContent = String(appStats.total_applications || 0);
        if (appStats.total_applications > 0) {
          const by = appStats.by_status || {};
          if (appsNoteEl) appsNoteEl.textContent = `${by.Interview || 0} interviews · ${by.Offer || 0} offers`;
          if (breakdownEl) {
            const parts = Object.entries(by).filter(([, c]) => c > 0).map(([k, c]) => `${k}: ${c}`);
            breakdownEl.textContent = parts.join(" · ") || "Tracked in SQLite";
          }
          if (followupsEl && Array.isArray(appStats.upcoming_follow_ups) && appStats.upcoming_follow_ups.length) {
            const next = appStats.upcoming_follow_ups[0];
            followupsEl.textContent = `Next follow-up: ${next.company} (${next.role}) on ${next.follow_up_date}`;
          }
        }

        if (dbStats.total_analyses > 0) {
          const demoBadge = document.querySelector(".demo-banner .demo-badge");
          const demoText = document.querySelector(".demo-banner-info p");
          if (demoBadge) demoBadge.textContent = "Local Database";
          if (demoText) {
            demoText.innerHTML =
              "Showing <strong>live resume analysis records</strong> stored in your local SQLite database.";
          }
          setMode("live");
          return;
        }
        setMode("empty");
        return;
      }
    } catch {
      /* Fallback to demo mode if backend is not running */
    }
    setMode("demo");
  }

  stateButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      setMode(btn.getAttribute("data-state-mode"));
    });
  });

  restoreDemoBtns.forEach((btn) => {
    if (btn) {
      btn.addEventListener("click", () => setMode("demo"));
    }
  });

  if (historySearch) {
    historySearch.addEventListener("input", (event) => {
      renderTables(event.target.value);
    });
  }

  /* 4. Modals (Sample Report Preview & Next Phase / Logout) */
  function openModalElement(modalEl, focusTarget) {
    if (!modalEl) return;
    lastFocusedElement = document.activeElement;
    closeSidebar();
    modalEl.hidden = false;
    modalEl.setAttribute("aria-hidden", "false");
    if (focusTarget) focusTarget.focus();
  }

  function closeModalElement(modalEl) {
    if (!modalEl || modalEl.hidden) return;
    modalEl.hidden = true;
    modalEl.setAttribute("aria-hidden", "true");
    if (lastFocusedElement && typeof lastFocusedElement.focus === "function") {
      lastFocusedElement.focus();
    }
  }

  function openReportModal(item) {
    reportModalTitle.textContent = item.name;
    reportModalMeta.textContent = `Target Role: ${item.targetRole} · Sample Date: ${item.date}`;
    reportModalScore.textContent = `${item.score} / 100`;
    reportModalStatus.className = `status-badge ${item.statusClass}`;
    reportModalStatus.textContent = item.status;

    reportModalStrengths.innerHTML = "";
    item.strengths.forEach((text) => {
      const li = document.createElement("li");
      li.textContent = text;
      reportModalStrengths.appendChild(li);
    });

    reportModalSuggestions.innerHTML = "";
    item.suggestions.forEach((text) => {
      const li = document.createElement("li");
      li.textContent = text;
      reportModalSuggestions.appendChild(li);
    });

    openModalElement(reportModal, reportModalClose);
  }

  function openActionModal({ eyebrow, title, desc, showLandingLink }) {
    closeModalElement(reportModal);
    actionModalEyebrow.textContent = eyebrow;
    actionModalTitle.textContent = title;
    actionModalDesc.textContent = desc;
    actionModalPrimary.hidden = !showLandingLink;
    openModalElement(actionModal, actionModalClose);
  }

  analyzeTriggers.forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const nextRoute = trigger.getAttribute("data-next-route") || "analyze.html";
      window.location.href = nextRoute;
    });
  });

  if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
      openActionModal({
        eyebrow: "Session",
        title: "Return to Landing Page?",
        desc: "Authentication will be added in a later backend phase. For now, you can exit the demo dashboard and return to the ResumeIQ landing page.",
        showLandingLink: true
      });
    });
  }

  if (reportModalClose) reportModalClose.addEventListener("click", () => closeModalElement(reportModal));
  if (reportModalDismiss) reportModalDismiss.addEventListener("click", () => closeModalElement(reportModal));
  if (actionModalClose) actionModalClose.addEventListener("click", () => closeModalElement(actionModal));
  if (actionModalDismiss) actionModalDismiss.addEventListener("click", () => closeModalElement(actionModal));

  [reportModal, actionModal].forEach((modalEl) => {
    if (!modalEl) return;
    modalEl.addEventListener("click", (event) => {
      if (event.target === modalEl) {
        closeModalElement(modalEl);
      }
    });
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeModalElement(reportModal);
      closeModalElement(actionModal);
      closeSidebar();
    }
  });

  /* Initialize Dashboard & Optional Hash View */
  loadDashboardFromDb();

  const validHashViews = ["overview", "history", "profile", "settings"];
  function syncViewFromHash() {
    const hashView = window.location.hash.replace("#", "").toLowerCase();
    if (validHashViews.includes(hashView)) {
      switchView(hashView);
    } else if (!hashView) {
      switchView("overview");
    }
  }
  syncViewFromHash();
  window.addEventListener("hashchange", syncViewFromHash);
});

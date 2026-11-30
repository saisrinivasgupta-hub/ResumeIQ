/**
 * ResumeIQ – Resume Improvement Assistant (Phase 8)
 * Local rule-based section review & content improver.
 */

"use strict";

const API_BASE_URL =
  window.location.protocol === "file:" ||
  ((window.location.hostname === "127.0.0.1" || window.location.hostname === "localhost") &&
    window.location.port &&
    window.location.port !== "5000")
    ? "http://127.0.0.1:5000"
    : "";

const emptyState = document.getElementById("imp-empty-state");
const loadingEl = document.getElementById("imp-loading");
const errorEl = document.getElementById("imp-error");
const errorText = document.getElementById("imp-error-text");
const resultsEl = document.getElementById("imp-results");

const scoreCircle = document.getElementById("imp-score-circle");
const scoreValue = document.getElementById("imp-score-value");
const scoreSummary = document.getElementById("imp-score-summary");
const checkListEl = document.getElementById("imp-check-list");
const sectionsGrid = document.getElementById("imp-sections-grid");
const weakSection = document.getElementById("imp-weak-section");
const weakList = document.getElementById("imp-weak-list");
const verbsGrid = document.getElementById("imp-verbs-grid");

// Modal elements
const modalOverlay = document.getElementById("imp-modal-overlay");
const modalTitle = document.getElementById("imp-modal-title");
const modalNote = document.getElementById("imp-modal-note");
const modalOriginal = document.getElementById("imp-modal-original");
const modalSuggested = document.getElementById("imp-modal-suggested");
const modalClose = document.getElementById("imp-modal-close");
const modalDone = document.getElementById("imp-modal-done");
const modalCopyBtn = document.getElementById("imp-modal-copy");
const modalTemplateBtn = document.getElementById("imp-modal-use-template");
const copyToast = document.getElementById("imp-copy-toast");

// Sidebar
const sidebarToggle = document.getElementById("sidebar-toggle");
const sidebarClose = document.getElementById("sidebar-close");
const sidebar = document.getElementById("imp-sidebar");
const sidebarBackdrop = document.getElementById("sidebar-backdrop");

function openSidebar() {
  sidebar.classList.add("is-open");
  sidebarBackdrop.hidden = false;
  sidebarToggle.setAttribute("aria-expanded", "true");
  sidebarClose.focus();
}

function closeSidebar() {
  sidebar.classList.remove("is-open");
  sidebarBackdrop.hidden = true;
  sidebarToggle.setAttribute("aria-expanded", "false");
  sidebarToggle.focus();
}

sidebarToggle.addEventListener("click", openSidebar);
sidebarClose.addEventListener("click", closeSidebar);
sidebarBackdrop.addEventListener("click", closeSidebar);

let currentResumeText = "";
let currentTemplate = "";

function show(el) { el.hidden = false; }
function hide(el) { el.hidden = true; }

function showError(msg) {
  hide(loadingEl);
  hide(resultsEl);
  hide(emptyState);
  errorText.textContent = msg;
  show(errorEl);
}

function showEmpty() {
  hide(loadingEl);
  hide(resultsEl);
  hide(errorEl);
  show(emptyState);
}

function showToast(msg) {
  copyToast.textContent = msg || "Copied to clipboard!";
  copyToast.classList.add("is-visible");
  setTimeout(() => copyToast.classList.remove("is-visible"), 2000);
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    showToast("Copied to clipboard!");
  } catch {
    // Fallback
    const tmp = document.createElement("textarea");
    tmp.value = text;
    document.body.appendChild(tmp);
    tmp.select();
    document.execCommand("copy");
    document.body.removeChild(tmp);
    showToast("Copied to clipboard!");
  }
}

function escHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function renderScore(score, sections) {
  const circumference = 2 * Math.PI * 34; // ~213.6
  const offset = circumference - (score / 100) * circumference;
  scoreCircle.style.strokeDashoffset = String(offset);
  scoreValue.textContent = `${score}%`;

  const goodCount = sections.filter(s => s.status === "good").length;
  scoreSummary.textContent = `${goodCount} of ${sections.length} standard sections look complete (rule-based check).`;
}

function renderChecklist(checklist) {
  checkListEl.innerHTML = checklist.map(item => {
    const cls = item.done ? "imp-check-done" : "imp-check-todo";
    const icon = item.done
      ? `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`
      : `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`;
    const label = item.done ? "Present & structured" : "Missing or needs improvement";
    return `<li class="imp-check-item ${cls}">
      <span class="imp-check-icon" aria-hidden="true">${icon}</span>
      <span><strong>${escHtml(item.item)}</strong> — ${label}</span>
    </li>`;
  }).join("");
}

function statusClass(status) {
  if (status === "good") return "imp-status-good";
  if (status === "incomplete") return "imp-status-incomplete";
  if (status === "verbose") return "imp-status-verbose";
  return "imp-status-missing";
}

function renderSections(sections) {
  sectionsGrid.innerHTML = "";
  sections.forEach(sec => {
    const card = document.createElement("article");
    card.className = "imp-section-card";

    const suggestionsHtml = (sec.suggestions || [])
      .map(s => `<li class="imp-suggestion-item">${escHtml(s)}</li>`)
      .join("");

    card.innerHTML = `
      <div class="imp-section-top">
        <h3 class="imp-section-name">${escHtml(sec.section)}</h3>
        <span class="imp-status-badge ${statusClass(sec.status)}">${escHtml(sec.status_label)}</span>
      </div>
      <p class="imp-section-summary">${escHtml(sec.summary)}</p>
      <ul class="imp-suggestion-list">${suggestionsHtml}</ul>
      <button type="button" class="btn btn-outline btn-sm imp-improve-btn" data-section="${escHtml(sec.section)}">
        Improve This Section
      </button>
    `;

    card.querySelector(".imp-improve-btn").addEventListener("click", () => {
      openImproverModal(sec.section);
    });

    sectionsGrid.appendChild(card);
  });
}

function renderWeakPhrases(phrases) {
  if (!phrases || phrases.length === 0) {
    hide(weakSection);
    return;
  }
  weakList.innerHTML = phrases.map(p => `
    <div class="imp-weak-item">
      <span class="imp-weak-phrase">"${escHtml(p.phrase)}"</span>
      <span class="imp-weak-suggestion">${escHtml(p.suggestion)}</span>
    </div>
  `).join("");
  show(weakSection);
}

function renderActionVerbs(verbsMap) {
  verbsGrid.innerHTML = "";
  Object.entries(verbsMap || {}).forEach(([category, verbs]) => {
    const box = document.createElement("div");
    box.className = "imp-verb-category";
    const tagsHtml = verbs.map(v =>
      `<button type="button" class="imp-verb-tag" data-verb="${escHtml(v)}">${escHtml(v)}</button>`
    ).join("");
    box.innerHTML = `
      <p class="imp-verb-cat-name">${escHtml(category)}</p>
      <div class="imp-verb-tags">${tagsHtml}</div>
    `;
    box.querySelectorAll(".imp-verb-tag").forEach(btn => {
      btn.addEventListener("click", () => copyText(btn.dataset.verb));
    });
    verbsGrid.appendChild(box);
  });
}

async function openImproverModal(sectionName) {
  modalTitle.textContent = `Improve: ${sectionName} (Rule-Based)`;
  modalNote.textContent = "Loading rule-based suggestion…";
  modalOriginal.textContent = "…";
  modalSuggested.value = "";
  currentTemplate = "";
  show(modalOverlay);

  try {
    const resp = await fetch(`${API_BASE_URL}/api/improve-section`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ resume_text: currentResumeText, section_name: sectionName }),
    });
    const json = await resp.json();
    if (!resp.ok || !json.success) {
      modalNote.textContent = json.error || "Could not load section suggestion.";
      return;
    }
    const d = json.data;
    modalNote.textContent = d.note || "Edit the suggested text below as needed.";
    modalOriginal.textContent = d.original || "(Section not found in uploaded resume)";
    modalSuggested.value = d.suggested || "";
    currentTemplate = d.template || "";
  } catch {
    modalNote.textContent = "Failed to connect to the Flask backend.";
  }
}

function closeImproverModal() {
  hide(modalOverlay);
}

modalClose.addEventListener("click", closeImproverModal);
modalDone.addEventListener("click", closeImproverModal);
modalOverlay.addEventListener("click", (e) => {
  if (e.target === modalOverlay) closeImproverModal();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    if (!modalOverlay.hidden) closeImproverModal();
    else if (sidebar.classList.contains("is-open")) closeSidebar();
  }
});

modalCopyBtn.addEventListener("click", () => {
  const val = modalSuggested.value.trim();
  if (!val) {
    showToast("Nothing to copy.");
    return;
  }
  copyText(val);
});

modalTemplateBtn.addEventListener("click", () => {
  if (currentTemplate) {
    modalSuggested.value = currentTemplate;
    showToast("Clean template loaded!");
  }
});

async function loadImprovementAnalysis() {
  const stored = sessionStorage.getItem("resumeiq_extracted_pdf");
  if (!stored) {
    showEmpty();
    return;
  }

  let pdfData;
  try {
    pdfData = JSON.parse(stored);
  } catch {
    showEmpty();
    return;
  }

  const resumeText = (pdfData.extracted_text || "").trim();
  if (!resumeText) {
    showEmpty();
    return;
  }
  currentResumeText = resumeText;

  hide(emptyState);
  hide(errorEl);
  hide(resultsEl);
  show(loadingEl);

  try {
    const resp = await fetch(`${API_BASE_URL}/api/resume-improvement`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ resume_text: resumeText }),
    });
    const json = await resp.json();
    if (!resp.ok || !json.success) {
      showError(json.error || "Failed to analyze resume.");
      return;
    }

    const data = json.data;
    renderScore(data.completion_score, data.sections || []);
    renderChecklist(data.checklist || []);
    const atsListEl = document.getElementById("imp-ats-list");
    if (atsListEl && Array.isArray(data.ats_checks)) {
      atsListEl.innerHTML = data.ats_checks.map(c => {
        const cls = c.passed ? "imp-check-done" : "imp-check-todo";
        const icon = c.passed
          ? `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`
          : `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`;
        return `<li class="imp-check-item ${cls}">
          <span class="imp-check-icon" aria-hidden="true">${icon}</span>
          <span><strong>${escHtml(c.check)}</strong> — ${escHtml(c.detail)}</span>
        </li>`;
      }).join("");
    }
    renderSections(data.sections || []);
    renderWeakPhrases(data.weak_phrases || []);
    renderActionVerbs(data.action_verbs || {});

    hide(loadingEl);
    show(resultsEl);
  } catch {
    showError("Could not connect to the ResumeIQ backend. Make sure the Flask server is running on port 5000.");
  }
}

document.addEventListener("DOMContentLoaded", loadImprovementAnalysis);

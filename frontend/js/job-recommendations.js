/**
 * ResumeIQ – Job Recommendations (Phase 7)
 * Rule-based role matching from detected resume skills.
 * No API keys required. All logic runs server-side via Flask.
 */

"use strict";

const API_BASE_URL =
  window.location.protocol === "file:" ||
  ((window.location.hostname === "127.0.0.1" || window.location.hostname === "localhost") &&
    window.location.port &&
    window.location.port !== "5000")
    ? "http://127.0.0.1:5000"
    : "";

// --- DOM refs ---
const emptyState  = document.getElementById("rec-empty-state");
const loadingEl   = document.getElementById("rec-loading");
const errorEl     = document.getElementById("rec-error");
const errorText   = document.getElementById("rec-error-text");
const resultsEl   = document.getElementById("rec-results");
const skillTags   = document.getElementById("rec-skill-tags");
const skillCount  = document.getElementById("rec-skills-count-label");
const recGrid     = document.getElementById("rec-grid");
const noFilter    = document.getElementById("rec-no-filter");
const searchInput = document.getElementById("rec-search");

// Sidebar toggle
const sidebarToggle   = document.getElementById("sidebar-toggle");
const sidebarClose    = document.getElementById("sidebar-close");
const sidebar         = document.getElementById("rec-sidebar");
const sidebarBackdrop = document.getElementById("sidebar-backdrop");

// --- Sidebar logic ---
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
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && sidebar.classList.contains("is-open")) closeSidebar();
});

// --- State ---
let allCards = []; // Array of { element, role, matchedSkills, missingSkills }

// --- Show / hide helpers ---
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

// --- Score badge class ---
function scoreBadgeClass(score) {
  if (score >= 60) return "rec-score-high";
  if (score >= 30) return "rec-score-mid";
  return "rec-score-low";
}

// --- Build a recommendation card ---
function buildCard(rec) {
  const card = document.createElement("article");
  card.className = "rec-card";
  card.setAttribute("role", "listitem");

  // Top row: title + score
  const badgeCls = scoreBadgeClass(rec.match_score);
  const topHtml = `
    <div class="rec-card-top">
      <div>
        <h3 class="rec-card-title">${escHtml(rec.title)}</h3>
        <p class="rec-card-desc">${escHtml(rec.description)}</p>
      </div>
      <div class="rec-score-badge ${badgeCls}" aria-label="Match score ${rec.match_score}%">
        ${rec.match_score}%
        <span>match</span>
      </div>
    </div>`;

  // Why it matches (matched skills)
  const whyHtml = rec.matched_skills.length
    ? rec.matched_skills.map(s => `<span class="rec-tag rec-tag-matched">${escHtml(s)}</span>`).join("")
    : `<span class="rec-no-items">No matching skills detected yet.</span>`;

  // Missing skills
  const missingHtml = rec.missing_skills.length
    ? rec.missing_skills.map(s => `<span class="rec-tag rec-tag-missing">${escHtml(s)}</span>`).join("")
    : `<span class="rec-no-items">All required skills detected!</span>`;

  // Learning suggestions (collapsible)
  const learnId = `learn-${rec.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`;
  let learnItemsHtml = "";
  if (rec.learning_suggestions && rec.learning_suggestions.length) {
    learnItemsHtml = rec.learning_suggestions.map(ls => `
      <li class="rec-learn-item">
        <span class="rec-learn-skill">${escHtml(ls.skill)}</span>
        ${escHtml(ls.topic)}
      </li>`).join("");
  }

  const learnSection = learnItemsHtml
    ? `<div class="rec-card-section">
        <button type="button" class="rec-learn-toggle" aria-expanded="false" aria-controls="${learnId}">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <polyline points="6 9 12 15 18 9"/>
          </svg>
          Learning Suggestions (${rec.learning_suggestions.length})
        </button>
        <ul class="rec-learn-list" id="${learnId}">
          ${learnItemsHtml}
        </ul>
      </div>`
    : "";

  card.innerHTML = `
    ${topHtml}
    <div class="rec-card-section">
      <p class="rec-card-section-label">Matching Skills in Your Resume</p>
      <div class="rec-tags">${whyHtml}</div>
    </div>
    <div class="rec-card-section">
      <p class="rec-card-section-label">Skills to Learn</p>
      <div class="rec-tags">${missingHtml}</div>
    </div>
    ${learnSection}
  `;

  // Collapsible toggle
  const toggleBtn = card.querySelector(".rec-learn-toggle");
  if (toggleBtn) {
    const listEl = card.querySelector(".rec-learn-list");
    toggleBtn.addEventListener("click", () => {
      if (!listEl) return;
      const isOpen = listEl.classList.toggle("is-open");
      toggleBtn.setAttribute("aria-expanded", String(isOpen));
    });
  }

  return card;
}

// --- Render all cards ---
function renderCards(recommendations) {
  recGrid.innerHTML = "";
  allCards = [];

  recommendations.forEach((rec) => {
    const cardEl = buildCard(rec);
    recGrid.appendChild(cardEl);
    allCards.push({
      element: cardEl,
      title: rec.title.toLowerCase(),
      matchedSkills: rec.matched_skills.map(s => s.toLowerCase()),
      missingSkills: rec.missing_skills.map(s => s.toLowerCase()),
    });
  });
}

// --- Render detected skill tags ---
function renderSkillTags(skills) {
  if (!skills || skills.length === 0) {
    skillTags.innerHTML = `<span class="rec-no-skills">No recognizable technical skills detected in your resume.</span>`;
    skillCount.textContent = "No skills detected";
    return;
  }
  skillTags.innerHTML = skills.map(s =>
    `<span class="rec-skill-tag">${escHtml(s)}</span>`
  ).join("");
  skillCount.textContent = `${skills.length} skill${skills.length !== 1 ? "s" : ""} found`;
}

// --- Client-side filter ---
function applyFilter(query) {
  const q = query.trim().toLowerCase();
  let visibleCount = 0;

  allCards.forEach(({ element, title, matchedSkills, missingSkills }) => {
    const isVisible = !q ||
      title.includes(q) ||
      matchedSkills.some(s => s.includes(q)) ||
      missingSkills.some(s => s.includes(q));

    element.hidden = !isVisible;
    if (isVisible) visibleCount++;
  });

  noFilter.hidden = visibleCount > 0;
}

searchInput.addEventListener("input", (e) => applyFilter(e.target.value));

// --- HTML escaping ---
function escHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// --- Main: fetch recommendations from backend ---
async function loadRecommendations() {
  // Read resume text from sessionStorage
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

  // Show loading
  hide(emptyState);
  hide(errorEl);
  hide(resultsEl);
  show(loadingEl);

  let response;
  try {
    response = await fetch(`${API_BASE_URL}/api/job-recommendations`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ resume_text: resumeText }),
    });
  } catch (err) {
    showError(
      "Could not connect to the ResumeIQ backend. Make sure the Flask server is running on port 5000."
    );
    return;
  }

  let json = null;
  try {
    json = await response.json();
  } catch {
    showError(`Received an invalid response from the backend (HTTP ${response.status}).`);
    return;
  }

  if (!response.ok || !json || !json.success) {
    showError((json && json.error) || "Failed to fetch job recommendations. Please try again.");
    return;
  }

  const data = json.data || {};

  // Render skill tags
  renderSkillTags(data.skills_detected_in_resume || []);

  // Render recommendation cards
  renderCards(data.recommendations || []);

  // Show results
  hide(loadingEl);
  show(resultsEl);
}

// --- Init ---
document.addEventListener("DOMContentLoaded", loadRecommendations);

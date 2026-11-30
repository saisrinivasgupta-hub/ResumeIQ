/**
 * ResumeIQ – Resume History Page (Phase 9)
 * Lists, searches, sorts, opens, and deletes locally persisted SQLite analysis records.
 */

"use strict";

const API_BASE_URL =
  window.location.protocol === "file:" ||
  ((window.location.hostname === "127.0.0.1" || window.location.hostname === "localhost") &&
    window.location.port &&
    window.location.port !== "5000")
    ? "http://127.0.0.1:5000"
    : "";

const searchInput = document.getElementById("hist-search");
const sortSelect = document.getElementById("hist-sort");
const loadingEl = document.getElementById("hist-loading");
const errorEl = document.getElementById("hist-error");
const errorText = document.getElementById("hist-error-text");
const emptyEl = document.getElementById("hist-empty");
const emptyTitle = document.getElementById("hist-empty-title");
const emptyText = document.getElementById("hist-empty-text");
const tableCard = document.getElementById("hist-table-card");
const tbody = document.getElementById("hist-tbody");

// Delete modal
const deleteModal = document.getElementById("hist-delete-modal");
const deleteDesc = document.getElementById("hist-delete-desc");
const deleteCancel = document.getElementById("hist-delete-cancel");
const deleteConfirm = document.getElementById("hist-delete-confirm");

// Sidebar
const sidebar = document.getElementById("history-sidebar");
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

let pendingDeleteId = null;
let searchDebounce = null;

function formatDate(isoString) {
  if (!isoString) return "—";
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return isoString;
  return d.toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function showState(state, message = "") {
  loadingEl.hidden = state !== "loading";
  errorEl.hidden = state !== "error";
  emptyEl.hidden = state !== "empty";
  tableCard.hidden = state !== "table";
  if (state === "error") {
    errorText.textContent = message || "Unable to load resume history.";
  }
}

function renderRows(items, hasSearchQuery) {
  tbody.innerHTML = "";

  if (!items || items.length === 0) {
    if (hasSearchQuery) {
      emptyTitle.textContent = "No Matching Resumes";
      emptyText.textContent = "No saved resumes matched your filename search. Try clearing the search box.";
    } else {
      emptyTitle.textContent = "No Saved Resumes Yet";
      emptyText.textContent = "Upload and analyze a PDF resume to automatically save its score, skills, and report here.";
    }
    showState("empty");
    return;
  }

  items.forEach((item) => {
    const tr = document.createElement("tr");

    // Filename cell
    const nameTd = document.createElement("td");
    nameTd.className = "resume-name-cell";
    const strong = document.createElement("strong");
    strong.textContent = item.filename || "resume.pdf";
    nameTd.appendChild(strong);
    if (item.skills && item.skills.length) {
      const skillsSpan = document.createElement("span");
      skillsSpan.textContent = item.skills.slice(0, 4).join(", ");
      nameTd.appendChild(skillsSpan);
    }
    tr.appendChild(nameTd);

    // Date cell
    const dateTd = document.createElement("td");
    dateTd.textContent = formatDate(item.analyzed_at);
    tr.appendChild(dateTd);

    // Score cell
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
    miniFill.style.width = `${Math.max(0, Math.min(100, Number(item.score || 0)))}%`;
    miniBar.appendChild(miniFill);
    scorePill.append(scoreText, miniBar);
    scoreTd.appendChild(scorePill);
    tr.appendChild(scoreTd);

    // Mode cell
    const modeTd = document.createElement("td");
    const badge = document.createElement("span");
    badge.className = `status-badge ${item.is_demo_mode ? "status-demo" : "status-sample"}`;
    badge.textContent = item.is_demo_mode ? "Demo Mode" : "AI Report";
    modeTd.appendChild(badge);
    tr.appendChild(modeTd);

    // Actions cell
    const actionTd = document.createElement("td");
    actionTd.className = "col-action";
    const actionsWrap = document.createElement("div");
    actionsWrap.className = "hist-actions-cell";

    const viewLink = document.createElement("a");
    viewLink.href = `report.html?id=${encodeURIComponent(item.id)}`;
    viewLink.className = "btn btn-outline btn-sm";
    viewLink.textContent = "View Report";

    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "btn btn-danger-outline btn-sm";
    delBtn.textContent = "Delete";
    delBtn.addEventListener("click", () => openDeleteModal(item));

    actionsWrap.append(viewLink, delBtn);
    actionTd.appendChild(actionsWrap);
    tr.appendChild(actionTd);

    tbody.appendChild(tr);
  });

  showState("table");
}

async function fetchHistory() {
  const search = (searchInput.value || "").trim();
  const sort = sortSelect.value || "newest";
  showState("loading");

  try {
    const params = new URLSearchParams({ search, sort });
    const resp = await fetch(`${API_BASE_URL}/api/history?${params.toString()}`);
    const data = await resp.json();

    if (!resp.ok || !data.success) {
      showState("error", data.error || "Failed to load resume history.");
      return;
    }

    renderRows(data.items || [], Boolean(search));
  } catch {
    showState(
      "error",
      "Could not connect to the ResumeIQ Flask backend. Make sure python app.py is running on port 5000."
    );
  }
}

function openDeleteModal(item) {
  pendingDeleteId = item.id;
  deleteDesc.textContent = `Are you sure you want to delete the saved report for "${item.filename}"? This will remove it from both Resume History and the Dashboard.`;
  deleteModal.hidden = false;
  deleteCancel.focus();
}

function closeDeleteModal() {
  pendingDeleteId = null;
  deleteModal.hidden = true;
}

async function confirmDelete() {
  if (!pendingDeleteId) return;
  const idToDelete = pendingDeleteId;
  deleteConfirm.disabled = true;

  try {
    const resp = await fetch(`${API_BASE_URL}/api/history/${encodeURIComponent(idToDelete)}`, {
      method: "DELETE",
    });
    const data = await resp.json();
    closeDeleteModal();

    if (!resp.ok || !data.success) {
      showState("error", data.error || "Could not delete analysis record.");
      return;
    }

    await fetchHistory();
  } catch {
    closeDeleteModal();
    showState("error", "Failed to connect to the backend while deleting the record.");
  } finally {
    deleteConfirm.disabled = false;
  }
}

deleteCancel.addEventListener("click", closeDeleteModal);
deleteConfirm.addEventListener("click", confirmDelete);
deleteModal.addEventListener("click", (e) => {
  if (e.target === deleteModal) closeDeleteModal();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    if (!deleteModal.hidden) closeDeleteModal();
    else closeSidebar();
  }
});

searchInput.addEventListener("input", () => {
  clearTimeout(searchDebounce);
  searchDebounce = setTimeout(fetchHistory, 200);
});

sortSelect.addEventListener("change", fetchHistory);

document.addEventListener("DOMContentLoaded", fetchHistory);

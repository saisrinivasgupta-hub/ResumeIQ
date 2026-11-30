/**
 * ResumeIQ Job Application Tracker (job-tracker.js)
 * Persists applications in local SQLite via /api/applications.
 */

"use strict";

document.addEventListener("DOMContentLoaded", () => {
  const API_BASE_URL =
    window.location.protocol === "file:" ||
    ((window.location.hostname === "127.0.0.1" || window.location.hostname === "localhost") &&
      window.location.port &&
      window.location.port !== "5000")
      ? "http://127.0.0.1:5000"
      : "";

  const STATUSES = ["Saved", "Applied", "Assessment", "Interview", "Offer", "Rejected"];
  let currentView = "table";
  let currentItems = [];

  const sidebar = document.getElementById("tracker-sidebar");
  const sidebarToggle = document.getElementById("sidebar-toggle");
  const sidebarClose = document.getElementById("sidebar-close");
  const sidebarBackdrop = document.getElementById("sidebar-backdrop");
  if (sidebarToggle) sidebarToggle.addEventListener("click", () => { sidebar.classList.add("is-open"); sidebarBackdrop.hidden = false; });
  if (sidebarClose) sidebarClose.addEventListener("click", () => { sidebar.classList.remove("is-open"); sidebarBackdrop.hidden = true; });
  if (sidebarBackdrop) sidebarBackdrop.addEventListener("click", () => { sidebar.classList.remove("is-open"); sidebarBackdrop.hidden = true; });

  const formCard = document.getElementById("jt-form-card");
  const formTitle = document.getElementById("jt-form-title");
  const form = document.getElementById("jt-form");
  const newBtn = document.getElementById("jt-new-btn");
  const cancelBtn = document.getElementById("jt-cancel-btn");

  const searchInput = document.getElementById("jt-search");
  const statusFilter = document.getElementById("jt-filter-status");
  const sortSelect = document.getElementById("jt-sort");
  const tableBtn = document.getElementById("jt-view-table-btn");
  const kanbanBtn = document.getElementById("jt-view-kanban-btn");

  const emptyEl = document.getElementById("jt-empty");
  const tableCard = document.getElementById("jt-table-card");
  const tbody = document.getElementById("jt-tbody");
  const kanbanEl = document.getElementById("jt-kanban");

  const fId = document.getElementById("jt-id");
  const fCompany = document.getElementById("jt-company");
  const fRole = document.getElementById("jt-role");
  const fLocation = document.getElementById("jt-location");
  const fLink = document.getElementById("jt-link");
  const fStatus = document.getElementById("jt-status");
  const fSaved = document.getElementById("jt-date-saved");
  const fApplied = document.getElementById("jt-date-applied");
  const fFollow = document.getElementById("jt-follow-up");
  const fNotes = document.getElementById("jt-notes");

  function openForm(item = null) {
    form.reset();
    if (item) {
      formTitle.textContent = "Edit Job Application";
      fId.value = item.id || "";
      fCompany.value = item.company || "";
      fRole.value = item.role || "";
      fLocation.value = item.location || "";
      fLink.value = item.job_link || "";
      fStatus.value = item.status || "Saved";
      fSaved.value = item.date_saved || "";
      fApplied.value = item.date_applied || "";
      fFollow.value = item.follow_up_date || "";
      fNotes.value = item.notes || "";
    } else {
      formTitle.textContent = "Add Job Application";
      fId.value = "";
      fSaved.value = new Date().toISOString().slice(0, 10);
    }
    formCard.hidden = false;
    fCompany.focus();
  }

  newBtn.addEventListener("click", () => openForm(null));
  cancelBtn.addEventListener("click", () => { formCard.hidden = true; });

  function renderStats(stats) {
    const s = stats || {};
    const by = s.by_status || {};
    document.getElementById("jt-stat-total").textContent = String(s.total_applications || 0);
    document.getElementById("jt-stat-active").textContent = String((by.Applied || 0) + (by.Assessment || 0));
    document.getElementById("jt-stat-interview").textContent = String(by.Interview || 0);
    document.getElementById("jt-stat-offer").textContent = String(by.Offer || 0);
  }

  function renderView() {
    const isEmpty = !currentItems.length;
    emptyEl.hidden = !isEmpty;
    tableCard.hidden = isEmpty || currentView !== "table";
    kanbanEl.hidden = isEmpty || currentView !== "kanban";
    if (isEmpty) return;

    // Render Table
    tbody.innerHTML = "";
    currentItems.forEach((item) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td class="resume-name-cell">
          <strong></strong>
          <span></span>
        </td>
        <td><span class="ct-badge"></span></td>
        <td></td>
        <td></td>
        <td class="col-action"></td>
      `;
      tr.querySelector("strong").textContent = `${item.company} — ${item.role}`;
      tr.querySelector("span").textContent = item.location || "Location not specified";
      tr.querySelector(".ct-badge").textContent = item.status;
      tr.children[2].textContent = item.date_applied ? `Applied: ${item.date_applied}` : `Saved: ${item.date_saved}`;
      tr.children[3].textContent = item.follow_up_date || "—";

      const actions = tr.children[4];
      const editBtn = document.createElement("button");
      editBtn.type = "button";
      editBtn.className = "btn btn-outline btn-sm";
      editBtn.textContent = "Edit";
      editBtn.addEventListener("click", () => openForm(item));

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "btn btn-ghost btn-sm";
      delBtn.textContent = "Delete";
      delBtn.addEventListener("click", () => removeApplication(item));

      actions.append(editBtn, delBtn);
      tbody.appendChild(tr);
    });

    // Render Kanban
    kanbanEl.innerHTML = "";
    STATUSES.forEach((st) => {
      const col = document.createElement("div");
      col.className = "ct-kanban-col";
      const colItems = currentItems.filter((x) => x.status === st);
      col.innerHTML = `<div class="ct-kanban-head"><span>${st}</span><span>${colItems.length}</span></div>`;
      colItems.forEach((item) => {
        const card = document.createElement("div");
        card.className = "ct-kanban-item";
        const strong = document.createElement("strong");
        strong.textContent = item.role;
        const comp = document.createElement("span");
        comp.textContent = item.company;
        const edit = document.createElement("button");
        edit.type = "button";
        edit.className = "btn btn-outline btn-sm";
        edit.textContent = "Edit / Move";
        edit.addEventListener("click", () => openForm(item));
        card.append(strong, comp, edit);
        col.appendChild(card);
      });
      kanbanEl.appendChild(col);
    });
  }

  async function loadApplications() {
    try {
      const params = new URLSearchParams({
        search: searchInput.value.trim(),
        status: statusFilter.value,
        sort: sortSelect.value,
      });
      const resp = await fetch(`${API_BASE_URL}/api/applications?${params.toString()}`);
      const data = await resp.json();
      if (!resp.ok || !data.success) throw new Error(data.error || "Failed to load");
      currentItems = data.items || [];
      renderStats(data.stats);
      renderView();
    } catch {
      if (window.ResumeIQToast) window.ResumeIQToast("Unable to connect to Flask backend.");
    }
  }

  async function removeApplication(item) {
    if (!window.confirm(`Delete "${item.company} – ${item.role}"?`)) return;
    try {
      const resp = await fetch(`${API_BASE_URL}/api/applications/${encodeURIComponent(item.id)}`, { method: "DELETE" });
      if (resp.ok) {
        if (window.ResumeIQToast) window.ResumeIQToast("Application deleted");
        loadApplications();
      }
    } catch {
      if (window.ResumeIQToast) window.ResumeIQToast("Delete failed");
    }
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const payload = {
      id: fId.value || undefined,
      company: fCompany.value.trim(),
      role: fRole.value.trim(),
      location: fLocation.value.trim(),
      job_link: fLink.value.trim(),
      status: fStatus.value,
      date_saved: fSaved.value,
      date_applied: fApplied.value,
      follow_up_date: fFollow.value,
      notes: fNotes.value.trim(),
    };
    try {
      const resp = await fetch(`${API_BASE_URL}/api/applications`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await resp.json();
      if (!resp.ok || !data.success) {
        if (window.ResumeIQToast) window.ResumeIQToast(data.error || "Could not save");
        return;
      }
      formCard.hidden = true;
      if (window.ResumeIQToast) window.ResumeIQToast("Application saved to SQLite");
      loadApplications();
    } catch {
      if (window.ResumeIQToast) window.ResumeIQToast("Could not connect to backend");
    }
  });

  tableBtn.addEventListener("click", () => {
    currentView = "table";
    tableBtn.className = "btn btn-primary btn-sm";
    kanbanBtn.className = "btn btn-outline btn-sm";
    renderView();
  });
  kanbanBtn.addEventListener("click", () => {
    currentView = "kanban";
    kanbanBtn.className = "btn btn-primary btn-sm";
    tableBtn.className = "btn btn-outline btn-sm";
    renderView();
  });

  [searchInput, statusFilter, sortSelect].forEach((el) => el.addEventListener("input", loadApplications));
  loadApplications();
});

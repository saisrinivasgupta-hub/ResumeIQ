/**
 * ResumeIQ – Resume Builder (Phase 8)
 * Live preview, localStorage persistence, prefill from extracted PDF, and browser print/PDF export.
 */

"use strict";

const STORAGE_KEY = "resumeiq_builder_draft";

const fields = {
  name: document.getElementById("f-name"),
  contact: document.getElementById("f-contact"),
  objective: document.getElementById("f-objective"),
  education: document.getElementById("f-education"),
  skills: document.getElementById("f-skills"),
  projects: document.getElementById("f-projects"),
  certifications: document.getElementById("f-certifications"),
};

const previews = {
  name: document.getElementById("p-name"),
  contact: document.getElementById("p-contact"),
  objective: document.getElementById("p-objective"),
  education: document.getElementById("p-education"),
  skills: document.getElementById("p-skills"),
  projects: document.getElementById("p-projects"),
  certifications: document.getElementById("p-certifications"),
};

const statusMsg = document.getElementById("builder-status-msg");
const prefillBtn = document.getElementById("builder-prefill-btn");
const clearBtn = document.getElementById("builder-clear-btn");
const printBtn1 = document.getElementById("builder-print-btn");
const printBtn2 = document.getElementById("builder-print-btn-2");
const copyTextBtn = document.getElementById("builder-copy-text-btn");

// Sidebar
const sidebarToggle = document.getElementById("sidebar-toggle");
const sidebarClose = document.getElementById("sidebar-close");
const sidebar = document.getElementById("builder-sidebar");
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
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && sidebar.classList.contains("is-open")) closeSidebar();
});

function showStatus(msg) {
  statusMsg.textContent = msg;
  statusMsg.hidden = false;
  setTimeout(() => { statusMsg.hidden = true; }, 4000);
}

function escHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function updatePreview() {
  previews.name.textContent = fields.name.value.trim() || "Your Full Name";
  previews.contact.textContent = fields.contact.value.trim() || "email@example.com | +91-0000000000 | linkedin.com/in/yourprofile";

  const placeholders = {
    objective: "Enter your career objective on the left…",
    education: "Enter your education details…",
    skills: "Enter your technical and relevant skills…",
    projects: "Enter your academic or personal projects…",
    certifications: "Enter any certifications or courses…",
  };

  ["objective", "education", "skills", "projects", "certifications"].forEach((key) => {
    const val = fields[key].value.trim();
    if (val) {
      previews[key].textContent = val;
    } else {
      previews[key].innerHTML = `<span class="resume-empty-hint">${placeholders[key]}</span>`;
    }
  });

  saveDraft();
}

function saveDraft() {
  const draft = {};
  Object.entries(fields).forEach(([k, el]) => {
    draft[k] = el.value;
  });
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
  } catch {
    // ignore storage quota errors
  }
}

function loadDraft() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return false;
    const draft = JSON.parse(raw);
    let hasAny = false;
    Object.entries(fields).forEach(([k, el]) => {
      if (draft[k]) {
        el.value = draft[k];
        hasAny = true;
      }
    });
    return hasAny;
  } catch {
    return false;
  }
}

/**
 * Extract simple heuristic sections from uploaded PDF text without inventing details.
 */
function extractSectionBlock(text, headingRegex, stopRegex) {
  const lines = text.split("\n");
  let collecting = false;
  const collected = [];
  for (const line of lines) {
    const trimmed = line.trim();
    if (!collecting) {
      if (headingRegex.test(trimmed)) {
        collecting = true;
      }
    } else {
      if (trimmed && stopRegex.test(trimmed)) {
        break;
      }
      if (trimmed) collected.push(trimmed);
      if (collected.length >= 12) break;
    }
  }
  return collected.join("\n");
}

function prefillFromUploadedResume(silent = false) {
  const stored = sessionStorage.getItem("resumeiq_extracted_pdf");
  if (!stored) {
    if (!silent) showStatus("No uploaded resume found in this session. Upload a PDF in Analyze Resume first.");
    return;
  }

  let pdfData;
  try {
    pdfData = JSON.parse(stored);
  } catch {
    if (!silent) showStatus("Could not read uploaded resume data.");
    return;
  }

  const text = (pdfData.extracted_text || "").trim();
  if (!text) {
    if (!silent) showStatus("Uploaded resume text is empty.");
    return;
  }

  const lines = text.split("\n").map(l => l.trim()).filter(Boolean);
  if (lines.length > 0 && !fields.name.value.trim()) {
    // First non-empty line is often the candidate's name if short
    if (lines[0].length <= 60 && !lines[0].includes("@")) {
      fields.name.value = lines[0];
    }
  }

  // Contact line: email + phone match
  if (!fields.contact.value.trim()) {
    const emailMatch = text.match(/[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}/);
    const phoneMatch = text.match(/\+?\d[\d\s\-]{7,14}\d/);
    const parts = [];
    if (emailMatch) parts.push(emailMatch[0]);
    if (phoneMatch) parts.push(phoneMatch[0].trim());
    if (parts.length) fields.contact.value = parts.join(" | ");
  }

  const anyHeading = /^(?:career\s*objective|objective|summary|profile|education|academic|skills?|technical\s+skills?|projects?|experience|work\s+experience|certifications?|certificates?)\b[:\s]*$/i;

  if (!fields.objective.value.trim()) {
    fields.objective.value = extractSectionBlock(text, /^(?:career\s*objective|objective|summary|profile)\b/i, anyHeading);
  }
  if (!fields.education.value.trim()) {
    fields.education.value = extractSectionBlock(text, /^(?:education|academic)\b/i, anyHeading);
  }
  if (!fields.skills.value.trim()) {
    fields.skills.value = extractSectionBlock(text, /^(?:technical\s+skills?|skills?)\b/i, anyHeading);
  }
  if (!fields.projects.value.trim()) {
    fields.projects.value = extractSectionBlock(text, /^(?:projects?|academic\s+projects?)\b/i, anyHeading);
  }
  if (!fields.certifications.value.trim()) {
    fields.certifications.value = extractSectionBlock(text, /^(?:certifications?|certificates?)\b/i, anyHeading);
  }

  updatePreview();
  if (!silent) showStatus("Pre-filled available details from your uploaded resume. Please review and edit any field.");
}

Object.values(fields).forEach((el) => {
  el.addEventListener("input", updatePreview);
});

prefillBtn.addEventListener("click", () => prefillFromUploadedResume(false));

clearBtn.addEventListener("click", () => {
  Object.values(fields).forEach((el) => { el.value = ""; });
  updatePreview();
  showStatus("All fields cleared.");
});

function handlePrint() {
  window.print();
}
printBtn1.addEventListener("click", handlePrint);
printBtn2.addEventListener("click", handlePrint);

copyTextBtn.addEventListener("click", async () => {
  const parts = [
    fields.name.value.trim(),
    fields.contact.value.trim(),
    fields.objective.value.trim() ? `CAREER OBJECTIVE\n${fields.objective.value.trim()}` : "",
    fields.education.value.trim() ? `EDUCATION\n${fields.education.value.trim()}` : "",
    fields.skills.value.trim() ? `SKILLS\n${fields.skills.value.trim()}` : "",
    fields.projects.value.trim() ? `PROJECTS\n${fields.projects.value.trim()}` : "",
    fields.certifications.value.trim() ? `CERTIFICATIONS\n${fields.certifications.value.trim()}` : "",
  ].filter(Boolean);

  if (!parts.length) {
    showStatus("Enter some resume details before copying.");
    return;
  }
  try {
    await navigator.clipboard.writeText(parts.join("\n\n"));
    showStatus("Plain-text resume copied to clipboard!");
  } catch {
    showStatus("Could not access clipboard. Use Ctrl+C manually.");
  }
});

document.addEventListener("DOMContentLoaded", () => {
  const hadDraft = loadDraft();
  if (!hadDraft) {
    prefillFromUploadedResume(true);
  }
  updatePreview();
});


// --- Phase 5 Upgrade: Templates, Styling, Section Visibility & Multiple Resume Versions ---
(function () {
  const API_BASE_URL =
    window.location.protocol === "file:" ||
    ((window.location.hostname === "127.0.0.1" || window.location.hostname === "localhost") &&
      window.location.port &&
      window.location.port !== "5000")
      ? "http://127.0.0.1:5000"
      : "";

  const previewEl = document.getElementById("builder-preview");
  const tplEl = document.getElementById("b-template");
  const fontEl = document.getElementById("b-font");
  const accentEl = document.getElementById("b-accent");

  function applyStyling() {
    if (!previewEl) return;
    if (fontEl) previewEl.style.fontFamily = fontEl.value;
    const accent = accentEl ? accentEl.value : "#1e293b";
    const tpl = tplEl ? tplEl.value : "ats";
    previewEl.querySelectorAll(".resume-section-title").forEach((h) => {
      h.style.borderBottomColor = accent;
      h.style.color = tpl === "ats" ? "#1e293b" : accent;
    });
    const nameEl = document.getElementById("p-name");
    if (nameEl) {
      nameEl.style.color = tpl === "creative" ? accent : "#1e293b";
      nameEl.style.textAlign = tpl === "modern" ? "left" : "center";
    }
    const contactEl = document.getElementById("p-contact");
    if (contactEl) contactEl.style.textAlign = tpl === "modern" ? "left" : "center";
  }

  if (tplEl) tplEl.addEventListener("change", applyStyling);
  if (fontEl) fontEl.addEventListener("change", applyStyling);
  if (accentEl) accentEl.addEventListener("input", applyStyling);

  document.querySelectorAll(".b-sec-toggle").forEach((cb) => {
    cb.addEventListener("change", () => {
      const sec = document.getElementById(cb.value);
      if (sec) sec.hidden = !cb.checked;
    });
  });

  // Resume Versions SQLite Manager
  const vName = document.getElementById("v-name");
  const vRole = document.getElementById("v-role");
  const vSelect = document.getElementById("v-select");
  const vCompareBox = document.getElementById("v-compare-box");
  let savedVersions = [];
  let activeVersionId = "";

  function gatherData() {
    return {
      name: document.getElementById("f-name").value,
      contact: document.getElementById("f-contact").value,
      objective: document.getElementById("f-objective").value,
      education: document.getElementById("f-education").value,
      skills: document.getElementById("f-skills").value,
      projects: document.getElementById("f-projects").value,
      certifications: document.getElementById("f-certifications").value,
      template: tplEl ? tplEl.value : "ats",
      font: fontEl ? fontEl.value : "Inter, sans-serif",
      accent: accentEl ? accentEl.value : "#1e293b",
    };
  }

  function loadData(d) {
    ["name", "contact", "objective", "education", "skills", "projects", "certifications"].forEach((k) => {
      const el = document.getElementById(`f-${k}`);
      if (el) el.value = d[k] || "";
    });
    if (tplEl && d.template) tplEl.value = d.template;
    if (fontEl && d.font) fontEl.value = d.font;
    if (accentEl && d.accent) accentEl.value = d.accent;
    document.getElementById("f-name").dispatchEvent(new Event("input"));
    applyStyling();
  }

  async function refreshVersions() {
    if (!vSelect) return;
    try {
      const resp = await fetch(`${API_BASE_URL}/api/resume-versions`);
      const json = await resp.json();
      if (!resp.ok || !json.success) return;
      savedVersions = json.items || [];
      vSelect.innerHTML = savedVersions.length
        ? savedVersions.map((v) => `<option value="${v.id}">${v.version_name}${v.target_role ? " (" + v.target_role + ")" : ""}</option>`).join("")
        : `<option value="">No saved versions yet</option>`;
      if (activeVersionId) vSelect.value = activeVersionId;
    } catch {
      if (window.ResumeIQToast) window.ResumeIQToast("Could not load saved resume versions.");
    }
  }

  const saveBtn = document.getElementById("v-save-btn");
  if (saveBtn) {
    saveBtn.addEventListener("click", async () => {
      const name = (vName.value || "").trim() || "Resume Draft";
      const resp = await fetch(`${API_BASE_URL}/api/resume-versions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: activeVersionId || undefined,
          version_name: name,
          target_role: (vRole.value || "").trim(),
          data: gatherData(),
        }),
      });
      const json = await resp.json();
      if (resp.ok && json.success) {
        activeVersionId = json.item.id;
        if (window.ResumeIQToast) window.ResumeIQToast(`Saved version "${json.item.version_name}"`);
        refreshVersions();
      }
    });
  }

  const dupBtn = document.getElementById("v-dup-btn");
  if (dupBtn) {
    dupBtn.addEventListener("click", async () => {
      const base = (vName.value || "").trim() || "Resume Draft";
      const resp = await fetch(`${API_BASE_URL}/api/resume-versions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          version_name: `${base} (Copy)`,
          target_role: (vRole.value || "").trim(),
          data: gatherData(),
        }),
      });
      const json = await resp.json();
      if (resp.ok && json.success) {
        activeVersionId = json.item.id;
        vName.value = json.item.version_name;
        if (window.ResumeIQToast) window.ResumeIQToast("Duplicated resume version");
        refreshVersions();
      }
    });
  }

  const loadBtn = document.getElementById("v-load-btn");
  if (loadBtn) {
    loadBtn.addEventListener("click", () => {
      const found = savedVersions.find((v) => v.id === vSelect.value);
      if (!found) return;
      activeVersionId = found.id;
      vName.value = found.version_name;
      vRole.value = found.target_role || "";
      loadData(found.data || {});
      if (window.ResumeIQToast) window.ResumeIQToast(`Loaded "${found.version_name}"`);
    });
  }

  const delBtn = document.getElementById("v-del-btn");
  if (delBtn) {
    delBtn.addEventListener("click", async () => {
      const id = vSelect.value;
      if (!id || !window.confirm("Delete this saved resume version?")) return;
      const resp = await fetch(`${API_BASE_URL}/api/resume-versions/${encodeURIComponent(id)}`, { method: "DELETE" });
      if (resp.ok) {
        if (activeVersionId === id) activeVersionId = "";
        if (window.ResumeIQToast) window.ResumeIQToast("Version deleted");
        refreshVersions();
      }
    });
  }

  const cmpBtn = document.getElementById("v-compare-btn");
  if (cmpBtn && vCompareBox) {
    cmpBtn.addEventListener("click", () => {
      if (savedVersions.length < 2) {
        if (window.ResumeIQToast) window.ResumeIQToast("Save at least 2 versions to compare");
        return;
      }
      const a = savedVersions[0];
      const b = savedVersions[1];
      vCompareBox.hidden = !vCompareBox.hidden;
      if (!vCompareBox.hidden) {
        const escV = (s) => String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
        vCompareBox.innerHTML = `
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:14px; font-size:0.82rem;">
            <div><strong>${escV(a.version_name)}</strong> (${escV(a.target_role || "General")})<br><em>Skills:</em> ${escV((a.data && a.data.skills) || "—")}</div>
            <div><strong>${escV(b.version_name)}</strong> (${escV(b.target_role || "General")})<br><em>Skills:</em> ${escV((b.data && b.data.skills) || "—")}</div>
          </div>
        `;
      }
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    applyStyling();
    refreshVersions();
  });
})();

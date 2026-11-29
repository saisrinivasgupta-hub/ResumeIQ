/**
 * ResumeIQ Portfolio Website Builder (portfolio-builder.js)
 */

"use strict";

document.addEventListener("DOMContentLoaded", () => {
  const sidebar = document.getElementById("pb-sidebar");
  const sidebarToggle = document.getElementById("sidebar-toggle");
  const sidebarClose = document.getElementById("sidebar-close");
  const sidebarBackdrop = document.getElementById("sidebar-backdrop");
  if (sidebarToggle) sidebarToggle.addEventListener("click", () => { sidebar.classList.add("is-open"); sidebarBackdrop.hidden = false; });
  if (sidebarClose) sidebarClose.addEventListener("click", () => { sidebar.classList.remove("is-open"); sidebarBackdrop.hidden = true; });
  if (sidebarBackdrop) sidebarBackdrop.addEventListener("click", () => { sidebar.classList.remove("is-open"); sidebarBackdrop.hidden = true; });

  const THEMES = {
    indigo: { headerBg: "linear-gradient(135deg,#0f172a,#1e3a8a)", accent: "#2563eb" },
    emerald: { headerBg: "linear-gradient(135deg,#064e3b,#0f172a)", accent: "#059669" },
    violet: { headerBg: "linear-gradient(135deg,#4c1d95,#0891b2)", accent: "#6d28d9" },
  };

  const els = {
    theme: document.getElementById("pb-theme"),
    name: document.getElementById("pb-name"),
    tagline: document.getElementById("pb-tagline"),
    intro: document.getElementById("pb-intro"),
    skills: document.getElementById("pb-skills"),
    projects: document.getElementById("pb-projects"),
    edu: document.getElementById("pb-edu"),
    github: document.getElementById("pb-github"),
    linkedin: document.getElementById("pb-linkedin"),
    contact: document.getElementById("pb-contact"),
  };
  const preview = document.getElementById("pb-preview");

  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function renderHtml() {
    const t = THEMES[els.theme.value] || THEMES.indigo;
    const name = esc(els.name.value.trim() || "Your Full Name");
    const tagline = esc(els.tagline.value.trim() || "Computer Science Student & Developer");
    const intro = esc(els.intro.value.trim() || "Passionate about building clean, practical software projects.");
    const skills = (els.skills.value || "Python, HTML, CSS, JavaScript, SQL")
      .split(",").map((s) => s.trim()).filter(Boolean)
      .map((s) => `<span style="display:inline-block;padding:4px 10px;border-radius:999px;background:#f1f5f9;color:#0f172a;font-size:12px;font-weight:600;margin:3px;">${esc(s)}</span>`).join("");
    const projects = esc(els.projects.value.trim() || "Add your projects on the left to showcase them here.");
    const edu = esc(els.edu.value.trim() || "Add your degree and certifications on the left.");
    const github = els.github.value.trim();
    const linkedin = els.linkedin.value.trim();
    const contact = els.contact.value.trim();

    return `
      <div style="background:${t.headerBg};color:#fff;padding:28px 24px;">
        <h2 style="margin:0 0 6px;font-size:24px;">${name}</h2>
        <p style="margin:0 0 12px;opacity:0.9;font-size:14px;">${tagline}</p>
        <div style="display:flex;gap:12px;flex-wrap:wrap;font-size:13px;">
          ${github ? `<a href="${esc(github)}" target="_blank" rel="noopener noreferrer" style="color:#93c5fd;">GitHub</a>` : ""}
          ${linkedin ? `<a href="${esc(linkedin)}" target="_blank" rel="noopener noreferrer" style="color:#93c5fd;">LinkedIn</a>` : ""}
          ${contact ? `<span>${esc(contact)}</span>` : ""}
        </div>
      </div>
      <div style="padding:22px 24px;display:grid;gap:16px;font-size:14px;line-height:1.6;">
        <div><h3 style="margin:0 0 6px;color:${t.accent};font-size:15px;">About Me</h3><p style="margin:0;white-space:pre-wrap;">${intro}</p></div>
        <div><h3 style="margin:0 0 6px;color:${t.accent};font-size:15px;">Skills</h3><div>${skills}</div></div>
        <div><h3 style="margin:0 0 6px;color:${t.accent};font-size:15px;">Projects</h3><p style="margin:0;white-space:pre-wrap;">${projects}</p></div>
        <div><h3 style="margin:0 0 6px;color:${t.accent};font-size:15px;">Education &amp; Certifications</h3><p style="margin:0;white-space:pre-wrap;">${edu}</p></div>
      </div>
    `;
  }

  function update() {
    preview.innerHTML = renderHtml();
  }

  Object.values(els).forEach((el) => el.addEventListener("input", update));
  document.getElementById("pb-print-btn").addEventListener("click", () => window.print());
  document.getElementById("pb-export-btn").addEventListener("click", () => {
    const doc = `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0"><title>${esc(els.name.value.trim() || "Portfolio")}</title><style>body{font-family:Inter,Arial,sans-serif;max-width:860px;margin:30px auto;padding:0 16px;background:#f8fafc;}</style></head><body><div style="background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 10px 30px rgba(0,0,0,0.08);">${renderHtml()}</div></body></html>`;
    const blob = new Blob([doc], { type: "text/html" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "portfolio.html";
    a.click();
    URL.revokeObjectURL(a.href);
    if (window.ResumeIQToast) window.ResumeIQToast("Exported portfolio.html");
  });

  update();
});

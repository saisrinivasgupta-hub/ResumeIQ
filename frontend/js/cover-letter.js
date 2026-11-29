/**
 * ResumeIQ Cover Letter Builder (cover-letter.js)
 * Local rule-based templates; never invents work experience.
 */

"use strict";

document.addEventListener("DOMContentLoaded", () => {
  const sidebar = document.getElementById("cl-sidebar");
  const sidebarToggle = document.getElementById("sidebar-toggle");
  const sidebarClose = document.getElementById("sidebar-close");
  const sidebarBackdrop = document.getElementById("sidebar-backdrop");
  if (sidebarToggle) sidebarToggle.addEventListener("click", () => { sidebar.classList.add("is-open"); sidebarBackdrop.hidden = false; });
  if (sidebarClose) sidebarClose.addEventListener("click", () => { sidebar.classList.remove("is-open"); sidebarBackdrop.hidden = true; });
  if (sidebarBackdrop) sidebarBackdrop.addEventListener("click", () => { sidebar.classList.remove("is-open"); sidebarBackdrop.hidden = true; });

  const nameEl = document.getElementById("cl-name");
  const emailEl = document.getElementById("cl-email");
  const companyEl = document.getElementById("cl-company");
  const roleEl = document.getElementById("cl-role");
  const templateEl = document.getElementById("cl-template");
  const skillsEl = document.getElementById("cl-skills");
  const jdEl = document.getElementById("cl-jd");
  const editorEl = document.getElementById("cl-editor");
  const previewEl = document.getElementById("cl-preview");

  // Pre-fill from extracted resume if available
  try {
    const raw = sessionStorage.getItem("resumeiq_extracted_pdf");
    if (raw) {
      const data = JSON.parse(raw);
      const txt = (data.extracted_text || "").trim();
      const firstLine = txt.split("\n").map((l) => l.trim()).find(Boolean) || "";
      if (firstLine && firstLine.length < 50 && !firstLine.includes("@")) nameEl.value = firstLine;
      const email = txt.match(/[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}/);
      if (email) emailEl.value = email[0];
      const known = ["Python", "Java", "JavaScript", "HTML", "CSS", "SQL", "Flask", "React", "Git", "Pandas", "Docker"];
      const found = known.filter((s) => new RegExp(`\\b${s}\\b`, "i").test(txt));
      if (found.length) skillsEl.value = found.join(", ");
    }
  } catch { /* ignore */ }

  function buildDraft() {
    const name = nameEl.value.trim() || "[Your Name]";
    const contact = emailEl.value.trim() || "[Your Email / Phone]";
    const company = companyEl.value.trim() || "[Company Name]";
    const role = roleEl.value;
    const skills = skillsEl.value.trim() || "[Your Key Skills]";
    const jdHint = jdEl.value.trim()
      ? `\nIn reviewing your posting, I noted the focus on ${jdEl.value.trim().slice(0, 120)}... and would welcome the chance to contribute in these areas.`
      : "";

    let body = "";
    if (templateEl.value === "project") {
      body = `I am writing to apply for the ${role} position at ${company}. Through my academic and hands-on projects using ${skills}, I have practiced building clean, maintainable software and testing my work carefully.${jdHint}\n\nI enjoy breaking down technical problems, learning new tools quickly, and collaborating with a team.`;
    } else if (templateEl.value === "fresher") {
      body = `I am excited to submit my application for the ${role} opening at ${company}. As a recent graduate with practical foundations in ${skills}, I am eager to apply my skills to real-world engineering tasks and grow alongside your team.${jdHint}`;
    } else {
      body = `I am writing to express my interest in the ${role} opportunity at ${company}. As a student building practical experience with ${skills}, I am looking for an opportunity where I can contribute reliably while learning from experienced engineers.${jdHint}`;
    }

    const draft = `${name}\n${contact}\n\nDear Hiring Team at ${company},\n\n${body}\n\nThank you for considering my application. I would appreciate the opportunity to discuss how my skills align with your team.\n\nSincerely,\n${name}`;
    editorEl.value = draft;
    previewEl.textContent = draft;
  }

  document.getElementById("cl-generate-btn").addEventListener("click", () => {
    buildDraft();
    if (window.ResumeIQToast) window.ResumeIQToast("Draft generated from local template");
  });

  editorEl.addEventListener("input", () => {
    previewEl.textContent = editorEl.value;
  });

  document.getElementById("cl-copy-btn").addEventListener("click", async () => {
    if (!editorEl.value.trim()) {
      if (window.ResumeIQToast) window.ResumeIQToast("Generate or enter cover letter text first.");
      return;
    }
    try {
      await navigator.clipboard.writeText(editorEl.value);
      if (window.ResumeIQToast) window.ResumeIQToast("Cover letter copied!");
    } catch {
      if (window.ResumeIQToast) window.ResumeIQToast("Clipboard blocked — please copy manually.");
    }
  });

  document.getElementById("cl-print-btn").addEventListener("click", () => window.print());

  buildDraft();
});

/**
 * ResumeIQ Interview Preparation (interview-prep.js)
 * Curated beginner-friendly questions with explanations, sample answer structures, and local progress.
 */

"use strict";

document.addEventListener("DOMContentLoaded", () => {
  const STORAGE_KEY = "resumeiq_interview_progress";

  const sidebar = document.getElementById("ip-sidebar");
  const sidebarToggle = document.getElementById("sidebar-toggle");
  const sidebarClose = document.getElementById("sidebar-close");
  const sidebarBackdrop = document.getElementById("sidebar-backdrop");
  if (sidebarToggle) sidebarToggle.addEventListener("click", () => { sidebar.classList.add("is-open"); sidebarBackdrop.hidden = false; });
  if (sidebarClose) sidebarClose.addEventListener("click", () => { sidebar.classList.remove("is-open"); sidebarBackdrop.hidden = true; });
  if (sidebarBackdrop) sidebarBackdrop.addEventListener("click", () => { sidebar.classList.remove("is-open"); sidebarBackdrop.hidden = true; });

  const QUESTIONS = [
    { id: "py-1", role: "Python", cat: "Technical", q: "What is the difference between a list and a tuple in Python?", tip: "Explain mutability, syntax ([] vs ()), and when to use each (fixed records vs dynamic collections)." },
    { id: "py-2", role: "Python", cat: "Technical", q: "How do Python virtual environments (.venv) help projects?", tip: "Mention dependency isolation per project and avoiding version conflicts." },
    { id: "java-1", role: "Java", cat: "Technical", q: "Explain the 4 main pillars of Object-Oriented Programming in Java.", tip: "Cover Encapsulation, Inheritance, Polymorphism, and Abstraction with short examples." },
    { id: "sql-1", role: "SQL", cat: "Technical", q: "What is the difference between INNER JOIN and LEFT JOIN?", tip: "Explain matching rows only vs keeping all left-table rows with NULLs when unmatched." },
    { id: "web-1", role: "Web Development", cat: "Technical", q: "How does a browser interact with a REST API using fetch()?", tip: "Mention HTTP methods (GET/POST), JSON payloads, status codes (200/400/500), and async/await." },
    { id: "da-1", role: "Data Analysis", cat: "Technical", q: "How do you handle missing or duplicate values in a dataset?", tip: "Discuss inspecting nulls, dropping vs imputing (mean/median), and documenting assumptions." },
    { id: "ml-1", role: "AI/ML", cat: "Technical", q: "Why do we split data into training and testing sets?", tip: "Explain measuring generalization on unseen data and preventing overfitting." },
    { id: "se-1", role: "Software Engineering", cat: "Technical", q: "Why are Git branches and unit tests important in team projects?", tip: "Mention safe parallel development, code review, and catching regressions early." },
    { id: "hr-1", role: "All", cat: "HR", q: "Tell me about yourself.", tip: "Structure: Current education/background -> 1–2 key projects/skills -> why this role interests you." },
    { id: "beh-1", role: "All", cat: "Behavioral", q: "Describe a bug or challenge you faced in a project and how you solved it.", tip: "Use STAR: Situation, Task, Action you took to debug, and Result/Lesson learned." },
    { id: "gen-1", role: "All", cat: "General", q: "Why do you want to join our company?", tip: "Connect the company's product or engineering culture with skills you want to contribute and grow." },
  ];

  let progress = {};
  try {
    progress = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
  } catch { progress = {}; }

  function saveProgress() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(progress)); } catch { /* ignore */ }
  }

  const roleSelect = document.getElementById("ip-role");
  const catSelect = document.getElementById("ip-category");
  const listEl = document.getElementById("ip-questions-list");
  const progText = document.getElementById("ip-progress-text");
  const progFill = document.getElementById("ip-progress-fill");

  function render() {
    const role = roleSelect.value;
    const cat = catSelect.value;

    const filtered = QUESTIONS.filter((item) => {
      const roleMatch = item.role === role || item.role === "All";
      const catMatch = cat === "All" || item.cat === cat;
      return roleMatch && catMatch;
    });

    const doneCount = filtered.filter((q) => progress[q.id] && progress[q.id].done).length;
    const pct = filtered.length ? Math.round((doneCount / filtered.length) * 100) : 0;
    progText.textContent = `${doneCount} of ${filtered.length} questions completed (${pct}%)`;
    progFill.style.width = `${pct}%`;

    listEl.innerHTML = "";
    filtered.forEach((item) => {
      const saved = progress[item.id] || { done: false, answer: "", rating: "Good" };
      const card = document.createElement("article");
      card.className = "ct-card";
      card.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:12px; margin-bottom:8px;">
          <div>
            <span class="ct-badge">${item.cat}</span>
            <h3 style="margin:8px 0 4px; font-size:1rem;">${item.q}</h3>
          </div>
          <label style="display:inline-flex; align-items:center; gap:6px; font-size:0.84rem; font-weight:600; cursor:pointer;">
            <input type="checkbox" ${saved.done ? "checked" : ""}> Completed
          </label>
        </div>
        <p style="margin:0 0 12px; font-size:0.86rem; color:var(--text-secondary);"><strong>Answer Structure Tip:</strong> ${item.tip}</p>
        <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; margin-bottom:8px; flex-wrap:wrap;">
          <label style="font-size:0.82rem; font-weight:600;">Self-Rating:
            <select class="ip-rating-select" style="margin-left:6px; padding:4px 8px; border-radius:6px; border:1px solid var(--border-strong);">
              <option value="Needs Practice"${saved.rating === "Needs Practice" ? " selected" : ""}>Needs Practice</option>
              <option value="Good"${!saved.rating || saved.rating === "Good" ? " selected" : ""}>Good</option>
              <option value="Confident"${saved.rating === "Confident" ? " selected" : ""}>Confident</option>
            </select>
          </label>
        </div>
        <div class="ct-field">
          <label>Your Practice Answer</label>
          <textarea placeholder="Write your own answer here..."></textarea>
        </div>
      `;

      const cb = card.querySelector("input[type='checkbox']");
      const ratingSel = card.querySelector(".ip-rating-select");
      const ta = card.querySelector("textarea");
      ta.value = saved.answer || "";

      cb.addEventListener("change", () => {
        progress[item.id] = { ...(progress[item.id] || {}), done: cb.checked, rating: ratingSel.value, answer: ta.value };
        saveProgress();
        render();
      });
      ratingSel.addEventListener("change", () => {
        progress[item.id] = { ...(progress[item.id] || {}), done: cb.checked, rating: ratingSel.value, answer: ta.value };
        saveProgress();
      });
      ta.addEventListener("input", () => {
        progress[item.id] = { ...(progress[item.id] || {}), done: cb.checked, rating: ratingSel.value, answer: ta.value };
        saveProgress();
      });

      listEl.appendChild(card);
    });
  }

  const resetBtn = document.getElementById("ip-reset-btn");
  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      if (!window.confirm("Reset all interview practice progress and saved answers?")) return;
      progress = {};
      saveProgress();
      render();
      if (window.ResumeIQToast) window.ResumeIQToast("Interview progress reset");
    });
  }

  roleSelect.addEventListener("change", render);
  catSelect.addEventListener("change", render);
  render();
});

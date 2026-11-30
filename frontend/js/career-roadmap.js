/**
 * ResumeIQ Career Roadmap & Learning Planner (career-roadmap.js)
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

  const sidebar = document.getElementById("rm-sidebar");
  const sidebarToggle = document.getElementById("sidebar-toggle");
  const sidebarClose = document.getElementById("sidebar-close");
  const sidebarBackdrop = document.getElementById("sidebar-backdrop");
  if (sidebarToggle) sidebarToggle.addEventListener("click", () => { sidebar.classList.add("is-open"); sidebarBackdrop.hidden = false; });
  if (sidebarClose) sidebarClose.addEventListener("click", () => { sidebar.classList.remove("is-open"); sidebarBackdrop.hidden = true; });
  if (sidebarBackdrop) sidebarBackdrop.addEventListener("click", () => { sidebar.classList.remove("is-open"); sidebarBackdrop.hidden = true; });

  const ROADMAPS = {
    "Python Developer": ["Python", "Data Structures", "SQL", "Git", "GitHub", "Flask", "REST APIs", "Unit Testing"],
    "Java Developer": ["Java", "Data Structures", "SQL", "MySQL", "Git", "GitHub", "Spring Boot", "REST APIs", "Unit Testing"],
    "Web Developer": ["HTML", "CSS", "Responsive Design", "JavaScript", "Git", "React", "Node.js", "SQL", "REST APIs"],
    "Data Analyst": ["Excel", "SQL", "MySQL", "Python", "Pandas", "NumPy", "Statistics", "Data Visualization", "Power BI"],
    "AI/ML Intern": ["Python", "NumPy", "Pandas", "Statistics", "Data Visualization", "Machine Learning", "Scikit-learn", "Jupyter Notebook", "Git"],
    "Software Engineer Intern": ["Python", "Data Structures", "Algorithms", "SQL", "Git", "GitHub", "REST APIs", "Unit Testing", "Linux"],
  };

  let resumeSkills = new Set();
  try {
    const raw = sessionStorage.getItem("resumeiq_extracted_pdf");
    if (raw) {
      const txt = (JSON.parse(raw).extracted_text || "").toLowerCase();
      Object.values(ROADMAPS).flat().forEach((skill) => {
        if (txt.includes(skill.toLowerCase())) resumeSkills.add(skill);
      });
    }
  } catch { /* ignore */ }

  const roleSelect = document.getElementById("rm-role");
  const stepsList = document.getElementById("rm-steps-list");
  const progLabel = document.getElementById("rm-progress-label");
  const progFill = document.getElementById("rm-progress-fill");
  const goalsList = document.getElementById("rm-goals-list");
  const projectsList = document.getElementById("rm-projects-list");
  const goalInput = document.getElementById("rm-goal-input");
  const projInput = document.getElementById("rm-project-input");

  let state = { role_name: roleSelect.value, completed_topics: [], custom_goals: [], practice_projects: [] };

  async function saveState() {
    try {
      const resp = await fetch(`${API_BASE_URL}/api/roadmap`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(state),
      });
      if (!resp.ok && window.ResumeIQToast) {
        window.ResumeIQToast("Could not save roadmap progress.");
      }
    } catch {
      if (window.ResumeIQToast) window.ResumeIQToast("Backend offline: roadmap progress could not be saved.");
    }
  }

  function render() {
    const topics = ROADMAPS[state.role_name] || [];
    const doneSet = new Set(state.completed_topics || []);
    const doneCount = topics.filter((t) => doneSet.has(t)).length;
    const pct = topics.length ? Math.round((doneCount / topics.length) * 100) : 0;
    progLabel.textContent = `${doneCount} of ${topics.length} topics completed (${pct}%)`;
    progFill.style.width = `${pct}%`;

    stepsList.innerHTML = "";
    topics.forEach((topic, idx) => {
      const hasSkill = resumeSkills.has(topic);
      const isDone = doneSet.has(topic);
      const row = document.createElement("div");
      row.style.cssText = "display:flex; justify-content:space-between; align-items:center; padding:10px 14px; border:1px solid var(--border-color); border-radius:10px; gap:10px;";
      row.innerHTML = `
        <label style="display:flex; align-items:center; gap:10px; cursor:pointer; font-weight:600; font-size:0.9rem;">
          <input type="checkbox" ${isDone ? "checked" : ""}>
          <span>${idx + 1}. ${topic}</span>
        </label>
        <span class="ct-badge ${hasSkill ? "ct-badge-ok" : "ct-badge-warn"}">
          ${hasSkill ? "Detected in Resume" : "To Learn"}
        </span>
      `;
      row.querySelector("input").addEventListener("change", (e) => {
        if (e.target.checked) {
          if (!state.completed_topics.includes(topic)) state.completed_topics.push(topic);
        } else {
          state.completed_topics = state.completed_topics.filter((x) => x !== topic);
        }
        saveState();
        render();
      });
      stepsList.appendChild(row);
    });

    function renderSimpleList(ul, arr, key) {
      ul.innerHTML = "";
      arr.forEach((txt, i) => {
        const li = document.createElement("li");
        li.style.cssText = "display:flex; justify-content:space-between; align-items:center; padding:8px 12px; background:var(--bg-subtle); border-radius:8px; font-size:0.86rem;";
        const span = document.createElement("span");
        span.textContent = txt;
        const del = document.createElement("button");
        del.type = "button";
        del.className = "btn btn-ghost btn-sm";
        del.textContent = "Remove";
        del.addEventListener("click", () => {
          state[key].splice(i, 1);
          saveState();
          render();
        });
        li.append(span, del);
        ul.appendChild(li);
      });
    }

    renderSimpleList(goalsList, state.custom_goals || [], "custom_goals");
    renderSimpleList(projectsList, state.practice_projects || [], "practice_projects");
  }

  async function loadRole() {
    const role = roleSelect.value;
    state = { role_name: role, completed_topics: [], custom_goals: [], practice_projects: [] };
    try {
      const resp = await fetch(`${API_BASE_URL}/api/roadmap?role=${encodeURIComponent(role)}`);
      const data = await resp.json();
      if (resp.ok && data.success && data.progress) state = data.progress;
      else if (!resp.ok && window.ResumeIQToast) window.ResumeIQToast(data.error || "Could not load roadmap.");
    } catch {
      if (window.ResumeIQToast) window.ResumeIQToast("Backend offline: showing local checklist.");
    }
    render();
  }

  document.getElementById("rm-add-goal-btn").addEventListener("click", () => {
    const val = goalInput.value.trim();
    if (!val) return;
    state.custom_goals.push(val);
    goalInput.value = "";
    saveState();
    render();
  });

  document.getElementById("rm-add-project-btn").addEventListener("click", () => {
    const val = projInput.value.trim();
    if (!val) return;
    state.practice_projects.push(val);
    projInput.value = "";
    saveState();
    render();
  });

  roleSelect.addEventListener("change", loadRole);
  loadRole();
});

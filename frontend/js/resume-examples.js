/**
 * ResumeIQ Resume Examples Library (resume-examples.js)
 */

"use strict";

document.addEventListener("DOMContentLoaded", () => {
  const sidebar = document.getElementById("ex-sidebar");
  const sidebarToggle = document.getElementById("sidebar-toggle");
  const sidebarClose = document.getElementById("sidebar-close");
  const sidebarBackdrop = document.getElementById("sidebar-backdrop");
  if (sidebarToggle) sidebarToggle.addEventListener("click", () => { sidebar.classList.add("is-open"); sidebarBackdrop.hidden = false; });
  if (sidebarClose) sidebarClose.addEventListener("click", () => { sidebar.classList.remove("is-open"); sidebarBackdrop.hidden = true; });
  if (sidebarBackdrop) sidebarBackdrop.addEventListener("click", () => { sidebar.classList.remove("is-open"); sidebarBackdrop.hidden = true; });

  const EXAMPLES = {
    "Computer Science Student": {
      objective: "Computer Science undergraduate skilled in Python, Data Structures, and web fundamentals, seeking a software internship.",
      skills: "Languages: Python, Java, C++ | Web: HTML, CSS, JavaScript | Databases: SQL, SQLite | Tools: Git, GitHub",
      bullets: [
        "Built a full-stack web app using Flask and SQLite to organize student study notes.",
        "Implemented unit tests with pytest to validate input handling and edge cases.",
      ],
    },
    "AI/ML Student": {
      objective: "CSE (AI & ML) student with hands-on coursework in Python, Pandas, and Scikit-learn, seeking an entry-level ML internship.",
      skills: "Python, NumPy, Pandas, Scikit-learn, Matplotlib, SQL, Jupyter Notebook, Git",
      bullets: [
        "Trained a classification pipeline on public tabular datasets using Scikit-learn and cross-validation.",
        "Cleaned missing values and visualized feature correlations in Jupyter Notebook.",
      ],
    },
    "Python Developer": {
      objective: "Entry-level Python developer experienced in Flask APIs, relational databases, and automated testing.",
      skills: "Python, Flask, Django, REST APIs, PostgreSQL, SQLite, Pytest, Git, Docker",
      bullets: [
        "Developed RESTful JSON endpoints in Flask with schema validation and structured error responses.",
        "Wrote automated pytest test suites covering API endpoints and database queries.",
      ],
    },
    "Java Developer": {
      objective: "Aspiring Java developer with strong OOP foundations, Spring Boot basics, and SQL database skills.",
      skills: "Java, Spring Boot, REST APIs, MySQL, PostgreSQL, DBMS, Git, JUnit",
      bullets: [
        "Created a Spring Boot backend service with CRUD endpoints connected to MySQL.",
        "Applied OOP design patterns and exception handling across modular service classes.",
      ],
    },
    "Data Analyst": {
      objective: "Detail-oriented Data Analyst candidate skilled in SQL querying, Excel, Python (Pandas), and dashboard reporting.",
      skills: "SQL, MySQL, Python, Pandas, Excel, Power BI, Tableau, Statistics, Data Visualization",
      bullets: [
        "Queried multi-table sales datasets using SQL JOINs and aggregations to summarize monthly trends.",
        "Built interactive Power BI / Excel charts to highlight top-performing categories.",
      ],
    },
    "Web Developer": {
      objective: "Frontend & full-stack web developer focused on responsive, accessible HTML/CSS/JavaScript interfaces.",
      skills: "HTML5, CSS3, JavaScript, TypeScript, React, Node.js, Responsive Design, Git",
      bullets: [
        "Designed a responsive multi-page web interface supporting mobile and desktop breakpoints.",
        "Integrated browser Fetch API calls with loading, empty, and error states.",
      ],
    },
    "Software Engineer": {
      objective: "Software Engineering graduate with solid DSA, backend APIs, and version-control experience.",
      skills: "Python, Java, Data Structures, Algorithms, SQL, REST APIs, Git, Linux, Unit Testing",
      bullets: [
        "Collaborated using Git branches and pull requests to ship clean, tested modules.",
        "Refactored repeated validation logic into reusable helper functions.",
      ],
    },
    "Internship Resume": {
      objective: "Motivated 2nd/3rd-year engineering student eager to contribute to real engineering workflows during a summer internship.",
      skills: "Python, HTML, CSS, SQL, Git, Problem Solving",
      bullets: [
        "Completed 2 academic software projects from design through testing and documentation.",
        "Participated in college hackathon, delivering a working prototype within 24 hours.",
      ],
    },
    "Fresher Resume": {
      objective: "Recent engineering graduate ready to start a full-time junior developer role with strong fundamentals and fast learning ability.",
      skills: "Python, Java, SQL, Web Development, Git, GitHub, Unit Testing",
      bullets: [
        "Built capstone project with documented setup instructions and automated tests.",
        "Maintained clean GitHub repositories with READMEs and structured commits.",
      ],
    },
  };

  const selectEl = document.getElementById("ex-category");
  const searchEl = document.getElementById("ex-search");
  const displayEl = document.getElementById("ex-display");

  function populateOptions(filter = "") {
    const q = filter.trim().toLowerCase();
    const prev = selectEl.value;
    selectEl.innerHTML = "";
    const keys = Object.keys(EXAMPLES).filter((cat) => {
      if (!q) return true;
      const ex = EXAMPLES[cat];
      return cat.toLowerCase().includes(q) || ex.skills.toLowerCase().includes(q) || ex.objective.toLowerCase().includes(q);
    });
    keys.forEach((cat) => {
      const opt = document.createElement("option");
      opt.value = cat;
      opt.textContent = cat;
      selectEl.appendChild(opt);
    });
    if (keys.includes(prev)) selectEl.value = prev;
  }

  function render() {
    const cat = selectEl.value;
    if (!cat || !EXAMPLES[cat]) {
      displayEl.innerHTML = `<p style="margin:0; color:var(--text-muted);">No matching resume example found. Try clearing the search box.</p>`;
      return;
    }
    const ex = EXAMPLES[cat];
    displayEl.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:14px;">
        <h2 style="margin:0; font-size:1.15rem;">${cat} — Template Example</h2>
        <span class="ct-badge">Sample Structure</span>
      </div>
      <div class="ct-stack" style="gap:14px;">
        <div><h3 style="margin:0 0 6px; font-size:0.9rem; color:var(--accent-blue);">Sample Career Objective</h3><p style="margin:0;">${ex.objective}</p></div>
        <div><h3 style="margin:0 0 6px; font-size:0.9rem; color:var(--accent-blue);">Sample Skills Grouping</h3><p style="margin:0;">${ex.skills}</p></div>
        <div>
          <h3 style="margin:0 0 6px; font-size:0.9rem; color:var(--accent-blue);">Sample Project Bullets</h3>
          <ul style="margin:0; padding-left:20px;">${ex.bullets.map((b) => `<li>${b}</li>`).join("")}</ul>
        </div>
      </div>
    `;
  }

  populateOptions();
  if (searchEl) {
    searchEl.addEventListener("input", () => {
      populateOptions(searchEl.value);
      render();
    });
  }
  selectEl.addEventListener("change", render);
  render();
});

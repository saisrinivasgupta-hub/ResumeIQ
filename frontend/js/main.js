/**
 * ResumeIQ Homepage Interactions (main.js)
 * Handles mobile nav, animated hero bars & counters, and FAQ accordion.
 */

document.addEventListener("DOMContentLoaded", () => {
  const navToggle = document.getElementById("nav-toggle");
  const primaryNav = document.getElementById("primary-nav");

  if (navToggle && primaryNav) {
    navToggle.addEventListener("click", () => {
      const isOpen = primaryNav.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });

    primaryNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        primaryNav.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // Animate hero progress bars
  requestAnimationFrame(() => {
    document.querySelectorAll(".lp-bar-fill[data-width]").forEach((bar) => {
      bar.style.width = bar.getAttribute("data-width") || "0%";
    });
  });

  // Animated counters (respecting reduced-motion)
  const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.querySelectorAll("[data-counter]").forEach((el) => {
    const raw = el.getAttribute("data-counter") || "0";
    const target = parseInt(raw, 10);
    const suffix = el.textContent.includes("%") ? "%" : "";
    if (reduceMotion || Number.isNaN(target)) return;

    let current = 0;
    const step = Math.max(1, Math.ceil(target / 24));
    const timer = setInterval(() => {
      current = Math.min(target, current + step);
      el.textContent = `${current}${suffix}`;
      if (current >= target) clearInterval(timer);
    }, 28);
  });

  // FAQ Accordion
  document.querySelectorAll(".lp-faq-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const panelId = btn.getAttribute("aria-controls");
      const panel = panelId ? document.getElementById(panelId) : null;
      if (!panel) return;
      const expanded = btn.getAttribute("aria-expanded") === "true";
      btn.setAttribute("aria-expanded", String(!expanded));
      panel.hidden = expanded;
      const sign = btn.querySelector("span:last-child");
      if (sign) sign.textContent = expanded ? "+" : "−";
    });
  });
});

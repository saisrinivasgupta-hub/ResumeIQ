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


// Resume Analysis Preview Section: Scroll-triggered count-up, progress bars, staggered skills & subtle parallax
document.addEventListener("DOMContentLoaded", () => {
  const stage = document.getElementById("rap-stage");
  if (!stage) return;

  const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const scoreEl = document.getElementById("rap-score-num");
  const ringEl = document.getElementById("rap-ring-fill");
  const bars = stage.querySelectorAll(".rap-metric-fill[data-rap-width]");

  function triggerPreviewAnimation() {
    if (stage.dataset.rapDone === "true") return;
    stage.dataset.rapDone = "true";
    stage.classList.add("is-animated");

    // Animate progress bars
    bars.forEach((bar) => {
      bar.style.width = bar.getAttribute("data-rap-width") || "0%";
    });

    // Animate ATS score ring & count-up
    const targetScore = parseInt((scoreEl && scoreEl.getAttribute("data-target")) || "86", 10);
    const circumference = 2 * Math.PI * 26; // ~163.36

    if (ringEl) {
      ringEl.style.strokeDasharray = String(circumference);
      ringEl.style.strokeDashoffset = String(circumference * (1 - targetScore / 100));
    }

    if (!scoreEl) return;
    if (reduceMotion) {
      scoreEl.textContent = String(targetScore);
      return;
    }

    let current = 0;
    const duration = 900;
    const start = performance.now();
    function step(now) {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      current = Math.round(eased * targetScore);
      scoreEl.textContent = String(current);
      if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  if (reduceMotion || !("IntersectionObserver" in window)) {
    triggerPreviewAnimation();
  } else {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            triggerPreviewAnimation();
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.25 }
    );
    io.observe(stage);
  }

  // Subtle mouse parallax on desktop when motion is enabled
  if (!reduceMotion && window.innerWidth > 900) {
    const layers = stage.querySelectorAll("[data-rap-parallax]");
    stage.addEventListener("mousemove", (e) => {
      const rect = stage.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      layers.forEach((el) => {
        const depth = parseFloat(el.getAttribute("data-rap-parallax") || "1");
        el.style.translate = `${(nx * 8 * depth).toFixed(1)}px ${(ny * 6 * depth).toFixed(1)}px`;
      });
    });
    stage.addEventListener("mouseleave", () => {
      layers.forEach((el) => {
        el.style.translate = "";
      });
    });
  }
});

// ResumeIQ Hero Feature Showcase: Staggered reveal, 23-language count-up & active feature spotlight
document.addEventListener("DOMContentLoaded", () => {
  const showcase = document.getElementById("rqf-showcase");
  if (!showcase) return;

  const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const cards = Array.from(showcase.querySelectorAll(".rqf-card"));
  const titleEl = document.getElementById("rqf-active-title");
  const descEl = document.getElementById("rqf-active-desc");
  const langCountEl = document.getElementById("rqf-lang-count");

  function activateCard(index) {
    if (!cards.length) return;
    const safeIdx = ((index % cards.length) + cards.length) % cards.length;
    cards.forEach((c, i) => c.classList.toggle("is-active", i === safeIdx));
    const active = cards[safeIdx];
    const name = active.querySelector(".rqf-card-name");
    if (titleEl && name) titleEl.textContent = name.textContent || "";
    if (descEl) descEl.textContent = active.getAttribute("data-rqf-desc") || "";
  }

  function startShowcase() {
    if (showcase.dataset.rqfDone === "true") return;
    showcase.dataset.rqfDone = "true";
    showcase.classList.add("is-ready");

    if (langCountEl && !reduceMotion) {
      const target = parseInt(langCountEl.getAttribute("data-target") || "23", 10);
      const start = performance.now();
      const duration = 700;
      function tick(now) {
        const p = Math.min(1, (now - start) / duration);
        langCountEl.textContent = String(Math.max(1, Math.round(p * target)));
        if (p < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    }
  }

  if (reduceMotion || !("IntersectionObserver" in window)) {
    startShowcase();
  } else {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            startShowcase();
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );
    io.observe(showcase);
  }

  let activeIndex = 0;
  let paused = false;

  cards.forEach((card, idx) => {
    card.addEventListener("mouseenter", () => {
      paused = true;
      activeIndex = idx;
      activateCard(idx);
    });
    card.addEventListener("focus", () => {
      paused = true;
      activeIndex = idx;
      activateCard(idx);
    });
  });

  showcase.addEventListener("mouseleave", () => {
    paused = false;
  });

  if (!reduceMotion && cards.length > 1) {
    setInterval(() => {
      if (paused) return;
      activeIndex = (activeIndex + 1) % cards.length;
      activateCard(activeIndex);
    }, 2800);
  }
});

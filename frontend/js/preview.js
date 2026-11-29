document.addEventListener("DOMContentLoaded", () => {
  const STORAGE_KEY = "resumeiq_extracted_pdf";

  /* Mobile Sidebar */
  const sidebar = document.getElementById("preview-sidebar");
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

  window.addEventListener("resize", () => {
    if (window.innerWidth > 1024) {
      closeSidebar();
    }
  });

  /* Preview Elements */
  const emptyState = document.getElementById("preview-empty-state");
  const previewContent = document.getElementById("preview-content");
  const warningBox = document.getElementById("preview-warning");
  const warningText = document.getElementById("preview-warning-text");

  const pageCountEl = document.getElementById("preview-page-count");
  const wordCountEl = document.getElementById("preview-word-count");
  const charCountEl = document.getElementById("preview-char-count");
  const filenameEl = document.getElementById("preview-filename");
  const extractedTextEl = document.getElementById("preview-extracted-text");
  const copyTextBtn = document.getElementById("copy-text-btn");

  const continueBtn = document.getElementById("continue-analysis-btn");
  const nextModal = document.getElementById("next-phase-modal");
  const nextModalClose = document.getElementById("next-modal-close");
  const nextModalDismiss = document.getElementById("next-modal-dismiss");

  let lastFocusedElement = null;

  function loadPreviewData() {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) {
      emptyState.hidden = false;
      previewContent.hidden = true;
      return;
    }

    try {
      const data = JSON.parse(raw);
      if (!data || !data.extracted_text) {
        emptyState.hidden = false;
        previewContent.hidden = true;
        return;
      }

      filenameEl.textContent = data.filename || "Uploaded Resume.pdf";
      pageCountEl.textContent = String(data.page_count ?? 0);
      wordCountEl.textContent = String(data.word_count ?? 0);
      charCountEl.textContent = String(data.character_count ?? 0);
      extractedTextEl.textContent = data.extracted_text;

      if (data.warning) {
        warningText.textContent = data.warning;
        warningBox.hidden = false;
      } else {
        warningBox.hidden = true;
      }

      emptyState.hidden = true;
      previewContent.hidden = false;
    } catch {
      emptyState.hidden = false;
      previewContent.hidden = true;
    }
  }

  if (copyTextBtn) {
    copyTextBtn.addEventListener("click", async () => {
      const text = extractedTextEl ? extractedTextEl.textContent : "";
      if (!text) return;

      try {
        await navigator.clipboard.writeText(text);
        copyTextBtn.textContent = "Copied!";
        window.setTimeout(() => {
          copyTextBtn.textContent = "Copy Text";
        }, 1600);
      } catch {
        copyTextBtn.textContent = "Copy failed";
      }
    });
  }

  function openNextModal() {
    if (!nextModal) return;
    lastFocusedElement = document.activeElement;
    nextModal.hidden = false;
    nextModal.setAttribute("aria-hidden", "false");
    if (nextModalClose) nextModalClose.focus();
  }

  function closeNextModal() {
    if (!nextModal || nextModal.hidden) return;
    nextModal.hidden = true;
    nextModal.setAttribute("aria-hidden", "true");
    if (lastFocusedElement && typeof lastFocusedElement.focus === "function") {
      lastFocusedElement.focus();
    }
  }

  if (nextModalClose) nextModalClose.addEventListener("click", closeNextModal);
  if (nextModalDismiss) nextModalDismiss.addEventListener("click", closeNextModal);

  if (nextModal) {
    nextModal.addEventListener("click", (event) => {
      if (event.target === nextModal) {
        closeNextModal();
      }
    });
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeNextModal();
      closeSidebar();
    }
  });

  loadPreviewData();
});

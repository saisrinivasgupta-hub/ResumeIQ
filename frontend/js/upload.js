document.addEventListener("DOMContentLoaded", () => {
  const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

  /* Sidebar Mobile Drawer */
  const sidebar = document.getElementById("upload-sidebar");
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

  /* Upload & Validation Elements */
  const dropZone = document.getElementById("drop-zone");
  const fileInput = document.getElementById("resume-file-input");
  const browseBtn = document.getElementById("browse-files-btn");

  const errorBox = document.getElementById("upload-error");
  const errorText = document.getElementById("upload-error-text");

  const selectedCard = document.getElementById("selected-file-card");
  const selectedName = document.getElementById("selected-file-name");
  const selectedSize = document.getElementById("selected-file-size");
  const selectedStatus = document.getElementById("selected-file-status");
  const changeFileBtn = document.getElementById("change-file-btn");
  const removeFileBtn = document.getElementById("remove-file-btn");

  const analyzeBtn = document.getElementById("analyze-resume-btn");
  const analyzeSpinner = document.getElementById("analyze-spinner");
  const analyzeBtnLabel = document.getElementById("analyze-btn-label");

  const completePanel = document.getElementById("upload-complete-panel");
  const completeText = document.getElementById("upload-complete-text");
  const uploadAnotherBtn = document.getElementById("upload-another-btn");

  let selectedFile = null;
  let isProcessing = false;

  /* Helpers */
  function formatFileSize(bytes) {
    if (bytes < 1024) {
      return `${bytes} B`;
    }
    const kb = bytes / 1024;
    if (kb < 1024) {
      return `${kb.toFixed(1)} KB`;
    }
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }

  function showError(message) {
    if (!errorBox || !errorText) return;
    errorText.textContent = message;
    errorBox.hidden = false;
    if (dropZone) dropZone.classList.add("has-error");
  }

  function clearError() {
    if (!errorBox || !errorText) return;
    errorText.textContent = "";
    errorBox.hidden = true;
    if (dropZone) dropZone.classList.remove("has-error");
  }

  function hideCompletion() {
    if (completePanel) completePanel.hidden = true;
  }

  function validatePdfFile(file) {
    if (!file) {
      return { valid: false, message: "Please select a PDF resume before continuing." };
    }

    const fileNameLower = file.name.toLowerCase();
    const hasPdfExtension = fileNameLower.endsWith(".pdf");
    const hasValidMime = !file.type || file.type === "application/pdf";

    if (!hasPdfExtension || !hasValidMime) {
      return {
        valid: false,
        message: `Invalid file type ("${file.name}"). Only PDF files are supported right now.`
      };
    }

    if (file.size === 0) {
      return {
        valid: false,
        message: "The selected PDF file is empty (0 bytes). Please choose a valid resume PDF."
      };
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      return {
        valid: false,
        message: `File size (${formatFileSize(file.size)}) exceeds the 5 MB limit. Please upload a smaller PDF.`
      };
    }

    return { valid: true, message: "" };
  }

  function renderSelectedFile(file) {
    if (!selectedCard) return;
    if (!file) {
      selectedCard.hidden = true;
      return;
    }

    selectedName.textContent = file.name;
    selectedSize.textContent = formatFileSize(file.size);
    selectedStatus.textContent = "Valid PDF · Ready";
    selectedCard.hidden = false;
  }

  function clearSelection() {
    selectedFile = null;
    if (fileInput) fileInput.value = "";
    renderSelectedFile(null);
    hideCompletion();
  }

  function handleIncomingFiles(fileList) {
    if (!fileList || fileList.length === 0) return;

    hideCompletion();

    if (fileList.length > 1) {
      clearSelection();
      showError("Please upload one PDF resume at a time.");
      return;
    }

    const candidate = fileList[0];
    const result = validatePdfFile(candidate);

    if (!result.valid) {
      clearSelection();
      showError(result.message);
      return;
    }

    clearError();
    selectedFile = candidate;
    renderSelectedFile(candidate);
  }

  function openFilePicker() {
    if (isProcessing || !fileInput) return;
    fileInput.click();
  }

  /* File Picker Events */
  if (browseBtn) {
    browseBtn.addEventListener("click", (event) => {
      event.stopPropagation();
      openFilePicker();
    });
  }

  if (changeFileBtn) {
    changeFileBtn.addEventListener("click", openFilePicker);
  }

  if (removeFileBtn) {
    removeFileBtn.addEventListener("click", () => {
      if (isProcessing) return;
      clearError();
      clearSelection();
    });
  }

  if (uploadAnotherBtn) {
    uploadAnotherBtn.addEventListener("click", () => {
      if (isProcessing) return;
      clearError();
      clearSelection();
      openFilePicker();
    });
  }

  if (fileInput) {
    fileInput.addEventListener("change", (event) => {
      handleIncomingFiles(event.target.files);
    });
  }

  /* Drag and Drop Events */
  if (dropZone) {
    dropZone.addEventListener("click", openFilePicker);

    dropZone.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openFilePicker();
      }
    });

    ["dragenter", "dragover"].forEach((eventName) => {
      dropZone.addEventListener(eventName, (event) => {
        event.preventDefault();
        event.stopPropagation();
        if (!isProcessing) {
          dropZone.classList.add("is-dragover");
        }
      });
    });

    ["dragleave", "dragend"].forEach((eventName) => {
      dropZone.addEventListener(eventName, (event) => {
        event.preventDefault();
        event.stopPropagation();
        dropZone.classList.remove("is-dragover");
      });
    });

    dropZone.addEventListener("drop", (event) => {
      event.preventDefault();
      event.stopPropagation();
      dropZone.classList.remove("is-dragover");
      if (isProcessing) return;

      const droppedFiles = event.dataTransfer ? event.dataTransfer.files : null;
      handleIncomingFiles(droppedFiles);
    });
  }

  /* Analyze Button: Validate, POST to Flask Backend, and Open Preview */
  const API_BASE_URL =
    window.location.protocol === "file:" ||
    ((window.location.hostname === "127.0.0.1" || window.location.hostname === "localhost") &&
      window.location.port &&
      window.location.port !== "5000")
      ? "http://127.0.0.1:5000"
      : "";

  function setLoadingState(loading) {
    isProcessing = loading;
    if (!analyzeBtn || !analyzeSpinner || !analyzeBtnLabel) return;

    analyzeBtn.disabled = loading;
    analyzeSpinner.hidden = !loading;
    analyzeBtnLabel.textContent = loading ? "Extracting PDF Text..." : "Analyze My Resume";
  }

  if (analyzeBtn) {
    analyzeBtn.addEventListener("click", async () => {
      if (isProcessing) return;

      hideCompletion();
      const validation = validatePdfFile(selectedFile);

      if (!validation.valid) {
        showError(validation.message);
        if (dropZone) dropZone.focus();
        return;
      }

      clearError();
      setLoadingState(true);
      if (selectedStatus) {
        selectedStatus.textContent = "Uploading & Extracting...";
      }

      try {
        const formData = new FormData();
        formData.append("file", selectedFile);

        const response = await fetch(`${API_BASE_URL}/api/extract-pdf`, {
          method: "POST",
          body: formData
        });

        let payload = null;
        try {
          payload = await response.json();
        } catch {
          payload = null;
        }

        if (!response.ok || !payload || !payload.success) {
          const message =
            (payload && payload.error) ||
            "Failed to extract text from the uploaded PDF. Please try another file.";
          showError(message);
          if (selectedStatus) {
            selectedStatus.textContent =
              payload && payload.code === "not_a_resume" ? "Not a Resume PDF" : "Extraction Failed";
          }
          if (fileInput) fileInput.value = "";
          return;
        }

        sessionStorage.setItem("resumeiq_extracted_pdf", JSON.stringify(payload));
        window.location.href = "preview.html";
      } catch {
        showError(
          API_BASE_URL
            ? `Could not reach the ResumeIQ backend at ${API_BASE_URL}. Please start the Flask server (python app.py) and try again.`
            : "Could not reach the ResumeIQ backend. Please refresh or try again in a moment."
        );
        if (selectedStatus) {
          selectedStatus.textContent = "Backend Offline";
        }
      } finally {
        setLoadingState(false);
      }
    });
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeSidebar();
    }
  });
});

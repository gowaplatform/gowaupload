(() => {
  const MAX_CSV_RECORDS = 5000;
  const MAX_CSV_LINES = MAX_CSV_RECORDS + 1;
  const dropzone = document.getElementById("dropzone");
  const fileInput = document.getElementById("fileInput");
  const fileChip = document.getElementById("fileChip");
  const fileName = document.getElementById("fileName");
  const fileSize = document.getElementById("fileSize");
  const clearFile = document.getElementById("clearFile");
  const uploadBtn = document.getElementById("uploadBtn");
  const progress = document.getElementById("progress");
  const progressBar = document.getElementById("progressBar");
  const progressLabel = document.getElementById("progressLabel");
  const result = document.getElementById("result");
  const fileUrl = document.getElementById("fileUrl");
  const copyBtn = document.getElementById("copyBtn");
  const openLink = document.getElementById("openLink");
  const status = document.getElementById("status");
  const themeToggle = document.getElementById("themeToggle");
  const dropzoneMeta = document.getElementById("dropzoneMeta");
  const retentionDaysEl = document.getElementById("retentionDays");
  const footerRetention = document.getElementById("footerRetention");
  const tabs = [...document.querySelectorAll("[data-tab]")];
  const tabPanels = [...document.querySelectorAll("[data-tab-panel]")];
  const csvConvertDropzone = document.getElementById("csvConvertDropzone");
  const csvConvertFileInput = document.getElementById("csvConvertFileInput");
  const csvConvertFileChip = document.getElementById("csvConvertFileChip");
  const csvConvertFileName = document.getElementById("csvConvertFileName");
  const csvConvertFileSize = document.getElementById("csvConvertFileSize");
  const clearCsvConvertFile = document.getElementById("clearCsvConvertFile");
  const uploadCsvConvertBtn = document.getElementById("uploadCsvConvertBtn");
  const csvConvertProgress = document.getElementById("csvConvertProgress");
  const csvConvertProgressBar = document.getElementById("csvConvertProgressBar");
  const csvConvertProgressLabel = document.getElementById("csvConvertProgressLabel");
  const convertCsvBtn = document.getElementById("convertCsvBtn");
  const csvConvertStatus = document.getElementById("csvConvertStatus");
  const csvText = document.getElementById("csvText");
  const csvLineCount = document.getElementById("csvLineCount");
  const countryCodeInput = document.getElementById("countryCode");
  const csvLabelsInput = document.getElementById("csvLabels");
  const pasteBtn = document.getElementById("pasteBtn");
  const clearCsvTextBtn = document.getElementById("clearCsvTextBtn");
  const adjustCsvBtn = document.getElementById("adjustCsvBtn");
  const downloadCsvBtn = document.getElementById("downloadCsvBtn");
  const pasteStatus = document.getElementById("pasteStatus");
  const duplicateLogSection = document.getElementById("duplicateLogSection");
  const duplicateLog = document.getElementById("duplicateLog");

  function activateTab(tab) {
    tabs.forEach((item) => {
      const active = item === tab;
      item.classList.toggle("is-active", active);
      item.setAttribute("aria-selected", String(active));
      item.tabIndex = active ? 0 : -1;
    });
    tabPanels.forEach((panel) => {
      panel.hidden = panel.dataset.tabPanel !== tab.dataset.tab;
    });
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => activateTab(tab));
    tab.addEventListener("keydown", (event) => {
      let nextIndex = index;
      if (event.key === "ArrowRight") nextIndex = (index + 1) % tabs.length;
      if (event.key === "ArrowLeft") nextIndex = (index - 1 + tabs.length) % tabs.length;
      if (event.key === "Home") nextIndex = 0;
      if (event.key === "End") nextIndex = tabs.length - 1;
      if (nextIndex === index) return;
      event.preventDefault();
      tabs[nextIndex].focus();
      activateTab(tabs[nextIndex]);
    });
  });

  function updateCsvLineCount() {
    duplicateLog.value = "";
    duplicateLogSection.hidden = true;
    const lines = csvText.value.split(/\r\n|\r|\n/);
    if (lines.length > MAX_CSV_LINES) {
      csvText.value = lines.slice(0, MAX_CSV_LINES).join("\n");
      pasteStatus.textContent = `Limite de ${MAX_CSV_LINES} linhas atingido; o restante foi removido.`;
    } else {
      pasteStatus.textContent = "";
    }
    const lineCount = csvText.value.split(/\r\n|\r|\n/).length;
    csvLineCount.textContent = `${lineCount} / ${MAX_CSV_LINES} linhas`;
  }

  csvText.addEventListener("input", updateCsvLineCount);
  clearCsvTextBtn.addEventListener("click", () => {
    csvText.value = "";
    csvText.dispatchEvent(new Event("input", { bubbles: true }));
    csvText.focus();
  });

  pasteBtn.addEventListener("click", async () => {
    try {
      const clipboardText = await navigator.clipboard.readText();
      if (!clipboardText) {
        pasteStatus.textContent = "A área de transferência está vazia.";
        return;
      }
      csvText.setRangeText(
        clipboardText,
        csvText.selectionStart,
        csvText.selectionEnd,
        "end"
      );
      csvText.dispatchEvent(new Event("input", { bubbles: true }));
      csvText.focus();
    } catch {
      pasteStatus.textContent =
        "Não foi possível acessar a área de transferência. Verifique a permissão do navegador.";
    }
  });

  function getCsvPhone(line, countryCode) {
    const separatorIndex = line.search(/[,;\t]/);
    let phone = (separatorIndex < 0 ? line : line.slice(0, separatorIndex))
      .trim()
      .replace(/\D/g, "");
    if (countryCode && phone && !phone.startsWith(countryCode)) {
      phone = `${countryCode}${phone}`;
    }
    return phone;
  }

  function adjustCsvLine(line, countryCode, labels) {
    const separatorIndex = line.search(/[,;\t]/);
    const phone = getCsvPhone(line, countryCode);
    let name = separatorIndex < 0 ? phone : line.slice(separatorIndex + 1).trim();

    if (name.startsWith('"')) {
      name = name.slice(1);
      if (name.endsWith('"')) name = name.slice(0, -1);
    }
    name = name.replace(/""/g, '"').trim();
    name = name.replace(/'/g, "´").replace(/"/g, "´´");
    const quotedName = `"${name.replace(/"/g, '""')}"`;
    const formattedPhone = phone ? `+${phone}` : "";

    if (labels) {
      return `${quotedName},${formattedPhone},"${labels.replace(/"/g, '""')}"`;
    }
    return `${quotedName},${formattedPhone}`;
  }

  adjustCsvBtn.addEventListener("click", () => {
    const lines = csvText.value
      .replace(/^\uFEFF/, "")
      .split(/\r\n|\r|\n/)
      .filter((line) => line.trim());
    const hasHeader = /^(?:(?:telefone|phone_number)\s*[;,\t]\s*(?:nome|name)|(?:nome|name)\s*[;,\t]\s*(?:telefone|phone_number)(?:\s*[;,\t]\s*labels)?)$/i
      .test((lines[0] || "").trim());
    const countryCode = countryCodeInput.value.replace(/\D/g, "");
    const labels = csvLabelsInput.value.trim();
    const sourceLines = lines.slice(hasHeader ? 1 : 0);
    const seenPhones = new Set();
    const duplicates = [];
    const records = [];
    sourceLines.forEach((line) => {
      const phone = getCsvPhone(line, countryCode);
      if (phone && seenPhones.has(phone)) {
        duplicates.push(line);
        return;
      }
      if (phone) seenPhones.add(phone);
      records.push(adjustCsvLine(line, countryCode, labels));
    });
    const outputLines = [labels ? "name,phone_number,labels" : "name,phone_number", ...records];
    const wasTruncated = outputLines.length > MAX_CSV_LINES;

    csvText.value = outputLines.slice(0, MAX_CSV_LINES).join("\n");
    csvText.dispatchEvent(new Event("input", { bubbles: true }));
    pasteStatus.textContent = wasTruncated
      ? `CSV ajustado; o conteúdo foi limitado a ${MAX_CSV_RECORDS} registros.`
      : `CSV ajustado: ${Math.min(records.length, MAX_CSV_RECORDS)} registros.`;
    duplicateLog.value = duplicates.join("\n");
    duplicateLogSection.hidden = duplicates.length === 0;
  });

  downloadCsvBtn.addEventListener("click", () => {
    const now = new Date();
    const dateParts = [now.getDate(), now.getMonth() + 1, now.getFullYear()]
      .map((part) => String(part).padStart(2, "0"));
    const filename = `${dateParts.join("-")}.csv`;
    const fileUrl = URL.createObjectURL(
      new Blob([csvText.value], { type: "text/csv;charset=utf-8" })
    );
    const downloadLink = document.createElement("a");
    downloadLink.href = fileUrl;
    downloadLink.download = filename;
    document.body.appendChild(downloadLink);
    downloadLink.click();
    downloadLink.remove();
    window.setTimeout(() => URL.revokeObjectURL(fileUrl), 0);
  });

  let selectedFile = null;
  let config = {
    maxFileSizeMb: 100,
    maxFileSizeBytes: 100 * 1024 * 1024,
    allowedExtensions: [
      "zip",
      "mp4",
      "ogg",
      "aac",
      "mp3",
      "xls",
      "xlsx",
      "doc",
      "docx",
      "pdf",
      "txt",
      "jpg",
      "jpeg",
      "png",
      "gif",
      "csv",
    ],
    retentionDays: 30,
  };

  function preferredTheme() {
    const saved = localStorage.getItem("gowaupload-theme");
    if (saved === "light" || saved === "dark") return saved;
    return window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("gowaupload-theme", theme);
  }

  applyTheme(preferredTheme());

  themeToggle.addEventListener("click", () => {
    const next =
      document.documentElement.getAttribute("data-theme") === "dark"
        ? "light"
        : "dark";
    applyTheme(next);
  });

  function applyConfig(next) {
    config = next;
    const allowed = config.allowedExtensions;
    fileInput.accept = allowed.map((ext) => `.${ext}`).join(",");
    dropzoneMeta.innerHTML = `${allowed.join(" · ")} — máx. ${config.maxFileSizeMb}&nbsp;MB`;
    retentionDaysEl.textContent = `${config.retentionDays} dias`;
    footerRetention.textContent = `Retenção de ${config.retentionDays} dias`;
  }

  async function loadConfig() {
    try {
      const res = await fetch("/api/config");
      if (!res.ok) throw new Error("Falha ao carregar config");
      applyConfig(await res.json());
    } catch {
      applyConfig(config);
    }
  }

  function formatBytes(bytes) {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }

  function setStatus(message, type = "") {
    status.textContent = message;
    status.className = type ? `status is-${type}` : "status";
  }

  function extensionOf(name) {
    const i = name.lastIndexOf(".");
    return i >= 0 ? name.slice(i + 1).toLowerCase() : "";
  }

  function resetResult() {
    result.hidden = true;
    fileUrl.value = "";
    openLink.href = "#";
  }

  function clearSelection() {
    selectedFile = null;
    fileInput.value = "";
    fileChip.hidden = true;
    uploadBtn.disabled = true;
    progress.hidden = true;
    progressBar.style.width = "0%";
    progressLabel.textContent = "0%";
    resetResult();
    setStatus("");
  }

  function selectFile(file) {
    if (!file) return;

    const allowed = new Set(config.allowedExtensions);
    const ext = extensionOf(file.name);
    if (!allowed.has(ext)) {
      clearSelection();
      setStatus(
        `Formato não permitido. Use: ${config.allowedExtensions.join(", ")}.`,
        "error"
      );
      return;
    }

    if (file.size > config.maxFileSizeBytes) {
      clearSelection();
      setStatus(
        `Arquivo muito grande. O tamanho máximo é ${config.maxFileSizeMb} MB.`,
        "error"
      );
      return;
    }

    selectedFile = file;
    fileName.textContent = file.name;
    fileSize.textContent = formatBytes(file.size);
    fileChip.hidden = false;
    uploadBtn.disabled = false;
    progress.hidden = true;
    resetResult();
    setStatus("");
  }

  let selectedCsvFile = null;
  let uploadedCsvFilename = null;
  let csvUploading = false;

  function setCsvConvertStatus(message, type = "") {
    csvConvertStatus.textContent = message;
    csvConvertStatus.className = type ? `status is-${type}` : "status";
  }

  function clearCsvConvertSelection() {
    selectedCsvFile = null;
    uploadedCsvFilename = null;
    csvConvertFileInput.value = "";
    csvConvertFileChip.hidden = true;
    uploadCsvConvertBtn.disabled = true;
    convertCsvBtn.hidden = true;
    csvConvertProgress.hidden = true;
    csvConvertProgressBar.style.width = "0%";
    csvConvertProgressLabel.textContent = "0%";
    setCsvConvertStatus("");
  }

  function selectCsvConvertFile(file) {
    if (!file) return;
    clearCsvConvertSelection();

    if (extensionOf(file.name) !== "csv") {
      setCsvConvertStatus("Selecione um arquivo no formato .csv.", "error");
      return;
    }
    if (file.size > config.maxFileSizeBytes) {
      setCsvConvertStatus(
        `Arquivo muito grande. O tamanho máximo é ${config.maxFileSizeMb} MB.`,
        "error"
      );
      return;
    }

    selectedCsvFile = file;
    csvConvertFileName.textContent = file.name;
    csvConvertFileSize.textContent = formatBytes(file.size);
    csvConvertFileChip.hidden = false;
    uploadCsvConvertBtn.disabled = false;
  }

  csvConvertDropzone.addEventListener("click", () => {
    if (!csvUploading) csvConvertFileInput.click();
  });
  csvConvertDropzone.addEventListener("keydown", (event) => {
    if (!csvUploading && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      csvConvertFileInput.click();
    }
  });
  csvConvertFileInput.addEventListener("change", () => {
    selectCsvConvertFile(csvConvertFileInput.files?.[0]);
  });
  ["dragenter", "dragover"].forEach((eventName) => {
    csvConvertDropzone.addEventListener(eventName, (event) => {
      event.preventDefault();
      if (csvUploading) return;
      csvConvertDropzone.classList.add("is-dragover");
    });
  });
  ["dragleave", "drop"].forEach((eventName) => {
    csvConvertDropzone.addEventListener(eventName, (event) => {
      event.preventDefault();
      csvConvertDropzone.classList.remove("is-dragover");
    });
  });
  csvConvertDropzone.addEventListener("drop", (event) => {
    if (csvUploading) return;
    selectCsvConvertFile(event.dataTransfer?.files?.[0]);
  });
  clearCsvConvertFile.addEventListener("click", clearCsvConvertSelection);

  uploadCsvConvertBtn.addEventListener("click", () => {
    if (!selectedCsvFile) return;

    const formData = new FormData();
    formData.append("file", selectedCsvFile);
    csvUploading = true;
    uploadCsvConvertBtn.disabled = true;
    clearCsvConvertFile.disabled = true;
    csvConvertProgress.hidden = false;
    csvConvertProgressBar.style.width = "0%";
    csvConvertProgressLabel.textContent = "0%";
    setCsvConvertStatus("Enviando CSV...");

    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/upload");
    xhr.upload.addEventListener("progress", (event) => {
      if (!event.lengthComputable) return;
      const percent = Math.round((event.loaded / event.total) * 100);
      csvConvertProgressBar.style.width = `${percent}%`;
      csvConvertProgressLabel.textContent = `${percent}%`;
    });
    xhr.addEventListener("load", () => {
      csvUploading = false;
      uploadCsvConvertBtn.disabled = false;
      clearCsvConvertFile.disabled = false;
      let data = null;
      try {
        data = JSON.parse(xhr.responseText || "");
      } catch {
        data = null;
      }

      if (xhr.status >= 200 && xhr.status < 300 && data?.success) {
        uploadedCsvFilename = data.filename;
        csvConvertProgressBar.style.width = "100%";
        csvConvertProgressLabel.textContent = "100%";
        convertCsvBtn.hidden = false;
        setCsvConvertStatus(
          "CSV enviado. Agora você pode converter o arquivo para Excel.",
          "ok"
        );
        return;
      }
      setCsvConvertStatus(
        data?.error || `Falha ao enviar o CSV. Código ${xhr.status}.`,
        "error"
      );
    });
    xhr.addEventListener("error", () => {
      csvUploading = false;
      uploadCsvConvertBtn.disabled = false;
      clearCsvConvertFile.disabled = false;
      setCsvConvertStatus("Erro de rede ao enviar o CSV.", "error");
    });
    xhr.send(formData);
  });

  convertCsvBtn.addEventListener("click", async () => {
    if (!uploadedCsvFilename) return;

    convertCsvBtn.disabled = true;
    setCsvConvertStatus("Convertendo para Excel...");
    try {
      const response = await fetch(
        `/api/convert-csv/${encodeURIComponent(uploadedCsvFilename)}`,
        { method: "POST" }
      );
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || `Falha na conversão. Código ${response.status}.`);
      }

      const excelBlob = await response.blob();
      if (!excelBlob.size) throw new Error("O arquivo Excel gerado está vazio.");

      const downloadUrl = URL.createObjectURL(excelBlob);
      const downloadLink = document.createElement("a");
      downloadLink.href = downloadUrl;
      downloadLink.download = `${selectedCsvFile.name.replace(/\.[^.]+$/, "")}.xlsx`;
      document.body.appendChild(downloadLink);
      downloadLink.click();
      downloadLink.remove();
      window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 0);
      setCsvConvertStatus("Conversão concluída. O download do arquivo Excel foi iniciado.", "ok");
    } catch (error) {
      setCsvConvertStatus(error.message, "error");
    } finally {
      convertCsvBtn.disabled = false;
    }
  });

  dropzone.addEventListener("click", () => fileInput.click());
  dropzone.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      fileInput.click();
    }
  });

  fileInput.addEventListener("change", () => {
    selectFile(fileInput.files?.[0]);
  });

  ["dragenter", "dragover"].forEach((eventName) => {
    dropzone.addEventListener(eventName, (e) => {
      e.preventDefault();
      dropzone.classList.add("is-dragover");
    });
  });

  ["dragleave", "drop"].forEach((eventName) => {
    dropzone.addEventListener(eventName, (e) => {
      e.preventDefault();
      dropzone.classList.remove("is-dragover");
    });
  });

  dropzone.addEventListener("drop", (e) => {
    selectFile(e.dataTransfer?.files?.[0]);
  });

  clearFile.addEventListener("click", clearSelection);

  uploadBtn.addEventListener("click", () => {
    if (!selectedFile) return;

    const formData = new FormData();
    formData.append("file", selectedFile);

    uploadBtn.disabled = true;
    progress.hidden = false;
    progressBar.style.width = "0%";
    progressLabel.textContent = "0%";
    resetResult();
    setStatus("Enviando...");

    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/upload");

    xhr.upload.addEventListener("progress", (e) => {
      if (!e.lengthComputable) return;
      const pct = Math.round((e.loaded / e.total) * 100);
      progressBar.style.width = `${pct}%`;
      progressLabel.textContent = `${pct}%`;
    });

    xhr.addEventListener("load", () => {
      uploadBtn.disabled = false;
      let data = null;
      const rawResponse = xhr.responseText || "";

      if (rawResponse) {
        try {
          data = JSON.parse(rawResponse);
        } catch {
          data = null;
        }
      }

      if (xhr.status >= 200 && xhr.status < 300 && data?.success) {
        progressBar.style.width = "100%";
        progressLabel.textContent = "100%";
        fileUrl.value = data.url;
        openLink.href = data.url;
        result.hidden = false;
        const days = data.retentionDays || config.retentionDays;
        setStatus(
          `Upload concluído. O arquivo ficará disponível por ${days} dias.`,
          "ok"
        );
        return;
      }

      if (data?.error) {
        setStatus(data.error, "error");
        return;
      }

      if (xhr.status === 413) {
        setStatus(
          `Arquivo muito grande. O tamanho máximo é ${config.maxFileSizeMb} MB.`,
          "error"
        );
        return;
      }

      if (rawResponse.trim()) {
        setStatus(`Falha no upload: ${rawResponse.trim()}`, "error");
      } else {
        setStatus(`Falha no upload. Código ${xhr.status}.`, "error");
      }
    });

    xhr.addEventListener("error", () => {
      uploadBtn.disabled = false;
      setStatus("Erro de rede ao enviar o arquivo.", "error");
    });

    xhr.send(formData);
  });

  copyBtn.addEventListener("click", async () => {
    if (!fileUrl.value) return;
    try {
      await navigator.clipboard.writeText(fileUrl.value);
      setStatus("Link copiado!", "ok");
    } catch {
      fileUrl.select();
      document.execCommand("copy");
      setStatus("Link copiado!", "ok");
    }
  });

  loadConfig();
})();

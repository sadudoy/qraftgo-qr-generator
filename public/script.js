const qrText = document.getElementById("qrText");
const qrcodeContainer = document.getElementById("qrcode");
const emptyState = document.getElementById("emptyState");

const foregroundColor = document.getElementById("foregroundColor");
const backgroundColor = document.getElementById("backgroundColor");
const foregroundValue = document.getElementById("foregroundValue");
const backgroundValue = document.getElementById("backgroundValue");

const qrSize = document.getElementById("qrSize");
const sizeValue = document.getElementById("sizeValue");

const charCount = document.getElementById("charCount");

const downloadBtn = document.getElementById("downloadBtn");
const copyBtn = document.getElementById("copyBtn");
const clearBtn = document.getElementById("clearBtn");
const navGenerate = document.getElementById("navGenerate");
const inputLabel = document.getElementById("inputLabel");

const heroQr = document.getElementById("heroQr");

let qrCode = null;
let debounceTimer = null;
let currentType = "url";

const typeConfig = {
  url: {
    label: "Website URL",
    placeholder: "https://yourwebsite.com",
  },
  text: {
    label: "Text",
    placeholder: "Write anything you want...",
  },
  email: {
    label: "Email address",
    placeholder: "hello@example.com",
  },
  phone: {
    label: "Phone number",
    placeholder: "+1 555 123 4567",
  },
};

function generateQRCode() {
  const text = qrText.value.trim();

  updateCharacterCount();

  if (!text) {
    clearQRCode(false);
    return;
  }

  let encodedText = text;

  if (currentType === "email") {
    encodedText = `mailto:${text}`;
  }

  if (currentType === "phone") {
    encodedText = `tel:${text}`;
  }

  qrcodeContainer.innerHTML = "";

  const size = Number(qrSize.value);

  qrCode = new QRCode(qrcodeContainer, {
    text: encodedText,
    width: size,
    height: size,
    colorDark: foregroundColor.value,
    colorLight: backgroundColor.value,
    correctLevel: QRCode.CorrectLevel.H,
  });

  emptyState.style.display = "none";
  qrcodeContainer.style.display = "block";

  downloadBtn.disabled = false;
  copyBtn.disabled = false;

  document.getElementById("scanInfo").hidden = false;
}

function clearQRCode(resetInput = true) {
  qrCode = null;
  qrcodeContainer.innerHTML = "";
  qrcodeContainer.style.display = "none";
  emptyState.style.display = "flex";
  downloadBtn.disabled = true;
  copyBtn.disabled = true;
  document.getElementById("scanInfo").hidden = true;

  if (resetInput) {
    qrText.value = "";
  }

  updateCharacterCount();
}

function updateCharacterCount() {
  charCount.textContent = `${qrText.value.length} / 2000`;
}

function updateSize() {
  sizeValue.textContent = `${qrSize.value} px`;
}

function updateColors() {
  foregroundValue.textContent = foregroundColor.value.toUpperCase();
  backgroundValue.textContent = backgroundColor.value.toUpperCase();
}

function scheduleGeneration() {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(generateQRCode, 180);
}

function downloadQRCode() {
  if (!qrCode) {
    return;
  }

  const canvas = qrcodeContainer.querySelector("canvas");

  if (!canvas) {
    showToast("Unable to create image");
    return;
  }

  const margin = 36;

  const finalCanvas = document.createElement("canvas");
  finalCanvas.width = canvas.width + margin * 2;
  finalCanvas.height = canvas.height + margin * 2;

  const ctx = finalCanvas.getContext("2d");
  ctx.fillStyle = backgroundColor.value;
  ctx.fillRect(0, 0, finalCanvas.width, finalCanvas.height);
  ctx.drawImage(canvas, margin, margin);

  finalCanvas.toBlob((blob) => {
    if (!blob) {
      return;
    }

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `qraft-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);

    showToast("QR code downloaded");
  }, "image/png");
}

async function copyQRCode() {
  if (!qrCode) {
    return;
  }

  const canvas = qrcodeContainer.querySelector("canvas");

  if (!canvas) {
    return;
  }

  try {
    const blob = await new Promise((resolve) =>
      canvas.toBlob(resolve, "image/png"),
    );

    await navigator.clipboard.write([
      new ClipboardItem({
        "image/png": blob,
      }),
    ]);

    showToast("QR copied to clipboard");
  } catch {
    showToast("Clipboard unavailable");
  }
}

function initHeroQR() {
  if (!heroQr) return;

  const sampleUrl = "https://qraftgo.web.app";
  heroQr.innerHTML = "";

  new QRCode(heroQr, {
    text: sampleUrl,
    width: 300,
    height: 300,
    colorDark: "#0b0d14",
    colorLight: "#ffffff",
    correctLevel: QRCode.CorrectLevel.H,
  });

  const canvas = heroQr.querySelector("canvas");
  if (canvas) {
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.objectFit = "contain";
    canvas.style.borderRadius = "10px";
  }
}

document.querySelectorAll(".type-tab").forEach((button) => {
  button.addEventListener("click", () => {
    document
      .querySelectorAll(".type-tab")
      .forEach((tab) => tab.classList.remove("active"));

    button.classList.add("active");

    currentType = button.dataset.type;

    const config = typeConfig[currentType];

    inputLabel.textContent = config.label;
    qrText.placeholder = config.placeholder;
    qrText.focus();

    scheduleGeneration();
  });
});

document.querySelectorAll(".preset").forEach((preset) => {
  preset.addEventListener("click", () => {
    document
      .querySelectorAll(".preset")
      .forEach((item) => item.classList.remove("active"));

    preset.classList.add("active");

    foregroundColor.value = preset.dataset.color;
    updateColors();
    scheduleGeneration();
  });
});

qrText.addEventListener("input", () => {
  updateCharacterCount();
  scheduleGeneration();
});

foregroundColor.addEventListener("input", () => {
  updateColors();
  scheduleGeneration();
});

backgroundColor.addEventListener("input", () => {
  updateColors();
  scheduleGeneration();
});

qrSize.addEventListener("input", () => {
  updateSize();
  scheduleGeneration();
});

downloadBtn.addEventListener("click", downloadQRCode);
copyBtn.addEventListener("click", copyQRCode);

clearBtn.addEventListener("click", () => {
  qrText.value = "";
  currentType = "url";

  document
    .querySelectorAll(".type-tab")
    .forEach((tab) => tab.classList.remove("active"));

  document.querySelector('.type-tab[data-type="url"]').classList.add("active");

  inputLabel.textContent = typeConfig.url.label;
  qrText.placeholder = typeConfig.url.placeholder;

  foregroundColor.value = "#1a1a2e";
  backgroundColor.value = "#ffffff";
  qrSize.value = "320";

  updateColors();
  updateSize();

  document
    .querySelectorAll(".preset")
    .forEach((item) => item.classList.remove("active"));

  document.querySelector('.preset[data-color="#1a1a2e"]').classList.add("active");

  clearQRCode();
  qrText.focus();
});

navGenerate.addEventListener("click", () => {
  document.getElementById("generator").scrollIntoView({
    behavior: "smooth",
  });

  setTimeout(() => qrText.focus(), 500);
});

let toastTimer;

function showToast(message) {
  let toast = document.querySelector(".toast");

  if (!toast) {
    toast = document.createElement("div");
    toast.className = "toast";
    document.body.appendChild(toast);
  }

  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(toastTimer);

  toastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2200);
}

document.addEventListener("keydown", (event) => {
  if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
    event.preventDefault();
    clearTimeout(debounceTimer);
    generateQRCode();
  }
});

updateCharacterCount();
updateColors();
updateSize();
clearQRCode(false);
initHeroQR();
const dropZone = document.getElementById("dropZone");
const imageInput = document.getElementById("imageInput");
const fileNameDisplay = document.getElementById("fileNameDisplay");
const watermarkTextInput = document.getElementById("watermarkText");
const watermarkDateInput = document.getElementById("watermarkDate");

const opacitySlider = document.getElementById("opacitySlider");
const opacityValue = document.getElementById("opacityValue");
const fontSizeSlider = document.getElementById("fontSizeSlider");
const fontSizeValue = document.getElementById("fontSizeValue");
const gapSlider = document.getElementById("gapSlider");
const gapValue = document.getElementById("gapValue");
const textColorPicker = document.getElementById("textColorPicker");
const colorHexValue = document.getElementById("colorHexValue");

const downloadBtn = document.getElementById("downloadBtn");
const previewCanvas = document.getElementById("previewCanvas");
const ctx = previewCanvas.getContext("2d");
const emptyState = document.getElementById("emptyState");
const imageDimensions = document.getElementById("imageDimensions");
const toast = document.getElementById("toast");
const toastText = document.getElementById("toastText");

let uploadedImage = null;
let currentFileName = "picture-watermark";

function showToast(message) {
  toastText.textContent = message;
  toast.classList.remove("translate-y-20", "opacity-0");
  setTimeout(() => {
    toast.classList.add("translate-y-20", "opacity-0");
  }, 3000);
}

function setDefaultTodayDate() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  watermarkDateInput.value = `${year}-${month}-${day}`;
}

function formatDateToIndonesian(dateStr) {
  if (!dateStr) return "";
  const parts = dateStr.split("-");
  if (parts.length !== 3) return dateStr;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

function handleImageFile(file) {
  if (!file) return;

  const validTypes = ["image/png", "image/jpeg", "image/jpg", "image/webp"];
  if (!validTypes.includes(file.type)) {
    showToast("Please use PNG, JPG, or WEBP file format.");
    return;
  }

  currentFileName = file.name.replace(/\.[^/.]+$/, "");
  fileNameDisplay.textContent = `File: ${file.name}`;
  fileNameDisplay.classList.remove("hidden");

  const reader = new FileReader();
  reader.onload = function (event) {
    const img = new Image();
    img.onload = function () {
      uploadedImage = img;
      emptyState.classList.add("hidden");
      previewCanvas.classList.remove("hidden");
      downloadBtn.disabled = false;
      imageDimensions.textContent = `${img.width} x ${img.height} px`;
      imageDimensions.classList.remove("hidden");
      drawWatermark();
    };
    img.onerror = function () {
      showToast("Failed to load file. Please try again.");
    };
    img.src = event.target.result;
  };
  reader.readAsDataURL(file);
}

function drawWatermark() {
  if (!uploadedImage) return;

  previewCanvas.width = uploadedImage.width;
  previewCanvas.height = uploadedImage.height;

  ctx.drawImage(uploadedImage, 0, 0);

  const text = watermarkTextInput.value.trim();
  const dateFormatted = formatDateToIndonesian(watermarkDateInput.value);
  const combinedLabel = [text, dateFormatted].filter(Boolean).join(" • ");

  if (!combinedLabel) return;

  const opacity = parseFloat(opacitySlider.value);
  const baseFontSize = parseInt(fontSizeSlider.value, 10);
  const gap = parseInt(gapSlider.value, 10);
  const color = textColorPicker.value;

  const scaleFactor = Math.max(
    1,
    Math.min(uploadedImage.width, uploadedImage.height) / 800,
  );
  const fontSize = Math.round(baseFontSize * scaleFactor);
  const scaledGap = Math.round(gap * scaleFactor);

  ctx.save();
  ctx.globalAlpha = opacity;
  ctx.font = `bold ${fontSize}px Inter, Arial, sans-serif`;
  ctx.fillStyle = color;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  ctx.shadowColor = "rgba(0, 0, 0, 0.35)";
  ctx.shadowBlur = Math.max(2, fontSize * 0.1);
  ctx.shadowOffsetX = 1;
  ctx.shadowOffsetY = 1;

  const textWidth = ctx.measureText(combinedLabel).width;
  const stepX = textWidth + scaledGap;
  const stepY = fontSize + scaledGap;

  const angle = -30 * (Math.PI / 180);
  const diagonal = Math.sqrt(
    uploadedImage.width ** 2 + uploadedImage.height ** 2,
  );

  ctx.translate(uploadedImage.width / 2, uploadedImage.height / 2);
  ctx.rotate(angle);

  let rowIndex = 0;
  for (let y = -diagonal; y < diagonal; y += stepY) {
    const offsetX = rowIndex % 2 === 0 ? 0 : stepX / 2;
    for (let x = -diagonal; x < diagonal; x += stepX) {
      ctx.fillText(combinedLabel, x + offsetX, y);
    }
    rowIndex++;
  }
  ctx.restore();
}

dropZone.addEventListener("click", () => imageInput.click());

imageInput.addEventListener("change", (e) => {
  if (e.target.files && e.target.files[0]) {
    handleImageFile(e.target.files[0]);
  }
});

dropZone.addEventListener("dragover", (e) => {
  e.preventDefault();
  dropZone.classList.add("border-indigo-500", "bg-indigo-50");
});
dropZone.addEventListener("dragleave", () => {
  dropZone.classList.remove("border-indigo-500", "bg-indigo-50");
});
dropZone.addEventListener("drop", (e) => {
  e.preventDefault();
  dropZone.classList.remove("border-indigo-500", "bg-indigo-50");
  if (e.dataTransfer.files && e.dataTransfer.files[0]) {
    handleImageFile(e.dataTransfer.files[0]);
  }
});

watermarkTextInput.addEventListener("input", drawWatermark);
watermarkDateInput.addEventListener("input", drawWatermark);

opacitySlider.addEventListener("input", () => {
  opacityValue.textContent = `${Math.round(opacitySlider.value * 100)}%`;
  drawWatermark();
});

fontSizeSlider.addEventListener("input", () => {
  fontSizeValue.textContent = `${fontSizeSlider.value}px`;
  drawWatermark();
});

gapSlider.addEventListener("input", () => {
  gapValue.textContent = `${gapSlider.value}px`;
  drawWatermark();
});

textColorPicker.addEventListener("input", () => {
  colorHexValue.textContent = textColorPicker.value.toUpperCase();
  drawWatermark();
});

downloadBtn.addEventListener("click", () => {
  if (!uploadedImage) return;
  try {
    const link = document.createElement("a");
    link.download = `${currentFileName}-watermark.png`;
    link.href = previewCanvas.toDataURL("image/png", 1.0);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast("Download file successful");
  } catch (err) {
    console.error(err);
    showToast("Error. Download failed. Please try again.");
  }
});

window.addEventListener("DOMContentLoaded", () => {
  setDefaultTodayDate();
});

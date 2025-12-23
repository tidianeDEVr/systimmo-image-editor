import {
  Canvas,
  Rect,
  Circle,
  Triangle,
  Polygon,
  Line,
  Textbox,
  Image as FabricImage,
  FabricObject,
  Pattern,
  Gradient,
  Point,
  filters,
  ActiveSelection,
} from "fabric";

import templatesData from "./data/templates.json";
import shapesData from "./data/shapes.json";

const elements = {
  presetSelect: document.getElementById("preset-select"),
  customWidth: document.getElementById("custom-width"),
  customHeight: document.getElementById("custom-height"),
  applyCustomSize: document.getElementById("apply-custom-size"),
  uploadImage: document.getElementById("upload-image"),
  imageInput: document.getElementById("image-input"),
  uploadBackground: document.getElementById("upload-background"),
  bgInput: document.getElementById("bg-input"),
  addTitle: document.getElementById("add-title"),
  addText: document.getElementById("add-text"),
  addPrice: document.getElementById("add-price"),
  addRect: document.getElementById("add-rect"),
  addCircle: document.getElementById("add-circle"),
  addTriangle: document.getElementById("add-triangle"),
  addLine: document.getElementById("add-line"),
  templateButtons: document.querySelectorAll("[data-template]"),
  bgColor: document.getElementById("bg-color"),
  lockBackground: document.getElementById("lock-background"),
  unlockBackground: document.getElementById("unlock-background"),
  emptySelection: document.getElementById("empty-selection"),
  fillColor: document.getElementById("fill-color"),
  shapeFill: document.getElementById("shape-fill"),
  shapeFillMode: document.getElementById("shape-fill-mode"),
  shapeFillSolid: document.getElementById("shape-fill-solid"),
  shapeFillGradient: document.getElementById("shape-fill-gradient"),
  shapeGradientStart: document.getElementById("shape-gradient-start"),
  shapeGradientEnd: document.getElementById("shape-gradient-end"),
  shapeGradientDirection: document.getElementById("shape-gradient-direction"),
  shapeImageFill: document.getElementById("shape-image-fill"),
  shapeImageInput: document.getElementById("shape-image-input"),
  strokeColor: document.getElementById("stroke-color"),
  strokeWidth: document.getElementById("stroke-width"),
  opacity: document.getElementById("opacity"),
  fontFamily: document.getElementById("font-family"),
  fontSize: document.getElementById("font-size"),
  fontBold: document.getElementById("font-bold"),
  fontItalic: document.getElementById("font-italic"),
  fontUnderline: document.getElementById("font-underline"),
  alignButtons: document.querySelectorAll("[data-align]"),
  filterBrightness: document.getElementById("filter-brightness"),
  filterContrast: document.getElementById("filter-contrast"),
  filterSaturation: document.getElementById("filter-saturation"),
  resetFilters: document.getElementById("reset-filters"),
  setAsBackground: document.getElementById("set-as-background"),
  undo: document.getElementById("undo"),
  redo: document.getElementById("redo"),
  duplicate: document.getElementById("duplicate"),
  delete: document.getElementById("delete"),
  bringForward: document.getElementById("bring-forward"),
  sendBackward: document.getElementById("send-backward"),
  exportBtn: document.getElementById("export"),
  projectName: document.getElementById("project-name"),
  toggleGuides: document.getElementById("toggle-guides"),
  toggleSnap: document.getElementById("toggle-snap"),
  sizeLabel: document.getElementById("size-label"),
  zoomRange: document.getElementById("zoom-range"),
  zoomLabel: document.getElementById("zoom-label"),
  zoomFit: document.getElementById("zoom-fit"),
  canvasStage: document.getElementById("canvas-stage"),
  canvasFrame: document.getElementById("canvas-frame"),
  contextMenu: document.getElementById("context-menu"),
  contextItems: document.querySelectorAll(".context-item"),
  shapesModal: document.getElementById("shapes-modal"),
  shapesContainer: document.getElementById("shapes-container"),
  openShapesPanel: document.getElementById("open-shapes-panel"),
  closeShapesModal: document.getElementById("close-shapes-modal"),
};

const presets = [
  {
    id: "gads-responsive",
    label: "Google Ads 1200 x 628 (responsive)",
    width: 1200,
    height: 628,
  },
  {
    id: "gads-square",
    label: "Carre 1080 x 1080",
    width: 1080,
    height: 1080,
  },
  {
    id: "gads-rect",
    label: "Medium rectangle 300 x 250",
    width: 300,
    height: 250,
  },
  {
    id: "gads-large",
    label: "Large rectangle 336 x 280",
    width: 336,
    height: 280,
  },
  {
    id: "gads-leaderboard",
    label: "Leaderboard 728 x 90",
    width: 728,
    height: 90,
  },
  {
    id: "gads-portrait",
    label: "Portrait 600 x 900",
    width: 600,
    height: 900,
  },
];

FabricObject.prototype.transparentCorners = false;
FabricObject.prototype.cornerStyle = "circle";
FabricObject.prototype.cornerColor = "#d97706";
FabricObject.prototype.cornerStrokeColor = "#3c2c17";
FabricObject.prototype.borderColor = "#f4b860";

const canvas = new Canvas("editor-canvas", {
  preserveObjectStacking: true,
  backgroundColor: "transparent",
  selectionColor: "rgba(244, 184, 96, 0.25)",
  selectionBorderColor: "#d97706",
  selectionLineWidth: 1,
});

const cursorDefaults = {
  default: canvas.defaultCursor,
  hover: canvas.hoverCursor,
};

const PAGE_BACKGROUND_NAME = "page-background";

const state = {
  history: [],
  historyIndex: -1,
  isRestoring: false,
  safeAreaRect: null,
  guideVisible: true,
  backgroundObject: null,
  pageRect: null,
  pageColor: "#ffffff",
  zoom: 1,
  fitZoom: 1,
  isFit: true,
  activePreset: presets[0],
  isPanning: false,
  isSpaceDown: false,
  lastPosX: 0,
  lastPosY: 0,
  selectionEnabled: true,
  snapEnabled: true,
  snapThreshold: 10,
  alignmentGuides: [],
  clipboard: null,
  hoveredPlaceholder: null,
};

const panelGroups = {
  common: document.querySelectorAll('[data-panel="common"]'),
  text: document.querySelectorAll('[data-panel="text"]'),
  shape: document.querySelectorAll('[data-panel="shape"]'),
  image: document.querySelectorAll('[data-panel="image"]'),
};

const zoomLimits = {
  min: Number(elements.zoomRange.min),
  max: Number(elements.zoomRange.max),
};

function initPresets() {
  presets.forEach((preset) => {
    const option = document.createElement("option");
    option.value = preset.id;
    option.textContent = preset.label;
    elements.presetSelect.appendChild(option);
  });
  elements.presetSelect.value = state.activePreset.id;
  elements.customWidth.value = state.activePreset.width;
  elements.customHeight.value = state.activePreset.height;
}

function updateSizeLabel() {
  elements.sizeLabel.textContent = `${canvas.getWidth()} x ${canvas.getHeight()}`;
}

function updateSafeArea() {
  const margin = Math.round(Math.min(canvas.getWidth(), canvas.getHeight()) * 0.06);
  if (!state.safeAreaRect) {
    state.safeAreaRect = new Rect({
      left: margin,
      top: margin,
      width: canvas.getWidth() - margin * 2,
      height: canvas.getHeight() - margin * 2,
      fill: "transparent",
      stroke: "rgba(27, 27, 31, 0.4)",
      strokeDashArray: [10, 6],
      strokeWidth: 2,
      selectable: false,
      evented: false,
      name: "safe-area",
    });
    state.safeAreaRect.excludeFromExport = true;
    canvas.add(state.safeAreaRect);
  } else {
    state.safeAreaRect.set({
      left: margin,
      top: margin,
      width: canvas.getWidth() - margin * 2,
      height: canvas.getHeight() - margin * 2,
    });
  }
  state.safeAreaRect.visible = state.guideVisible;
  canvas.bringObjectToFront(state.safeAreaRect);
}

function positionBackgroundLayers() {
  if (state.pageRect) {
    if (!canvas.getObjects().includes(state.pageRect)) {
      canvas.add(state.pageRect);
    }
    canvas.sendObjectToBack(state.pageRect);
  }

  if (state.backgroundObject && canvas.getObjects().includes(state.backgroundObject)) {
    // In Fabric.js v6, use sendObjectToBack then bring forward once
    canvas.sendObjectToBack(state.backgroundObject);
    if (state.pageRect) {
      canvas.bringObjectForward(state.backgroundObject);
    }
  }
}

function ensurePageBackground(color = state.pageColor) {
  const fill = color || "#ffffff";
  state.pageColor = fill;

  if (!state.pageRect) {
    state.pageRect = new Rect({
      left: 0,
      top: 0,
      width: canvas.getWidth(),
      height: canvas.getHeight(),
      fill,
      selectable: false,
      evented: false,
      hasControls: false,
      lockMovementX: true,
      lockMovementY: true,
      lockScalingX: true,
      lockScalingY: true,
      lockRotation: true,
      name: PAGE_BACKGROUND_NAME,
    });
  }

  state.pageRect.set({
    left: 0,
    top: 0,
    width: canvas.getWidth(),
    height: canvas.getHeight(),
    fill,
  });

  if (!canvas.getObjects().includes(state.pageRect)) {
    canvas.add(state.pageRect);
  }

  positionBackgroundLayers();
}

function resizeCanvas(width, height) {
  canvas.setDimensions({ width, height });
  ensurePageBackground();
  updateSafeArea();
  updateSizeLabel();
  fitToWorkspace(true);
  canvas.requestRenderAll();
}

function fitToWorkspace(forceCenter = false) {
  const rect = elements.canvasStage.getBoundingClientRect();
  const padding = 60;
  const zoom = Math.min(
    (rect.width - padding) / canvas.getWidth(),
    (rect.height - padding) / canvas.getHeight()
  );
  state.fitZoom = Number(zoom.toFixed(3));
  if (state.isFit || forceCenter) {
    setZoom(state.fitZoom);
    state.isFit = true;
  }
}

function clampZoom(value) {
  return Math.min(Math.max(value, zoomLimits.min), zoomLimits.max);
}

function updateZoomUI(value) {
  elements.zoomRange.value = value;
  elements.zoomLabel.textContent = `${Math.round(value * 100)}%`;
}

function setZoom(value) {
  const nextZoom = clampZoom(value);
  const rect = elements.canvasStage.getBoundingClientRect();
  const offsetX = (rect.width - canvas.getWidth() * nextZoom) / 2;
  const offsetY = (rect.height - canvas.getHeight() * nextZoom) / 2;
  canvas.setViewportTransform([nextZoom, 0, 0, nextZoom, offsetX, offsetY]);
  canvas.requestRenderAll();
  state.zoom = nextZoom;
  updateZoomUI(nextZoom);
}

function setActivePreset(preset) {
  state.activePreset = preset;
  elements.customWidth.value = preset.width;
  elements.customHeight.value = preset.height;
  resizeCanvas(preset.width, preset.height);
}

function toHex(color) {
  if (!color) {
    return "#000000";
  }
  if (color.startsWith("#")) {
    return color;
  }
  const ctx = document.createElement("canvas").getContext("2d");
  ctx.fillStyle = color;
  const normalized = ctx.fillStyle;
  if (normalized.startsWith("#")) {
    return normalized;
  }
  const match = normalized.match(/\d+/g);
  if (!match) {
    return "#000000";
  }
  const [r, g, b] = match.map((value) => Number(value));
  return (
    "#" +
    [r, g, b]
      .map((value) => value.toString(16).padStart(2, "0"))
      .join("")
  );
}

function showPanels(active) {
  Object.values(panelGroups).forEach((group) => {
    group.forEach((panel) => panel.classList.remove("active"));
  });

  if (!active) {
    elements.emptySelection.style.display = "block";
    return;
  }

  elements.emptySelection.style.display = "none";
  panelGroups.common.forEach((panel) => panel.classList.add("active"));

  if (isText(active)) {
    panelGroups.text.forEach((panel) => panel.classList.add("active"));
  }
  if (isShape(active)) {
    panelGroups.shape.forEach((panel) => panel.classList.add("active"));
  }
  if (isImage(active)) {
    panelGroups.image.forEach((panel) => panel.classList.add("active"));
  }
}

function updateControls(active) {
  if (!active) {
    showPanels(null);
    return;
  }

  showPanels(active);
  elements.opacity.value = active.opacity ?? 1;

  if (isText(active)) {
    elements.fillColor.value = toHex(active.fill || "#111111");
    elements.fontFamily.value = active.fontFamily || "Space Grotesk";
    elements.fontSize.value = Math.round(active.fontSize || 48);
    toggleActive(elements.fontBold, isBold(active));
    toggleActive(elements.fontItalic, active.fontStyle === "italic");
    toggleActive(elements.fontUnderline, Boolean(active.underline));
  }

  if (isShape(active)) {
    const fillMode = getShapeFillMode(active);
    elements.shapeFillMode.value = fillMode;
    updateShapeFillUI(fillMode);

    if (fillMode === "gradient" && isGradientFill(active.fill)) {
      const { width, height } = getShapeBaseSize(active);
      const { start, end } = getGradientColors(active.fill);
      elements.shapeGradientStart.value = start;
      elements.shapeGradientEnd.value = end;
      elements.shapeGradientDirection.value = getGradientDirection(active.fill, width, height);
    } else {
      const solidFill = typeof active.fill === "string" ? active.fill : elements.shapeFill.value || "#f4b860";
      elements.shapeFill.value = toHex(solidFill);
    }
    elements.strokeColor.value = toHex(active.stroke || "#1b1b1f");
    elements.strokeWidth.value = active.strokeWidth || 0;
    elements.shapeImageFill.disabled = active.type === "line";
  }

  if (isImage(active)) {
    const { brightness, contrast, saturation } = getImageFilterValues(active);
    elements.filterBrightness.value = brightness;
    elements.filterContrast.value = contrast;
    elements.filterSaturation.value = saturation;
  }
}

function toggleActive(button, isActive) {
  button.classList.toggle("primary", isActive);
  button.classList.toggle("ghost", !isActive);
}

function isText(obj) {
  return obj?.type === "textbox" || obj?.type === "text";
}

function isShape(obj) {
  return ["rect", "circle", "triangle", "line", "polygon"].includes(obj?.type);
}

function isImage(obj) {
  return obj?.type === "image";
}

function configureImageScaling(obj) {
  if (!isImage(obj)) {
    return;
  }
  obj.set({
    lockUniScaling: true,
    lockScalingFlip: true,
  });
  if (typeof obj.setControlsVisibility === "function") {
    obj.setControlsVisibility({
      mt: false,
      mb: false,
      ml: false,
      mr: false,
    });
  }
}

function isBold(obj) {
  return obj?.fontWeight === "bold" || Number(obj?.fontWeight) >= 600;
}

function saveState() {
  if (state.isRestoring) {
    return;
  }
  const json = canvas.toJSON(["name", "excludeFromExport"]);
  state.history = state.history.slice(0, state.historyIndex + 1);
  state.history.push(json);
  state.historyIndex = state.history.length - 1;
  updateHistoryButtons();
}

function updateHistoryButtons() {
  elements.undo.disabled = state.historyIndex <= 0;
  elements.redo.disabled = state.historyIndex >= state.history.length - 1;
}

function restoreState(index) {
  if (index < 0 || index >= state.history.length) {
    return;
  }
  state.isRestoring = true;
  canvas.loadFromJSON(state.history[index]).then(() => {
    state.isRestoring = false;
    updateSafeAreaAfterLoad();
    canvas.requestRenderAll();
    updateHistoryButtons();
  });
}

function updateSafeAreaAfterLoad() {
  const safeArea = canvas.getObjects().find((obj) => obj.name === "safe-area");
  if (safeArea) {
    state.safeAreaRect = safeArea;
    state.safeAreaRect.evented = false;
    state.safeAreaRect.selectable = false;
    state.safeAreaRect.visible = state.guideVisible;
    canvas.bringObjectToFront(state.safeAreaRect);
  } else {
    state.safeAreaRect = null;
    updateSafeArea();
  }

  state.backgroundObject = canvas.getObjects().find((obj) => obj.name === "background") || null;
  canvas.getObjects().forEach((obj) => configureImageScaling(obj));

  const pageRect = canvas.getObjects().find((obj) => obj.name === PAGE_BACKGROUND_NAME);
  if (pageRect) {
    state.pageRect = pageRect;
    state.pageRect.set({
      selectable: false,
      evented: false,
      hasControls: false,
      lockMovementX: true,
      lockMovementY: true,
      lockScalingX: true,
      lockScalingY: true,
      lockRotation: true,
    });
    if (typeof state.pageRect.fill === "string") {
      state.pageColor = state.pageRect.fill;
      elements.bgColor.value = toHex(state.pageColor);
    }
  } else {
    state.pageRect = null;
    ensurePageBackground(state.pageColor);
  }

  positionBackgroundLayers();
}

function centerObject(obj) {
  canvas.add(obj);
  canvas.centerObject(obj);
  obj.setCoords();
  canvas.setActiveObject(obj);
  canvas.requestRenderAll();
}

function fitObjectToCanvas(obj, cover = false) {
  const widthRatio = canvas.getWidth() / obj.width;
  const heightRatio = canvas.getHeight() / obj.height;
  const scale = cover ? Math.max(widthRatio, heightRatio) : Math.min(widthRatio, heightRatio);
  obj.scale(scale);
  obj.set({
    left: (canvas.getWidth() - obj.getScaledWidth()) / 2,
    top: (canvas.getHeight() - obj.getScaledHeight()) / 2,
  });
}

function addImageFromFile(file, asBackground = false) {
  const reader = new FileReader();
  reader.onload = () => {
    const dataUrl = typeof reader.result === "string" ? reader.result : "";
    if (!dataUrl) {
      return;
    }
    FabricImage.fromURL(dataUrl, { crossOrigin: "anonymous" }).then((img) => {
      img.set({ name: "image" });
      configureImageScaling(img);
      if (asBackground) {
        fitObjectToCanvas(img, true);
        lockBackground(img);
      } else {
        fitObjectToCanvas(img, false);
        canvas.add(img);
        canvas.setActiveObject(img);
      }
      canvas.requestRenderAll();
      saveState();
    });
  };
  reader.readAsDataURL(file);
}

function lockBackground(obj) {
  if (!obj) {
    return;
  }
  obj.set({
    selectable: false,
    evented: false,
    hasControls: false,
    lockMovementX: true,
    lockMovementY: true,
    lockScalingX: true,
    lockScalingY: true,
    lockRotation: true,
    name: "background",
  });
  if (!canvas.getObjects().includes(obj)) {
    canvas.add(obj);
  }
  state.backgroundObject = obj;
  positionBackgroundLayers();
  updateSafeArea();
}

function unlockBackground() {
  if (!state.backgroundObject) {
    state.backgroundObject = canvas.getObjects().find((obj) => obj.name === "background") || null;
  }
  if (!state.backgroundObject) {
    return;
  }
  state.backgroundObject.set({
    selectable: true,
    evented: true,
    hasControls: true,
    lockMovementX: false,
    lockMovementY: false,
    lockScalingX: false,
    lockScalingY: false,
    lockRotation: false,
  });
  canvas.setActiveObject(state.backgroundObject);
  canvas.requestRenderAll();
}

function updateOpacity(value) {
  const active = canvas.getActiveObject();
  if (!active) {
    return;
  }
  active.set({ opacity: value });
  canvas.requestRenderAll();
}

function updateTextStyle() {
  const active = canvas.getActiveObject();
  if (!isText(active)) {
    return;
  }
  active.set({
    fontFamily: elements.fontFamily.value,
    fontSize: Number(elements.fontSize.value),
    fill: elements.fillColor.value,
  });
  canvas.requestRenderAll();
}

function getShapeBaseSize(obj) {
  const width =
    obj.width || (obj.radius ? obj.radius * 2 : 0) || obj.getScaledWidth?.() || 120;
  const height =
    obj.height || (obj.radius ? obj.radius * 2 : 0) || obj.getScaledHeight?.() || 120;
  return { width, height };
}

function getGradientCoords(direction, width, height) {
  switch (direction) {
    case "horizontal":
      return { x1: 0, y1: height / 2, x2: width, y2: height / 2 };
    case "vertical":
      return { x1: width / 2, y1: 0, x2: width / 2, y2: height };
    case "diagonal-reverse":
      return { x1: 0, y1: height, x2: width, y2: 0 };
    case "diagonal":
    default:
      return { x1: 0, y1: 0, x2: width, y2: height };
  }
}

function buildShapeGradient(obj, startColor, endColor, direction) {
  const { width, height } = getShapeBaseSize(obj);
  return new Gradient({
    type: "linear",
    gradientUnits: "pixels",
    coords: getGradientCoords(direction, width, height),
    colorStops: [
      { offset: 0, color: startColor },
      { offset: 1, color: endColor },
    ],
  });
}

function isGradientFill(value) {
  return Boolean(value && typeof value === "object" && value.type && value.colorStops);
}

function getGradientColors(fill) {
  const stops = Array.isArray(fill?.colorStops) ? fill.colorStops : [];
  const startStop = stops.find((stop) => stop.offset === 0) || stops[0];
  const endStop = stops.find((stop) => stop.offset === 1) || stops[stops.length - 1];
  return {
    start: toHex(startStop?.color || "#f4b860"),
    end: toHex(endStop?.color || "#c8aa6e"),
  };
}

function getGradientDirection(fill, width, height) {
  const coords = fill?.coords;
  if (!coords) {
    return "diagonal";
  }
  const { x1, y1, x2, y2 } = coords;
  const near = (a, b) => Math.abs(a - b) < 1;
  if (near(y1, y2)) {
    return "horizontal";
  }
  if (near(x1, x2)) {
    return "vertical";
  }
  if (near(x1, 0) && near(y1, 0) && near(x2, width) && near(y2, height)) {
    return "diagonal";
  }
  if (near(x1, 0) && near(y1, height) && near(x2, width) && near(y2, 0)) {
    return "diagonal-reverse";
  }
  return "diagonal";
}

function getShapeFillMode(obj) {
  if (isGradientFill(obj?.fill)) {
    return "gradient";
  }
  return "solid";
}

function updateShapeFillUI(mode) {
  panelGroups.shape.forEach((panel) => {
    panel.dataset.fillMode = mode;
  });

  if (elements.shapeFillSolid) {
    elements.shapeFillSolid.hidden = mode === "gradient";
  }
  if (elements.shapeFillGradient) {
    elements.shapeFillGradient.hidden = mode !== "gradient";
  }
}

function setShapeFillMode(mode, { save = false } = {}) {
  if (!elements.shapeFillMode) {
    return;
  }
  elements.shapeFillMode.value = mode;
  updateShapeFillUI(mode);
  updateShapeFill();
  if (save) {
    saveState();
  }
}

function updateShapeFill(active = canvas.getActiveObject()) {
  if (!isShape(active)) {
    return;
  }
  const mode = elements.shapeFillMode?.value || "solid";
  if (mode === "gradient") {
    const gradient = buildShapeGradient(
      active,
      elements.shapeGradientStart.value,
      elements.shapeGradientEnd.value,
      elements.shapeGradientDirection.value
    );
    active.set({ fill: gradient });
  } else {
    active.set({ fill: elements.shapeFill.value });
  }
  canvas.requestRenderAll();
}

function updateShapeStroke(active = canvas.getActiveObject()) {
  if (!isShape(active)) {
    return;
  }
  active.set({
    stroke: elements.strokeColor.value,
    strokeWidth: Number(elements.strokeWidth.value),
  });
  canvas.requestRenderAll();
}

function fitImageToShape(shape, file) {
  const reader = new FileReader();
  reader.onload = () => {
    const dataUrl = typeof reader.result === "string" ? reader.result : "";
    if (!dataUrl) {
      return;
    }
    FabricImage.fromURL(dataUrl, { crossOrigin: "anonymous" }).then((img) => {
      const { width, height } = getShapeBaseSize(shape);
      const scale = Math.max(width / img.width, height / img.height);
      const offsetX = (width - img.width * scale) / 2;
      const offsetY = (height - img.height * scale) / 2;
      const pattern = new Pattern({
        source: img.getElement(),
        repeat: "no-repeat",
        patternTransform: [scale, 0, 0, scale, offsetX, offsetY],
      });
      shape.set({ fill: pattern });
      canvas.requestRenderAll();
      saveState();
    });
  };
  reader.readAsDataURL(file);
}

function toggleFontWeight() {
  const active = canvas.getActiveObject();
  if (!isText(active)) {
    return;
  }
  const next = isBold(active) ? "normal" : "bold";
  active.set({ fontWeight: next });
  toggleActive(elements.fontBold, next === "bold");
  canvas.requestRenderAll();
}

function toggleFontStyle() {
  const active = canvas.getActiveObject();
  if (!isText(active)) {
    return;
  }
  const next = active.fontStyle === "italic" ? "normal" : "italic";
  active.set({ fontStyle: next });
  toggleActive(elements.fontItalic, next === "italic");
  canvas.requestRenderAll();
}

function toggleUnderline() {
  const active = canvas.getActiveObject();
  if (!isText(active)) {
    return;
  }
  const next = !active.underline;
  active.set({ underline: next });
  toggleActive(elements.fontUnderline, next);
  canvas.requestRenderAll();
}

function setTextAlign(alignment) {
  const active = canvas.getActiveObject();
  if (!isText(active)) {
    return;
  }
  active.set({ textAlign: alignment });
  canvas.requestRenderAll();
}

function getImageFilterValues(active) {
  if (!active.filters || active.filters.length === 0) {
    return { brightness: 0, contrast: 0, saturation: 0 };
  }
  const brightness = active.filters.find((filter) => filter?.type === "Brightness");
  const contrast = active.filters.find((filter) => filter?.type === "Contrast");
  const saturation = active.filters.find((filter) => filter?.type === "Saturation");
  return {
    brightness: brightness ? brightness.brightness : 0,
    contrast: contrast ? contrast.contrast : 0,
    saturation: saturation ? saturation.saturation : 0,
  };
}

function updateImageFilters() {
  const active = canvas.getActiveObject();
  if (!isImage(active)) {
    return;
  }
  const brightness = Number(elements.filterBrightness.value);
  const contrast = Number(elements.filterContrast.value);
  const saturation = Number(elements.filterSaturation.value);
  active.filters = [
    new filters.Brightness({ brightness }),
    new filters.Contrast({ contrast }),
    new filters.Saturation({ saturation }),
  ];
  active.applyFilters();
  canvas.requestRenderAll();
}

function resetImageFilters() {
  const active = canvas.getActiveObject();
  if (!isImage(active)) {
    return;
  }
  elements.filterBrightness.value = 0;
  elements.filterContrast.value = 0;
  elements.filterSaturation.value = 0;
  updateImageFilters();
}

function addTitle() {
  const title = new Textbox("Appartement lumineux", {
    width: canvas.getWidth() * 0.8,
    fontSize: Math.round(canvas.getWidth() * 0.05),
    fontFamily: "Playfair Display",
    fill: "#1b1b1f",
    fontWeight: 600,
  });
  centerObject(title);
}

function addBodyText() {
  const text = new Textbox("Quartier calme · 3 pieces · Balcon", {
    width: canvas.getWidth() * 0.8,
    fontSize: Math.round(canvas.getWidth() * 0.03),
    fontFamily: "Space Grotesk",
    fill: "#3d3a36",
  });
  centerObject(text);
}

function addPriceBadge() {
  const badge = new Textbox("1 250 EUR / mois", {
    fontSize: Math.round(canvas.getWidth() * 0.032),
    fontFamily: "Space Grotesk",
    fill: "#1b1b1f",
    fontWeight: 600,
    backgroundColor: "#f4b860",
    padding: 14,
  });
  centerObject(badge);
}

function addShapeFromConfig(shapeId, categoryId = null) {
  const width = canvas.getWidth();
  const height = canvas.getHeight();
  const scale = Math.min(width, height) / 1000;

  // Find shape in shapesData
  let shapeConfig = null;
  const categories = shapesData.shapes;

  if (categoryId && categories[categoryId]) {
    shapeConfig = categories[categoryId].items.find(s => s.id === shapeId);
  } else {
    // Search all categories
    for (const category of Object.values(categories)) {
      shapeConfig = category.items.find(s => s.id === shapeId);
      if (shapeConfig) break;
    }
  }

  if (!shapeConfig) {
    console.warn(`Shape "${shapeId}" not found`);
    return;
  }

  const props = { ...shapeConfig.props };

  // Convert relative sizes to absolute
  if (props.width !== undefined && props.width <= 1) props.width = props.width * width;
  if (props.height !== undefined && props.height <= 1) props.height = props.height * height;
  if (props.radius !== undefined && props.radius <= 1) props.radius = props.radius * Math.min(width, height);
  if (props.top !== undefined && props.top <= 1) props.top = props.top * height;

  // Handle gradient fills
  if (props.gradient) {
    const objWidth = props.width || props.radius * 2 || 200;
    const objHeight = props.height || props.radius * 2 || 200;
    props.fill = createGradient(props.gradient, objWidth, objHeight);
    delete props.gradient;
  }

  // Apply scale factor for polygon/star shapes
  const shapeScale = props.scale || 1;
  delete props.scale;

  let obj;
  switch (shapeConfig.type) {
    case "rect":
      obj = new Rect(props);
      break;
    case "circle":
      obj = new Circle(props);
      break;
    case "triangle":
      obj = new Triangle(props);
      break;
    case "polygon":
      const points = props.points.map(p => ({ x: p.x * shapeScale, y: p.y * shapeScale }));
      delete props.points;
      obj = new Polygon(points, props);
      break;
    case "line":
      const linePoints = props.points || [0, 0, 260, 0];
      delete props.points;
      obj = new Line(linePoints, props);
      break;
    default:
      return;
  }

  centerObject(obj);
}

function addRectangle() {
  addShapeFromConfig("rectangle", "basic");
}

function addCircle() {
  addShapeFromConfig("circle", "basic");
}

function addLine() {
  addShapeFromConfig("line", "basic");
}

function addTriangle() {
  addShapeFromConfig("triangle", "basic");
}

// Shapes Modal
function renderShapesModal() {
  if (!elements.shapesContainer) return;

  const categories = shapesData.shapes;
  let html = "";

  for (const [categoryId, category] of Object.entries(categories)) {
    html += `<div class="shapes-category">
      <h4>${category.name}</h4>
      <div class="shapes-grid">`;

    for (const shape of category.items) {
      const previewStyle = getShapePreviewStyle(shape);
      html += `<button class="shape-btn" data-shape="${shape.id}" data-category="${categoryId}" type="button">
        <div class="shape-preview" style="${previewStyle}"></div>
        <span>${shape.name}</span>
      </button>`;
    }

    html += `</div></div>`;
  }

  elements.shapesContainer.innerHTML = html;

  // Add click handlers
  elements.shapesContainer.querySelectorAll(".shape-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const shapeId = btn.dataset.shape;
      const categoryId = btn.dataset.category;
      addShapeFromConfig(shapeId, categoryId);
      closeShapesModal();
    });
  });
}

function getShapePreviewStyle(shape) {
  const props = shape.props;
  const type = shape.type;

  // Get fill color or gradient
  let fill = props.fill || "#f4b860";
  if (props.gradient) {
    const stops = props.gradient.colorStops;
    const colors = stops.map((s) => s.color).join(", ");
    fill = `linear-gradient(135deg, ${colors})`;
  }

  // Base style
  let style = `background: ${fill};`;

  // Add border for transparent/rgba fills
  if (fill.startsWith && fill.startsWith("rgba")) {
    style += " border: 1px dashed #888;";
  }

  // Apply clip-path based on shape type
  if (type === "circle") {
    style += " border-radius: 50%;";
  } else if (type === "triangle") {
    style += " clip-path: polygon(50% 0%, 0% 100%, 100% 100%);";
  } else if (type === "polygon" && props.points) {
    // Convert polygon points to clip-path
    const points = props.points;
    const clipPath = points.map(p => `${p.x}% ${p.y}%`).join(", ");
    style += ` clip-path: polygon(${clipPath});`;
  } else if (type === "line") {
    style += " height: 4px !important; border-radius: 2px; align-self: center;";
  } else if (type === "rect") {
    // Apply rounded corners if present
    if (props.rx && props.rx > 20) {
      style += " border-radius: 50%;"; // Pill shape
    } else if (props.rx) {
      style += ` border-radius: ${Math.min(props.rx, 8)}px;`;
    }
  }

  return style;
}

function openShapesModal() {
  elements.shapesModal?.classList.add("active");
}

function closeShapesModal() {
  elements.shapesModal?.classList.remove("active");
}

// Smart alignment guides and snapping
function getSnapPoints(obj) {
  const bound = obj.getBoundingRect();
  return {
    left: bound.left,
    right: bound.left + bound.width,
    centerX: bound.left + bound.width / 2,
    top: bound.top,
    bottom: bound.top + bound.height,
    centerY: bound.top + bound.height / 2,
  };
}

function clearAlignmentGuides() {
  state.alignmentGuides.forEach((guide) => canvas.remove(guide));
  state.alignmentGuides = [];
}

function createGuide(x1, y1, x2, y2) {
  const guide = new Line([x1, y1, x2, y2], {
    stroke: "#ff6b6b",
    strokeWidth: 1,
    strokeDashArray: [4, 4],
    selectable: false,
    evented: false,
    excludeFromExport: true,
    name: "alignment-guide",
  });
  canvas.add(guide);
  state.alignmentGuides.push(guide);
  return guide;
}

function handleObjectMoving(event) {
  if (!state.snapEnabled) return;

  const movingObj = event.target;
  if (!movingObj || movingObj.name === "safe-area" || movingObj.name === "background" || movingObj.name === PAGE_BACKGROUND_NAME) return;

  clearAlignmentGuides();

  const movingPoints = getSnapPoints(movingObj);
  const threshold = state.snapThreshold / state.zoom;
  const canvasWidth = canvas.getWidth();
  const canvasHeight = canvas.getHeight();

  let snapX = null;
  let snapY = null;

  // Snap to canvas center
  const canvasCenterX = canvasWidth / 2;
  const canvasCenterY = canvasHeight / 2;

  if (Math.abs(movingPoints.centerX - canvasCenterX) < threshold) {
    snapX = canvasCenterX - (movingPoints.centerX - movingObj.left);
    createGuide(canvasCenterX, 0, canvasCenterX, canvasHeight);
  }

  if (Math.abs(movingPoints.centerY - canvasCenterY) < threshold) {
    snapY = canvasCenterY - (movingPoints.centerY - movingObj.top);
    createGuide(0, canvasCenterY, canvasWidth, canvasCenterY);
  }

  // Snap to other objects
  canvas.getObjects().forEach((obj) => {
    if (obj === movingObj || obj.name === "safe-area" || obj.name === "background" || obj.name === PAGE_BACKGROUND_NAME || obj.name === "alignment-guide") return;

    const points = getSnapPoints(obj);

    // Horizontal alignments
    if (snapX === null) {
      if (Math.abs(movingPoints.left - points.left) < threshold) {
        snapX = points.left - (movingPoints.left - movingObj.left);
        createGuide(points.left, 0, points.left, canvasHeight);
      } else if (Math.abs(movingPoints.right - points.right) < threshold) {
        snapX = points.right - (movingPoints.right - movingObj.left);
        createGuide(points.right, 0, points.right, canvasHeight);
      } else if (Math.abs(movingPoints.centerX - points.centerX) < threshold) {
        snapX = points.centerX - (movingPoints.centerX - movingObj.left);
        createGuide(points.centerX, 0, points.centerX, canvasHeight);
      } else if (Math.abs(movingPoints.left - points.right) < threshold) {
        snapX = points.right - (movingPoints.left - movingObj.left);
        createGuide(points.right, 0, points.right, canvasHeight);
      } else if (Math.abs(movingPoints.right - points.left) < threshold) {
        snapX = points.left - (movingPoints.right - movingObj.left);
        createGuide(points.left, 0, points.left, canvasHeight);
      }
    }

    // Vertical alignments
    if (snapY === null) {
      if (Math.abs(movingPoints.top - points.top) < threshold) {
        snapY = points.top - (movingPoints.top - movingObj.top);
        createGuide(0, points.top, canvasWidth, points.top);
      } else if (Math.abs(movingPoints.bottom - points.bottom) < threshold) {
        snapY = points.bottom - (movingPoints.bottom - movingObj.top);
        createGuide(0, points.bottom, canvasWidth, points.bottom);
      } else if (Math.abs(movingPoints.centerY - points.centerY) < threshold) {
        snapY = points.centerY - (movingPoints.centerY - movingObj.top);
        createGuide(0, points.centerY, canvasWidth, points.centerY);
      }
    }
  });

  // Apply snap
  if (snapX !== null) movingObj.set({ left: snapX });
  if (snapY !== null) movingObj.set({ top: snapY });
}

function enforceImageUniformScaling(event) {
  const target = event?.target;
  if (!isImage(target)) {
    return;
  }

  const transform = event.transform || {};
  const action = transform.action || "";
  const corner = transform.corner;
  const scaleX = target.scaleX ?? 1;
  const scaleY = target.scaleY ?? 1;
  let scale = Math.max(Math.abs(scaleX), Math.abs(scaleY));

  if (action === "scaleX" || corner === "ml" || corner === "mr") {
    scale = Math.abs(scaleX);
  } else if (action === "scaleY" || corner === "mt" || corner === "mb") {
    scale = Math.abs(scaleY);
  }

  target.set({ scaleX: scale, scaleY: scale });
}

// Layer management
function bringForward() {
  const active = canvas.getActiveObject();
  if (!active || active.name === "safe-area" || active.name === PAGE_BACKGROUND_NAME) return;
  canvas.bringObjectForward(active);
  positionBackgroundLayers();
  updateSafeArea();
  canvas.requestRenderAll();
  saveState();
}

function sendBackward() {
  const active = canvas.getActiveObject();
  if (!active || active.name === "safe-area" || active.name === PAGE_BACKGROUND_NAME) return;
  canvas.sendObjectBackwards(active);
  positionBackgroundLayers();
  canvas.requestRenderAll();
  saveState();
}

function bringToFront() {
  const active = canvas.getActiveObject();
  if (!active || active.name === "safe-area" || active.name === PAGE_BACKGROUND_NAME) return;
  canvas.bringObjectToFront(active);
  positionBackgroundLayers();
  updateSafeArea();
  canvas.requestRenderAll();
  saveState();
}

function sendToBack() {
  const active = canvas.getActiveObject();
  if (!active || active.name === "safe-area" || active.name === "background" || active.name === PAGE_BACKGROUND_NAME) return;
  canvas.sendObjectToBack(active);
  positionBackgroundLayers();
  canvas.requestRenderAll();
  saveState();
}

// Copy/Paste functionality
function copySelection() {
  const active = canvas.getActiveObject();
  if (!active || active.name === "safe-area" || active.name === "background" || active.name === PAGE_BACKGROUND_NAME) return;
  active.clone().then((cloned) => {
    state.clipboard = cloned;
  });
}

function pasteClipboard() {
  if (!state.clipboard) return;
  state.clipboard.clone().then((cloned) => {
    cloned.set({
      left: cloned.left + 30,
      top: cloned.top + 30,
    });
    canvas.add(cloned);
    canvas.setActiveObject(cloned);
    canvas.requestRenderAll();
    saveState();
  });
}

function lockSelection() {
  const active = canvas.getActiveObject();
  if (!active || active.name === "safe-area" || active.name === PAGE_BACKGROUND_NAME) return;
  active.set({
    selectable: false,
    evented: false,
    hasControls: false,
    lockMovementX: true,
    lockMovementY: true,
  });
  canvas.discardActiveObject();
  canvas.requestRenderAll();
  saveState();
}

// Context Menu
function showContextMenu(x, y) {
  const menu = elements.contextMenu;
  menu.style.left = `${x}px`;
  menu.style.top = `${y}px`;
  menu.classList.add("visible");

  // Adjust position if menu goes off screen
  const rect = menu.getBoundingClientRect();
  if (rect.right > window.innerWidth) {
    menu.style.left = `${x - rect.width}px`;
  }
  if (rect.bottom > window.innerHeight) {
    menu.style.top = `${y - rect.height}px`;
  }
}

function hideContextMenu() {
  elements.contextMenu.classList.remove("visible");
}

function handleContextAction(action) {
  switch (action) {
    case "duplicate":
      duplicateSelection();
      break;
    case "copy":
      copySelection();
      break;
    case "paste":
      pasteClipboard();
      break;
    case "bring-front":
      bringToFront();
      break;
    case "bring-forward":
      bringForward();
      break;
    case "send-backward":
      sendBackward();
      break;
    case "send-back":
      sendToBack();
      break;
    case "lock":
      lockSelection();
      break;
    case "delete":
      removeSelection();
      break;
  }
  hideContextMenu();
}

// Placeholder drop functionality
function isPlaceholder(obj) {
  return obj && obj.type === "rect" && obj.strokeDashArray && obj.strokeDashArray.length > 0;
}

function findPlaceholderAtPoint(pointer) {
  const objects = canvas.getObjects();
  for (let i = objects.length - 1; i >= 0; i--) {
    const obj = objects[i];
    if (isPlaceholder(obj) && obj.containsPoint(pointer)) {
      return obj;
    }
  }
  return null;
}

function replaceImageInPlaceholder(placeholder, imageFile) {
  const reader = new FileReader();
  reader.onload = () => {
    const dataUrl = reader.result;
    FabricImage.fromURL(dataUrl, { crossOrigin: "anonymous" }).then((img) => {
      // Scale image to fit placeholder
      const scaleX = placeholder.width * placeholder.scaleX / img.width;
      const scaleY = placeholder.height * placeholder.scaleY / img.height;
      const scale = Math.max(scaleX, scaleY);

      img.set({
        left: placeholder.left,
        top: placeholder.top,
        scaleX: scale,
        scaleY: scale,
        clipPath: new Rect({
          left: -img.width / 2,
          top: -img.height / 2,
          width: placeholder.width * placeholder.scaleX / scale,
          height: placeholder.height * placeholder.scaleY / scale,
          rx: placeholder.rx || 0,
          ry: placeholder.ry || 0,
          absolutePositioned: false,
        }),
      });

      // Get placeholder index and insert image at same position
      const index = canvas.getObjects().indexOf(placeholder);
      canvas.remove(placeholder);
      canvas.insertAt(index, img);
      canvas.setActiveObject(img);
      canvas.requestRenderAll();
      saveState();
    });
  };
  reader.readAsDataURL(imageFile);
}

function clearCanvas() {
  canvas.discardActiveObject();
  canvas.getObjects().slice().forEach((obj) => canvas.remove(obj));
  state.backgroundObject = null;
  state.pageRect = null;
  state.safeAreaRect = null;
  state.pageColor = "#ffffff";
  canvas.set({ backgroundColor: "transparent" });
  ensurePageBackground(state.pageColor);
  elements.bgColor.value = state.pageColor;
  updateSafeArea();
  canvas.requestRenderAll();
}

// Create gradient from JSON config
function createGradient(gradientConfig, width, height) {
  const coords = gradientConfig.coords;
  return new Gradient({
    type: gradientConfig.type,
    gradientUnits: "pixels",
    coords: {
      x1: coords.x1 * width,
      y1: coords.y1 * height,
      x2: coords.x2 * width,
      y2: coords.y2 * height,
      ...(coords.r1 !== undefined && { r1: coords.r1 * Math.min(width, height) }),
      ...(coords.r2 !== undefined && { r2: coords.r2 * Math.min(width, height) }),
    },
    colorStops: gradientConfig.colorStops,
  });
}

// Create a fabric object from JSON element config
function createTemplateElement(elementConfig, width, height, scale) {
  const props = { ...elementConfig.props };

  // Convert relative positions to absolute
  if (props.left !== undefined) props.left = props.left * width;
  if (props.top !== undefined) props.top = props.top * height;
  if (props.width !== undefined) props.width = props.width * width;
  if (props.height !== undefined) props.height = props.height * height;
  if (props.radius !== undefined) props.radius = props.radius * Math.min(width, height);
  if (props.rx !== undefined) props.rx = props.rx * scale;
  if (props.ry !== undefined) props.ry = props.ry * scale;
  if (props.fontSize !== undefined) props.fontSize = Math.round(props.fontSize * scale);

  // Handle gradient fills
  if (props.gradient) {
    props.fill = createGradient(props.gradient, width, height);
    delete props.gradient;
  }

  // Create the appropriate fabric object
  switch (elementConfig.type) {
    case "rect":
      return new Rect(props);
    case "circle":
      return new Circle(props);
    case "triangle":
      return new Triangle(props);
    case "textbox":
      const text = props.text || "";
      delete props.text;
      return new Textbox(text, props);
    case "polygon":
      const points = props.points.map(p => ({ x: p.x * scale, y: p.y * scale }));
      delete props.points;
      return new Polygon(points, props);
    case "line":
      const linePoints = props.points || [0, 0, 100, 0];
      delete props.points;
      return new Line(linePoints, props);
    default:
      return null;
  }
}

function applyTemplate(type) {
  clearCanvas();
  const width = canvas.getWidth();
  const height = canvas.getHeight();
  const scale = Math.min(width, height) / 1000;

  const template = templatesData.templates[type];
  if (!template) {
    console.warn(`Template "${type}" not found`);
    return;
  }

  // Create all elements from template
  template.elements.forEach((elementConfig) => {
    const obj = createTemplateElement(elementConfig, width, height, scale);
    if (obj) {
      canvas.add(obj);
      // Track background object
      if (elementConfig.role === "background") {
        state.backgroundObject = obj;
      }
    }
  });

  const nextPageColor = state.pageColor || "#ffffff";
  elements.bgColor.value = nextPageColor;
  ensurePageBackground(nextPageColor);

  updateSafeArea();
  canvas.requestRenderAll();
  saveState();
}

// Get templates suitable for current format
function getTemplatesForFormat(formatId) {
  const templates = templatesData.templates;
  const result = {};

  for (const [key, template] of Object.entries(templates)) {
    // Include template if it has no format restriction or matches current format
    if (!template.formats || template.formats.includes(formatId)) {
      result[key] = template;
    }
  }

  return result;
}

function updateTemplateVisibility() {
  const availableTemplates = getTemplatesForFormat(state.activePreset.id);
  elements.templateButtons.forEach((button) => {
    const templateId = button.dataset.template;
    button.hidden = !availableTemplates[templateId];
  });
}

function applyFirstTemplateForFormat() {
  const availableTemplates = getTemplatesForFormat(state.activePreset.id);
  const templateIds = Object.keys(availableTemplates);
  if (templateIds.length > 0) {
    // Prefer format-specific templates first
    const formatSpecific = templateIds.find(id => {
      const template = availableTemplates[id];
      return template.formats && template.formats.includes(state.activePreset.id);
    });
    applyTemplate(formatSpecific || templateIds[0]);
  }
}

function formatFileName(name) {
  return name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // Remove accents
    .replace(/[^a-z0-9]+/g, "-") // Replace non-alphanumeric with dashes
    .replace(/^-+|-+$/g, "") // Trim dashes
    .substring(0, 50); // Limit length
}

function exportCanvas() {
  const guideState = state.safeAreaRect?.visible;
  if (state.safeAreaRect) {
    state.safeAreaRect.visible = false;
  }
  canvas.discardActiveObject();
  canvas.requestRenderAll();
  const dataURL = canvas.toDataURL({ format: "png", multiplier: 2 });
  if (state.safeAreaRect) {
    state.safeAreaRect.visible = guideState;
  }
  canvas.requestRenderAll();

  const projectName = elements.projectName?.value?.trim() || "annonce";
  const fileName = formatFileName(projectName);

  const link = document.createElement("a");
  link.href = dataURL;
  link.download = `${fileName}-${state.activePreset.id}.png`;
  link.click();
}

function duplicateSelection() {
  const active = canvas.getActiveObject();
  if (!active) {
    return;
  }
  active.clone().then((cloned) => {
    cloned.set({
      left: active.left + 20,
      top: active.top + 20,
    });
    canvas.add(cloned);
    canvas.setActiveObject(cloned);
    canvas.requestRenderAll();
    saveState();
  });
}

function removeSelection() {
  const active = canvas.getActiveObject();
  if (!active || active.name === "safe-area" || active.name === PAGE_BACKGROUND_NAME) {
    return;
  }

  // Handle multiple selection (ActiveSelection)
  const isMultiSelection =
    active instanceof ActiveSelection ||
    (typeof active.type === "string" && active.type.toLowerCase() === "activeselection");

  if (isMultiSelection) {
    const objects = active.getObjects().filter(
      (obj) => obj.name !== "safe-area" && obj.name !== PAGE_BACKGROUND_NAME && obj.name !== "background"
    );
    canvas.discardActiveObject();
    objects.forEach((obj) => canvas.remove(obj));
  } else {
    canvas.remove(active);
    canvas.discardActiveObject();
  }

  canvas.requestRenderAll();
  saveState();
}

function selectAllEditableObjects() {
  const editableObjects = canvas.getObjects().filter((obj) => {
    return (
      obj.selectable !== false &&
      obj.name !== "safe-area" &&
      obj.name !== PAGE_BACKGROUND_NAME &&
      obj.name !== "background" &&
      obj.name !== "alignment-guide"
    );
  });

  if (editableObjects.length === 0) return;

  canvas.discardActiveObject();

  if (editableObjects.length === 1) {
    canvas.setActiveObject(editableObjects[0]);
  } else {
    const selection = new ActiveSelection(editableObjects, { canvas });
    canvas.setActiveObject(selection);
  }

  canvas.requestRenderAll();
}

function setAlignButtons(activeAlign) {
  elements.alignButtons.forEach((button) => {
    const isActive = button.dataset.align === activeAlign;
    button.classList.toggle("primary", isActive);
    button.classList.toggle("ghost", !isActive);
  });
}

function updateToolbarState() {
  const active = canvas.getActiveObject();
  const hasSelection = active && active.name !== "safe-area" && active.name !== PAGE_BACKGROUND_NAME && active.name !== "background";

  // Toggle disabled state for selection-dependent buttons
  const selectionButtons = [
    elements.duplicate,
    elements.delete,
    elements.bringForward,
    elements.sendBackward,
  ];

  selectionButtons.forEach((btn) => {
    if (btn) {
      btn.disabled = !hasSelection;
    }
  });
}

function onSelectionChanged() {
  const active = canvas.getActiveObject();
  updateControls(active);
  updateToolbarState();
  if (isText(active)) {
    setAlignButtons(active.textAlign || "left");
  }
}

function isTypingTarget(target) {
  const active = canvas.getActiveObject();
  if (active && active.isEditing) {
    return true;
  }
  return (
    target &&
    (target.tagName === "INPUT" ||
      target.tagName === "TEXTAREA" ||
      target.isContentEditable)
  );
}

function handleWheel(opt) {
  if (!opt?.e) {
    return;
  }
  opt.e.preventDefault();
  opt.e.stopPropagation();

  // Panning with two fingers (trackpad) or shift+wheel
  if (opt.e.ctrlKey || opt.e.metaKey) {
    // Pinch zoom on trackpad (ctrlKey is set during pinch)
    const delta = opt.e.deltaY;
    let zoom = canvas.getZoom();
    zoom *= 0.995 ** delta;
    zoom = clampZoom(zoom);
    const point = new Point(
      opt.e.offsetX ?? canvas.getWidth() / 2,
      opt.e.offsetY ?? canvas.getHeight() / 2
    );
    canvas.zoomToPoint(point, zoom);
    state.zoom = zoom;
    state.isFit = false;
    updateZoomUI(zoom);
  } else {
    // Pan with scroll (like Canva/Figma)
    const vpt = canvas.viewportTransform;
    vpt[4] -= opt.e.deltaX;
    vpt[5] -= opt.e.deltaY;
    canvas.setViewportTransform(vpt);
    canvas.requestRenderAll();
  }
}

function startPanning(opt) {
  if (!opt?.e) {
    return;
  }
  const isMiddleClick = opt.e.button === 1;
  if (!state.isSpaceDown && !isMiddleClick) {
    return;
  }
  state.isPanning = true;
  state.selectionEnabled = canvas.selection;
  canvas.selection = false;
  state.lastPosX = opt.e.clientX;
  state.lastPosY = opt.e.clientY;
  canvas.defaultCursor = "grabbing";
  canvas.hoverCursor = "grabbing";
  opt.e.preventDefault();
}

function movePanning(opt) {
  if (!state.isPanning || !opt?.e) {
    return;
  }
  const delta = new Point(
    opt.e.clientX - state.lastPosX,
    opt.e.clientY - state.lastPosY
  );
  canvas.relativePan(delta);
  canvas.requestRenderAll();
  state.lastPosX = opt.e.clientX;
  state.lastPosY = opt.e.clientY;
}

function stopPanning() {
  if (!state.isPanning) {
    return;
  }
  state.isPanning = false;
  canvas.selection = state.selectionEnabled;
  canvas.defaultCursor = state.isSpaceDown ? "grab" : cursorDefaults.default;
  canvas.hoverCursor = state.isSpaceDown ? "grab" : cursorDefaults.hover;
}

function handleKeydown(event) {
  if (event.code === "Space" && !isTypingTarget(event.target)) {
    event.preventDefault();
    if (!state.isSpaceDown) {
      state.isSpaceDown = true;
      canvas.defaultCursor = "grab";
      canvas.hoverCursor = "grab";
    }
    return;
  }
  if (isTypingTarget(event.target)) {
    return;
  }

  const isMod = event.metaKey || event.ctrlKey;

  // Undo: Ctrl+Z
  if (isMod && event.key.toLowerCase() === "z") {
    event.preventDefault();
    if (event.shiftKey) {
      restoreState(state.historyIndex + 1);
    } else {
      restoreState(state.historyIndex - 1);
    }
    return;
  }

  // Redo: Ctrl+Y
  if (isMod && event.key.toLowerCase() === "y") {
    event.preventDefault();
    restoreState(state.historyIndex + 1);
    return;
  }

  // Duplicate: Ctrl+D
  if (isMod && event.key.toLowerCase() === "d") {
    event.preventDefault();
    duplicateSelection();
    return;
  }

  // Copy: Ctrl+C
  if (isMod && event.key.toLowerCase() === "c") {
    event.preventDefault();
    copySelection();
    return;
  }

  // Paste: Ctrl+V
  if (isMod && event.key.toLowerCase() === "v") {
    event.preventDefault();
    pasteClipboard();
    return;
  }

  // Bring forward: Ctrl+]
  if (isMod && event.key === "]") {
    event.preventDefault();
    bringForward();
    return;
  }

  // Send backward: Ctrl+[
  if (isMod && event.key === "[") {
    event.preventDefault();
    sendBackward();
    return;
  }

  // Delete
  if (event.key === "Delete" || event.key === "Backspace") {
    removeSelection();
    return;
  }

  // Select all editable objects: Ctrl+A
  if (isMod && event.key.toLowerCase() === "a") {
    event.preventDefault();
    selectAllEditableObjects();
    return;
  }
}

function handleKeyup(event) {
  if (event.code === "Space") {
    state.isSpaceDown = false;
    if (!state.isPanning) {
      canvas.defaultCursor = cursorDefaults.default;
      canvas.hoverCursor = cursorDefaults.hover;
    }
  }
}

function bindUI() {
  elements.uploadImage.addEventListener("click", () => elements.imageInput.click());
  elements.uploadBackground.addEventListener("click", () => elements.bgInput.click());

  elements.imageInput.addEventListener("change", (event) => {
    const file = event.target.files?.[0];
    if (file) {
      addImageFromFile(file, false);
    }
    event.target.value = "";
  });

  elements.bgInput.addEventListener("change", (event) => {
    const file = event.target.files?.[0];
    if (file) {
      addImageFromFile(file, true);
    }
    event.target.value = "";
  });

  elements.addTitle.addEventListener("click", () => {
    addTitle();
    saveState();
  });
  elements.addText.addEventListener("click", () => {
    addBodyText();
    saveState();
  });
  elements.addPrice.addEventListener("click", () => {
    addPriceBadge();
    saveState();
  });
  elements.addRect.addEventListener("click", () => {
    addRectangle();
    saveState();
  });
  elements.addCircle.addEventListener("click", () => {
    addCircle();
    saveState();
  });
  elements.addLine.addEventListener("click", () => {
    addLine();
    saveState();
  });
  elements.addTriangle.addEventListener("click", () => {
    addTriangle();
    saveState();
  });

  // Shapes modal
  elements.openShapesPanel?.addEventListener("click", openShapesModal);
  elements.closeShapesModal?.addEventListener("click", closeShapesModal);
  elements.shapesModal?.addEventListener("click", (e) => {
    if (e.target === elements.shapesModal) closeShapesModal();
  });

  elements.templateButtons.forEach((button) => {
    button.addEventListener("click", () => {
      applyTemplate(button.dataset.template);
    });
  });

  elements.applyCustomSize.addEventListener("click", () => {
    const width = Number(elements.customWidth.value) || canvas.getWidth();
    const height = Number(elements.customHeight.value) || canvas.getHeight();
    resizeCanvas(width, height);
    saveState();
  });

  elements.presetSelect.addEventListener("change", (event) => {
    const preset = presets.find((item) => item.id === event.target.value);
    if (preset) {
      setActivePreset(preset);
      updateTemplateVisibility();
      // Apply first available template for this format
      applyFirstTemplateForFormat();
      saveState();
    }
  });

  elements.bgColor.addEventListener("input", (event) => {
    ensurePageBackground(event.target.value);
    canvas.requestRenderAll();
  });
  elements.bgColor.addEventListener("change", saveState);

  elements.lockBackground.addEventListener("click", () => {
    const active = canvas.getActiveObject();
    if (active && isImage(active)) {
      fitObjectToCanvas(active, true);
      lockBackground(active);
      canvas.discardActiveObject();
      canvas.requestRenderAll();
      saveState();
    }
  });

  elements.unlockBackground.addEventListener("click", () => {
    unlockBackground();
  });

  elements.opacity.addEventListener("input", (event) => {
    updateOpacity(Number(event.target.value));
  });
  elements.opacity.addEventListener("change", saveState);

  elements.fontFamily.addEventListener("change", () => {
    updateTextStyle();
    saveState();
  });
  elements.fontSize.addEventListener("input", () => {
    updateTextStyle();
  });
  elements.fontSize.addEventListener("change", saveState);
  elements.fillColor.addEventListener("input", () => {
    updateTextStyle();
  });
  elements.fillColor.addEventListener("change", saveState);

  elements.fontBold.addEventListener("click", () => {
    toggleFontWeight();
    saveState();
  });
  elements.fontItalic.addEventListener("click", () => {
    toggleFontStyle();
    saveState();
  });
  elements.fontUnderline.addEventListener("click", () => {
    toggleUnderline();
    saveState();
  });

  elements.alignButtons.forEach((button) => {
    button.addEventListener("click", () => {
      setTextAlign(button.dataset.align);
      setAlignButtons(button.dataset.align);
      saveState();
    });
  });

  elements.shapeFillMode.addEventListener("change", () => {
    setShapeFillMode(elements.shapeFillMode.value, { save: true });
  });
  elements.shapeFill.addEventListener("input", () => {
    setShapeFillMode("solid");
  });
  elements.shapeFill.addEventListener("change", () => {
    setShapeFillMode("solid", { save: true });
  });
  elements.shapeGradientStart.addEventListener("input", () => {
    setShapeFillMode("gradient");
  });
  elements.shapeGradientStart.addEventListener("change", () => {
    setShapeFillMode("gradient", { save: true });
  });
  elements.shapeGradientEnd.addEventListener("input", () => {
    setShapeFillMode("gradient");
  });
  elements.shapeGradientEnd.addEventListener("change", () => {
    setShapeFillMode("gradient", { save: true });
  });
  elements.shapeGradientDirection.addEventListener("change", () => {
    setShapeFillMode("gradient", { save: true });
  });
  elements.shapeImageFill.addEventListener("click", () => {
    elements.shapeImageInput.click();
  });
  elements.shapeImageInput.addEventListener("change", (event) => {
    const file = event.target.files?.[0];
    const active = canvas.getActiveObject();
    if (file && isShape(active) && active.type !== "line") {
      fitImageToShape(active, file);
      elements.shapeFillMode.value = "solid";
      updateShapeFillUI("solid");
    }
    event.target.value = "";
  });
  elements.strokeColor.addEventListener("input", () => {
    updateShapeStroke();
  });
  elements.strokeColor.addEventListener("change", saveState);
  elements.strokeWidth.addEventListener("input", () => {
    updateShapeStroke();
  });
  elements.strokeWidth.addEventListener("change", saveState);

  [elements.filterBrightness, elements.filterContrast, elements.filterSaturation].forEach(
    (control) => {
      control.addEventListener("input", () => updateImageFilters());
      control.addEventListener("change", saveState);
    }
  );
  elements.resetFilters.addEventListener("click", () => {
    resetImageFilters();
    saveState();
  });
  elements.setAsBackground.addEventListener("click", () => {
    const active = canvas.getActiveObject();
    if (isImage(active)) {
      fitObjectToCanvas(active, true);
      lockBackground(active);
      canvas.discardActiveObject();
      canvas.requestRenderAll();
      saveState();
    }
  });

  elements.undo.addEventListener("click", () => restoreState(state.historyIndex - 1));
  elements.redo.addEventListener("click", () => restoreState(state.historyIndex + 1));
  elements.duplicate.addEventListener("click", duplicateSelection);
  elements.delete.addEventListener("click", removeSelection);
  elements.bringForward.addEventListener("click", bringForward);
  elements.sendBackward.addEventListener("click", sendBackward);
  elements.exportBtn.addEventListener("click", exportCanvas);

  elements.toggleGuides.addEventListener("click", () => {
    state.guideVisible = !state.guideVisible;
    updateSafeArea();
    canvas.requestRenderAll();
  });

  elements.toggleSnap.addEventListener("click", () => {
    state.snapEnabled = !state.snapEnabled;
    elements.toggleSnap.classList.toggle("active", state.snapEnabled);
  });
  // Initialize snap button state
  elements.toggleSnap.classList.add("active");

  elements.zoomRange.addEventListener("input", (event) => {
    state.isFit = false;
    setZoom(Number(event.target.value));
  });

  elements.zoomFit.addEventListener("click", () => {
    state.isFit = true;
    fitToWorkspace();
  });

  elements.canvasStage.addEventListener(
    "wheel",
    (event) => {
      event.preventDefault();
    },
    { passive: false }
  );

  elements.canvasStage.addEventListener("dragover", (event) => {
    event.preventDefault();
    elements.canvasStage.classList.add("dragover");
  });
  elements.canvasStage.addEventListener("dragleave", () => {
    elements.canvasStage.classList.remove("dragover");
  });
  elements.canvasStage.addEventListener("drop", (event) => {
    event.preventDefault();
    elements.canvasStage.classList.remove("dragover");
    const file = event.dataTransfer.files?.[0];
    if (file && file.type.startsWith("image/")) {
      // Check if dropping on a placeholder
      const canvasContainer = elements.canvasStage.querySelector('.canvas-container');
      if (canvasContainer) {
        const containerRect = canvasContainer.getBoundingClientRect();
        const vpt = canvas.viewportTransform;
        const x = (event.clientX - containerRect.left - vpt[4]) / vpt[0];
        const y = (event.clientY - containerRect.top - vpt[5]) / vpt[3];
        const pointer = new Point(x, y);
        const placeholder = findPlaceholderAtPoint(pointer);
        if (placeholder) {
          replaceImageInPlaceholder(placeholder, file);
          return;
        }
      }
      addImageFromFile(file, false);
    }
  });

  // Context menu
  elements.canvasStage.addEventListener("contextmenu", (event) => {
    event.preventDefault();
    const active = canvas.getActiveObject();
    if (active && active.name !== "safe-area" && active.name !== "background" && active.name !== PAGE_BACKGROUND_NAME) {
      showContextMenu(event.clientX, event.clientY);
    }
  });

  elements.contextItems.forEach((item) => {
    item.addEventListener("click", () => {
      handleContextAction(item.dataset.action);
    });
  });

  // Hide context menu on click outside
  document.addEventListener("click", (event) => {
    if (!elements.contextMenu.contains(event.target)) {
      hideContextMenu();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      hideContextMenu();
    }
  });

  window.addEventListener("resize", fitToWorkspace);
  window.addEventListener("keydown", handleKeydown);
  window.addEventListener("keyup", handleKeyup);
}

canvas.on("selection:created", onSelectionChanged);
canvas.on("selection:updated", onSelectionChanged);
canvas.on("selection:cleared", onSelectionChanged);
canvas.on("mouse:wheel", handleWheel);
canvas.on("mouse:down", startPanning);
canvas.on("mouse:move", movePanning);
canvas.on("mouse:up", stopPanning);
canvas.on("object:added", (event) => {
  if (event.target?.name === "safe-area" || event.target?.name === PAGE_BACKGROUND_NAME) {
    return;
  }
  updateSafeArea();
});
canvas.on("object:moving", handleObjectMoving);
canvas.on("object:scaling", enforceImageUniformScaling);
canvas.on("object:modified", () => {
  clearAlignmentGuides();
  saveState();
});
canvas.on("object:removed", saveState);

initPresets();
resizeCanvas(state.activePreset.width, state.activePreset.height);
setZoom(0.9);
state.isFit = true;
fitToWorkspace();
updateSafeArea();
bindUI();
renderShapesModal();
updateTemplateVisibility();
updateToolbarState();
applyTemplate("premium");

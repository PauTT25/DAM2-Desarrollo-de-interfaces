import { CameraComponent } from "./gestion camara.js";
import { HandTracker } from "./seguimiento mano.js";
import { DrawingBoard } from "./plantilla dibujo.js";
import { constellations, createConstellationIllustration } from "./constelaciones.js?v=leo-8-edges";

const $ = id => document.getElementById(id);
const video = $("cameraVideo");
const mirrorCorrection = $("mirrorCorrection");
const drawingStage = $("drawingStage");
const cameraPreview = $("cameraPreview");
const cameraDragHandle = $("cameraDragHandle");
const camera = new CameraComponent(video);
const tracker = new HandTracker();
const board = new DrawingBoard($("handCanvas"));
const constellationById = Object.fromEntries(constellations.map(item => [item.id, item]));

let trackerReady = false;
let lastPinchState = false;
let filteredCursor = null;
let selectedConstellation = constellations[0];
let suppressPinchUntilRelease = false;

const statusMessages = {
  moving: ["Moviendo cursor", "Junta pulgar e índice sobre una estrella para empezar."],
  "start-missed": ["Busca una estrella", "Acerca el cursor a una estrella y mantén la pinza."],
  started: ["Estrella seleccionada", "Mantén la pinza y mueve el cursor a una estrella conectada."],
  connecting: ["Siguiendo el hilo", "Sigue manteniendo la pinza hasta la siguiente estrella."],
  connected: ["Estrella conectada", "¡Bien! Sigue el hilo hasta la siguiente estrella."],
  "already-connected": ["Hilo ya unido", "Continúa hacia una estrella que aún no hayas conectado."],
  "wrong-connection": ["Sigue el patrón", "Esa estrella no conecta aquí. Sigue la línea prevista."],
  released: ["Pinza suelta", "Junta los dedos sobre una estrella para continuar."],
  completed: ["¡Constelación completa!", "Has conectado todas las estrellas. Mira la figura que aparece."]
};

function setStatus(message, active = false) {
  $("statusText").textContent = message;
  $("statusDot").classList.toggle("active", active);
}

function updateMirrorCorrection() {
  video.classList.toggle("mirror-corrected", mirrorCorrection.checked);
}

let cameraDrag = null;

function clampCameraPreview() {
  if (!cameraPreview.style.left) return;
  const maxLeft = Math.max(0, drawingStage.clientWidth - cameraPreview.offsetWidth);
  const maxTop = Math.max(0, drawingStage.clientHeight - cameraPreview.offsetHeight);
  const left = Math.max(0, Math.min(maxLeft, parseFloat(cameraPreview.style.left)));
  const top = Math.max(0, Math.min(maxTop, parseFloat(cameraPreview.style.top)));
  cameraPreview.style.left = `${left}px`;
  cameraPreview.style.top = `${top}px`;
}

cameraDragHandle.addEventListener("pointerdown", event => {
  if (event.pointerType === "mouse" && event.button !== 0) return;
  event.preventDefault();
  const stageRect = drawingStage.getBoundingClientRect();
  const previewRect = cameraPreview.getBoundingClientRect();
  cameraDrag = {
    pointerId: event.pointerId,
    offsetX: event.clientX - previewRect.left,
    offsetY: event.clientY - previewRect.top,
    stageLeft: stageRect.left + drawingStage.clientLeft,
    stageTop: stageRect.top + drawingStage.clientTop
  };
  cameraPreview.style.right = "auto";
  cameraPreview.classList.add("is-dragging");
  cameraDragHandle.setPointerCapture(event.pointerId);
});

cameraDragHandle.addEventListener("pointermove", event => {
  if (!cameraDrag || event.pointerId !== cameraDrag.pointerId) return;
  const maxLeft = Math.max(0, drawingStage.clientWidth - cameraPreview.offsetWidth);
  const maxTop = Math.max(0, drawingStage.clientHeight - cameraPreview.offsetHeight);
  const left = event.clientX - cameraDrag.stageLeft - cameraDrag.offsetX;
  const top = event.clientY - cameraDrag.stageTop - cameraDrag.offsetY;
  cameraPreview.style.left = `${Math.max(0, Math.min(maxLeft, left))}px`;
  cameraPreview.style.top = `${Math.max(0, Math.min(maxTop, top))}px`;
});

function finishCameraDrag(event) {
  if (!cameraDrag || event.pointerId !== cameraDrag.pointerId) return;
  cameraDrag = null;
  cameraPreview.classList.remove("is-dragging");
}

cameraDragHandle.addEventListener("pointerup", finishCameraDrag);
cameraDragHandle.addEventListener("pointercancel", finishCameraDrag);
window.addEventListener("resize", clampCameraPreview);

function distance(a, b) {
  return Math.hypot(
    (a.x - b.x) * (video.videoWidth || 1),
    (a.y - b.y) * (video.videoHeight || 1)
  );
}

function updateProgress(progress, total) {
  $("progressText").textContent = `${progress} / ${total}`;
  $("strokeCount").textContent = String(progress);
  const bar = $("progressBar");
  bar.style.width = total ? `${progress / total * 100}%` : "0%";
  const progressBar = bar.parentElement;
  progressBar.setAttribute("aria-valuemax", String(total));
  progressBar.setAttribute("aria-valuenow", String(progress));
}

function showCompletion() {
  $("completionArt").innerHTML = createConstellationIllustration(selectedConstellation);
  $("completionTitle").textContent = selectedConstellation.name;
  $("completionDescription").textContent =
    `Has descubierto ${selectedConstellation.figureName.toLowerCase()}. ¡Buen trabajo!`;
  $("completionCard").hidden = false;
}

function hideCompletion() {
  $("completionCard").hidden = true;
  $("completionArt").replaceChildren();
}

function handleDetection(result) {
  const hands = result.landmarks || [];
  $("handCount").textContent = String(hands.length);
  if (!hands.length) {
    $("gestureState").textContent = "En espera";
    $("cameraHint").textContent = "Muestra una mano delante de la cámara";
    board.updateCursor(0, 0, false);
    lastPinchState = false;
    filteredCursor = null;
    $("drawingCursor").style.display = "none";
    return;
  }

  const hand = hands[0];
  const indexTip = hand[8];
  const thumbTip = hand[4];
  const palmWidth = distance(hand[5], hand[17]);
  const pinchRatio = palmWidth > 0 ? distance(indexTip, thumbTip) / palmWidth : Infinity;
  const isPinching = pinchRatio < (lastPinchState ? 0.4 : 0.28);
  if (!isPinching) suppressPinchUntilRelease = false;
  filteredCursor = filteredCursor
    ? {
        x: filteredCursor.x + (indexTip.x - filteredCursor.x) * 0.4,
        y: filteredCursor.y + (indexTip.y - filteredCursor.y) * 0.4
      }
    : { x: indexTip.x, y: indexTip.y };

  const horizontalPosition = mirrorCorrection.checked ? 1 - filteredCursor.x : filteredCursor.x;
  const cursorX = Math.max(0, Math.min(1, horizontalPosition));
  const cursorY = Math.max(0, Math.min(1, filteredCursor.y));
  const canConnect = isPinching && !suppressPinchUntilRelease;
  const resultState = board.updateCursor(cursorX, cursorY, canConnect);
  const cursor = $("drawingCursor");
  cursor.style.left = `${cursorX * 100}%`;
  cursor.style.top = `${cursorY * 100}%`;
  cursor.style.display = "block";

  if (resultState.justCompleted) showCompletion();
  updateProgress(resultState.progress, resultState.total);
  const [gesture, hint] = statusMessages[resultState.status] || statusMessages.moving;
  $("gestureState").textContent = gesture;
  $("cameraHint").textContent = hint;
  lastPinchState = isPinching;
}

async function refreshCameraList() {
  const devices = await camera.listDevices();
  const select = $("cameraSelect");
  const previous = select.value;
  select.innerHTML = '<option value="">Cámara predeterminada</option>';
  devices.forEach((device, index) => {
    const option = document.createElement("option");
    option.value = device.deviceId;
    option.textContent = device.label || `Cámara ${index + 1}`;
    select.appendChild(option);
  });
  if (devices.some(device => device.deviceId === previous)) select.value = previous;
}

function selectConstellation(id) {
  selectedConstellation = constellationById[id];
  board.setConstellation(selectedConstellation);
  $("boardTitle").textContent = `${selectedConstellation.name} · ${selectedConstellation.figureName}`;
  hideCompletion();
  updateProgress(0, selectedConstellation.connections.length);
  suppressPinchUntilRelease = lastPinchState;
  $("cameraHint").textContent = `${selectedConstellation.name} seleccionada. Empieza por cualquier estrella.`;
}

const constellationSelect = $("constellationSelect");
constellationSelect.innerHTML = constellations
  .map(item => `<option value="${item.id}">${item.name}</option>`)
  .join("");
constellationSelect.addEventListener("change", event => selectConstellation(event.target.value));
selectConstellation(selectedConstellation.id);
updateMirrorCorrection();

mirrorCorrection.addEventListener("change", () => {
  updateMirrorCorrection();
  suppressPinchUntilRelease = lastPinchState;
  $("cameraHint").textContent = mirrorCorrection.checked
    ? "Corrección de espejo activada: la imagen y el cursor siguen la misma orientación."
    : "Corrección de espejo desactivada para esta cámara.";
});

document.querySelectorAll(".thread-swatch").forEach(button => {
  button.addEventListener("click", () => {
    board.setLineColor(button.dataset.color);
    document.querySelectorAll(".thread-swatch").forEach(item => {
      const selected = item === button;
      item.classList.toggle("selected", selected);
      item.setAttribute("aria-pressed", String(selected));
    });
  });
});

camera.addEventListener("camera-ready", () => {
  video.style.display = "block";
  $("cameraPlaceholder").style.display = "none";
  $("startCamera").disabled = true;
  $("stopCamera").disabled = false;
  setStatus("Cámara conectada", true);
  tracker.start(video);
});
camera.addEventListener("camera-stopped", () => {
  tracker.stop();
  video.style.display = "none";
  $("cameraPlaceholder").style.display = "flex";
  $("startCamera").disabled = false;
  $("stopCamera").disabled = true;
  $("handCount").textContent = "0";
  $("gestureState").textContent = "En espera";
  setStatus("Cámara desconectada");
  board.updateCursor(0, 0, false);
  filteredCursor = null;
  lastPinchState = false;
  suppressPinchUntilRelease = false;
  $("drawingCursor").style.display = "none";
});

tracker.addEventListener("hands-detected", event => handleDetection(event.detail));

$("startCamera").addEventListener("click", async () => {
  try {
    $("startCamera").disabled = true;
    setStatus("Preparando detector…");
    if (!trackerReady) {
      $("cameraHint").textContent = "Cargando el modelo de detección de manos…";
      await tracker.initialize();
      trackerReady = true;
    }
    await camera.start($("cameraSelect").value);
    await refreshCameraList();
  } catch (error) {
    setStatus("No se pudo iniciar la cámara");
    $("cameraHint").textContent = error.message || "Comprueba los permisos y vuelve a intentarlo.";
    $("startCamera").disabled = false;
  }
});

$("stopCamera").addEventListener("click", () => camera.stop());
$("cameraSelect").addEventListener("change", async () => {
  if (!camera.active) return;
  try {
    tracker.stop();
    await camera.start($("cameraSelect").value);
  } catch (error) {
    $("cameraHint").textContent = error.message;
  }
});

$("clearCanvas").addEventListener("click", () => {
  board.reset();
  hideCompletion();
  updateProgress(0, selectedConstellation.connections.length);
  suppressPinchUntilRelease = lastPinchState;
  $("cameraHint").textContent = "Mapa reiniciado. Empieza por cualquier estrella.";
});

[$("saveCanvas"), $("saveCanvasSide")].forEach(button => {
  button.addEventListener("click", () => board.save());
});

window.addEventListener("beforeunload", () => {
  tracker.close();
  camera.stop();
});

refreshCameraList().catch(error => {
  $("cameraHint").textContent = `No se pudieron consultar las cámaras: ${error.message}`;
});

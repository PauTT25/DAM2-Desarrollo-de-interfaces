import { CameraComponent } from "../../js/gestion%20camara.js";
import { COURT_SURFACES, TennisGame } from "./juego%20tenis.js";

const $ = id => document.getElementById(id);
const cameraVideo = $("cameraVideo");
const camera = new CameraComponent(cameraVideo);
const game = new TennisGame($("tennisCourt"));
const playerInputs = [$("playerOneName"), $("playerTwoName")];

let trackerReady = false;
let tracker = null;
let cameraStarting = false;
let matchActive = false;
let players = ["Jugador 1", "Jugador 2"];
let lastDetectedHands = -1;
let waitingForServe = false;
let servingPlayer = 0;
let fistConsecutiveFrames = 0;

const FIST_FRAMES_TO_SERVE = 3;

function setCameraMessage(message) {
  const status = $("cameraMessage");
  if (status.textContent !== message) status.textContent = message;
}

function setMatchStatus(message) {
  const status = $("matchStatus");
  if (status.textContent !== message) status.textContent = message;
}

function updateServePrompt(waiting, server) {
  const prompt = $("servePrompt");
  prompt.hidden = !waiting;
  $("serveButton").disabled = !waiting;
  if (waiting) {
    const gestureHint = camera.active
      ? "Cierra el puño en tu lado para sacar, o pulsa el botón."
      : "Pulsa el botón para sacar.";
    $("serveMessage").textContent = `${players[server]} tiene el saque. ${gestureHint}`;
  }
}

function distanceBetweenPoints(first, second) {
  return Math.hypot(first.x - second.x, first.y - second.y);
}

function isClosedFist(landmarks) {
  const palmCenter = [0, 5, 9, 13, 17].reduce((center, index) => ({
    x: center.x + landmarks[index].x / 5,
    y: center.y + landmarks[index].y / 5
  }), { x: 0, y: 0 });
  const fingers = [[8, 6], [12, 10], [16, 14], [20, 18]];
  const foldedCount = fingers.filter(([tip, pip]) => (
    distanceBetweenPoints(landmarks[tip], palmCenter)
      < distanceBetweenPoints(landmarks[pip], palmCenter) * 0.9
  )).length;
  return foldedCount >= 3;
}

function setCameraError(message = "") {
  const error = $("cameraError");
  error.textContent = message;
  error.hidden = !message;
}

function cameraErrorMessage(error) {
  switch (error?.name) {
    case "NotAllowedError":
    case "PermissionDeniedError":
      return "No se concedió el permiso de cámara. Autoriza el acceso en el navegador y vuelve a intentarlo.";
    case "NotFoundError":
    case "DevicesNotFoundError":
      return "No se encontró ninguna cámara. Conecta una webcam o inicia Iriun Webcam.";
    case "NotReadableError":
    case "TrackStartError":
      return "La cámara está ocupada por otra aplicación. Ciérrala y vuelve a intentarlo.";
    case "OverconstrainedError":
    case "ConstraintNotSatisfiedError":
      return "No se pudo abrir esa cámara. Elige otro dispositivo o la cámara predeterminada.";
    case "SecurityError":
      return "El navegador bloquea la cámara en esta dirección. Usa localhost o una página HTTPS.";
    default:
      return error?.message || "Comprueba la conexión y los permisos de cámara, y vuelve a intentarlo.";
  }
}

function readPlayerNames() {
  const names = playerInputs.map(input => input.value.trim());
  const emptyIndex = names.findIndex(name => !name);
  if (emptyIndex !== -1) {
    playerInputs[emptyIndex].setCustomValidity("Escribe un nombre para cada jugador.");
    playerInputs[emptyIndex].reportValidity();
    playerInputs[emptyIndex].setCustomValidity("");
    return null;
  }
  playerInputs.forEach((input, index) => {
    input.value = names[index];
  });
  return names;
}

function updateScoreboard(scores) {
  $("playerOneScore").textContent = String(scores[0]);
  $("playerTwoScore").textContent = String(scores[1]);
}

function selectSurface(surfaceId) {
  const surface = COURT_SURFACES[surfaceId];
  if (!surface) return;
  game.setSurface(surfaceId);
  $("surfaceDescription").textContent = surface.description;
  $("matchSurfaceLabel").textContent = surface.label.toUpperCase();
  const preview = $("surfacePreview");
  preview.style.setProperty("--preview-background", surface.background);
  preview.style.setProperty("--preview-left", surface.left);
  preview.style.setProperty("--preview-right", surface.right);
  preview.style.setProperty("--preview-lines", surface.lines);
  preview.setAttribute("aria-label", `Vista previa de ${surface.label.toLowerCase()}.`);
  document.querySelectorAll(".surface-option").forEach(button => {
    const selected = button.dataset.surface === surfaceId;
    button.classList.toggle("is-selected", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
}

function startMatch(names) {
  players = names;
  $("playerOneLabel").textContent = players[0];
  $("playerTwoLabel").textContent = players[1];
  $("touchPlayerOne").textContent = players[0];
  $("touchPlayerTwo").textContent = players[1];
  $("menuScreen").hidden = true;
  $("matchScreen").hidden = false;
  $("matchResult").hidden = true;
  document.body.classList.add("is-playing");
  matchActive = true;
  lastDetectedHands = -1;
  game.reset(players);
  game.start();
  setMatchStatus(camera.active
    ? "Manos listas: colocaos en vuestros lados y devolved la pelota."
    : "Sin cámara: " + players[0] + " usa W / S y " + players[1] + " usa ↑ / ↓.");
  $("matchTitle").focus();
}

function returnToMenu() {
  game.stop();
  game.setPaddleDirection(0, 0);
  game.setPaddleDirection(1, 0);
  matchActive = false;
  document.body.classList.remove("is-playing");
  $("matchScreen").hidden = true;
  $("menuScreen").hidden = false;
  $("playerOneName").focus();
}

function handleDetection(result) {
  const hands = (result.landmarks || []).map(landmarks => {
    const center = [0, 5, 9, 13, 17].reduce((point, index) => ({
      x: point.x + landmarks[index].x / 5,
      y: point.y + landmarks[index].y / 5
    }), { x: 0, y: 0 });
    return {
      x: $("mirrorToggle").checked ? 1 - center.x : center.x,
      y: center.y,
      landmarks
    };
  }).sort((first, second) => first.x - second.x);

  if (hands.length === 0) {
    fistConsecutiveFrames = 0;
    setCameraMessage("No se detectan manos. Comprueba la luz y el encuadre.");
    if (matchActive && lastDetectedHands !== 0) {
      setMatchStatus("Sin manos detectadas. " + players[0] + ": W / S; " + players[1] + ": ↑ / ↓.");
    }
    lastDetectedHands = 0;
    return;
  }

  let servingHandDetected = false;
  hands.forEach((hand, index) => {
    const player = hands.length > 1 ? index : hand.x < 0.5 ? 0 : 1;
    game.setPaddlePosition(player, hand.y);
    if (waitingForServe && player === servingPlayer) {
      servingHandDetected = true;
      fistConsecutiveFrames = isClosedFist(hand.landmarks)
        ? fistConsecutiveFrames + 1
        : 0;
      if (fistConsecutiveFrames >= FIST_FRAMES_TO_SERVE) {
        fistConsecutiveFrames = 0;
        if (game.serve()) {
          setMatchStatus(`${players[servingPlayer]} ha sacado cerrando el puño.`);
        }
      }
    }
  });
  if (waitingForServe && !servingHandDetected) fistConsecutiveFrames = 0;

  const message = hands.length === 1
    ? "1 mano detectada. Colócala en el lado de su jugador."
    : "2 manos detectadas. Cada raqueta sigue su lado de la imagen.";
  setCameraMessage(message);
  if (matchActive && lastDetectedHands !== hands.length) {
    setMatchStatus(message);
  }
  lastDetectedHands = hands.length;
}

async function refreshCameraList() {
  const devices = await camera.listDevices();
  const select = $("cameraSelect");
  const previous = select.value;
  select.replaceChildren(new Option("Cámara predeterminada", ""));
  devices.forEach((device, index) => {
    select.add(new Option(device.label || `Cámara ${index + 1}`, device.deviceId));
  });
  if (devices.some(device => device.deviceId === previous)) select.value = previous;
}

async function startCamera() {
  if (cameraStarting) return;
  cameraStarting = true;
  $("startCamera").disabled = true;
  setCameraError();
  setCameraMessage("Cargando la detección de manos. Puede tardar unos segundos.");

  try {
    if (!tracker) {
      const { TennisHandTracker } = await import("./seguimiento%20mano.js");
      tracker = new TennisHandTracker();
      tracker.addEventListener("hands-detected", event => handleDetection(event.detail));
      tracker.addEventListener("tracker-error", event => {
        setCameraMessage("El detector se ha detenido. Desconecta y vuelve a activar la cámara.");
        setCameraError(cameraErrorMessage(event.detail));
        if (matchActive) {
          setMatchStatus("El detector se ha detenido. Continúa con teclado o controles táctiles.");
        }
      });
    }
    if (!trackerReady) {
      await tracker.initialize();
      trackerReady = true;
    }
    await camera.start($("cameraSelect").value, { width: 640, height: 480 });
    await refreshCameraList();
  } catch (error) {
    if (camera.active) camera.stop();
    setCameraMessage("No se pudo activar la cámara.");
    setCameraError(cameraErrorMessage(error));
  } finally {
    cameraStarting = false;
    $("startCamera").disabled = camera.active;
  }
}

function startTouchControl(button) {
  const player = Number(button.dataset.player);
  const direction = Number(button.dataset.direction);
  button.addEventListener("click", event => {
    if (event.detail === 0) game.nudgePaddle(player, direction);
  });
  button.addEventListener("pointerdown", event => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    event.preventDefault();
    button.setPointerCapture(event.pointerId);
    game.setPaddleDirection(player, direction);
  });
  const stop = () => game.setPaddleDirection(player, 0);
  button.addEventListener("pointerup", stop);
  button.addEventListener("pointercancel", stop);
  button.addEventListener("lostpointercapture", stop);
}

function releaseKeyboardControls() {
  game.setPaddleDirection(0, 0);
  game.setPaddleDirection(1, 0);
}

$("setupForm").addEventListener("submit", event => {
  event.preventDefault();
  const names = readPlayerNames();
  if (names) startMatch(names);
});
playerInputs.forEach(input => {
  input.addEventListener("input", () => input.setCustomValidity(""));
});

$("exitMatch").addEventListener("click", returnToMenu);
$("backToMenu").addEventListener("click", returnToMenu);
$("playAgain").addEventListener("click", () => startMatch(players));
$("serveButton").addEventListener("click", () => game.serve());
document.querySelectorAll(".surface-option").forEach(button => {
  button.addEventListener("click", () => selectSurface(button.dataset.surface));
});
document.querySelectorAll(".direction-button").forEach(startTouchControl);

document.addEventListener("keydown", event => {
  if (!matchActive) return;
  const target = event.target;
  if (target instanceof HTMLInputElement || target instanceof HTMLSelectElement
    || target instanceof HTMLTextAreaElement) return;
  const key = event.key.toLowerCase();
  const controls = {
    w: [0, -1],
    s: [0, 1],
    arrowup: [1, -1],
    arrowdown: [1, 1]
  };
  const control = controls[key];
  if (!control) return;
  event.preventDefault();
  game.setPaddleDirection(control[0], control[1]);
});

document.addEventListener("keyup", event => {
  const key = event.key.toLowerCase();
  if (key === "w" || key === "s") game.setPaddleDirection(0, 0);
  if (key === "arrowup" || key === "arrowdown") game.setPaddleDirection(1, 0);
});
window.addEventListener("blur", releaseKeyboardControls);

camera.addEventListener("camera-ready", event => {
  event.detail.stream.getVideoTracks().forEach(track => {
    track.addEventListener("ended", () => {
      if (camera.active) camera.stop();
    }, { once: true });
  });
  cameraVideo.style.display = "block";
  $("cameraPlaceholder").hidden = true;
  $("previewLabel").textContent = "EN DIRECTO";
  $("cameraIndicator").classList.add("is-connected");
  $("startCamera").disabled = true;
  $("stopCamera").disabled = false;
  setCameraMessage("Cámara conectada. Coloca a cada jugador en su mitad de la imagen.");
  updateServePrompt(waitingForServe, servingPlayer);
  tracker.start(cameraVideo);
});

camera.addEventListener("camera-stopped", () => {
  tracker?.stop();
  cameraVideo.style.display = "none";
  $("cameraPlaceholder").hidden = false;
  $("previewLabel").textContent = "SIN CÁMARA";
  $("cameraIndicator").classList.remove("is-connected");
  $("startCamera").disabled = cameraStarting;
  $("stopCamera").disabled = true;
  setCameraMessage("Cámara desconectada. También podéis jugar con teclado o controles táctiles.");
  fistConsecutiveFrames = 0;
  updateServePrompt(waitingForServe, servingPlayer);
  if (matchActive) {
    setMatchStatus("Cámara desconectada. " + players[0] + ": W / S; " + players[1] + ": ↑ / ↓.");
  }
});

game.addEventListener("scorechange", event => {
  const scores = event.detail.scores;
  updateScoreboard(scores);
  const deuceReached = scores[0] >= 9 && scores[1] >= 9;
  $("deuceNotice").hidden = !deuceReached;
  $("matchScreen").classList.toggle("is-deuce", deuceReached);
  if (deuceReached) {
    $("deuceTitle").textContent = scores[0] === scores[1]
      ? `¡IGUALES! ${scores[0]} — ${scores[1]}`
      : `¡VENTAJA DE ${Math.abs(scores[0] - scores[1])}!`;
    $("deuceMessage").textContent =
      "La bola sigue envuelta en llamas. Cada 4 toques se activa otro efecto.";
  }
  if (event.detail.pointWinner !== null) {
    setMatchStatus(
      `${players[event.detail.pointWinner]} suma un punto. Marcador ${scores[0]} a ${scores[1]}.`
    );
  }
});

game.addEventListener("serve-state", event => {
  waitingForServe = event.detail.waiting;
  servingPlayer = event.detail.server;
  fistConsecutiveFrames = 0;
  updateServePrompt(event.detail.waiting, event.detail.server);
});

game.addEventListener("powerupchange", event => {
  const indicator = $("powerUpIndicator");
  const effect = event.detail;
  if (!effect) {
    indicator.hidden = true;
    indicator.textContent = "";
    indicator.removeAttribute("data-effect");
    return;
  }

  const messages = {
    speed: "CAMBIO DE RITMO: acelera al golpear y frena al cruzar media pista",
    fire: "¡PELOTA EN LLAMAS! +12 % de velocidad",
    invisible: "PELOTA INTERMITENTE"
  };
  indicator.dataset.effect = effect.type;
  indicator.textContent = `${messages[effect.type]} · ${effect.touchesRemaining} toques`;
  indicator.hidden = false;
});

game.addEventListener("matchend", event => {
  const { winner, scores } = event.detail;
  const finalScore = `${scores[0]} — ${scores[1]}`;
  matchActive = false;
  $("winnerMessage").textContent = `¡${players[winner]} gana!`;
  $("finalScore").textContent = finalScore;
  $("matchResult").hidden = false;
  $("playAgain").focus();
  setMatchStatus(`Partido terminado. ${players[winner]} gana ${finalScore}.`);
  releaseKeyboardControls();
});

$("startCamera").addEventListener("click", startCamera);
$("stopCamera").addEventListener("click", () => camera.stop());
$("cameraSelect").addEventListener("change", async () => {
  if (camera.active) await startCamera();
});
$("mirrorToggle").addEventListener("change", () => {
  cameraVideo.classList.toggle("is-mirrored", $("mirrorToggle").checked);
});

refreshCameraList().catch(error => {
  setCameraMessage(`No se pudieron consultar las cámaras: ${error.message}`);
});

window.addEventListener("beforeunload", () => {
  game.stop();
  tracker?.close();
  camera.stop();
});
cameraVideo.classList.toggle("is-mirrored", $("mirrorToggle").checked);
selectSurface("hard");

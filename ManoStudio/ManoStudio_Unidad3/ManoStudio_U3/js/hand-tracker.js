// Componente reutilizable: inicializa MediaPipe y comunica detecciones mediante eventos.
import { FilesetResolver, HandLandmarker } from
  "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision/vision_bundle.mjs";

export class HandTracker extends EventTarget {
  #landmarker = null;
  #lastVideoTime = -1;
  #running = false;

  async initialize() {
    const vision = await FilesetResolver.forVisionTasks(
      "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision/wasm"
    );
    const options = {
      baseOptions: {
        modelAssetPath: "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task",
        delegate: "GPU"
      },
      runningMode: "VIDEO",
      numHands: 1,
      minHandDetectionConfidence: 0.65,
      minHandPresenceConfidence: 0.65,
      minTrackingConfidence: 0.6
    };
    try {
      this.#landmarker = await HandLandmarker.createFromOptions(vision, options);
    } catch (gpuError) {
      // Si el equipo no admite el delegado GPU, se intenta con CPU.
      options.baseOptions.delegate = "CPU";
      this.#landmarker = await HandLandmarker.createFromOptions(vision, options);
    }
  }

  start(video) {
    if (!this.#landmarker) throw new Error("El detector todavía no está inicializado.");
    this.#running = true;
    const processFrame = () => {
      if (!this.#running) return;
      if (video.readyState >= 2 && video.currentTime !== this.#lastVideoTime) {
        this.#lastVideoTime = video.currentTime;
        const result = this.#landmarker.detectForVideo(video, performance.now());
        this.dispatchEvent(new CustomEvent("hands-detected", { detail: result }));
      }
      requestAnimationFrame(processFrame);
    };
    processFrame();
  }

  stop() {
    this.#running = false;
  }

  close() {
    this.stop();
    this.#landmarker?.close();
    this.#landmarker = null;
  }
}

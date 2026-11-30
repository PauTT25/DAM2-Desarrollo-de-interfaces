import { FilesetResolver, HandLandmarker } from
  "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision/vision_bundle.mjs";

export class TennisHandTracker extends EventTarget {
  #landmarker = null;
  #lastVideoTime = -1;
  #lastDetectionAt = 0;
  #animationFrameId = 0;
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
      numHands: 2,
      minHandDetectionConfidence: 0.6,
      minHandPresenceConfidence: 0.6,
      minTrackingConfidence: 0.55
    };

    try {
      this.#landmarker = await HandLandmarker.createFromOptions(vision, options);
    } catch (gpuError) {
      options.baseOptions.delegate = "CPU";
      this.#landmarker = await HandLandmarker.createFromOptions(vision, options);
    }
  }

  start(video) {
    if (!this.#landmarker) throw new Error("El detector de manos todavía no está inicializado.");
    this.stop();
    this.#lastVideoTime = -1;
    this.#lastDetectionAt = 0;
    this.#running = true;

    const processFrame = () => {
      this.#animationFrameId = 0;
      if (!this.#running) return;

      const now = performance.now();
      const frameIsNew = video.readyState >= 2 && video.currentTime !== this.#lastVideoTime;
      if (frameIsNew && now - this.#lastDetectionAt >= 50) {
        this.#lastVideoTime = video.currentTime;
        this.#lastDetectionAt = now;
        try {
          const result = this.#landmarker.detectForVideo(video, now);
          this.dispatchEvent(new CustomEvent("hands-detected", { detail: result }));
        } catch (error) {
          this.#running = false;
          this.dispatchEvent(new CustomEvent("tracker-error", { detail: error }));
          return;
        }
      }

      this.#animationFrameId = requestAnimationFrame(processFrame);
    };

    processFrame();
  }

  stop() {
    this.#running = false;
    if (this.#animationFrameId) cancelAnimationFrame(this.#animationFrameId);
    this.#animationFrameId = 0;
  }

  close() {
    this.stop();
    this.#landmarker?.close();
    this.#landmarker = null;
  }
}

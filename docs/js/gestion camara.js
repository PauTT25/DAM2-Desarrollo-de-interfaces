// Componente reutilizable: gestiona el acceso a la cámara y su ciclo de vida.
export class CameraComponent extends EventTarget {
  #video;
  #stream = null;

  constructor(videoElement) {
    super();
    this.#video = videoElement;
  }

  async listDevices() {
    if (!navigator.mediaDevices?.enumerateDevices) return [];
    const devices = await navigator.mediaDevices.enumerateDevices();
    return devices.filter(device => device.kind === "videoinput");
  }

  async start(deviceId = "", resolution = { width: 1280, height: 720 }) {
    this.stop();
    if (!navigator.mediaDevices?.getUserMedia) {
      throw new Error("El navegador no permite acceder a la cámara. Usa localhost o una página HTTPS.");
    }
    const dimensions = {
      width: { ideal: resolution.width },
      height: { ideal: resolution.height }
    };
    const video = deviceId
      ? { deviceId: { exact: deviceId }, ...dimensions }
      : dimensions;

    this.#stream = await navigator.mediaDevices.getUserMedia({ video, audio: false });
    this.#video.srcObject = this.#stream;
    await this.#video.play();
    this.dispatchEvent(new CustomEvent("camera-ready", { detail: { stream: this.#stream } }));
    return this.#stream;
  }

  stop() {
    if (this.#stream) {
      this.#stream.getTracks().forEach(track => track.stop());
      this.#stream = null;
    }
    this.#video.srcObject = null;
    this.dispatchEvent(new Event("camera-stopped"));
  }

  get active() {
    return this.#stream !== null;
  }
}

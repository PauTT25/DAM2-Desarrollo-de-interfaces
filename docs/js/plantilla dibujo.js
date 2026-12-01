// Componente reutilizable: muestra estrellas, conecta sus patrones y exporta el mapa.
export class DrawingBoard {
  #canvas;
  #context;
  #constellation = null;
  #connected = new Set();
  #activeStar = null;
  #hoverStar = null;
  #pointer = { x: 0, y: 0 };
  #pinching = false;
  #completed = false;
  #lineColor = "#F6C453";
  #dpr = 1;
  #spaceStars = [];

  constructor(canvas) {
    this.#canvas = canvas;
    this.#context = canvas.getContext("2d");
    this.#createSpaceStars();
    this.resize();
    window.addEventListener("resize", () => this.resize());
  }

  #createSpaceStars() {
    let seed = 46271;
    const random = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    this.#spaceStars = Array.from({ length: 155 }, () => ({
      x: random(),
      y: random(),
      radius: 0.35 + random() * 1.15,
      alpha: 0.18 + random() * 0.52
    }));
  }

  resize() {
    const rect = this.#canvas.getBoundingClientRect();
    this.#dpr = window.devicePixelRatio || 1;
    this.#canvas.width = Math.max(1, Math.round(rect.width * this.#dpr));
    this.#canvas.height = Math.max(1, Math.round(rect.height * this.#dpr));
    this.#context = this.#canvas.getContext("2d");
    this.#context.setTransform(this.#dpr, 0, 0, this.#dpr, 0, 0);
    this.#draw();
  }

  setConstellation(constellation) {
    this.#constellation = constellation;
    this.reset();
  }

  setLineColor(color) {
    this.#lineColor = color;
    this.#draw();
  }

  #edgeKey(first, second) {
    return first < second ? `${first}-${second}` : `${second}-${first}`;
  }

  #nearestStar(point) {
    if (!this.#constellation) return null;
    const rect = this.#canvas.getBoundingClientRect();
    const radius = Math.max(27, Math.min(42, rect.width * 0.045));
    let nearest = null;
    let nearestDistance = radius;
    this.#constellation.stars.forEach((star, index) => {
      const dx = star.x * rect.width - point.x;
      const dy = star.y * rect.height - point.y;
      const distance = Math.hypot(dx, dy);
      if (distance <= nearestDistance) {
        nearest = { ...star, index };
        nearestDistance = distance;
      }
    });
    return nearest;
  }

  updateCursor(x, y, pinching) {
    const rect = this.#canvas.getBoundingClientRect();
    this.#pointer = {
      x: Math.max(0, Math.min(1, x)) * rect.width,
      y: Math.max(0, Math.min(1, y)) * rect.height
    };
    this.#hoverStar = this.#nearestStar(this.#pointer);
    let status = "moving";
    let justCompleted = false;

    if (this.#completed) {
      status = "completed";
    } else if (pinching && !this.#pinching) {
      this.#pinching = true;
      this.#activeStar = this.#hoverStar ? this.#hoverStar.index : null;
      status = this.#activeStar === null ? "start-missed" : "started";
    } else if (pinching && this.#pinching) {
      if (this.#activeStar === null && this.#hoverStar) {
        this.#activeStar = this.#hoverStar.index;
        status = "started";
      } else if (this.#activeStar !== null && this.#hoverStar
        && this.#hoverStar.index !== this.#activeStar) {
        const edge = this.#constellation.connections.find(([first, second]) =>
          this.#edgeKey(first, second) === this.#edgeKey(this.#activeStar, this.#hoverStar.index)
        );
        if (edge) {
          const key = this.#edgeKey(edge[0], edge[1]);
          const wasConnected = this.#connected.has(key);
          this.#connected.add(key);
          this.#activeStar = this.#hoverStar.index;
          this.#completed = this.#connected.size === this.#constellation.connections.length;
          justCompleted = this.#completed && !wasConnected;
          status = this.#completed ? "completed" : wasConnected ? "already-connected" : "connected";
        } else {
          status = "wrong-connection";
        }
      } else if (this.#activeStar === null) {
        status = "start-missed";
      } else {
        status = "connecting";
      }
    } else if (!pinching && this.#pinching) {
      this.#pinching = false;
      this.#activeStar = null;
      status = "released";
    } else {
      this.#activeStar = null;
    }

    this.#draw();
    return {
      status,
      hoverStar: this.#hoverStar,
      progress: this.#connected.size,
      total: this.#constellation ? this.#constellation.connections.length : 0,
      completed: this.#completed,
      justCompleted
    };
  }

  #drawSpace(width, height) {
    const context = this.#context;
    const background = context.createLinearGradient(0, 0, width, height);
    background.addColorStop(0, "#050817");
    background.addColorStop(0.52, "#09142a");
    background.addColorStop(1, "#100d25");
    context.fillStyle = background;
    context.fillRect(0, 0, width, height);

    const nebula = context.createRadialGradient(
      width * 0.34, height * 0.48, 0,
      width * 0.34, height * 0.48, width * 0.68
    );
    nebula.addColorStop(0, "rgba(70, 61, 134, 0.17)");
    nebula.addColorStop(1, "rgba(70, 61, 134, 0)");
    context.fillStyle = nebula;
    context.fillRect(0, 0, width, height);

    this.#spaceStars.forEach(star => {
      context.globalAlpha = star.alpha;
      context.fillStyle = "#e8efff";
      context.beginPath();
      context.arc(star.x * width, star.y * height, star.radius, 0, Math.PI * 2);
      context.fill();
    });
    context.globalAlpha = 1;
  }

  #drawStar(star, index, width, height, isNextTarget) {
    const context = this.#context;
    context.save();
    const x = star.x * width;
    const y = star.y * height;
    const isHovered = this.#hoverStar?.index === index;
    const radius = isHovered ? 7.5 : 6;

    context.save();
    context.shadowColor = isHovered ? "#ffffff" : "#cfe5ff";
    context.shadowBlur = isHovered ? 24 : 15;
    context.fillStyle = "#fffdf3";
    context.beginPath();
    context.arc(x, y, radius, 0, Math.PI * 2);
    context.fill();
    context.restore();

    if (isHovered || isNextTarget) {
      context.strokeStyle = isNextTarget ? this.#lineColor : "rgba(255, 255, 255, 0.8)";
      context.lineWidth = isNextTarget ? 2 : 1.5;
      context.setLineDash(isNextTarget ? [3, 4] : []);
      context.beginPath();
      context.arc(x, y, isNextTarget ? 20 : 17, 0, Math.PI * 2);
      context.stroke();
    }

    if (isHovered) {
      context.font = "11px sans-serif";
      const labelWidth = context.measureText(star.name).width + 14;
      const labelX = Math.max(4, Math.min(width - labelWidth - 4, x - labelWidth / 2));
      const labelY = y + 26 > height - 4 ? y - 28 : y + 26;
      context.fillStyle = "rgba(5, 9, 20, 0.9)";
      context.beginPath();
      context.roundRect(labelX, labelY - 13, labelWidth, 20, 6);
      context.fill();
      context.fillStyle = "#eef4ff";
      context.textAlign = "center";
      context.textBaseline = "middle";
      context.fillText(star.name, labelX + labelWidth / 2, labelY - 3);
    }
    context.restore();
  }

  #draw() {
    if (!this.#context) return;
    const rect = this.#canvas.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    this.#context.setTransform(this.#dpr, 0, 0, this.#dpr, 0, 0);
    this.#context.clearRect(0, 0, width, height);
    this.#drawSpace(width, height);
    if (!this.#constellation) return;

    this.#constellation.connections.forEach(([first, second]) => {
      if (!this.#connected.has(this.#edgeKey(first, second))) return;
      const start = this.#constellation.stars[first];
      const end = this.#constellation.stars[second];
      this.#context.save();
      this.#context.strokeStyle = this.#lineColor;
      this.#context.lineWidth = 3;
      this.#context.lineCap = "round";
      this.#context.shadowColor = this.#lineColor;
      this.#context.shadowBlur = 13;
      this.#context.beginPath();
      this.#context.moveTo(start.x * width, start.y * height);
      this.#context.lineTo(end.x * width, end.y * height);
      this.#context.stroke();
      this.#context.restore();
    });

    if (this.#pinching && this.#activeStar !== null && !this.#completed) {
      const start = this.#constellation.stars[this.#activeStar];
      this.#context.save();
      this.#context.strokeStyle = this.#lineColor;
      this.#context.globalAlpha = 0.72;
      this.#context.lineWidth = 2.5;
      this.#context.setLineDash([6, 6]);
      this.#context.beginPath();
      this.#context.moveTo(start.x * width, start.y * height);
      this.#context.lineTo(this.#pointer.x, this.#pointer.y);
      this.#context.stroke();
      this.#context.restore();
    }

    this.#constellation.stars.forEach((star, index) => {
      const isNextTarget = this.#pinching && this.#activeStar !== null
        && this.#constellation.connections.some(([first, second]) =>
          (first === this.#activeStar && second === index)
          || (second === this.#activeStar && first === index)
        );
      this.#drawStar(star, index, width, height, isNextTarget);
    });
  }

  reset() {
    this.#connected.clear();
    this.#activeStar = null;
    this.#hoverStar = null;
    this.#pinching = false;
    this.#completed = false;
    this.#draw();
  }

  save() {
    const link = document.createElement("a");
    link.download = `manostudio-${this.#constellation.id}.png`;
    link.href = this.#canvas.toDataURL("image/png");
    link.click();
  }

  get progress() { return this.#connected.size; }
  get total() { return this.#constellation?.connections.length || 0; }
}

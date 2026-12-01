export const COURT_SURFACES = Object.freeze({
  clay: {
    label: "Tierra batida",
    description: "Más rozamiento: la pelota pierde velocidad y bota alto.",
    background: "#914a34",
    left: "#bb6849",
    right: "#a9573e",
    lines: "#f6e5cf",
    groundDrag: 0.72,
    rebound: 0.86
  },
  hard: {
    label: "Pista dura",
    description: "Ritmo equilibrado y bote regular.",
    background: "#164c69",
    left: "#267da5",
    right: "#216e94",
    lines: "#e5f1ed",
    groundDrag: 0.91,
    rebound: 0.68
  },
  grass: {
    label: "Césped",
    description: "Menos rozamiento: la pelota corre y bota bajo.",
    background: "#194c35",
    left: "#32804d",
    right: "#286e41",
    lines: "#e5f1d7",
    groundDrag: 0.97,
    rebound: 0.48
  }
});

const HITS_BEFORE_POWER_UP = 4;
const POWER_UP_TOUCHES = 3;
const FIRE_SPEED_MULTIPLIER = 1.12;
const RHYTHM_SPEED_BOOST = 1.28;
const RHYTHM_SPEED_AFTER_MIDCOURT = 0.72;
const MIN_BOUNCE_SPEED = 0.52;

export function isWinningScore(scores) {
  return Math.max(...scores) >= 10 && Math.abs(scores[0] - scores[1]) >= 2;
}

export class TennisGame extends EventTarget {
  #canvas;
  #context;
  #scores = [0, 0];
  #paddles = [
    { y: 0.5, targetY: 0.5, direction: 0 },
    { y: 0.5, targetY: 0.5, direction: 0 }
  ];
  #ball = { x: 0.5, y: 0.5, vx: 0, vy: 0, height: 0, vz: 0, bounces: 0 };
  #names = ["Jugador 1", "Jugador 2"];
  #surface = COURT_SURFACES.hard;
  #running = false;
  #lastFrame = 0;
  #accumulator = 0;
  #serveAt = 0;
  #serveDirection = 1;
  #waitingForServe = false;
  #frameId = 0;
  #width = 0;
  #height = 0;
  #devicePixelRatio = 1;
  #trail = [];
  #rallyHits = 0;
  #deuceReached = false;
  #powerUp = null;
  #powerUpStartedAt = 0;
  #speedDropPending = false;
  #frame;

  constructor(canvas) {
    super();
    this.#canvas = canvas;
    this.#context = canvas.getContext("2d");
    this.#frame = this.#animate.bind(this);
    this.resize();
    window.addEventListener("resize", () => this.resize());
  }

  resize() {
    const bounds = this.#canvas.getBoundingClientRect();
    this.#width = bounds.width;
    this.#height = bounds.height;
    this.#devicePixelRatio = window.devicePixelRatio || 1;
    this.#canvas.width = Math.max(1, Math.round(this.#width * this.#devicePixelRatio));
    this.#canvas.height = Math.max(1, Math.round(this.#height * this.#devicePixelRatio));
    this.#context.setTransform(this.#devicePixelRatio, 0, 0, this.#devicePixelRatio, 0, 0);
    this.#draw();
  }

  reset(names) {
    this.stop();
    this.#scores = [0, 0];
    this.#names = names;
    this.#paddles.forEach(paddle => {
      paddle.y = 0.5;
      paddle.targetY = 0.5;
      paddle.direction = 0;
    });
    this.#deuceReached = false;
    this.#ball = { x: 0.5, y: 0.5, vx: 0, vy: 0, height: 0, vz: 0, bounces: 0 };
    this.#trail = [];
    this.resize();
    this.dispatchEvent(new CustomEvent("scorechange", {
      detail: { scores: [...this.#scores], pointWinner: null }
    }));
  }

  start() {
    if (this.#running) return;
    this.resize();
    this.#running = true;
    this.#lastFrame = 0;
    this.#accumulator = 0;
    this.#serveDirection = Math.random() < 0.5 ? -1 : 1;
    this.#serveAt = 0;
    this.#waitingForServe = true;
    this.#ball = {
      x: this.#serveDirection > 0 ? 0.12 : 0.88,
      y: 0.5,
      vx: 0,
      vy: 0,
      height: 0,
      vz: 0,
      bounces: 0
    };
    this.#dispatchServeState(true);
    this.#frameId = requestAnimationFrame(this.#frame);
  }

  serve() {
    if (!this.#running || !this.#waitingForServe) return false;
    this.#waitingForServe = false;
    this.#serveAt = performance.now() + 250;
    this.#dispatchServeState(false);
    return true;
  }

  stop() {
    this.#running = false;
    if (this.#frameId) cancelAnimationFrame(this.#frameId);
    this.#frameId = 0;
    this.#waitingForServe = false;
    this.#serveAt = 0;
    this.#dispatchServeState(false);
    this.#clearRallyEffects();
  }

  setPaddlePosition(player, y) {
    const paddle = this.#paddles[player];
    if (!paddle || !Number.isFinite(y)) return;
    paddle.targetY = Math.max(0.16, Math.min(0.84, y));
  }

  nudgePaddle(player, direction) {
    const paddle = this.#paddles[player];
    if (!paddle) return;
    paddle.targetY = Math.max(0.16, Math.min(0.84, paddle.targetY + direction * 0.12));
  }

  setPaddleDirection(player, direction) {
    const paddle = this.#paddles[player];
    if (!paddle) return;
    paddle.direction = Math.max(-1, Math.min(1, direction));
  }

  setSurface(surfaceId) {
    const surface = COURT_SURFACES[surfaceId];
    if (!surface) throw new RangeError(`Tipo de pista desconocido: ${surfaceId}`);
    this.#surface = surface;
    this.#draw();
  }

  #clearRallyEffects() {
    this.#rallyHits = 0;
    this.#powerUp = null;
    this.#powerUpStartedAt = 0;
    this.#speedDropPending = false;
    this.dispatchEvent(new CustomEvent("powerupchange", { detail: null }));
  }

  #dispatchServeState(waiting) {
    this.dispatchEvent(new CustomEvent("serve-state", {
      detail: {
        waiting,
        server: this.#serveDirection > 0 ? 0 : 1
      }
    }));
  }

  #notifyPowerUpChange() {
    this.dispatchEvent(new CustomEvent("powerupchange", {
      detail: this.#powerUp ? { ...this.#powerUp } : null
    }));
  }

  #registerSuccessfulHit() {
    if (this.#powerUp) {
      this.#powerUp.touchesRemaining -= 1;
      if (this.#powerUp.touchesRemaining === 0) {
        const wasFire = this.#powerUp.type === "fire";
        this.#powerUp = null;
        if (wasFire) {
          this.#ball.vx /= FIRE_SPEED_MULTIPLIER;
          this.#ball.vy /= FIRE_SPEED_MULTIPLIER;
        }
      }
      this.#notifyPowerUpChange();
    }

    this.#rallyHits += 1;
    if (this.#rallyHits < HITS_BEFORE_POWER_UP) return;

    this.#rallyHits = 0;
    const isDeuceAtNine = this.#scores[0] === 9 && this.#scores[1] === 9;
    const type = isDeuceAtNine
      ? "fire"
      : Math.random() < 0.5 ? "speed" : "invisible";
    this.#powerUp = { type, touchesRemaining: POWER_UP_TOUCHES };
    this.#powerUpStartedAt = performance.now();

    if (type === "fire") {
      this.#ball.vx *= FIRE_SPEED_MULTIPLIER;
      this.#ball.vy *= FIRE_SPEED_MULTIPLIER;
    }
    this.#notifyPowerUpChange();
  }

  #animate(timestamp) {
    if (!this.#running) return;
    const elapsed = this.#lastFrame ? (timestamp - this.#lastFrame) / 1000 : 0;
    this.#accumulator += Math.min(elapsed, 0.15);
    this.#lastFrame = timestamp;
    const step = 1 / 60;
    while (this.#accumulator >= step && this.#running) {
      this.#update(step, timestamp);
      this.#accumulator -= step;
    }
    this.#draw();
    if (this.#running) this.#frameId = requestAnimationFrame(this.#frame);
  }

  #update(delta, timestamp) {
    this.#paddles.forEach(paddle => {
      if (paddle.direction) {
        paddle.y = Math.max(0.16, Math.min(0.84, paddle.y + paddle.direction * 1.6 * delta));
        paddle.targetY = paddle.y;
      } else {
        paddle.y += (paddle.targetY - paddle.y) * Math.min(1, delta * 14);
      }
    });

    if (this.#waitingForServe || timestamp < this.#serveAt) return;
    if (this.#ball.vx === 0) {
      this.#ball.vx = this.#serveDirection * 0.84;
      this.#ball.vy = (Math.random() - 0.5) * 0.32;
      this.#ball.vz = 0.75;
    }

    const previousX = this.#ball.x;
    this.#ball.x += this.#ball.vx * delta;
    this.#ball.y += this.#ball.vy * delta;
    this.#ball.height += this.#ball.vz * delta;
    this.#ball.vz -= 2.2 * delta;

    if (this.#ball.y <= 0.105 || this.#ball.y >= 0.895) {
      this.#ball.y = Math.max(0.105, Math.min(0.895, this.#ball.y));
      this.#ball.vy *= -1;
    }

    if (this.#ball.height <= 0 && this.#ball.vz < 0) {
      this.#ball.height = 0;
      if (this.#ball.bounces >= 1) {
        this.#scorePoint(this.#ball.vx > 0 ? 0 : 1);
        return;
      }
      this.#ball.bounces += 1;
      this.#ball.vz = Math.abs(this.#ball.vz) * this.#surface.rebound;
      this.#ball.vx = Math.sign(this.#ball.vx)
        * Math.max(MIN_BOUNCE_SPEED, Math.abs(this.#ball.vx) * this.#surface.groundDrag);
    }

    const crossedNet = (previousX < 0.5 && this.#ball.x >= 0.5)
      || (previousX > 0.5 && this.#ball.x <= 0.5);
    if (crossedNet && this.#speedDropPending) {
      this.#ball.vx *= RHYTHM_SPEED_AFTER_MIDCOURT;
      this.#ball.vy *= RHYTHM_SPEED_AFTER_MIDCOURT;
      this.#speedDropPending = false;
    }
    if (crossedNet && this.#ball.height < 0.075) {
      this.#scorePoint(this.#ball.vx > 0 ? 1 : 0);
      return;
    }

    const paddleReachX = (6 + this.#ballRadius()) / this.#width;
    if (this.#ball.vx < 0 && this.#ball.x <= 0.12 + paddleReachX) {
      this.#hitOrMiss(0);
    } else if (this.#ball.vx > 0 && this.#ball.x >= 0.88 - paddleReachX) {
      this.#hitOrMiss(1);
    }

    if (this.#ball.vx !== 0) {
      this.#trail.push({ x: this.#ball.x, y: this.#ball.y, height: this.#ball.height });
      if (this.#trail.length > 9) this.#trail.shift();
    }
  }

  #hitOrMiss(player) {
    const paddle = this.#paddles[player];
    const ballCenterY = this.#ball.y - this.#ball.height * 0.78;
    const offset = ballCenterY - paddle.y;
    const paddleHalfHeight = 0.19 / 2;
    const ballRadiusY = this.#ballRadius() / this.#height;
    if (Math.abs(offset) > paddleHalfHeight + ballRadiusY) {
      this.#scorePoint(1 - player);
      return;
    }

    const angle = Math.max(-0.65, Math.min(0.65, offset * 5.2));
    const fireMultiplier = this.#powerUp?.type === "fire" ? FIRE_SPEED_MULTIPLIER : 1;
    const rhythmMultiplier = this.#powerUp?.type === "speed" ? RHYTHM_SPEED_BOOST : 1;
    const speed = Math.min(1.3, Math.abs(this.#ball.vx) * 1.05 + 0.05)
      * fireMultiplier * rhythmMultiplier;
    this.#ball.vx = player === 0 ? speed : -speed;
    this.#ball.vy = Math.max(-0.9, Math.min(0.9, this.#ball.vy + angle))
      * fireMultiplier * rhythmMultiplier;
    if (rhythmMultiplier > 1) this.#speedDropPending = true;
    this.#ball.x = player === 0 ? 0.12 : 0.88;
    this.#ball.height = 0;
    const timeToNet = 0.38 / speed;
    const requiredNetArc = 1.1 * timeToNet + 0.11 / timeToNet;
    const naturalArc = 0.74 + Math.max(0, 0.1 - Math.abs(offset)) * 0.4;
    this.#ball.vz = Math.max(naturalArc, requiredNetArc);
    this.#ball.bounces = 0;
    this.#trail = [];
    this.#registerSuccessfulHit();
  }

  #scorePoint(winner) {
    this.#scores[winner] += 1;
    if (this.#scores[0] >= 9 && this.#scores[1] >= 9) {
      this.#deuceReached = true;
    }
    this.#ball = { x: 0.5, y: 0.5, vx: 0, vy: 0, height: 0, vz: 0, bounces: 0 };
    this.#trail = [];
    this.#clearRallyEffects();
    this.#dispatchScore(winner);

    if (isWinningScore(this.#scores)) {
      this.#running = false;
      this.dispatchEvent(new CustomEvent("matchend", {
        detail: { winner, scores: [...this.#scores], names: [...this.#names] }
      }));
      return;
    }

    this.#serveDirection = winner === 0 ? 1 : -1;
    this.#ball.x = this.#serveDirection > 0 ? 0.12 : 0.88;
    this.#waitingForServe = true;
    this.#serveAt = 0;
    this.#dispatchServeState(true);
  }

  #dispatchScore(pointWinner) {
    this.dispatchEvent(new CustomEvent("scorechange", {
      detail: { scores: [...this.#scores], pointWinner, names: [...this.#names] }
    }));
  }

  #ballRadius() {
    return Math.max(6, this.#height * 0.018) * (1 + this.#ball.height * 0.35);
  }

  #draw() {
    if (!this.#context || this.#width <= 0 || this.#height <= 0) return;
    const context = this.#context;
    const width = this.#width;
    const height = this.#height;
    context.setTransform(this.#devicePixelRatio, 0, 0, this.#devicePixelRatio, 0, 0);
    context.clearRect(0, 0, width, height);
    context.fillStyle = this.#surface.background;
    context.fillRect(0, 0, width, height);

    context.fillStyle = this.#surface.left;
    context.fillRect(width * 0.055, height * 0.08, width * 0.445, height * 0.84);
    context.fillStyle = this.#surface.right;
    context.fillRect(width * 0.5, height * 0.08, width * 0.445, height * 0.84);

    context.strokeStyle = this.#surface.lines;
    context.lineWidth = 2;
    context.strokeRect(width * 0.055, height * 0.08, width * 0.89, height * 0.84);
    context.beginPath();
    context.moveTo(width * 0.055, height * 0.29);
    context.lineTo(width * 0.945, height * 0.29);
    context.moveTo(width * 0.055, height * 0.71);
    context.lineTo(width * 0.945, height * 0.71);
    context.moveTo(width * 0.3, height * 0.29);
    context.lineTo(width * 0.3, height * 0.71);
    context.moveTo(width * 0.7, height * 0.29);
    context.lineTo(width * 0.7, height * 0.71);
    context.stroke();

    context.save();
    context.setLineDash([5, 7]);
    context.strokeStyle = "rgba(241, 247, 220, 0.72)";
    context.lineWidth = 4;
    context.beginPath();
    context.moveTo(width * 0.5, height * 0.08);
    context.lineTo(width * 0.5, height * 0.92);
    context.stroke();
    context.restore();

    const blinkPhase = (performance.now() - this.#powerUpStartedAt) % 600;
    const ballVisible = this.#powerUp?.type !== "invisible" || blinkPhase < 420;
    const fireActive = this.#deuceReached || this.#powerUp?.type === "fire";
    if (ballVisible) {
      this.#trail.forEach((point, index) => {
        context.globalAlpha = (index + 1) / this.#trail.length * 0.32;
        context.fillStyle = "#efff76";
        context.beginPath();
        context.arc(
          point.x * width,
          (point.y - point.height * 0.78) * height,
          3 + index * 0.35,
          0,
          Math.PI * 2
        );
        context.fill();
      });
    }
    context.globalAlpha = 1;

    const paddleHeight = height * 0.19;
    this.#paddles.forEach((paddle, index) => {
      const x = width * (index === 0 ? 0.12 : 0.88);
      const y = paddle.y * height;
      context.save();
      context.shadowColor = index === 0 ? "#efff76" : "#ff9c6d";
      context.shadowBlur = 14;
      context.fillStyle = index === 0 ? "#efff76" : "#ff9c6d";
      context.beginPath();
      context.roundRect(x - 6, y - paddleHeight / 2, 12, paddleHeight, 6);
      context.fill();
      context.restore();
    });

    const ballX = this.#ball.x * width;
    const groundY = this.#ball.y * height;
    const ballY = (this.#ball.y - this.#ball.height * 0.78) * height;
    const radius = this.#ballRadius();

    if (ballVisible) {
      context.save();
      context.fillStyle = "rgba(5, 28, 19, 0.28)";
      context.beginPath();
      context.ellipse(ballX, groundY, radius * 1.15, radius * 0.48, 0, 0, Math.PI * 2);
      context.fill();
      context.restore();
    }

    if (fireActive) {
      const direction = Math.sign(this.#ball.vx || 1);
      context.save();
      context.shadowColor = "#ff6138";
      context.shadowBlur = 15;
      context.fillStyle = "#ff6138";
      context.beginPath();
      context.moveTo(ballX - direction * radius * 0.5, ballY);
      context.quadraticCurveTo(
        ballX - direction * radius * 1.8,
        ballY - radius * 0.5,
        ballX - direction * radius * 3.1,
        ballY - radius * 1.5
      );
      context.quadraticCurveTo(
        ballX - direction * radius * 2.2,
        ballY + radius * 1.1,
        ballX - direction * radius * 0.5,
        ballY
      );
      context.fill();
      context.fillStyle = "#ffd45a";
      context.beginPath();
      context.ellipse(
        ballX - direction * radius * 0.9,
        ballY,
        radius * 0.9,
        radius * 0.45,
        0,
        0,
        Math.PI * 2
      );
      context.fill();
      context.restore();
    }

    if (!ballVisible) return;

    context.save();
    context.shadowColor = "#f4ff85";
    context.shadowBlur = 18;
    context.fillStyle = "#f4ff85";
    context.beginPath();
    context.arc(ballX, ballY, radius, 0, Math.PI * 2);
    context.fill();
    context.restore();
  }
}

import {
  BirdState,
  CloudItem,
  GameStateCallbacks,
  GameStatus,
  PhysicsConfig,
  PipePair,
} from "../types/flappy-game";
import {
  checkBirdCollision,
  clamp,
  DEFAULT_PHYSICS,
  stepBirdPhysics,
  WORLD_HEIGHT,
} from "./game-physics";

export class FlappyGameEngine {
  private config: PhysicsConfig;
  private callbacks: GameStateCallbacks;

  public status: GameStatus = "idle";
  public score = 0;

  private worldWidth = 960;
  private worldHeight = WORLD_HEIGHT;

  private bird: BirdState;
  private pipes: PipePair[] = [];
  private clouds: CloudItem[] = [];

  private groundOffset = 0;
  private cityOffset = 0;
  private idleTime = 0;
  private collisionFlash = 0;
  private scorePop = 0;
  private mouthLevel = 0;

  constructor(
    callbacks: GameStateCallbacks = {},
    config: PhysicsConfig = DEFAULT_PHYSICS
  ) {
    this.callbacks = callbacks;
    this.config = config;
    this.bird = this.createInitialBird();
    this.initClouds();
  }

  private createInitialBird(): BirdState {
    return {
      x: Math.min(this.worldWidth * 0.34, 300),
      y: (this.worldHeight - this.config.groundHeight) * 0.46,
      vy: 0,
      rotation: 0,
      wingPhase: 0,
      flapBoost: 0,
    };
  }

  private initClouds(): void {
    this.clouds = [
      { x: 110, y: 95, scale: 1.0, speed: 18 },
      { x: 360, y: 65, scale: 0.8, speed: 14 },
      { x: 640, y: 120, scale: 1.15, speed: 22 },
      { x: 920, y: 82, scale: 0.9, speed: 16 },
    ];
  }

  public setViewportSize(pixelWidth: number, pixelHeight: number): void {
    if (pixelWidth <= 0 || pixelHeight <= 0) return;
    const aspect = pixelWidth / pixelHeight;
    this.worldHeight = WORLD_HEIGHT;
    this.worldWidth = Math.max(420, WORLD_HEIGHT * aspect);
    this.bird.x = clamp(this.worldWidth * 0.34, 95, 320);
  }

  public setMouthLevel(level: number): void {
    this.mouthLevel = clamp(level, 0, 1);
  }

  public start(): void {
    this.resetWorld();
    this.status = "playing";
    this.callbacks.onStatusChange?.("playing");
  }

  public restart(): void {
    this.start();
  }

  public resetToIdle(): void {
    this.resetWorld();
    this.status = "idle";
    this.callbacks.onStatusChange?.("idle");
  }

  private resetWorld(): void {
    this.bird = this.createInitialBird();
    this.pipes = [];
    this.score = 0;
    this.collisionFlash = 0;
    this.scorePop = 0;
    this.callbacks.onScoreChange?.(0);
  }

  public flap(): void {
    if (this.status !== "playing") return;
    this.bird.vy = this.config.flapVelocity;
    this.bird.flapBoost = 1;
  }

  public update(rawDt: number): void {
    const dt = clamp(rawDt, 0, 0.05);

    if (this.collisionFlash > 0) {
      this.collisionFlash = Math.max(0, this.collisionFlash - dt * 3.5);
    }
    if (this.scorePop > 0) {
      this.scorePop = Math.max(0, this.scorePop - dt * 4);
    }

    // Parallax clouds always drift gently
    for (let i = 0; i < this.clouds.length; i++) {
      const c = this.clouds[i];
      const multiplier = this.status === "gameover" ? 0.15 : 1;
      c.x -= c.speed * multiplier * dt;
      if (c.x < -140) {
        c.x = this.worldWidth + 120;
      }
    }

    if (this.status === "idle") {
      this.idleTime += dt;
      const baseY = (this.worldHeight - this.config.groundHeight) * 0.46;
      this.bird.y = baseY + Math.sin(this.idleTime * 4) * 9;
      this.bird.wingPhase += dt * 10;
      this.bird.rotation = Math.sin(this.idleTime * 4) * 0.06;
      this.groundOffset = (this.groundOffset + this.config.pipeSpeed * 0.45 * dt) % 48;
      this.cityOffset = (this.cityOffset + 22 * dt) % 240;
      return;
    }

    if (this.status !== "playing") return;

    // Scroll ground & distant cityscape
    this.groundOffset = (this.groundOffset + this.config.pipeSpeed * dt) % 48;
    this.cityOffset = (this.cityOffset + 38 * dt) % 240;

    // Update bird physics using continuous mouth-opening level
    stepBirdPhysics(this.bird, dt, this.config, this.mouthLevel);

    // Spawn pipes at consistent horizontal intervals
    const lastPipe = this.pipes[this.pipes.length - 1];
    const spawnThreshold = this.worldWidth + 40;
    if (!lastPipe || spawnThreshold - lastPipe.x >= this.config.pipeSpawnDistance) {
      this.spawnPipe(
        lastPipe
          ? Math.max(spawnThreshold, lastPipe.x + this.config.pipeSpawnDistance)
          : this.worldWidth + 140
      );
    }

    // Move pipes, score & prune off-screen pipes
    for (let i = this.pipes.length - 1; i >= 0; i--) {
      const pipe = this.pipes[i];
      pipe.x -= this.config.pipeSpeed * dt;

      if (!pipe.passed && pipe.x + pipe.width < this.bird.x) {
        pipe.passed = true;
        this.score += 1;
        this.scorePop = 1;
        this.callbacks.onScoreChange?.(this.score);
      }

      if (pipe.x + pipe.width < -40) {
        this.pipes.splice(i, 1);
      }
    }

    // Collision check
    if (
      checkBirdCollision(this.bird, this.pipes, this.worldHeight, this.config)
    ) {
      this.status = "gameover";
      this.collisionFlash = 1;
      this.callbacks.onStatusChange?.("gameover");
    }
  }

  private spawnPipe(x: number): void {
    const groundY = this.worldHeight - this.config.groundHeight;
    const minGapY = 120 + this.config.pipeGap / 2;
    const maxGapY = groundY - 110 - this.config.pipeGap / 2;
    const gapY = minGapY + Math.random() * Math.max(40, maxGapY - minGapY);

    this.pipes.push({
      x,
      gapY,
      gapHeight: this.config.pipeGap,
      width: this.config.pipeWidth,
      passed: false,
    });
  }

  public render(
    ctx: CanvasRenderingContext2D,
    canvasCssWidth: number,
    canvasCssHeight: number
  ): void {
    const scale = canvasCssHeight / this.worldHeight;
    ctx.save();
    ctx.scale(scale, scale);

    // 1. Bright Classic Arcade Sky
    const skyGrad = ctx.createLinearGradient(0, 0, 0, this.worldHeight);
    skyGrad.addColorStop(0, "#0284c7");
    skyGrad.addColorStop(0.72, "#0ea5e9");
    skyGrad.addColorStop(1, "#38bdf8");
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, this.worldWidth, this.worldHeight);

    // 2. Soft Clouds
    this.renderClouds(ctx);

    // 3. Distant Cityscape Silhouette
    this.renderCityscape(ctx);

    // 4. Green Pipes
    this.renderPipes(ctx);

    // 5. Scrolling Ground
    this.renderGround(ctx);

    // 6. Animated Bird
    this.renderBird(ctx);

    // 7. Prominent Top-Center Score (during play & gameover)
    if (this.status === "playing") {
      this.renderScore(ctx);
    }

    // 8. Subtle Collision Flash
    if (this.collisionFlash > 0) {
      ctx.fillStyle = `rgba(255, 255, 255, ${this.collisionFlash * 0.45})`;
      ctx.fillRect(0, 0, this.worldWidth, this.worldHeight);
    }

    ctx.restore();
  }

  private renderClouds(ctx: CanvasRenderingContext2D): void {
    ctx.fillStyle = "rgba(255, 255, 255, 0.78)";
    for (let i = 0; i < this.clouds.length; i++) {
      const c = this.clouds[i];
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.scale(c.scale, c.scale);
      ctx.beginPath();
      ctx.arc(0, 0, 22, 0, Math.PI * 2);
      ctx.arc(22, -8, 26, 0, Math.PI * 2);
      ctx.arc(48, 0, 20, 0, Math.PI * 2);
      ctx.arc(24, 8, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  private renderCityscape(ctx: CanvasRenderingContext2D): void {
    const groundY = this.worldHeight - this.config.groundHeight;
    const blockW = 240;
    const count = Math.ceil(this.worldWidth / blockW) + 2;

    // Distant treeline
    ctx.fillStyle = "#22a048";
    for (let b = -1; b < count; b++) {
      const bx = b * blockW - this.cityOffset;
      for (let t = 0; t < 6; t++) {
        ctx.beginPath();
        ctx.arc(bx + t * 40 + 20, groundY - 6, 28, Math.PI, 0);
        ctx.fill();
      }
    }

    // City buildings behind trees
    const buildings = [
      { ox: 12, w: 38, h: 72 },
      { ox: 56, w: 30, h: 52 },
      { ox: 94, w: 46, h: 92 },
      { ox: 148, w: 34, h: 64 },
      { ox: 190, w: 40, h: 82 },
    ];

    for (let b = -1; b < count; b++) {
      const baseX = b * blockW - this.cityOffset;
      for (let j = 0; j < buildings.length; j++) {
        const bld = buildings[j];
        const x = baseX + bld.ox;
        const y = groundY - bld.h - 14;
        ctx.fillStyle = "#164e63";
        ctx.fillRect(x, y, bld.w, bld.h);

        // Lit windows
        ctx.fillStyle = "#fde047";
        for (let wy = y + 8; wy < groundY - 24; wy += 14) {
          for (let wx = x + 6; wx < x + bld.w - 8; wx += 10) {
            ctx.fillRect(wx, wy, 5, 7);
          }
        }
      }
    }
  }

  private renderPipes(ctx: CanvasRenderingContext2D): void {
    const groundY = this.worldHeight - this.config.groundHeight;
    const capHeight = 26;
    const capOverhang = 5;

    for (let i = 0; i < this.pipes.length; i++) {
      const pipe = this.pipes[i];
      const halfGap = pipe.gapHeight / 2;
      const topBottom = pipe.gapY - halfGap;
      const bottomTop = pipe.gapY + halfGap;

      // Cylindrical pipe gradient
      const pipeGrad = ctx.createLinearGradient(
        pipe.x,
        0,
        pipe.x + pipe.width,
        0
      );
      pipeGrad.addColorStop(0, "#4d7c0f");
      pipeGrad.addColorStop(0.22, "#a3e635");
      pipeGrad.addColorStop(0.45, "#84cc16");
      pipeGrad.addColorStop(0.85, "#4d7c0f");
      pipeGrad.addColorStop(1, "#365314");

      ctx.strokeStyle = "#1e293b";
      ctx.lineWidth = 2.5;

      // Top Pipe Shaft & Cap
      if (topBottom > 0) {
        ctx.fillStyle = pipeGrad;
        ctx.fillRect(pipe.x, -2, pipe.width, Math.max(0, topBottom - capHeight + 2));
        ctx.strokeRect(pipe.x, -2, pipe.width, Math.max(0, topBottom - capHeight + 2));

        const topCapY = topBottom - capHeight;
        ctx.fillRect(
          pipe.x - capOverhang,
          topCapY,
          pipe.width + capOverhang * 2,
          capHeight
        );
        ctx.strokeRect(
          pipe.x - capOverhang,
          topCapY,
          pipe.width + capOverhang * 2,
          capHeight
        );
      }

      // Bottom Pipe Shaft & Cap
      const bottomShaftH = Math.max(0, groundY - (bottomTop + capHeight));
      ctx.fillStyle = pipeGrad;
      ctx.fillRect(pipe.x, bottomTop + capHeight, pipe.width, bottomShaftH);
      ctx.strokeRect(pipe.x, bottomTop + capHeight, pipe.width, bottomShaftH);

      ctx.fillRect(
        pipe.x - capOverhang,
        bottomTop,
        pipe.width + capOverhang * 2,
        capHeight
      );
      ctx.strokeRect(
        pipe.x - capOverhang,
        bottomTop,
        pipe.width + capOverhang * 2,
        capHeight
      );
    }
  }

  private renderGround(ctx: CanvasRenderingContext2D): void {
    const groundY = this.worldHeight - this.config.groundHeight;

    // Top bright green grass rim
    ctx.fillStyle = "#65a30d";
    ctx.fillRect(0, groundY, this.worldWidth, 18);

    // Animated diagonal grass chevrons
    ctx.fillStyle = "#84cc16";
    for (let x = -48; x < this.worldWidth + 48; x += 24) {
      const gx = x - (this.groundOffset % 24);
      ctx.beginPath();
      ctx.moveTo(gx, groundY);
      ctx.lineTo(gx + 12, groundY);
      ctx.lineTo(gx + 6, groundY + 18);
      ctx.lineTo(gx - 6, groundY + 18);
      ctx.closePath();
      ctx.fill();
    }

    // Ground top border
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(0, groundY, this.worldWidth, 3);

    // Lower turf/earth base
    ctx.fillStyle = "#15803d";
    ctx.fillRect(0, groundY + 18, this.worldWidth, this.config.groundHeight - 18);
  }

  private renderBird(ctx: CanvasRenderingContext2D): void {
    const b = this.bird;
    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.rotate(b.rotation);

    // Body
    ctx.fillStyle = "#facc15";
    ctx.strokeStyle = "#1e293b";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(0, 0, 19, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Belly highlight
    ctx.fillStyle = "#fef08a";
    ctx.beginPath();
    ctx.ellipse(-2, 4, 11, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    // Eye
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(8, -4, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Pupil
    ctx.fillStyle = "#0f172a";
    ctx.beginPath();
    ctx.arc(10, -4, 2.5, 0, Math.PI * 2);
    ctx.fill();

    // Beak (upper & lower)
    ctx.fillStyle = "#ea580c";
    ctx.beginPath();
    ctx.roundRect(10, 0, 14, 5.5, 3);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#c2410c";
    ctx.beginPath();
    ctx.roundRect(10, 5.5, 11, 4.5, 2.5);
    ctx.fill();
    ctx.stroke();

    // Animated Flapping Wing
    const wingY = Math.sin(b.wingPhase) * 5;
    const wingRot = Math.sin(b.wingPhase) * 0.35;
    ctx.save();
    ctx.translate(-6, 1 + wingY * 0.3);
    ctx.rotate(wingRot);
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.ellipse(0, 0, 9.5, 6.5, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    ctx.restore();
  }

  private renderScore(ctx: CanvasRenderingContext2D): void {
    const scale = 1 + this.scorePop * 0.22;
    ctx.save();
    ctx.translate(this.worldWidth / 2, 54);
    ctx.scale(scale, scale);

    ctx.font = "900 44px 'Archivo Black', Impact, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    // Crisp arcade outline
    ctx.lineWidth = 6;
    ctx.strokeStyle = "#0f172a";
    ctx.strokeText(String(this.score), 0, 0);

    ctx.fillStyle = "#ffffff";
    ctx.fillText(String(this.score), 0, 0);
    ctx.restore();
  }
}


import { BirdState, PhysicsConfig, PipePair } from "../types/flappy-game";

export const WORLD_HEIGHT = 600;

export const DEFAULT_PHYSICS: PhysicsConfig = {
  gravity: 1150,
  maxUpwardForce: 2350,
  flapVelocity: -410,
  maxRiseSpeed: -420,
  maxFallSpeed: 520,
  pipeSpeed: 210,
  pipeWidth: 74,
  pipeGap: 176,
  pipeSpawnDistance: 295,
  groundHeight: 84,
  birdRadius: 15,
};

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

/**
 * Steps bird physics using continuous mouth-opening level (0.0 - 1.0).
 * 0.0 = pure gravity; ~0.49 = hover; 1.0 = full upward acceleration.
 */
export function stepBirdPhysics(
  bird: BirdState,
  dt: number,
  config: PhysicsConfig,
  mouthLevel: number
): void {
  const upwardForce = clamp(mouthLevel, 0, 1) * config.maxUpwardForce;
  bird.vy = clamp(
    bird.vy + (config.gravity - upwardForce) * dt,
    config.maxRiseSpeed,
    config.maxFallSpeed
  );
  bird.y += bird.vy * dt;

  // Smooth velocity-driven rotation: tilt up when rising, pitch down when falling
  const targetRotation =
    bird.vy < 0
      ? clamp((bird.vy / Math.abs(config.maxRiseSpeed)) * 0.42, -0.45, 0)
      : clamp((bird.vy / config.maxFallSpeed) * 1.15, 0, Math.PI / 2.3);

  bird.rotation += (targetRotation - bird.rotation) * clamp(dt * 12, 0, 1);

  // Wing speed scales continuously with mouth lift + manual flap boost
  bird.flapBoost = Math.max(0, bird.flapBoost - dt * 3.5);
  const wingSpeed = 8 + clamp(mouthLevel, 0, 1) * 18 + bird.flapBoost * 16;
  bird.wingPhase += dt * wingSpeed;
}

export function checkBirdCollision(
  bird: BirdState,
  pipes: PipePair[],
  worldHeight: number,
  config: PhysicsConfig
): boolean {
  const groundY = worldHeight - config.groundHeight;

  // Ground collision
  if (bird.y + config.birdRadius >= groundY) {
    bird.y = groundY - config.birdRadius;
    return true;
  }

  // Soft ceiling clamp
  if (bird.y - config.birdRadius < 0) {
    bird.y = config.birdRadius;
    if (bird.vy < 0) bird.vy = 0;
  }

  // Pipe AABB vs Bird circle collision
  for (let i = 0; i < pipes.length; i++) {
    const pipe = pipes[i];
    const halfGap = pipe.gapHeight / 2;
    const topPipeBottom = pipe.gapY - halfGap;
    const bottomPipeTop = pipe.gapY + halfGap;

    if (
      circleIntersectsRect(
        bird.x,
        bird.y,
        config.birdRadius,
        pipe.x,
        0,
        pipe.width,
        topPipeBottom
      ) ||
      circleIntersectsRect(
        bird.x,
        bird.y,
        config.birdRadius,
        pipe.x,
        bottomPipeTop,
        pipe.width,
        groundY - bottomPipeTop
      )
    ) {
      return true;
    }
  }

  return false;
}

function circleIntersectsRect(
  cx: number,
  cy: number,
  r: number,
  rx: number,
  ry: number,
  rw: number,
  rh: number
): boolean {
  const closestX = clamp(cx, rx, rx + rw);
  const closestY = clamp(cy, ry, ry + rh);
  const dx = cx - closestX;
  const dy = cy - closestY;
  return dx * dx + dy * dy < r * r;
}

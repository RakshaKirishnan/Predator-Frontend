export type GameStatus = "idle" | "playing" | "gameover";

export interface BirdState {
  x: number;
  y: number;
  vy: number;
  rotation: number;
  wingPhase: number;
  flapBoost: number;
}

export interface PipePair {
  x: number;
  gapY: number;
  gapHeight: number;
  width: number;
  passed: boolean;
}

export interface CloudItem {
  x: number;
  y: number;
  scale: number;
  speed: number;
}

export interface PhysicsConfig {
  gravity: number;
  maxUpwardForce: number;
  flapVelocity: number;
  maxRiseSpeed: number;
  maxFallSpeed: number;
  pipeSpeed: number;
  pipeWidth: number;
  pipeGap: number;
  pipeSpawnDistance: number;
  groundHeight: number;
  birdRadius: number;
}

export interface GameStateCallbacks {
  onScoreChange?: (score: number) => void;
  onStatusChange?: (status: GameStatus) => void;
}


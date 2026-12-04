export type ExpressionId =
  | "neutral"
  | "slight_smile"
  | "big_smile"
  | "laughing"
  | "laughing_hard"
  | "excited"
  | "mouth_open"
  | "astonished"
  | "wink"
  | "eyes_closed"
  | "eyebrows_raised"
  | "frowning"
  | "pouting"
  | "smirking"
  | "playful"
  | "downturned_mouth";

export interface ExpressionResultState {
  id: ExpressionId;
  emoji: string;
  label: string;
  detected: boolean;
}

export interface ExpressionMetricsData {
  /** 0 - 100 normalized intensity */
  smileIntensity: number;
  /** 0 - 100 normalized opening */
  mouthOpening: number;
  /** 0 - 100 normalized user's left eye closure (100 = fully closed) */
  leftEyeBlink: number;
  /** 0 - 100 normalized user's right eye closure (100 = fully closed) */
  rightEyeBlink: number;
  /** 0 - 100 normalized brow raise */
  eyebrowMovement: number;
}

export interface ExpressionThresholds {
  mouthOpenRatio: number;
  eyeClosedEAR: number;
  eyeOpenMinEAR: number;
  winkDiffEAR: number;
  slightSmileScore: number;
  bigSmileScore: number;
  eyebrowRaiseRatio: number;
  eyebrowLowerRatio: number;
  browSqueezeRatio: number;
  poutMaxWidthRatio: number;
  smirkAsymmetryRatio: number;
  downturnedCornerRatio: number;
  smoothingAlpha: number;
  defaultStabilityFrames: number;
  eyesClosedStabilityFrames: number;
}

export interface NormalizedLandmark {
  x: number;
  y: number;
  z?: number;
}

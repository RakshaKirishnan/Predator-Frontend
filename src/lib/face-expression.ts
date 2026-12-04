import {
  ExpressionId,
  ExpressionMetricsData,
  ExpressionResultState,
  ExpressionThresholds,
  NormalizedLandmark,
} from "../types/face-expression";

export const DEFAULT_EXPRESSION_THRESHOLDS: ExpressionThresholds = {
  mouthOpenRatio: 0.36,
  eyeClosedEAR: 0.185,
  eyeOpenMinEAR: 0.22,
  winkDiffEAR: 0.065,
  slightSmileScore: 0.34,
  bigSmileScore: 0.62,
  eyebrowRaiseRatio: 0.315,
  eyebrowLowerRatio: 0.215,
  browSqueezeRatio: 0.31,
  poutMaxWidthRatio: 0.70,
  smirkAsymmetryRatio: 0.028,
  downturnedCornerRatio: -0.022,
  smoothingAlpha: 0.35,
  defaultStabilityFrames: 3,
  eyesClosedStabilityFrames: 7,
};

export const EXPRESSION_METADATA: Record<
  ExpressionId,
  { emoji: string; label: string }
> = {
  neutral: { emoji: "😐", label: "Neutral" },
  slight_smile: { emoji: "🙂", label: "Slight Smile" },
  big_smile: { emoji: "😁", label: "Big Smile" },
  laughing: { emoji: "😂", label: "Laughing" },
  laughing_hard: { emoji: "🤣", label: "Laughing Hard" },
  excited: { emoji: "😆", label: "Excited" },
  mouth_open: { emoji: "😮", label: "Surprised" },
  astonished: { emoji: "😲", label: "Astonished" },
  wink: { emoji: "😉", label: "Winking" },
  eyes_closed: { emoji: "😴", label: "Eyes Closed" },
  eyebrows_raised: { emoji: "🤨", label: "Curious" },
  frowning: { emoji: "😠", label: "Frowning" },
  pouting: { emoji: "😗", label: "Pouting" },
  smirking: { emoji: "😏", label: "Smirking" },
  playful: { emoji: "😛", label: "Playful" },
  downturned_mouth: { emoji: "🙁", label: "Downturned Mouth" },
};

export const INITIAL_METRICS: ExpressionMetricsData = {
  smileIntensity: 0,
  mouthOpening: 0,
  leftEyeBlink: 0,
  rightEyeBlink: 0,
  eyebrowMovement: 0,
};

export const INITIAL_EXPRESSION: ExpressionResultState = {
  id: "neutral",
  emoji: EXPRESSION_METADATA.neutral.emoji,
  label: EXPRESSION_METADATA.neutral.label,
  detected: false,
};

function dist(a?: NormalizedLandmark, b?: NormalizedLandmark): number {
  if (!a || !b) return 0;
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

function toPercent(value01: number): number {
  return Math.round(clamp01(value01) * 100);
}

function computeEAR(
  landmarks: NormalizedLandmark[],
  top1: number,
  bot1: number,
  top2: number,
  bot2: number,
  corner1: number,
  corner2: number
): number {
  const vertical =
    (dist(landmarks[top1], landmarks[bot1]) +
      dist(landmarks[top2], landmarks[bot2])) /
    2;
  const horizontal = dist(landmarks[corner1], landmarks[corner2]);
  return horizontal > 0.0001 ? vertical / horizontal : 0.25;
}

export interface RawExpressionFrame {
  rawExpression: ExpressionId;
  metrics: ExpressionMetricsData;
}

/**
 * Computes normalized facial expression metrics and a raw per-frame
 * classification from MediaPipe 468-point landmarks.
 *
 * Coordinate convention:
 * The raw webcam frame is unmirrored (camera perspective). In raw image
 * coordinates, landmarks 33/133/159/158/145/144 lie on image-left (x < 0.5),
 * which corresponds to the user's RIGHT eye; landmarks 362/263/386/385/374/373
 * lie on image-right (x > 0.5), which corresponds to the user's LEFT eye.
 * Because the rendered <video> is mirrored via CSS scaleX(-1), mapping
 * 362..263 -> leftEye and 33..133 -> rightEye keeps both detection and
 * displayed side indicators aligned with the user's actual left/right eyes.
 */
export function analyzeFaceLandmarks(
  landmarks: NormalizedLandmark[],
  thresholds: ExpressionThresholds = DEFAULT_EXPRESSION_THRESHOLDS
): RawExpressionFrame {
  const imageLeftOuterEye = landmarks[33];
  const imageRightOuterEye = landmarks[263];
  const eyeDist = Math.max(dist(imageLeftOuterEye, imageRightOuterEye), 0.001);

  // 1. User's Right Eye (image-left: 33, 133, 159, 158, 145, 144)
  const rightEAR = computeEAR(landmarks, 159, 145, 158, 144, 33, 133);
  // 2. User's Left Eye (image-right: 362, 263, 386, 385, 374, 373)
  const leftEAR = computeEAR(landmarks, 386, 374, 385, 373, 362, 263);

  const avgEAR = (leftEAR + rightEAR) / 2;
  const leftBlink01 = clamp01((0.285 - leftEAR) / (0.285 - 0.14));
  const rightBlink01 = clamp01((0.285 - rightEAR) / (0.285 - 0.14));

  // 3. Mouth geometry
  const upperLip = landmarks[13];
  const lowerLip = landmarks[14];
  const mouthImageLeft = landmarks[61];
  const mouthImageRight = landmarks[291];

  const mouthWidth = Math.max(dist(mouthImageLeft, mouthImageRight), 0.001);
  const mouthHeight = dist(upperLip, lowerLip);
  const mouthOpenRatio = mouthHeight / mouthWidth;
  const mouthOpening01 = clamp01((mouthOpenRatio - 0.06) / 0.52);

  // 4. Smile & corner lift geometry
  const mouthWidthOverEye = mouthWidth / eyeDist;
  const widthStretch01 = clamp01((mouthWidthOverEye - 0.76) / 0.28);

  const lipCenterY = ((upperLip?.y ?? 0) + (lowerLip?.y ?? 0)) / 2;
  const leftCornerLift = (lipCenterY - (mouthImageRight?.y ?? 0)) / eyeDist;
  const rightCornerLift = (lipCenterY - (mouthImageLeft?.y ?? 0)) / eyeDist;
  const avgCornerLift = (leftCornerLift + rightCornerLift) / 2;
  const cornerAsymmetry = Math.abs(leftCornerLift - rightCornerLift);

  const cornerLift01 = clamp01((avgCornerLift + 0.015) / 0.09);
  const openPenalty = mouthOpenRatio > 0.34 ? 0.45 : 1;
  const smile01 = clamp01(
    (widthStretch01 * 0.55 + cornerLift01 * 0.45) * openPenalty
  );

  // 5. Eyebrow geometry (brow-to-eye distance + inner brow squeeze)
  const rightBrowDist = dist(landmarks[105], landmarks[159]) / eyeDist;
  const leftBrowDist = dist(landmarks[334], landmarks[386]) / eyeDist;
  const avgBrowRatio = (leftBrowDist + rightBrowDist) / 2;
  const browAsymmetry = Math.abs(leftBrowDist - rightBrowDist);
  const innerBrowSqueeze = dist(landmarks[55], landmarks[285]) / eyeDist;
  const eyebrow01 = clamp01((avgBrowRatio - 0.22) / 0.14);

  // 6. Eye states
  const bothEyesClosed =
    leftEAR < thresholds.eyeClosedEAR && rightEAR < thresholds.eyeClosedEAR;
  const bothEyesSqueezed = leftEAR < 0.195 && rightEAR < 0.195;

  const isWink =
    !bothEyesClosed &&
    Math.abs(leftEAR - rightEAR) >= thresholds.winkDiffEAR &&
    ((leftEAR < thresholds.eyeClosedEAR && rightEAR >= thresholds.eyeOpenMinEAR) ||
      (rightEAR < thresholds.eyeClosedEAR && leftEAR >= thresholds.eyeOpenMinEAR));

  // 7. Prioritized multi-signal expression classification
  let rawExpression: ExpressionId = "neutral";

  if (bothEyesSqueezed && smile01 >= 0.48) {
    rawExpression = "laughing_hard";
  } else if (
    smile01 >= 0.5 &&
    mouthOpenRatio >= 0.22 &&
    avgEAR < 0.235
  ) {
    rawExpression = "laughing";
  } else if (
    smile01 >= 0.46 &&
    mouthOpenRatio >= 0.24 &&
    avgEAR >= 0.22
  ) {
    rawExpression = "excited";
  } else if (
    mouthOpenRatio >= thresholds.mouthOpenRatio &&
    avgBrowRatio >= 0.305
  ) {
    rawExpression = "astonished";
  } else if (mouthOpenRatio >= thresholds.mouthOpenRatio) {
    rawExpression = "mouth_open";
  } else if (bothEyesClosed) {
    rawExpression = "eyes_closed";
  } else if (isWink) {
    rawExpression = "wink";
  } else if (
    mouthWidthOverEye <= thresholds.poutMaxWidthRatio &&
    mouthOpenRatio >= 0.06 &&
    mouthOpenRatio <= 0.25 &&
    smile01 < 0.25
  ) {
    rawExpression = "pouting";
  } else if (
    mouthOpenRatio >= 0.22 &&
    mouthOpenRatio < thresholds.mouthOpenRatio &&
    smile01 < 0.35 &&
    avgBrowRatio < 0.3
  ) {
    rawExpression = "playful";
  } else if (smile01 >= thresholds.bigSmileScore) {
    rawExpression = "big_smile";
  } else if (
    cornerAsymmetry >= thresholds.smirkAsymmetryRatio &&
    mouthOpenRatio < 0.16 &&
    Math.max(leftCornerLift, rightCornerLift) > 0.015
  ) {
    rawExpression = "smirking";
  } else if (
    smile01 >= thresholds.slightSmileScore &&
    mouthOpenRatio < 0.22
  ) {
    rawExpression = "slight_smile";
  } else if (
    avgBrowRatio <= thresholds.eyebrowLowerRatio &&
    innerBrowSqueeze <= thresholds.browSqueezeRatio &&
    smile01 < 0.3
  ) {
    rawExpression = "frowning";
  } else if (
    (avgBrowRatio >= thresholds.eyebrowRaiseRatio || browAsymmetry >= 0.032) &&
    mouthOpenRatio < 0.32
  ) {
    rawExpression = "eyebrows_raised";
  } else if (
    avgCornerLift <= thresholds.downturnedCornerRatio &&
    mouthOpenRatio < 0.16 &&
    smile01 < 0.2
  ) {
    rawExpression = "downturned_mouth";
  }

  return {
    rawExpression,
    metrics: {
      smileIntensity: toPercent(smile01),
      mouthOpening: toPercent(mouthOpening01),
      leftEyeBlink: toPercent(leftBlink01),
      rightEyeBlink: toPercent(rightBlink01),
      eyebrowMovement: toPercent(eyebrow01),
    },
  };
}

/**
 * Applies EMA temporal smoothing to metrics and a stability window with
 * hysteresis to prevent rapid emoji flickering or accidental blink triggers.
 */
export class ExpressionSmoother {
  private thresholds: ExpressionThresholds;
  private smoothedMetrics: ExpressionMetricsData = { ...INITIAL_METRICS };
  private committedExpression: ExpressionId = "neutral";
  private candidateExpression: ExpressionId = "neutral";
  private candidateFrames = 0;

  constructor(thresholds: ExpressionThresholds = DEFAULT_EXPRESSION_THRESHOLDS) {
    this.thresholds = thresholds;
  }

  public update(
    landmarks: NormalizedLandmark[] | null
  ): { expression: ExpressionResultState; metrics: ExpressionMetricsData } {
    if (!landmarks || landmarks.length === 0) {
      const decay = 1 - this.thresholds.smoothingAlpha;
      this.smoothedMetrics = {
        smileIntensity: Math.round(this.smoothedMetrics.smileIntensity * decay),
        mouthOpening: Math.round(this.smoothedMetrics.mouthOpening * decay),
        leftEyeBlink: Math.round(this.smoothedMetrics.leftEyeBlink * decay),
        rightEyeBlink: Math.round(this.smoothedMetrics.rightEyeBlink * decay),
        eyebrowMovement: Math.round(this.smoothedMetrics.eyebrowMovement * decay),
      };
      this.candidateExpression = "neutral";
      this.candidateFrames = 0;
      this.committedExpression = "neutral";

      return {
        expression: {
          ...EXPRESSION_METADATA.neutral,
          id: "neutral",
          detected: false,
        },
        metrics: { ...this.smoothedMetrics },
      };
    }

    const { rawExpression, metrics } = analyzeFaceLandmarks(
      landmarks,
      this.thresholds
    );

    const a = this.thresholds.smoothingAlpha;
    this.smoothedMetrics = {
      smileIntensity: Math.round(
        this.smoothedMetrics.smileIntensity * (1 - a) + metrics.smileIntensity * a
      ),
      mouthOpening: Math.round(
        this.smoothedMetrics.mouthOpening * (1 - a) + metrics.mouthOpening * a
      ),
      leftEyeBlink: Math.round(
        this.smoothedMetrics.leftEyeBlink * (1 - a) + metrics.leftEyeBlink * a
      ),
      rightEyeBlink: Math.round(
        this.smoothedMetrics.rightEyeBlink * (1 - a) + metrics.rightEyeBlink * a
      ),
      eyebrowMovement: Math.round(
        this.smoothedMetrics.eyebrowMovement * (1 - a) + metrics.eyebrowMovement * a
      ),
    };

    if (rawExpression === this.candidateExpression) {
      this.candidateFrames += 1;
    } else {
      this.candidateExpression = rawExpression;
      this.candidateFrames = 1;
    }

    const requiredFrames =
      this.candidateExpression === "eyes_closed"
        ? this.thresholds.eyesClosedStabilityFrames
        : this.thresholds.defaultStabilityFrames;

    if (
      this.candidateExpression !== this.committedExpression &&
      this.candidateFrames >= requiredFrames
    ) {
      this.committedExpression = this.candidateExpression;
    }

    const meta = EXPRESSION_METADATA[this.committedExpression];
    return {
      expression: {
        id: this.committedExpression,
        emoji: meta.emoji,
        label: meta.label,
        detected: true,
      },
      metrics: { ...this.smoothedMetrics },
    };
  }

  public reset(): {
    expression: ExpressionResultState;
    metrics: ExpressionMetricsData;
  } {
    this.smoothedMetrics = { ...INITIAL_METRICS };
    this.committedExpression = "neutral";
    this.candidateExpression = "neutral";
    this.candidateFrames = 0;
    return {
      expression: { ...INITIAL_EXPRESSION },
      metrics: { ...INITIAL_METRICS },
    };
  }
}

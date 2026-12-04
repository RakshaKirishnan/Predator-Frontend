"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useCamera } from "./useCamera";

export type CalibrationStep = "closed" | "open" | "ready";

interface UseMouthControlOptions {
  enabled: boolean;
  onMouthLevelChange?: (level: number) => void;
}

const MEDIAPIPE_FACE_MESH_CDN =
  "https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh";

const DEFAULT_CLOSED_THRESHOLD = 0.085;
const DEFAULT_OPEN_THRESHOLD = 0.38;

function loadFaceMeshScript(): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  if ((window as any).FaceMesh) return Promise.resolve();

  const existing = document.querySelector<HTMLScriptElement>(
    'script[data-mediapipe-facemesh="true"]'
  );
  if (existing) {
    return new Promise((resolve, reject) => {
      if ((window as any).FaceMesh) return resolve();
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener(
        "error",
        () => reject(new Error("Failed to load MediaPipe FaceMesh")),
        { once: true }
      );
    });
  }

  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = `${MEDIAPIPE_FACE_MESH_CDN}/face_mesh.js`;
    script.crossOrigin = "anonymous";
    script.dataset.mediapipeFacemesh = "true";
    script.onload = () => resolve();
    script.onerror = () =>
      reject(new Error("Failed to load MediaPipe FaceMesh script"));
    document.head.appendChild(script);
  });
}

export function useMouthControl({
  enabled,
  onMouthLevelChange,
}: UseMouthControlOptions) {
  const {
    videoRef,
    ready: cameraReady,
    error: cameraError,
    start: startCamera,
    stop: stopCamera,
  } = useCamera({ enabled });

  const [modelReady, setModelReady] = useState(false);
  const [modelError, setModelError] = useState<string | null>(null);
  const [mouthPercent, setMouthPercent] = useState(0);
  const [faceDetected, setFaceDetected] = useState(false);

  const [calibrationStep, setCalibrationStep] =
    useState<CalibrationStep>("closed");
  const [isCapturingCalibration, setIsCapturingCalibration] = useState(false);
  const [calibrationError, setCalibrationError] = useState<string | null>(null);

  const onMouthLevelChangeRef = useRef(onMouthLevelChange);
  onMouthLevelChangeRef.current = onMouthLevelChange;

  const faceMeshRef = useRef<any>(null);
  const rafIdRef = useRef<number | null>(null);

  // Continuous thresholds & smoothing state in refs (zero frame-loop re-renders)
  const closedThresholdRef = useRef(DEFAULT_CLOSED_THRESHOLD);
  const openThresholdRef = useRef(DEFAULT_OPEN_THRESHOLD);
  const smoothedRatioRef = useRef(0);
  const lastPercentRef = useRef(0);

  // Active calibration sampling state
  const captureModeRef = useRef<"closed" | "open" | null>(null);
  const captureSamplesRef = useRef<number[]>([]);

  const stopTracking = useCallback(() => {
    if (rafIdRef.current !== null) {
      cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }
    if (faceMeshRef.current) {
      try {
        faceMeshRef.current.close?.();
      } catch {
        // Ignore close errors
      }
      faceMeshRef.current = null;
    }
  }, []);

  const captureClosedBaseline = useCallback(() => {
    if (!faceDetected) {
      setCalibrationError("Position your face in the camera frame first.");
      return;
    }
    setCalibrationError(null);
    captureSamplesRef.current = [];
    captureModeRef.current = "closed";
    setIsCapturingCalibration(true);
  }, [faceDetected]);

  const captureOpenReference = useCallback(() => {
    if (!faceDetected) {
      setCalibrationError("Position your face in the camera frame first.");
      return;
    }
    setCalibrationError(null);
    captureSamplesRef.current = [];
    captureModeRef.current = "open";
    setIsCapturingCalibration(true);
  }, [faceDetected]);

  const resetCalibration = useCallback(() => {
    captureModeRef.current = null;
    captureSamplesRef.current = [];
    closedThresholdRef.current = DEFAULT_CLOSED_THRESHOLD;
    openThresholdRef.current = DEFAULT_OPEN_THRESHOLD;
    setIsCapturingCalibration(false);
    setCalibrationError(null);
    setCalibrationStep("closed");
  }, []);

  useEffect(() => {
    if (!enabled || !cameraReady) {
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
      return;
    }

    let active = true;
    let inFlight = false;
    let lastProcessedAt = 0;
    const minIntervalMs = 33; // ~30fps tracking decoupled from 60fps game loop

    const initAndRun = async () => {
      try {
        setModelError(null);
        await loadFaceMeshScript();
        if (!active) return;

        const FaceMeshCtor = (window as any).FaceMesh;
        if (!FaceMeshCtor) {
          throw new Error("MediaPipe FaceMesh failed to initialize");
        }

        const instance = new FaceMeshCtor({
          locateFile: (file: string) => `${MEDIAPIPE_FACE_MESH_CDN}/${file}`,
        });

        instance.setOptions({
          maxNumFaces: 1,
          refineLandmarks: false,
          minDetectionConfidence: 0.5,
          minTrackingConfidence: 0.5,
        });

        instance.onResults((results: any) => {
          if (!active) return;
          const landmarks = results?.multiFaceLandmarks?.[0];
          if (!landmarks) {
            setFaceDetected(false);
            onMouthLevelChangeRef.current?.(0);
            if (lastPercentRef.current !== 0) {
              lastPercentRef.current = 0;
              setMouthPercent(0);
            }
            return;
          }

          setFaceDetected(true);

          const upperLip = landmarks[13];
          const lowerLip = landmarks[14];
          const mouthLeft = landmarks[61];
          const mouthRight = landmarks[291];

          const mouthWidth = Math.max(
            Math.hypot(mouthLeft.x - mouthRight.x, mouthLeft.y - mouthRight.y),
            0.001
          );
          const mouthHeight = Math.hypot(
            upperLip.x - lowerLip.x,
            upperLip.y - lowerLip.y
          );
          const rawRatio = mouthHeight / mouthWidth;

          // Light EMA smoothing for responsiveness without jitter
          const smoothed = smoothedRatioRef.current * 0.4 + rawRatio * 0.6;
          smoothedRatioRef.current = smoothed;

          // Handle calibration capture if active
          if (captureModeRef.current) {
            captureSamplesRef.current.push(rawRatio);
            if (captureSamplesRef.current.length >= 8) {
              const samples = captureSamplesRef.current;
              const avg =
                samples.reduce((sum, val) => sum + val, 0) / samples.length;

              if (captureModeRef.current === "closed") {
                if (avg > 0.28) {
                  setCalibrationError(
                    "Mouth looked open. Keep it naturally closed and retry."
                  );
                } else {
                  closedThresholdRef.current = avg + 0.025;
                  if (
                    openThresholdRef.current <
                    closedThresholdRef.current + 0.12
                  ) {
                    openThresholdRef.current = closedThresholdRef.current + 0.24;
                  }
                  setCalibrationStep("open");
                }
              } else if (captureModeRef.current === "open") {
                if (avg < closedThresholdRef.current + 0.08) {
                  setCalibrationError(
                    "Open your mouth a bit wider for a clear control range."
                  );
                } else {
                  openThresholdRef.current = avg;
                  setCalibrationStep("ready");
                }
              }

              captureModeRef.current = null;
              captureSamplesRef.current = [];
              setIsCapturingCalibration(false);
            }
          }

          // Continuous normalized mouth opening (0.0 - 1.0)
          const closedT = closedThresholdRef.current;
          const openT = Math.max(closedT + 0.08, openThresholdRef.current);
          const rawNormalized = Math.max(
            0,
            Math.min(1, (smoothed - closedT) / (openT - closedT))
          );
          // Tiny deadzone at very bottom to avoid resting lip micro-drift
          const normalizedMouthOpen =
            rawNormalized < 0.04 ? 0 : (rawNormalized - 0.04) / 0.96;

          onMouthLevelChangeRef.current?.(normalizedMouthOpen);

          const pct = Math.round(normalizedMouthOpen * 100);
          if (pct !== lastPercentRef.current) {
            lastPercentRef.current = pct;
            setMouthPercent(pct);
          }
        });

        if (typeof instance.initialize === "function") {
          await instance.initialize();
        }
        if (!active) {
          instance.close?.();
          return;
        }

        faceMeshRef.current = instance;
        setModelReady(true);

        const tick = async (now: number) => {
          if (!active) return;
          const video = videoRef.current;
          if (
            video &&
            video.readyState >= 2 &&
            !video.paused &&
            !inFlight &&
            now - lastProcessedAt >= minIntervalMs
          ) {
            inFlight = true;
            lastProcessedAt = now;
            try {
              await instance.send({ image: video });
            } catch {
              // Ignore transient frame errors
            } finally {
              inFlight = false;
            }
          }
          if (active) {
            rafIdRef.current = requestAnimationFrame(tick);
          }
        };

        rafIdRef.current = requestAnimationFrame(tick);
      } catch (err) {
        if (!active) return;
        setModelError(
          err instanceof Error ? err.message : "Failed to load facial tracking"
        );
      }
    };

    void initAndRun();

    return () => {
      active = false;
      stopTracking();
    };
  }, [enabled, cameraReady, stopTracking, videoRef]);

  return {
    videoRef: videoRef as React.RefObject<HTMLVideoElement>,
    cameraReady,
    cameraError,
    modelReady,
    modelError,
    mouthPercent,
    faceDetected,
    calibrationStep,
    isCapturingCalibration,
    calibrationError,
    captureClosedBaseline,
    captureOpenReference,
    resetCalibration,
    startCamera,
    stopCamera,
    stopTracking,
  };
}

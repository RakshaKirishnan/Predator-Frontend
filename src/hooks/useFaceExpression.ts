"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  ExpressionSmoother,
  INITIAL_EXPRESSION,
  INITIAL_METRICS,
} from "../lib/face-expression";
import {
  ExpressionMetricsData,
  ExpressionResultState,
  NormalizedLandmark,
} from "../types/face-expression";

interface UseFaceExpressionOptions {
  videoRef: React.RefObject<HTMLVideoElement>;
  canvasRef: React.RefObject<HTMLCanvasElement>;
  cameraReady: boolean;
  showLandmarks: boolean;
}

const MEDIAPIPE_FACE_MESH_CDN =
  "https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh";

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

export function useFaceExpression({
  videoRef,
  canvasRef,
  cameraReady,
  showLandmarks,
}: UseFaceExpressionOptions) {
  const [modelReady, setModelReady] = useState(false);
  const [modelError, setModelError] = useState<string | null>(null);
  const [expression, setExpression] =
    useState<ExpressionResultState>(INITIAL_EXPRESSION);
  const [metrics, setMetrics] =
    useState<ExpressionMetricsData>(INITIAL_METRICS);

  const smootherRef = useRef(new ExpressionSmoother());
  const showLandmarksRef = useRef(showLandmarks);
  const faceMeshRef = useRef<any>(null);
  const rafIdRef = useRef<number | null>(null);

  useEffect(() => {
    showLandmarksRef.current = showLandmarks;
    if (!showLandmarks && canvasRef.current) {
      const ctx = canvasRef.current.getContext("2d");
      ctx?.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    }
  }, [showLandmarks, canvasRef]);

  const drawLandmarks = useCallback(
    (landmarks: NormalizedLandmark[] | null) => {
      const canvas = canvasRef.current;
      const video = videoRef.current;
      if (!canvas || !video) return;

      const targetW = video.videoWidth || 640;
      const targetH = video.videoHeight || 480;
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (!showLandmarksRef.current || !landmarks) return;

      const drawPath = (indices: number[], close = false) => {
        if (indices.length < 2) return;
        ctx.beginPath();
        indices.forEach((idx, i) => {
          const pt = landmarks[idx];
          if (!pt) return;
          const x = (1 - pt.x) * canvas.width;
          const y = pt.y * canvas.height;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        });
        if (close) ctx.closePath();
        ctx.stroke();
      };

      // Subtle, clinical contour lines for key facial features
      ctx.strokeStyle = "rgba(52, 235, 172, 0.28)";
      ctx.lineWidth = 1;
      // Jawline / face oval
      drawPath([10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 397, 365, 379, 378, 400, 377, 152, 148, 176, 149, 150, 136, 172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109], true);
      // Eyes
      drawPath([33, 160, 158, 133, 153, 144], true);
      drawPath([362, 385, 387, 263, 373, 380], true);
      // Eyebrows
      drawPath([70, 63, 105, 66, 107]);
      drawPath([300, 293, 334, 296, 336]);
      // Lips
      drawPath([61, 40, 37, 0, 267, 270, 291, 321, 314, 17, 84, 91], true);

      // Restrained landmark nodes
      ctx.fillStyle = "rgba(135, 252, 211, 0.55)";
      for (let i = 0; i < landmarks.length; i += 3) {
        const pt = landmarks[i];
        const x = (1 - pt.x) * canvas.width;
        const y = pt.y * canvas.height;
        ctx.beginPath();
        ctx.arc(x, y, 1.05, 0, Math.PI * 2);
        ctx.fill();
      }
    },
    [canvasRef, videoRef]
  );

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
    if (canvasRef.current) {
      const ctx = canvasRef.current.getContext("2d");
      ctx?.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    }
  }, [canvasRef]);

  useEffect(() => {
    if (!cameraReady) {
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
      if (canvasRef.current) {
        const ctx = canvasRef.current.getContext("2d");
        ctx?.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
      }
      return;
    }

    let active = true;
    let inFlight = false;
    let lastProcessedAt = 0;
    const minFrameIntervalMs = 33; // Cap at ~30fps to keep UI responsive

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
          refineLandmarks: true,
          minDetectionConfidence: 0.5,
          minTrackingConfidence: 0.5,
        });

        instance.onResults((results: any) => {
          if (!active) return;
          const landmarks: NormalizedLandmark[] | null =
            results?.multiFaceLandmarks?.[0] ?? null;

          drawLandmarks(landmarks);

          const next = smootherRef.current.update(landmarks);
          setExpression(next.expression);
          setMetrics(next.metrics);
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
            now - lastProcessedAt >= minFrameIntervalMs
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
          err instanceof Error
            ? err.message
            : "Unable to load facial tracking model"
        );
      }
    };

    void initAndRun();

    return () => {
      active = false;
      stopTracking();
    };
  }, [cameraReady, drawLandmarks, stopTracking, videoRef, canvasRef]);

  const reset = useCallback(() => {
    const resetState = smootherRef.current.reset();
    setExpression(resetState.expression);
    setMetrics(resetState.metrics);
  }, []);

  return {
    modelReady,
    modelError,
    expression,
    metrics,
    reset,
    stopTracking,
  };
}

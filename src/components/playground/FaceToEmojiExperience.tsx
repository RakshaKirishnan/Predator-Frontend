"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Eye,
  EyeOff,
  RotateCcw,
  Video,
  VideoOff,
} from "lucide-react";
import { useCamera } from "../../hooks/useCamera";
import { useFaceExpression } from "../../hooks/useFaceExpression";
import { EnteringScreen } from "./EnteringScreen";
import { CameraViewport } from "./CameraViewport";
import { ExpressionResult } from "./ExpressionResult";
import { ExpressionMetrics } from "./ExpressionMetrics";

export function FaceToEmojiExperience() {
  const router = useRouter();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [cameraEnabled, setCameraEnabled] = useState(true);
  const [showLandmarks, setShowLandmarks] = useState(true);
  const [hasEntered, setHasEntered] = useState(false);

  const {
    videoRef,
    ready: cameraReady,
    error: cameraError,
    start: startCamera,
    stop: stopCamera,
  } = useCamera({ enabled: cameraEnabled });

  const {
    modelReady,
    modelError,
    expression,
    metrics,
    reset: resetExpression,
    stopTracking,
  } = useFaceExpression({
    videoRef: videoRef as React.RefObject<HTMLVideoElement>,
    canvasRef,
    cameraReady: cameraEnabled && cameraReady,
    showLandmarks,
  });

  useEffect(() => {
    if (cameraReady && modelReady && !hasEntered) {
      setHasEntered(true);
    }
  }, [cameraReady, modelReady, hasEntered]);

  const handleBack = useCallback(() => {
    stopTracking();
    stopCamera();
    router.push("/playground");
  }, [stopTracking, stopCamera, router]);

  const handleToggleCamera = useCallback(() => {
    if (cameraEnabled) {
      stopTracking();
      stopCamera();
      setCameraEnabled(false);
    } else {
      setCameraEnabled(true);
    }
  }, [cameraEnabled, stopTracking, stopCamera]);

  const handleRetryInit = useCallback(() => {
    setCameraEnabled(true);
    void startCamera();
  }, [startCamera]);

  const initError = cameraError || modelError;

  return (
    <div className="fte-shell">
      {/* Entering / Initialization Overlay */}
      {!hasEntered && (
        <EnteringScreen
          error={initError}
          onRetry={handleRetryInit}
          onBack={handleBack}
        />
      )}

      {/* Top Navigation Bar */}
      <header className="fte-topbar">
        <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
          <button
            type="button"
            onClick={handleBack}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.45rem",
              padding: "0.45rem 0.85rem",
              borderRadius: "8px",
              backgroundColor: "rgba(255, 255, 255, 0.06)",
              border: "1px solid rgba(255, 255, 255, 0.12)",
              color: "#f3f4f6",
              fontSize: "0.82rem",
              fontWeight: 600,
              fontFamily: "var(--font-inter), sans-serif",
              cursor: "pointer",
            }}
          >
            <ArrowLeft style={{ width: "15px", height: "15px" }} />
            <span>AI Playground</span>
          </button>

          <h1
            style={{
              margin: 0,
              fontSize: "0.95rem",
              fontWeight: 700,
              color: "#e5e7eb",
              fontFamily: "var(--font-inter), sans-serif",
              letterSpacing: "-0.01em",
            }}
          >
            Face-to-Emoji Translator
          </h1>
        </div>

        {/* Restrained Experience Controls */}
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <button
            type="button"
            onClick={() => setShowLandmarks((prev) => !prev)}
            className="fte-control-btn"
            aria-pressed={showLandmarks}
            title={showLandmarks ? "Hide facial landmark overlay" : "Show facial landmark overlay"}
            style={{
              borderColor: showLandmarks
                ? "rgba(52, 235, 172, 0.38)"
                : "rgba(255, 255, 255, 0.14)",
              color: showLandmarks ? "#87fcd3" : "#d1d5db",
            }}
          >
            {showLandmarks ? (
              <Eye style={{ width: "15px", height: "15px" }} />
            ) : (
              <EyeOff style={{ width: "15px", height: "15px" }} />
            )}
            <span>Landmarks</span>
          </button>

          <button
            type="button"
            onClick={handleToggleCamera}
            className="fte-control-btn"
            title={cameraEnabled ? "Pause webcam stream" : "Resume webcam stream"}
          >
            {cameraEnabled ? (
              <VideoOff style={{ width: "15px", height: "15px" }} />
            ) : (
              <Video style={{ width: "15px", height: "15px" }} />
            )}
            <span>{cameraEnabled ? "Stop Camera" : "Start Camera"}</span>
          </button>

          <button
            type="button"
            onClick={resetExpression}
            className="fte-control-btn"
            title="Reset expression result and metrics"
          >
            <RotateCcw style={{ width: "15px", height: "15px" }} />
            <span>Reset</span>
          </button>
        </div>
      </header>

      {/* Main Immersive Workspace */}
      <main className="fte-workspace">
        <CameraViewport
          videoRef={videoRef as React.RefObject<HTMLVideoElement>}
          canvasRef={canvasRef}
          cameraEnabled={cameraEnabled}
          cameraReady={cameraReady}
          onResumeCamera={() => setCameraEnabled(true)}
        />

        <aside className="fte-side-panel">
          <ExpressionResult
            expression={expression}
            cameraEnabled={cameraEnabled}
          />
          <ExpressionMetrics metrics={metrics} />
        </aside>
      </main>
    </div>
  );
}

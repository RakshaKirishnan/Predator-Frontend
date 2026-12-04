"use client";

import React, { useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { useFlappyGame } from "../../../hooks/useFlappyGame";
import { useMouthControl } from "../../../hooks/useMouthControl";
import { GameCanvas } from "./GameCanvas";
import { GameOverlay } from "./GameOverlay";
import { CameraPreview } from "./CameraPreview";

export function FlappyFaceGame() {
  const router = useRouter();
  const {
    canvasRef,
    status,
    score,
    bestScore,
    isNewRecord,
    startGame,
    restartGame,
    triggerFlap,
    setMouthLevel,
  } = useFlappyGame();

  const {
    videoRef,
    cameraReady,
    cameraError,
    modelReady,
    mouthPercent,
    faceDetected,
    calibrationStep,
    isCapturingCalibration,
    calibrationError,
    captureClosedBaseline,
    captureOpenReference,
    resetCalibration,
    stopCamera,
    stopTracking,
  } = useMouthControl({
    enabled: true,
    onMouthLevelChange: setMouthLevel,
  });

  const handleBack = useCallback(() => {
    stopTracking();
    stopCamera();
    router.push("/playground");
  }, [stopTracking, stopCamera, router]);

  // Spacebar fallback for development & keyboard control
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === "Space") {
        e.preventDefault();
        if (e.repeat) return;
        if (status === "playing") {
          triggerFlap();
        } else if (status === "idle") {
          startGame();
        } else if (status === "gameover") {
          restartGame();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [status, triggerFlap, startGame, restartGame]);

  const handleCanvasPointerFlap = useCallback(() => {
    if (status === "playing") {
      triggerFlap();
    }
  }, [status, triggerFlap]);

  return (
    <div
      style={{
        position: "relative",
        width: "100vw",
        height: "100vh",
        overflow: "hidden",
        backgroundColor: "#080b10",
      }}
    >
      {/* Always-accessible Back to Playground Control */}
      <button
        type="button"
        onClick={handleBack}
        style={{
          position: "absolute",
          top: "1rem",
          left: "1rem",
          zIndex: 25,
          display: "inline-flex",
          alignItems: "center",
          gap: "0.45rem",
          padding: "0.48rem 0.9rem",
          borderRadius: "8px",
          backgroundColor: "rgba(11, 15, 23, 0.78)",
          border: "1px solid rgba(255, 255, 255, 0.16)",
          color: "#f8fafc",
          fontSize: "0.82rem",
          fontWeight: 600,
          fontFamily: "var(--font-inter), sans-serif",
          cursor: "pointer",
          backdropFilter: "blur(8px)",
          WebkitBackdropFilter: "blur(8px)",
        }}
      >
        <ArrowLeft style={{ width: "15px", height: "15px" }} />
        <span>Back to Playground</span>
      </button>

      {/* Main 60fps Game Canvas */}
      <GameCanvas canvasRef={canvasRef} onPointerFlap={handleCanvasPointerFlap} />

      {/* Start & Game Over Overlays */}
      <GameOverlay
        status={status}
        score={score}
        bestScore={bestScore}
        isNewRecord={isNewRecord}
        cameraReady={cameraReady}
        cameraError={cameraError}
        modelReady={modelReady}
        calibrationStep={calibrationStep}
        isCapturingCalibration={isCapturingCalibration}
        calibrationError={calibrationError}
        onCaptureClosed={captureClosedBaseline}
        onCaptureOpen={captureOpenReference}
        onResetCalibration={resetCalibration}
        onStart={startGame}
        onRestart={restartGame}
        onBack={handleBack}
      />

      {/* Compact Corner Webcam & Continuous Mouth Lift Meter */}
      <CameraPreview
        videoRef={videoRef}
        cameraReady={cameraReady}
        cameraError={cameraError}
        modelReady={modelReady}
        mouthPercent={mouthPercent}
        faceDetected={faceDetected}
      />
    </div>
  );
}

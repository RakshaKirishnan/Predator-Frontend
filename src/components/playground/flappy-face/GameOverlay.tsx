"use client";

import React from "react";
import { ArrowLeft, CheckCircle2, Play, RotateCcw, SlidersHorizontal, Trophy } from "lucide-react";
import { GameStatus } from "../../../types/flappy-game";
import { CalibrationStep } from "../../../hooks/useMouthControl";

interface GameOverlayProps {
  status: GameStatus;
  score: number;
  bestScore: number;
  isNewRecord: boolean;
  cameraReady: boolean;
  cameraError: string | null;
  modelReady: boolean;
  calibrationStep: CalibrationStep;
  isCapturingCalibration: boolean;
  calibrationError: string | null;
  onCaptureClosed: () => void;
  onCaptureOpen: () => void;
  onResetCalibration: () => void;
  onStart: () => void;
  onRestart: () => void;
  onBack: () => void;
}

export function GameOverlay({
  status,
  score,
  bestScore,
  isNewRecord,
  cameraReady,
  cameraError,
  modelReady,
  calibrationStep,
  isCapturingCalibration,
  calibrationError,
  onCaptureClosed,
  onCaptureOpen,
  onResetCalibration,
  onStart,
  onRestart,
  onBack,
}: GameOverlayProps) {
  if (status === "playing") return null;

  const canCalibrate = cameraReady && modelReady && !cameraError;

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        zIndex: 15,
        display: "grid",
        placeItems: "center",
        padding: "1.5rem",
        backgroundColor: "rgba(8, 11, 16, 0.52)",
        backdropFilter: "blur(4px)",
        WebkitBackdropFilter: "blur(4px)",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "420px",
          backgroundColor: "rgba(15, 21, 30, 0.94)",
          border: "1px solid rgba(255, 255, 255, 0.12)",
          borderRadius: "20px",
          padding: "1.65rem",
          boxShadow: "0 28px 60px -15px rgba(0, 0, 0, 0.7)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          gap: "1.05rem",
          color: "#f8fafc",
        }}
      >
        {status === "idle" ? (
          <>
            <div>
              <h1
                style={{
                  margin: 0,
                  fontSize: "1.85rem",
                  fontWeight: 900,
                  letterSpacing: "0.04em",
                  fontFamily: "var(--font-archivo-black)",
                  color: "#ffffff",
                }}
              >
                FLAPPY FACE
              </h1>
              <p
                style={{
                  margin: "0.4rem 0 0 0",
                  fontSize: "0.88rem",
                  color: "#94a3b8",
                  fontFamily: "var(--font-inter), sans-serif",
                }}
              >
                Control your flight with your facial expressions.
              </p>
            </div>

            {/* Best Score Pill */}
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "0.45rem",
                padding: "0.35rem 0.85rem",
                borderRadius: "9999px",
                backgroundColor: "rgba(255, 255, 255, 0.06)",
                border: "1px solid rgba(255, 255, 255, 0.1)",
                fontSize: "0.78rem",
                fontWeight: 600,
                color: "#e2e8f0",
                fontFamily: "var(--font-inter), sans-serif",
              }}
            >
              <Trophy style={{ width: "14px", height: "14px", color: "#facc15" }} />
              <span>Best Score: {bestScore}</span>
            </div>

            {/* Instructions */}
            <p
              style={{
                margin: 0,
                fontSize: "0.82rem",
                lineHeight: 1.55,
                color: "#cbd5e1",
                fontFamily: "var(--font-inter), sans-serif",
              }}
            >
              Open your mouth wider for stronger upward lift; close your mouth
              to descend. Spacebar or click also supported.
            </p>

            {/* Lightweight 2-Step Mouth Calibration */}
            {canCalibrate ? (
              <div
                style={{
                  width: "100%",
                  padding: "0.85rem 1rem",
                  borderRadius: "12px",
                  backgroundColor: "rgba(255, 255, 255, 0.04)",
                  border: "1px solid rgba(255, 255, 255, 0.08)",
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.6rem",
                  textAlign: "left",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    fontSize: "0.72rem",
                    fontWeight: 600,
                    letterSpacing: "0.06em",
                    textTransform: "uppercase",
                    color: "#94a3b8",
                    fontFamily: "var(--font-jetbrains-mono), monospace",
                  }}
                >
                  <span style={{ display: "inline-flex", alignItems: "center", gap: "0.35rem" }}>
                    <SlidersHorizontal style={{ width: "13px", height: "13px", color: "#34ebac" }} />
                    Mouth Calibration
                  </span>
                  {calibrationStep !== "closed" && (
                    <button
                      type="button"
                      onClick={onResetCalibration}
                      style={{
                        background: "transparent",
                        border: "none",
                        color: "#94a3b8",
                        fontSize: "0.7rem",
                        cursor: "pointer",
                        textDecoration: "underline",
                        padding: 0,
                      }}
                    >
                      Recalibrate
                    </button>
                  )}
                </div>

                {calibrationStep === "closed" && (
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.75rem" }}>
                    <span style={{ fontSize: "0.8rem", color: "#e2e8f0" }}>
                      1. Keep mouth naturally closed
                    </span>
                    <button
                      type="button"
                      disabled={isCapturingCalibration}
                      onClick={onCaptureClosed}
                      className="fte-control-btn"
                      style={{ flexShrink: 0 }}
                    >
                      {isCapturingCalibration ? "Sampling..." : "Capture Closed"}
                    </button>
                  </div>
                )}

                {calibrationStep === "open" && (
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.75rem" }}>
                    <span style={{ fontSize: "0.8rem", color: "#e2e8f0" }}>
                      2. Open mouth comfortably
                    </span>
                    <button
                      type="button"
                      disabled={isCapturingCalibration}
                      onClick={onCaptureOpen}
                      className="fte-control-btn"
                      style={{ flexShrink: 0, borderColor: "rgba(52, 235, 172, 0.4)", color: "#87fcd3" }}
                    >
                      {isCapturingCalibration ? "Sampling..." : "Capture Open"}
                    </button>
                  </div>
                )}

                {calibrationStep === "ready" && (
                  <div style={{ display: "flex", alignItems: "center", gap: "0.45rem", fontSize: "0.8rem", color: "#34ebac" }}>
                    <CheckCircle2 style={{ width: "15px", height: "15px" }} />
                    <span>Calibrated to your mouth range</span>
                  </div>
                )}

                {calibrationError && (
                  <div style={{ fontSize: "0.75rem", color: "#f87171" }}>
                    {calibrationError}
                  </div>
                )}
              </div>
            ) : (
              <div
                style={{
                  fontSize: "0.75rem",
                  color: cameraError ? "#fbbf24" : "#94a3b8",
                  fontFamily: "var(--font-jetbrains-mono), monospace",
                }}
              >
                {cameraError
                  ? "Camera unavailable — Spacebar or click controls active"
                  : "Initializing camera & facial tracking..."}
              </div>
            )}

            <button
              type="button"
              onClick={onStart}
              style={{
                width: "100%",
                padding: "0.8rem 1.25rem",
                borderRadius: "10px",
                border: "none",
                background: "linear-gradient(90deg, #009669, #059669)",
                color: "#ffffff",
                fontSize: "0.92rem",
                fontWeight: 700,
                fontFamily: "var(--font-inter), sans-serif",
                cursor: "pointer",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "0.5rem",
                boxShadow: "0 8px 20px -6px rgba(0, 150, 105, 0.55)",
              }}
            >
              <Play style={{ width: "16px", height: "16px" }} />
              <span>Start Game</span>
            </button>
          </>
        ) : (
          <>
            <div>
              {isNewRecord && (
                <div
                  style={{
                    display: "inline-block",
                    marginBottom: "0.45rem",
                    padding: "0.2rem 0.65rem",
                    borderRadius: "9999px",
                    backgroundColor: "rgba(52, 235, 172, 0.14)",
                    border: "1px solid rgba(52, 235, 172, 0.35)",
                    color: "#34ebac",
                    fontSize: "0.7rem",
                    fontWeight: 700,
                    letterSpacing: "0.08em",
                    textTransform: "uppercase",
                    fontFamily: "var(--font-jetbrains-mono), monospace",
                  }}
                >
                  New Record
                </div>
              )}
              <h2
                style={{
                  margin: 0,
                  fontSize: "1.6rem",
                  fontWeight: 900,
                  fontFamily: "var(--font-archivo-black)",
                  color: "#ffffff",
                }}
              >
                GAME OVER
              </h2>
            </div>

            <div
              style={{
                width: "100%",
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "0.75rem",
              }}
            >
              <div
                style={{
                  padding: "0.85rem",
                  borderRadius: "12px",
                  backgroundColor: "rgba(255, 255, 255, 0.05)",
                  border: "1px solid rgba(255, 255, 255, 0.08)",
                }}
              >
                <div
                  style={{
                    fontSize: "0.72rem",
                    color: "#94a3b8",
                    textTransform: "uppercase",
                    letterSpacing: "0.06em",
                    fontFamily: "var(--font-jetbrains-mono), monospace",
                  }}
                >
                  Score
                </div>
                <div
                  style={{
                    marginTop: "0.25rem",
                    fontSize: "1.6rem",
                    fontWeight: 800,
                    color: "#ffffff",
                    fontFamily: "var(--font-archivo-black)",
                  }}
                >
                  {score}
                </div>
              </div>

              <div
                style={{
                  padding: "0.85rem",
                  borderRadius: "12px",
                  backgroundColor: "rgba(255, 255, 255, 0.05)",
                  border: "1px solid rgba(255, 255, 255, 0.08)",
                }}
              >
                <div
                  style={{
                    fontSize: "0.72rem",
                    color: "#94a3b8",
                    textTransform: "uppercase",
                    letterSpacing: "0.06em",
                    fontFamily: "var(--font-jetbrains-mono), monospace",
                  }}
                >
                  Best
                </div>
                <div
                  style={{
                    marginTop: "0.25rem",
                    fontSize: "1.6rem",
                    fontWeight: 800,
                    color: "#facc15",
                    fontFamily: "var(--font-archivo-black)",
                  }}
                >
                  {bestScore}
                </div>
              </div>
            </div>

            <div
              style={{
                width: "100%",
                display: "flex",
                flexDirection: "column",
                gap: "0.6rem",
              }}
            >
              <button
                type="button"
                onClick={onRestart}
                style={{
                  width: "100%",
                  padding: "0.8rem 1.25rem",
                  borderRadius: "10px",
                  border: "none",
                  background: "linear-gradient(90deg, #009669, #059669)",
                  color: "#ffffff",
                  fontSize: "0.9rem",
                  fontWeight: 700,
                  fontFamily: "var(--font-inter), sans-serif",
                  cursor: "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "0.5rem",
                }}
              >
                <RotateCcw style={{ width: "16px", height: "16px" }} />
                <span>Restart</span>
              </button>

              <button
                type="button"
                onClick={onBack}
                className="fte-control-btn"
                style={{
                  width: "100%",
                  justifyContent: "center",
                  padding: "0.7rem 1rem",
                }}
              >
                <ArrowLeft style={{ width: "15px", height: "15px" }} />
                <span>Back to Playground</span>
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

"use client";

import React from "react";
import { ArrowLeft, CameraOff, Loader2, RefreshCw } from "lucide-react";

interface EnteringScreenProps {
  error?: string | null;
  onRetry: () => void;
  onBack: () => void;
}

export function EnteringScreen({
  error,
  onRetry,
  onBack,
}: EnteringScreenProps) {
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 50,
        backgroundColor: "#080b10",
        color: "#f3f4f6",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "2rem",
        overflow: "hidden",
      }}
    >
      {/* Subtle ambient radial depth */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          width: "480px",
          height: "480px",
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(0, 150, 105, 0.14) 0%, rgba(8, 11, 16, 0) 70%)",
          filter: "blur(50px)",
          pointerEvents: "none",
        }}
      />

      {/* Top-left back button so user is never trapped */}
      <button
        type="button"
        onClick={onBack}
        style={{
          position: "absolute",
          top: "1.5rem",
          left: "1.5rem",
          display: "inline-flex",
          alignItems: "center",
          gap: "0.5rem",
          padding: "0.5rem 0.9rem",
          borderRadius: "8px",
          backgroundColor: "rgba(255, 255, 255, 0.05)",
          border: "1px solid rgba(255, 255, 255, 0.12)",
          color: "#e5e7eb",
          fontSize: "0.85rem",
          fontWeight: 500,
          fontFamily: "var(--font-inter), sans-serif",
          cursor: "pointer",
          transition: "background-color 0.15s ease",
        }}
      >
        <ArrowLeft style={{ width: "16px", height: "16px" }} />
        <span>AI Playground</span>
      </button>

      {/* Center Content */}
      <div
        style={{
          position: "relative",
          zIndex: 2,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          maxWidth: "420px",
          gap: "1.5rem",
        }}
      >
        {error ? (
          <>
            <div
              style={{
                width: "76px",
                height: "76px",
                borderRadius: "20px",
                backgroundColor: "rgba(239, 68, 68, 0.1)",
                border: "1px solid rgba(239, 68, 68, 0.3)",
                display: "grid",
                placeItems: "center",
              }}
            >
              <CameraOff
                style={{ width: "32px", height: "32px", color: "#f87171" }}
              />
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
              <h1
                style={{
                  margin: 0,
                  fontSize: "1.35rem",
                  fontWeight: 800,
                  color: "#f9fafb",
                  fontFamily: "var(--font-archivo-black)",
                  letterSpacing: "0.02em",
                }}
              >
                Camera Access Required
              </h1>
              <p
                style={{
                  margin: 0,
                  fontSize: "0.9rem",
                  lineHeight: 1.6,
                  color: "#9ca3af",
                  fontFamily: "var(--font-inter), sans-serif",
                }}
              >
                {error}. Please allow camera permissions in your browser
                settings and try again.
              </p>
            </div>

            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "0.75rem",
                justifyContent: "center",
              }}
            >
              <button
                type="button"
                onClick={onRetry}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.5rem",
                  padding: "0.7rem 1.35rem",
                  borderRadius: "10px",
                  border: "none",
                  backgroundColor: "#009669",
                  color: "#ffffff",
                  fontSize: "0.875rem",
                  fontWeight: 600,
                  fontFamily: "var(--font-inter), sans-serif",
                  cursor: "pointer",
                }}
              >
                <RefreshCw style={{ width: "16px", height: "16px" }} />
                <span>Try Again</span>
              </button>

              <button
                type="button"
                onClick={onBack}
                className="btn-secondary"
                style={{ padding: "0.7rem 1.25rem", borderRadius: "10px" }}
              >
                Back to Playground
              </button>
            </div>
          </>
        ) : (
          <>
            {/* Refined Animated Face-Outline Illustration */}
            <div
              style={{
                position: "relative",
                width: "120px",
                height: "120px",
                borderRadius: "28px",
                backgroundColor: "rgba(17, 24, 39, 0.75)",
                border: "1px solid rgba(52, 235, 172, 0.22)",
                display: "grid",
                placeItems: "center",
                boxShadow: "0 20px 50px -15px rgba(0, 0, 0, 0.7)",
              }}
            >
              <svg
                width="68"
                height="78"
                viewBox="0 0 68 78"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M34 8C48 8 58 18 58 34C58 52 47 70 34 70C21 70 10 52 10 34C10 18 20 8 34 8Z"
                  stroke="#34ebac"
                  strokeOpacity="0.65"
                  strokeWidth="1.75"
                  strokeDasharray="4 4"
                />
                <circle cx="24" cy="31" r="2.2" fill="#87fcd3" />
                <circle cx="44" cy="31" r="2.2" fill="#87fcd3" />
                <path
                  d="M25 48C28 52 40 52 43 48"
                  stroke="#34ebac"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
              <div
                style={{
                  position: "absolute",
                  left: "14px",
                  right: "14px",
                  height: "2px",
                  background:
                    "linear-gradient(90deg, transparent, #34ebac, transparent)",
                  opacity: 0.75,
                  animation: "fte-scan-sweep 2.2s ease-in-out infinite",
                }}
              />
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "0.45rem" }}>
              <span
                style={{
                  fontSize: "0.8rem",
                  fontWeight: 600,
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                  color: "#34ebac",
                  fontFamily: "var(--font-jetbrains-mono), monospace",
                }}
              >
                Face-to-Emoji Translator
              </span>

              <h1
                style={{
                  margin: 0,
                  fontSize: "1.75rem",
                  fontWeight: 800,
                  color: "#f9fafb",
                  fontFamily: "var(--font-archivo-black)",
                  letterSpacing: "0.02em",
                }}
              >
                Entering...
              </h1>

              <p
                style={{
                  margin: 0,
                  fontSize: "0.9rem",
                  color: "#9ca3af",
                  fontFamily: "var(--font-inter), sans-serif",
                }}
              >
                Preparing your experience
              </p>
            </div>

            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "0.55rem",
                color: "#87fcd3",
                fontSize: "0.8rem",
                fontFamily: "var(--font-inter), sans-serif",
              }}
            >
              <Loader2
                style={{
                  width: "16px",
                  height: "16px",
                  animation: "spin 1s linear infinite",
                }}
              />
              <span>Initializing camera &amp; facial tracking</span>
            </div>
          </>
        )}
      </div>
    </div>
  );
}


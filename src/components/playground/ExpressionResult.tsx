"use client";

import React from "react";
import { ExpressionResultState } from "../../types/face-expression";

interface ExpressionResultProps {
  expression: ExpressionResultState;
  cameraEnabled: boolean;
}

export function ExpressionResult({
  expression,
  cameraEnabled,
}: ExpressionResultProps) {
  return (
    <div
      style={{
        backgroundColor: "rgba(15, 21, 30, 0.85)",
        border: "1px solid rgba(255, 255, 255, 0.08)",
        borderRadius: "16px",
        padding: "1.35rem 1.25rem",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
        gap: "0.5rem",
      }}
    >
      {/* Fixed-height stage prevents layout shift during emoji transitions */}
      <div
        style={{
          height: "88px",
          display: "grid",
          placeItems: "center",
        }}
      >
        <div
          key={expression.id}
          style={{
            fontSize: "4.5rem",
            lineHeight: 1,
            userSelect: "none",
            animation: "fte-emoji-pop 0.22s cubic-bezier(0.22, 1, 0.36, 1)",
          }}
          role="img"
          aria-label={expression.label}
        >
          {expression.emoji}
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "0.2rem" }}>
        <div
          key={`label-${expression.id}`}
          style={{
            fontSize: "1.1rem",
            fontWeight: 600,
            color: "#f8fafc",
            letterSpacing: "-0.01em",
            fontFamily: "var(--font-inter), sans-serif",
            animation: "fte-fade-in 0.2s ease-out",
          }}
        >
          {expression.label}
        </div>
        <div
          style={{
            fontSize: "0.76rem",
            color: !cameraEnabled
              ? "#64748b"
              : expression.detected
              ? "#34ebac"
              : "#94a3b8",
            fontFamily: "var(--font-inter), sans-serif",
          }}
        >
          {!cameraEnabled
            ? "Camera paused"
            : expression.detected
            ? "Face tracked"
            : "Align face in frame"}
        </div>
      </div>
    </div>
  );
}

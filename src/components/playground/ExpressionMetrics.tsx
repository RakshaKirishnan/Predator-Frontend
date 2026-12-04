"use client";

import React from "react";
import { ExpressionMetricsData } from "../../types/face-expression";

interface ExpressionMetricsProps {
  metrics: ExpressionMetricsData;
}

const METRIC_ITEMS: Array<{
  key: keyof ExpressionMetricsData;
  label: string;
}> = [
  { key: "leftEyeBlink", label: "Left eye blink" },
  { key: "rightEyeBlink", label: "Right eye blink" },
  { key: "smileIntensity", label: "Smile intensity" },
  { key: "mouthOpening", label: "Mouth opening" },
  { key: "eyebrowMovement", label: "Eyebrow movement" },
];

export function ExpressionMetrics({ metrics }: ExpressionMetricsProps) {
  return (
    <div
      style={{
        backgroundColor: "rgba(15, 21, 30, 0.85)",
        border: "1px solid rgba(255, 255, 255, 0.08)",
        borderRadius: "16px",
        padding: "1.15rem 1.25rem",
        display: "flex",
        flexDirection: "column",
        gap: "0.8rem",
      }}
    >
      <div
        style={{
          fontSize: "0.7rem",
          fontWeight: 600,
          textTransform: "uppercase",
          letterSpacing: "0.09em",
          color: "#94a3b8",
          fontFamily: "var(--font-jetbrains-mono), monospace",
        }}
      >
        Facial Metrics
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "0.7rem" }}>
        {METRIC_ITEMS.map(({ key, label }) => {
          const value = metrics[key];
          return (
            <div
              key={key}
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "0.3rem",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  fontSize: "0.78rem",
                  fontFamily: "var(--font-inter), sans-serif",
                }}
              >
                <span style={{ color: "#e2e8f0", fontWeight: 500 }}>{label}</span>
                <span
                  style={{
                    color: "#94a3b8",
                    fontFamily: "var(--font-jetbrains-mono), monospace",
                    fontSize: "0.72rem",
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {value}%
                </span>
              </div>

              <div
                style={{
                  width: "100%",
                  height: "5px",
                  borderRadius: "9999px",
                  backgroundColor: "rgba(255, 255, 255, 0.07)",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    width: `${value}%`,
                    height: "100%",
                    borderRadius: "9999px",
                    background: "linear-gradient(90deg, #009669, #34ebac)",
                    transition: "width 0.14s ease-out",
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

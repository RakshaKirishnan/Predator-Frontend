"use client";

import React from "react";
import { CameraOff } from "lucide-react";

interface CameraPreviewProps {
  videoRef: React.RefObject<HTMLVideoElement>;
  cameraReady: boolean;
  cameraError: string | null;
  modelReady: boolean;
  mouthPercent: number;
  faceDetected: boolean;
}

export function CameraPreview({
  videoRef,
  cameraReady,
  cameraError,
  modelReady,
  mouthPercent,
  faceDetected,
}: CameraPreviewProps) {
  return (
    <div
      style={{
        position: "absolute",
        bottom: "1.25rem",
        right: "1.25rem",
        zIndex: 20,
        width: "196px",
        borderRadius: "14px",
        overflow: "hidden",
        backgroundColor: "rgba(11, 15, 23, 0.9)",
        border: "1px solid rgba(255, 255, 255, 0.16)",
        boxShadow: "0 12px 30px rgba(0, 0, 0, 0.5)",
        backdropFilter: "blur(10px)",
        WebkitBackdropFilter: "blur(10px)",
      }}
    >
      {/* Mirrored Video Container */}
      <div
        style={{
          position: "relative",
          width: "100%",
          aspectRatio: "4 / 3",
          backgroundColor: "#0e1217",
          overflow: "hidden",
        }}
      >
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          aria-label="Webcam preview for continuous mouth control"
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transform: "scaleX(-1)",
            opacity: cameraReady ? 1 : 0,
            transition: "opacity 0.25s ease",
          }}
        />

        {!cameraReady && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: "0.35rem",
              padding: "0.5rem",
              textAlign: "center",
              color: "#94a3b8",
              fontSize: "0.7rem",
              fontFamily: "var(--font-inter), sans-serif",
            }}
          >
            <CameraOff style={{ width: "16px", height: "16px" }} />
            <span>{cameraError ? "Camera unavailable" : "Starting camera..."}</span>
          </div>
        )}
      </div>

      {/* Continuous Mouth Lift Meter */}
      <div
        style={{
          padding: "0.55rem 0.7rem",
          display: "flex",
          flexDirection: "column",
          gap: "0.35rem",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            fontSize: "0.7rem",
            fontFamily: "var(--font-jetbrains-mono), monospace",
          }}
        >
          <span style={{ color: "#cbd5e1", fontWeight: 600 }}>
            {!cameraReady || !modelReady
              ? "INITIALIZING"
              : !faceDetected
              ? "NO FACE"
              : "MOUTH LIFT"}
          </span>
          <span
            style={{
              color: mouthPercent > 0 ? "#34ebac" : "#94a3b8",
              fontWeight: 700,
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {mouthPercent}%
          </span>
        </div>

        <div
          style={{
            width: "100%",
            height: "5px",
            borderRadius: "9999px",
            backgroundColor: "rgba(255, 255, 255, 0.1)",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              width: `${mouthPercent}%`,
              height: "100%",
              borderRadius: "9999px",
              background: "linear-gradient(90deg, #009669, #34ebac)",
              transition: "width 0.06s linear",
            }}
          />
        </div>
      </div>
    </div>
  );
}

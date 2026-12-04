"use client";

import React from "react";
import { VideoOff } from "lucide-react";

interface CameraViewportProps {
  videoRef: React.RefObject<HTMLVideoElement>;
  canvasRef: React.RefObject<HTMLCanvasElement>;
  cameraEnabled: boolean;
  cameraReady: boolean;
  onResumeCamera: () => void;
}

export function CameraViewport({
  videoRef,
  canvasRef,
  cameraEnabled,
  cameraReady,
  onResumeCamera,
}: CameraViewportProps) {
  return (
    <div className="fte-camera-frame">
      {/* Mirrored Live Video Feed */}
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        aria-label="Live camera feed for Face-to-Emoji Translator"
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: "scaleX(-1)",
          opacity: cameraEnabled && cameraReady ? 1 : 0,
          transition: "opacity 0.3s ease",
        }}
      />

      {/* Aligned Facial Landmark Canvas Overlay */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          pointerEvents: "none",
          zIndex: 2,
        }}
      />

      {/* Restrained Corner Registration Brackets */}
      {cameraEnabled && cameraReady && (
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            inset: "14px",
            pointerEvents: "none",
            zIndex: 3,
          }}
        >
          <span style={{ position: "absolute", top: 0, left: 0, width: 16, height: 16, borderTop: "1.5px solid rgba(52, 235, 172, 0.45)", borderLeft: "1.5px solid rgba(52, 235, 172, 0.45)", borderTopLeftRadius: 4 }} />
          <span style={{ position: "absolute", top: 0, right: 0, width: 16, height: 16, borderTop: "1.5px solid rgba(52, 235, 172, 0.45)", borderRight: "1.5px solid rgba(52, 235, 172, 0.45)", borderTopRightRadius: 4 }} />
          <span style={{ position: "absolute", bottom: 0, left: 0, width: 16, height: 16, borderBottom: "1.5px solid rgba(52, 235, 172, 0.45)", borderLeft: "1.5px solid rgba(52, 235, 172, 0.45)", borderBottomLeftRadius: 4 }} />
          <span style={{ position: "absolute", bottom: 0, right: 0, width: 16, height: 16, borderBottom: "1.5px solid rgba(52, 235, 172, 0.45)", borderRight: "1.5px solid rgba(52, 235, 172, 0.45)", borderBottomRightRadius: 4 }} />
        </div>
      )}

      {/* Paused Camera State */}
      {!cameraEnabled && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            zIndex: 5,
            backgroundColor: "#0e1217",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: "0.85rem",
            padding: "1.5rem",
            textAlign: "center",
          }}
        >
          <div
            style={{
              width: "52px",
              height: "52px",
              borderRadius: "14px",
              backgroundColor: "rgba(255, 255, 255, 0.05)",
              border: "1px solid rgba(255, 255, 255, 0.1)",
              display: "grid",
              placeItems: "center",
            }}
          >
            <VideoOff style={{ width: "22px", height: "22px", color: "#9ca3af" }} />
          </div>
          <div>
            <p
              style={{
                margin: 0,
                fontSize: "0.95rem",
                fontWeight: 600,
                color: "#f3f4f6",
                fontFamily: "var(--font-inter), sans-serif",
              }}
            >
              Camera Paused
            </p>
            <p
              style={{
                margin: "0.25rem 0 0 0",
                fontSize: "0.82rem",
                color: "#9ca3af",
                fontFamily: "var(--font-inter), sans-serif",
              }}
            >
              Restart the camera to resume expression tracking.
            </p>
          </div>
          <button
            type="button"
            onClick={onResumeCamera}
            style={{
              padding: "0.6rem 1.2rem",
              borderRadius: "8px",
              border: "none",
              backgroundColor: "#009669",
              color: "#ffffff",
              fontSize: "0.85rem",
              fontWeight: 600,
              fontFamily: "var(--font-inter), sans-serif",
              cursor: "pointer",
            }}
          >
            Start Camera
          </button>
        </div>
      )}
    </div>
  );
}

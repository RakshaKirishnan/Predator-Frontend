"use client";

import React from "react";

interface GameCanvasProps {
  canvasRef: React.RefObject<HTMLCanvasElement>;
  onPointerFlap: () => void;
}

export function GameCanvas({ canvasRef, onPointerFlap }: GameCanvasProps) {
  return (
    <canvas
      ref={canvasRef}
      onPointerDown={onPointerFlap}
      aria-label="Flappy Face game canvas"
      style={{
        display: "block",
        width: "100%",
        height: "100%",
        cursor: "pointer",
        touchAction: "manipulation",
      }}
    />
  );
}


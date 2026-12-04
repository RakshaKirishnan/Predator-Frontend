"use client";

import React from "react";

/**
 * Custom arcade-meets-vision illustration for the Flappy Face card in AI Playground.
 */
export function FlappyFaceIllustration() {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "210px",
        background: "linear-gradient(180deg, #0284c7 0%, #0ea5e9 72%, #15803d 72%, #166534 100%)",
        overflow: "hidden",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
      aria-hidden="true"
    >
      {/* Soft Clouds */}
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 360 210"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
      >
        <g fill="rgba(255,255,255,0.75)">
          <circle cx="52" cy="48" r="14" />
          <circle cx="68" cy="42" r="17" />
          <circle cx="84" cy="48" r="13" />
          <circle cx="268" cy="38" r="12" />
          <circle cx="282" cy="33" r="15" />
          <circle cx="297" cy="39" r="11" />
        </g>

        {/* Left Pipe Pair */}
        <rect x="64" y="0" width="38" height="46" fill="#65a30d" stroke="#1e293b" strokeWidth="2" />
        <rect x="60" y="42" width="46" height="14" fill="#84cc16" stroke="#1e293b" strokeWidth="2" />

        <rect x="64" y="132" width="38" height="40" fill="#65a30d" stroke="#1e293b" strokeWidth="2" />
        <rect x="60" y="124" width="46" height="14" fill="#84cc16" stroke="#1e293b" strokeWidth="2" />

        {/* Right Pipe Pair */}
        <rect x="256" y="0" width="38" height="62" fill="#65a30d" stroke="#1e293b" strokeWidth="2" />
        <rect x="252" y="58" width="46" height="14" fill="#84cc16" stroke="#1e293b" strokeWidth="2" />

        <rect x="256" y="148" width="38" height="24" fill="#65a30d" stroke="#1e293b" strokeWidth="2" />
        <rect x="252" y="140" width="46" height="14" fill="#84cc16" stroke="#1e293b" strokeWidth="2" />

        {/* Ground Rim */}
        <rect x="0" y="152" width="360" height="8" fill="#84cc16" stroke="#1e293b" strokeWidth="2" />

        {/* Stylized Bird */}
        <g transform="translate(166, 92) rotate(-10)">
          <ellipse cx="0" cy="0" rx="18" ry="14" fill="#facc15" stroke="#1e293b" strokeWidth="2.2" />
          <circle cx="7" cy="-4" r="5.5" fill="#ffffff" stroke="#1e293b" strokeWidth="2" />
          <circle cx="9" cy="-4" r="2.2" fill="#0f172a" />
          <rect x="9" y="0" width="13" height="5" rx="2.5" fill="#ea580c" stroke="#1e293b" strokeWidth="1.8" />
          <ellipse cx="-6" cy="2" rx="8.5" ry="5.5" fill="#ffffff" stroke="#1e293b" strokeWidth="2" />
        </g>
      </svg>
    </div>
  );
}


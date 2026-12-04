"use client";

import React from "react";

/**
 * Custom-designed visual preview illustrating real-time facial landmark tracking
 * translating expressions into emojis.
 */
export function FaceToEmojiIllustration() {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "210px",
        background:
          "linear-gradient(145deg, #0b1219 0%, #0f1c24 55%, #0a221c 100%)",
        overflow: "hidden",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "1.25rem",
        boxSizing: "border-box",
      }}
      aria-hidden="true"
    >
      {/* Subtle coordinate grid backdrop */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "linear-gradient(to right, rgba(52, 235, 172, 0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(52, 235, 172, 0.06) 1px, transparent 1px)",
          backgroundSize: "24px 24px",
          pointerEvents: "none",
        }}
      />

      {/* Ambient emerald glow */}
      <div
        style={{
          position: "absolute",
          width: "220px",
          height: "220px",
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(52, 235, 172, 0.18) 0%, rgba(0, 150, 105, 0) 70%)",
          filter: "blur(24px)",
          pointerEvents: "none",
        }}
      />

      {/* Visual Translation Flow: Face Landmark Mesh -> Emoji Output */}
      <div
        style={{
          position: "relative",
          zIndex: 2,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: "1.35rem",
          width: "100%",
          maxWidth: "320px",
        }}
      >
        {/* Left: Stylized Biometric Face Mesh Frame */}
        <div
          style={{
            position: "relative",
            width: "112px",
            height: "124px",
            borderRadius: "16px",
            backgroundColor: "rgba(14, 18, 23, 0.85)",
            border: "1px solid rgba(52, 235, 172, 0.35)",
            boxShadow: "0 12px 28px -8px rgba(0, 0, 0, 0.6)",
            display: "grid",
            placeItems: "center",
            flexShrink: 0,
          }}
        >
          {/* Corner Brackets */}
          <span style={{ position: "absolute", top: 7, left: 7, width: 10, height: 10, borderTop: "2px solid #34ebac", borderLeft: "2px solid #34ebac", borderTopLeftRadius: 3 }} />
          <span style={{ position: "absolute", top: 7, right: 7, width: 10, height: 10, borderTop: "2px solid #34ebac", borderRight: "2px solid #34ebac", borderTopRightRadius: 3 }} />
          <span style={{ position: "absolute", bottom: 7, left: 7, width: 10, height: 10, borderBottom: "2px solid #34ebac", borderLeft: "2px solid #34ebac", borderBottomLeftRadius: 3 }} />
          <span style={{ position: "absolute", bottom: 7, right: 7, width: 10, height: 10, borderBottom: "2px solid #34ebac", borderRight: "2px solid #34ebac", borderBottomRightRadius: 3 }} />

          <svg width="74" height="84" viewBox="0 0 74 84" fill="none">
            {/* Face Contour */}
            <path
              d="M37 8C53 8 63 19 63 36C63 55 51 74 37 74C23 74 11 55 11 36C11 19 21 8 37 8Z"
              stroke="#34ebac"
              strokeOpacity="0.45"
              strokeWidth="1.5"
              strokeDasharray="3 3"
            />
            {/* Mesh Triangulation Lines */}
            <path
              d="M25 32L37 22L49 32M25 32L37 44L49 32M25 32L25 50L37 58L49 50L49 32M37 44V58"
              stroke="#87fcd3"
              strokeOpacity="0.35"
              strokeWidth="1"
            />
            {/* Eyebrows */}
            <path d="M21 27C23.5 24.5 27.5 24.5 30 26.5" stroke="#34ebac" strokeWidth="1.8" strokeLinecap="round" />
            <path d="M44 26.5C46.5 24.5 50.5 24.5 53 27" stroke="#34ebac" strokeWidth="1.8" strokeLinecap="round" />
            {/* Eyes (Left open, Right wink) */}
            <circle cx="25.5" cy="33" r="2.5" fill="#34ebac" />
            <path d="M44 33C46 31 50 31 52 33" stroke="#34ebac" strokeWidth="2" strokeLinecap="round" />
            {/* Smile */}
            <path d="M26 51C29.5 57 44.5 57 48 51" stroke="#34ebac" strokeWidth="2.2" strokeLinecap="round" />
            {/* Landmark Nodes */}
            <circle cx="37" cy="22" r="2" fill="#87fcd3" />
            <circle cx="37" cy="44" r="2" fill="#87fcd3" />
            <circle cx="25" cy="50" r="1.8" fill="#87fcd3" />
            <circle cx="49" cy="50" r="1.8" fill="#87fcd3" />
            <circle cx="37" cy="58" r="2" fill="#34ebac" />
          </svg>
        </div>

        {/* Center: Neural Signal Connector */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "0.3rem",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "4px",
            }}
          >
            <span style={{ width: 6, height: 6, borderRadius: "50%", backgroundColor: "rgba(52, 235, 172, 0.35)" }} />
            <span style={{ width: 10, height: 2, borderRadius: 2, backgroundColor: "rgba(52, 235, 172, 0.6)" }} />
            <span style={{ width: 6, height: 6, borderRadius: "50%", backgroundColor: "#34ebac", boxShadow: "0 0 8px #34ebac" }} />
          </div>
          <span
            style={{
              fontFamily: "var(--font-jetbrains-mono), monospace",
              fontSize: "0.6rem",
              fontWeight: 600,
              letterSpacing: "0.1em",
              color: "#87fcd3",
              opacity: 0.85,
            }}
          >
            MAP
          </span>
        </div>

        {/* Right: Emoji Output Stack */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "0.5rem",
            alignItems: "center",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.45rem",
              padding: "0.4rem 0.7rem",
              borderRadius: "12px",
              backgroundColor: "rgba(255, 255, 255, 0.08)",
              border: "1px solid rgba(52, 235, 172, 0.35)",
              boxShadow: "0 8px 20px rgba(0, 0, 0, 0.35)",
            }}
          >
            <span style={{ fontSize: "1.45rem", lineHeight: 1 }}>😉</span>
            <span
              style={{
                fontFamily: "var(--font-jetbrains-mono), monospace",
                fontSize: "0.65rem",
                color: "#a7f3d0",
                fontWeight: 600,
              }}
            >
              WINK
            </span>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.4rem",
            }}
          >
            <span
              style={{
                width: "36px",
                height: "36px",
                borderRadius: "10px",
                backgroundColor: "rgba(255, 255, 255, 0.06)",
                border: "1px solid rgba(255, 255, 255, 0.12)",
                display: "grid",
                placeItems: "center",
                fontSize: "1.15rem",
              }}
            >
              😄
            </span>
            <span
              style={{
                width: "36px",
                height: "36px",
                borderRadius: "10px",
                backgroundColor: "rgba(255, 255, 255, 0.06)",
                border: "1px solid rgba(255, 255, 255, 0.12)",
                display: "grid",
                placeItems: "center",
                fontSize: "1.15rem",
              }}
            >
              😮
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}


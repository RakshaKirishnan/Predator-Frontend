"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Sparkles } from "lucide-react";
import { PlaygroundGame } from "../../types/playground.types";

interface PlaygroundGameCardProps {
  game: PlaygroundGame;
}

export function PlaygroundGameCard({ game }: PlaygroundGameCardProps) {
  const router = useRouter();
  return (
    <article className="playground-card">
      {/* Custom Visual Preview */}
      {game.illustration}

      {/* Card Body */}
      <div
        style={{
          padding: "1.25rem 1.5rem 1.4rem",
          display: "flex",
          flexDirection: "column",
          flex: 1,
          gap: "0.75rem",
        }}
      >
        {/* Title & Description */}
        <div style={{ display: "flex", flexDirection: "column", gap: "0.45rem", flex: 1 }}>
          <h2
            style={{
              margin: 0,
              fontSize: "1.15rem",
              fontWeight: 700,
              color: "#111827",
              fontFamily: "var(--font-inter), sans-serif",
              letterSpacing: "-0.01em",
            }}
          >
            {game.title}
          </h2>
          <p
            style={{
              margin: 0,
              fontSize: "0.875rem",
              lineHeight: 1.6,
              color: "#4b5563",
              fontFamily: "var(--font-inter), sans-serif",
            }}
          >
            {game.description}
          </p>
        </div>

        {/* Try Now Button */}
        <div style={{ paddingTop: "0.4rem" }}>
          <button
            type="button"
            className="playground-try-btn"
            onClick={() => router.push(game.href)}
          >
            <Sparkles style={{ width: "16px", height: "16px" }} />
            <span>{game.ctaLabel}</span>
          </button>
        </div>
      </div>
    </article>
  );
}


"use client";

import React from "react";
import { Sparkles } from "lucide-react";
import { PlaygroundGame } from "../../types/playground.types";
import { PlaygroundGameCard } from "./PlaygroundGameCard";
import { FaceToEmojiIllustration } from "./FaceToEmojiIllustration";
import { FlappyFaceIllustration } from "./flappy-face/FlappyFaceIllustration";

const PLAYGROUND_GAMES: PlaygroundGame[] = [
  {
    id: "face-to-emoji-translator",
    title: "Face-to-Emoji Translator",
    description:
      "Turn your facial expressions into emojis in real time. Smile, wink, raise your eyebrows, or open your mouth and watch Predator translate your expressions into fun emojis.",
    ctaLabel: "Try Now",
    href: "/playground/face-to-emoji",
    illustration: <FaceToEmojiIllustration />,
  },
  {
    id: "flappy-face",
    title: "Flappy Face",
    description:
      "Pilot a classic arcade flight using only your facial movements. Open your mouth to flap upward, close to glide, and thread through endless green pipes.",
    ctaLabel: "Try Now",
    href: "/playground/flappy-face",
    illustration: <FlappyFaceIllustration />,
  },
];

export function PlaygroundView() {
  return (
    <div className="playground-container">
      {/* Page Header */}
      <header
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "flex-start",
          justifyContent: "space-between",
          gap: "1rem",
          paddingBottom: "1.5rem",
          borderBottom: "1px solid #e5e7eb",
        }}
      >
        <div style={{ maxWidth: "640px" }}>
          <h1
            style={{
              margin: 0,
              fontSize: "1.5rem",
              fontWeight: 800,
              color: "#111827",
              fontFamily: "var(--font-archivo-black)",
            }}
          >
            AI Playground
          </h1>
          <p
            style={{
              margin: "0.35rem 0 0 0",
              color: "#6b7280",
              fontSize: "0.92rem",
              lineHeight: 1.55,
              fontFamily: "var(--font-inter), sans-serif",
            }}
          >
            Explore the possibilities of facial AI. Experiment, play, and
            discover what Predator can do.
          </p>
        </div>
      </header>

      {/* Responsive Game Discovery Grid */}
      <section aria-label="AI Playground Experiences" className="playground-cards-grid">
        {PLAYGROUND_GAMES.map((game) => (
          <PlaygroundGameCard key={game.id} game={game} />
        ))}
      </section>
    </div>
  );
}


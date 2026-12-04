"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { FlappyGameEngine } from "../lib/flappy-game-engine";
import { GameStatus } from "../types/flappy-game";

const BEST_SCORE_KEY = "predator_flappy_face_best_score";

export function useFlappyGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<FlappyGameEngine | null>(null);

  const [status, setStatus] = useState<GameStatus>("idle");
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState(0);
  const [isNewRecord, setIsNewRecord] = useState(false);

  const bestScoreRef = useRef(0);

  // Hydrate best score from localStorage
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(BEST_SCORE_KEY);
      const parsed = saved ? parseInt(saved, 10) : 0;
      if (!Number.isNaN(parsed) && parsed > 0) {
        bestScoreRef.current = parsed;
        setBestScore(parsed);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  // Initialize engine & 60fps requestAnimationFrame loop
  useEffect(() => {
    const engine = new FlappyGameEngine({
      onScoreChange: (nextScore) => {
        setScore(nextScore);
        if (nextScore > bestScoreRef.current) {
          bestScoreRef.current = nextScore;
          setBestScore(nextScore);
          setIsNewRecord(true);
          try {
            window.localStorage.setItem(BEST_SCORE_KEY, String(nextScore));
          } catch {
            // Ignore storage errors
          }
        }
      },
      onStatusChange: (nextStatus) => {
        setStatus(nextStatus);
      },
    });
    engineRef.current = engine;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let cssWidth = canvas.clientWidth || 960;
    let cssHeight = canvas.clientHeight || 600;

    const syncCanvasSize = () => {
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      cssWidth = Math.max(1, rect.width);
      cssHeight = Math.max(1, rect.height);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = Math.round(cssWidth * dpr);
      const targetH = Math.round(cssHeight * dpr);

      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      engine.setViewportSize(cssWidth, cssHeight);
    };

    syncCanvasSize();
    const resizeObserver = new ResizeObserver(syncCanvasSize);
    resizeObserver.observe(canvas);

    let rafId: number;
    let lastTime = performance.now();

    const loop = (now: number) => {
      const dt = (now - lastTime) / 1000;
      lastTime = now;

      engine.update(dt);
      engine.render(ctx, cssWidth, cssHeight);

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      engineRef.current = null;
    };
  }, []);

  const startGame = useCallback(() => {
    setIsNewRecord(false);
    engineRef.current?.start();
  }, []);

  const restartGame = useCallback(() => {
    setIsNewRecord(false);
    engineRef.current?.restart();
  }, []);

  const triggerFlap = useCallback(() => {
    engineRef.current?.flap();
  }, []);

  const setMouthLevel = useCallback((level: number) => {
    engineRef.current?.setMouthLevel(level);
  }, []);

  return {
    canvasRef,
    status,
    score,
    bestScore,
    isNewRecord,
    startGame,
    restartGame,
    triggerFlap,
    setMouthLevel,
  };
}


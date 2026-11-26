"use client";

import React, { useEffect, useRef, useState } from "react";

export interface InteractiveGridProps extends React.SVGProps<SVGSVGElement> {
  /** Side of a cell, in pixels. */
  cellSize?: number;
  /** Hovered cell fill color (defaults to Predator light green). */
  hoverColor?: string;
  /** Grid line stroke color. */
  strokeColor?: string;
}

/**
 * Interactive SVG grid whose cells light up under the pointer in light green
 * and fade out smoothly behind it, while keeping foreground content clickable.
 */
export function InteractiveGrid({
  cellSize = 44,
  hoverColor = "#34ebac",
  strokeColor = "rgba(0, 150, 105, 0.14)",
  style,
  ...props
}: InteractiveGridProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [size, setSize] = useState({ columns: 0, rows: 0 });
  const [active, setActive] = useState<number | null>(null);

  useEffect(() => {
    const svg = svgRef.current;
    const parent = svg?.parentElement;
    if (!svg || !parent) return;

    const updateSize = () => {
      const { width, height } = svg.getBoundingClientRect();
      setSize({
        columns: Math.ceil(width / cellSize),
        rows: Math.ceil(height / cellSize),
      });
    };

    updateSize();
    const resizeObserver = new ResizeObserver(updateSize);
    resizeObserver.observe(svg);

    function onPointerMove(event: PointerEvent) {
      if (!svg) return;
      const bounds = svg.getBoundingClientRect();
      const column = Math.floor((event.clientX - bounds.left) / cellSize);
      const row = Math.floor((event.clientY - bounds.top) / cellSize);
      const columns = Math.ceil(bounds.width / cellSize);
      setActive(
        column >= 0 && row >= 0 && column < columns
          ? row * columns + column
          : null
      );
    }

    function onPointerLeave() {
      setActive(null);
    }

    parent.addEventListener("pointermove", onPointerMove);
    parent.addEventListener("pointerleave", onPointerLeave);
    return () => {
      resizeObserver.disconnect();
      parent.removeEventListener("pointermove", onPointerMove);
      parent.removeEventListener("pointerleave", onPointerLeave);
    };
  }, [cellSize]);

  const totalCells = size.columns * size.rows;

  return (
    <svg
      ref={svgRef}
      data-slot="interactive-grid"
      aria-hidden="true"
      style={{
        pointerEvents: "none",
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        zIndex: 0,
        maskImage:
          "radial-gradient(680px circle at 50% 45%, rgba(0,0,0,1) 25%, rgba(0,0,0,0.35) 70%, transparent 100%)",
        WebkitMaskImage:
          "radial-gradient(680px circle at 50% 45%, rgba(0,0,0,1) 25%, rgba(0,0,0,0.35) 70%, transparent 100%)",
        ...style,
      }}
      {...props}
    >
      {Array.from({ length: totalCells }, (_, index) => {
        const isActive = index === active;
        return (
          <rect
            key={index}
            x={(index % size.columns) * cellSize}
            y={Math.floor(index / size.columns) * cellSize}
            width={cellSize}
            height={cellSize}
            fill={hoverColor}
            stroke={strokeColor}
            strokeWidth={1}
            style={{
              fillOpacity: isActive ? 0.28 : 0,
              transitionProperty: "fill-opacity",
              transitionTimingFunction: "cubic-bezier(0, 0, 0.2, 1)",
              transitionDuration: isActive ? "0ms" : "900ms",
            }}
          />
        );
      })}
    </svg>
  );
}

export default InteractiveGrid;


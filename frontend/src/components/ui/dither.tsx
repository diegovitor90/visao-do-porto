"use client";

import { useEffect, useRef } from "react";

const BAYER = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

/** Fundo pontilhado em pixels (skill §4.2): dithering Bayer 4x4 sobre ruído suave. */
export function Dither({ cell = 3, seed = 1.3, color = "#fff", className }: { cell?: number; seed?: number; color?: string; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const draw = () => {
      const dpr = window.devicePixelRatio || 1;
      const w = cv.clientWidth;
      const h = cv.clientHeight;
      cv.width = w * dpr;
      cv.height = h * dpr;
      const ctx = cv.getContext("2d");
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = color;
      const n = (x: number, y: number) =>
        0.5 + 0.5 * Math.sin(x * 0.011 + seed) * Math.cos(y * 0.017 - seed) + 0.28 * Math.sin((x + y) * 0.006 + seed * 2);
      for (let y = 0; y < h; y += cell) {
        for (let x = 0; x < w; x += cell) {
          const v = Math.min(1, Math.max(0, n(x, y)));
          const t = (BAYER[(y / cell) % 4][(x / cell) % 4] + 0.5) / 16;
          if (v * 0.75 > t) ctx.fillRect(x, y, cell, cell);
        }
      }
    };
    draw();
    const ro = new ResizeObserver(draw);
    ro.observe(cv);
    return () => ro.disconnect();
  }, [cell, seed, color]);

  return <canvas ref={ref} aria-hidden className={className} style={{ width: "100%", height: "100%" }} />;
}

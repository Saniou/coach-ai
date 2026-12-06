'use client';
import { useEffect, useRef } from "react";

// Drifting points linked when closer than RADIUS. Performance:
// - point count scales with screen area (300 on a 1080p desktop, ~50 on a phone)
// - neighbours via a spatial grid; all links/dots drawn in one path each
// - movement is time-based, so it looks the same at 30, 60 or 120 fps; small
//   screens are capped at ~30 fps to save battery
// - mobile address-bar show/hide (height-only resize) keeps the points instead of
//   re-randomising them; resizes are debounced
// - paused while the tab is hidden; prefers-reduced-motion draws one static frame
const MAX_POINTS = 300;
const MIN_POINTS = 40;
const AREA_PER_POINT = 6900; // px² — 1920×1080 / 300
const RADIUS = 100;
const SPEED = 0.1; // px per 16.7ms frame

const countFor = (w, h) => Math.round(Math.min(MAX_POINTS, Math.max(MIN_POINTS, (w * h) / AREA_PER_POINT)));

const MoleculeCanvas = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let points = [];
    let frame = 0;
    let last = 0;
    let minFrameMs = 0;
    let resizeTimer = 0;

    const spawn = (n, w, h) =>
      Array.from({ length: n }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * SPEED,
        vy: (Math.random() - 0.5) * SPEED,
      }));

    const resize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const widthChanged = w !== canvas.width;
      canvas.width = w;
      canvas.height = h;
      minFrameMs = w < 768 ? 33 : 0; // ~30 fps on phones
      const n = countFor(w, h);
      if (widthChanged || !points.length) {
        points = spawn(n, w, h); // new layout (first run, rotation, window resize)
      } else {
        // height-only change (mobile URL bar): keep points, just fit them in
        for (const p of points) p.y = Math.min(p.y, h);
        if (n > points.length) points.push(...spawn(n - points.length, w, h));
        else points.length = n;
      }
    };

    const draw = () => {
      const { width, height } = canvas;
      ctx.clearRect(0, 0, width, height);

      const cols = Math.ceil(width / RADIUS) + 1;
      const grid = new Map();
      points.forEach((p, i) => {
        p.i = i;
        const key = Math.floor(p.y / RADIUS) * cols + Math.floor(p.x / RADIUS);
        (grid.get(key) ?? grid.set(key, []).get(key)).push(p);
      });

      ctx.beginPath();
      for (const p of points) {
        const cx = Math.floor(p.x / RADIUS);
        const cy = Math.floor(p.y / RADIUS);
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            const cell = grid.get((cy + dy) * cols + cx + dx);
            if (!cell) continue;
            for (const q of cell) {
              if (q.i <= p.i) continue; // each pair once
              const ddx = p.x - q.x;
              const ddy = p.y - q.y;
              if (ddx * ddx + ddy * ddy < RADIUS * RADIUS) {
                ctx.moveTo(p.x, p.y);
                ctx.lineTo(q.x, q.y);
              }
            }
          }
        }
      }
      ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
      ctx.stroke();

      ctx.beginPath();
      for (const p of points) {
        ctx.moveTo(p.x + 2, p.y);
        ctx.arc(p.x, p.y, 2, 0, Math.PI * 2);
      }
      ctx.fillStyle = "rgba(255, 255, 255, 0.04)";
      ctx.fill();
    };

    const step = (now) => {
      frame = requestAnimationFrame(step);
      const elapsed = now - last;
      if (elapsed < minFrameMs) return;
      const k = Math.min(elapsed, 100) / 16.7; // clamp after tab switches / long frames
      last = now;
      const { width, height } = canvas;
      for (const p of points) {
        p.x += p.vx * k;
        p.y += p.vy * k;
        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;
      }
      draw();
    };

    const start = () => {
      cancelAnimationFrame(frame);
      if (reduceMotion) return draw();
      last = performance.now();
      frame = requestAnimationFrame(step);
    };
    const onVisibility = () => (document.hidden ? cancelAnimationFrame(frame) : start());
    const onResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        resize();
        if (reduceMotion) draw();
      }, 150);
    };

    resize();
    start();

    window.addEventListener("resize", onResize, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(resizeTimer);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden style={{ display: "block" }} />;
};

export default MoleculeCanvas;

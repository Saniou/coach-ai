'use client';
import { useEffect, useRef } from "react";

// Same look as before (300 drifting points, links under 100px), but:
// - neighbours via a spatial grid instead of checking all ~45k pairs per frame
// - all links/dots drawn in one path each (2 stroke/fill calls, not thousands)
// - animation loop is cancelled on unmount and paused while the tab is hidden
// - honours prefers-reduced-motion (draws one static frame)
const NUM_POINTS = 300;
const RADIUS = 100;
const SPEED = 0.1;

const MoleculeCanvas = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let points = [];
    let frame = 0;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      points = Array.from({ length: NUM_POINTS }, (_, i) => ({
        i,
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * SPEED,
        vy: (Math.random() - 0.5) * SPEED,
      }));
    };

    const draw = () => {
      const { width, height } = canvas;
      ctx.clearRect(0, 0, width, height);

      // bucket points into RADIUS-sized cells
      const cols = Math.ceil(width / RADIUS) + 1;
      const grid = new Map();
      for (const p of points) {
        const key = Math.floor(p.y / RADIUS) * cols + Math.floor(p.x / RADIUS);
        (grid.get(key) ?? grid.set(key, []).get(key)).push(p);
      }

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

    const step = () => {
      for (const p of points) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;
      }
      draw();
      frame = requestAnimationFrame(step);
    };

    const start = () => {
      cancelAnimationFrame(frame);
      if (reduceMotion) draw();
      else frame = requestAnimationFrame(step);
    };
    const onVisibility = () => (document.hidden ? cancelAnimationFrame(frame) : start());
    const onResize = () => {
      resize();
      start();
    };

    resize();
    start();

    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden style={{ display: "block" }} />;
};

export default MoleculeCanvas;

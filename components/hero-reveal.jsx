"use client";

import { useEffect, useId, useRef } from "react";
import Image from "next/image";

// Monochrome banner; on hover the original colour bleeds through around the
// cursor like ink in water. The reveal is an SVG mask made of a short trail of
// circles that lag behind the pointer; a turbulence displacement filter turns
// their soft edges into a liquid, slowly flowing shape. No dependencies.
const SRC = "/hero.jpg";
const W = 2400; // viewBox = image size (2:1); container is aspect-[2/1] so mapping is linear
const H = 1200;
const RADIUS = 230; // in image pixels
const TRAIL = 5;

export default function HeroReveal({ alt }) {
  const id = useId().replace(/:/g, "");
  const boxRef = useRef(null);
  const circlesRef = useRef([]);
  const state = useRef({
    target: { x: W / 2, y: H / 2 },
    points: Array.from({ length: TRAIL }, () => ({ x: W / 2, y: H / 2 })),
    radius: 0,
    hovering: false,
    frame: 0,
    reduced: false,
  });

  useEffect(() => {
    const s = state.current;
    s.reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    return () => cancelAnimationFrame(s.frame);
  }, []);

  const tick = () => {
    const s = state.current;
    const follow = s.reduced ? 1 : 0.18;
    // head follows the cursor, each trailing point follows the one before it
    s.points.forEach((p, i) => {
      const lead = i === 0 ? s.target : s.points[i - 1];
      const k = i === 0 ? follow : follow * 0.9;
      p.x += (lead.x - p.x) * k;
      p.y += (lead.y - p.y) * k;
    });
    // off while the banner is still 3D-tilted (HeroTilt adds `scrolled` when flat)
    const tilt = boxRef.current?.closest(".hero-image");
    const flat = !tilt || tilt.classList.contains("scrolled");
    s.radius += ((s.hovering && flat ? RADIUS : 0) - s.radius) * (s.reduced ? 1 : 0.08);

    circlesRef.current.forEach((c, i) => {
      if (!c) return;
      c.setAttribute("cx", s.points[i].x);
      c.setAttribute("cy", s.points[i].y);
      c.setAttribute("r", Math.max(0, s.radius * (1 - i * 0.14)));
    });

    // keep animating while visible or still easing out; then stop (no idle loop)
    if (s.hovering || s.radius > 0.5) s.frame = requestAnimationFrame(tick);
    else s.frame = 0;
  };

  const start = () => {
    if (!state.current.frame) state.current.frame = requestAnimationFrame(tick);
  };

  const onMove = (e) => {
    const rect = boxRef.current.getBoundingClientRect();
    const s = state.current;
    s.target = {
      x: ((e.clientX - rect.left) / rect.width) * W,
      y: ((e.clientY - rect.top) / rect.height) * H,
    };
    if (!s.hovering) {
      // appear where the pointer enters instead of sliding in from the centre
      s.points.forEach((p) => Object.assign(p, s.target));
      s.hovering = true;
    }
    start();
  };

  const onLeave = () => {
    state.current.hovering = false;
    start();
  };

  return (
    <div
      ref={boxRef}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      onDragStart={(e) => e.preventDefault()}
      className="relative aspect-[2/1] w-full cursor-crosshair select-none overflow-hidden bg-black"
    >
      <Image
        src={SRC}
        alt={alt}
        fill
        priority
        draggable={false}
        sizes="(max-width: 1280px) 100vw, 1280px"
        className="object-cover [filter:grayscale(1)_contrast(1.15)_brightness(0.7)]"
      />

      <svg
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="xMidYMid slice"
        className="pointer-events-none absolute inset-0 h-full w-full"
        aria-hidden
      >
        <defs>
          <filter id={`water-${id}`} x="-50%" y="-50%" width="200%" height="200%">
            <feTurbulence type="fractalNoise" baseFrequency="0.009" numOctaves="2" seed="7" result="noise">
              {/* slow drift of the noise = the edge keeps flowing like water */}
              <animate attributeName="baseFrequency" dur="9s" values="0.009;0.014;0.009" repeatCount="indefinite" />
            </feTurbulence>
            <feGaussianBlur in="SourceGraphic" stdDeviation="28" result="soft" />
            <feDisplacementMap in="soft" in2="noise" scale="140" xChannelSelector="R" yChannelSelector="G" />
          </filter>
          <mask id={`reveal-${id}`} maskUnits="userSpaceOnUse" x="0" y="0" width={W} height={H}>
            <g filter={`url(#water-${id})`}>
              {Array.from({ length: TRAIL }, (_, i) => (
                <circle key={i} ref={(el) => (circlesRef.current[i] = el)} r="0" fill="#fff" />
              ))}
            </g>
          </mask>
        </defs>
        <image href={SRC} width={W} height={H} mask={`url(#reveal-${id})`} />
      </svg>

      {/* fade into the page at the bottom */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/4 bg-gradient-to-t from-background/80 to-transparent" />
    </div>
  );
}

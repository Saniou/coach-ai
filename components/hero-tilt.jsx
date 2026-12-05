"use client";

import { useEffect, useRef } from "react";

// 3D tilt that flattens after the first 100px of scroll. While tilted the
// colour reveal in HeroReveal stays off (it checks for the `scrolled` class).
export default function HeroTilt({ children }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    const onScroll = () => el.classList.toggle("scrolled", window.scrollY > 100);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="hero-image-wrapper">
      <div ref={ref} className="hero-image">
        {children}
      </div>
    </div>
  );
}

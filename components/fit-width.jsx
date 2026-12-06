"use client";

import { useLayoutEffect, useRef, useState } from "react";

// Shrinks fixed-width content (an A4 page, 794px) to the available width on
// small screens instead of scrolling sideways. Never scales up.
export default function FitWidth({ width, children, className }) {
  const outer = useRef(null);
  const inner = useRef(null);
  const [box, setBox] = useState({ scale: 1, height: undefined });

  useLayoutEffect(() => {
    const measure = () => {
      const scale = Math.min(1, outer.current.clientWidth / width);
      setBox({ scale, height: inner.current.offsetHeight * scale });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(outer.current);
    ro.observe(inner.current); // content height changes while typing
    return () => ro.disconnect();
  }, [width]);

  return (
    <div ref={outer} className={className} style={{ height: box.height }}>
      <div
        ref={inner}
        style={{ width, transform: box.scale < 1 ? `scale(${box.scale})` : undefined, transformOrigin: "top left" }}
        className={box.scale < 1 ? undefined : "mx-auto"}
      >
        {children}
      </div>
    </div>
  );
}

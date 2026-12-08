"use client";

import { useEffect, useRef, useState } from "react";

/** Chiffre qui défile de 0 jusqu'à la valeur. */
export default function CountUp({ value, duration = 1600 }: { value: number; duration?: number }) {
  const [n, setN] = useState(0);
  const raf = useRef<number>();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setN(value);
      return;
    }
    const start = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / duration);
      const eased = 1 - Math.pow(1 - p, 4);
      setN(Math.round(value * eased));
      if (p < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => {
      if (raf.current) cancelAnimationFrame(raf.current);
    };
  }, [value, duration]);

  return <span className="tabular-nums">{n}</span>;
}

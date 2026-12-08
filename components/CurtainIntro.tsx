"use client";

import { useEffect, useState } from "react";

/**
 * Entrée façon salon royal :
 * 1. le noir s'éclaire sur un rideau de velours noir fermé ;
 * 2. l'emblème doré apparaît avec un reflet de lumière ;
 * 3. les deux pans se retirent vers les côtés en se plissant (le bas du tissu suit avec un léger retard) ;
 * 4. on entre dans le site.
 * Une fois par session ; un clic permet de passer.
 */

const STRIPS = 14;
const DURATION = 4600;

/* ---------- un pan de rideau découpé en bandes qui se replient ---------- */
function Panel({ side }: { side: "left" | "right" }) {
  return (
    <div className={side === "left" ? "curtain-panel curtain-left" : "curtain-panel curtain-right"}>
      <div className="curtain-sway">
        {Array.from({ length: STRIPS }).map((_, k) => (
          <div
            key={k}
            className="curtain-strip"
            style={
              {
                left: `${(k / STRIPS) * 100}%`,
                width: `calc(${100 / STRIPS}% + 2px)`,
                backgroundPosition: `${(k / (STRIPS - 1)) * 100}% 0`,
                "--tx": `${k * (0.2 - 1) * 100}%`,
                "--d": `${(STRIPS - 1 - k) * 22}ms`,
              } as React.CSSProperties
            }
          />
        ))}
        <div className="curtain-edge" />
      </div>
    </div>
  );
}

/* poussières bordeaux dans la lumière */
const DUST = Array.from({ length: 9 }).map((_, i) => ({
  left: 8 + ((i * 37.7) % 84),
  top: 20 + ((i * 53.3) % 70),
  size: 1.5 + (i % 4) * 0.8,
  delay: (i % 9) * 0.35,
  dur: 3 + (i % 5) * 0.6,
}));

export default function CurtainIntro() {
  const [done, setDone] = useState(false);

  useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem("ll-curtain") === "1";
      sessionStorage.setItem("ll-curtain", "1");
    } catch {}
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (seen || reduce) {
      setDone(true);
      return;
    }
    const root = document.documentElement;
    const prev = root.style.overflow;
    root.style.overflow = "hidden";
    const t = window.setTimeout(() => {
      root.style.overflow = prev;
      setDone(true);
    }, DURATION);
    return () => {
      window.clearTimeout(t);
      root.style.overflow = prev;
    };
  }, []);

  if (done) return null;

  const skip = () => {
    document.documentElement.style.overflow = "";
    setDone(true);
  };

  return (
    <div className="curtain-root fixed inset-0 z-[200] overflow-hidden" onClick={skip} aria-hidden="true">
      <Panel side="left" />
      <Panel side="right" />

      {/* lumière du lustre et poussières bordeaux */}
      <div className="curtain-light pointer-events-none absolute inset-0" />
      <div className="curtain-dust pointer-events-none absolute inset-0">
        {DUST.map((d, i) => (
          <span
            key={i}
            style={{
              left: `${d.left}%`,
              top: `${d.top}%`,
              width: d.size,
              height: d.size,
              animationDelay: `${d.delay}s`,
              animationDuration: `${d.dur}s`,
            }}
          />
        ))}
      </div>

      {/* emblème beige clair */}
      <div className="curtain-emblem pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
        <div className="curtain-logo h-32 w-32 md:h-44 md:w-44" />
        <div className="mt-5 flex items-center gap-4">
          <span className="curtain-line h-px w-14 bg-gradient-to-r from-transparent to-[#E9DCCB] md:w-20" />
          <span className="font-book text-[10px] uppercase tracking-[0.45em] text-[#EFE4D4] md:text-xs">Droit des affaires</span>
          <span className="curtain-line h-px w-14 bg-gradient-to-l from-transparent to-[#E9DCCB] md:w-20" />
        </div>
      </div>

      {/* voile noir de départ */}
      <div className="curtain-dark pointer-events-none absolute inset-0 bg-black" />
    </div>
  );
}

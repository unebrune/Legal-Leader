"use client";

import { useEffect, useState } from "react";

/**
 * Entrée façon salon royal :
 * 1. le noir s'éclaire sur un rideau de velours fermé, sous un lustre ;
 * 2. l'emblème doré apparaît avec un reflet de lumière ;
 * 3. les deux pans se retirent vers les côtés en se plissant (le bas du tissu suit avec un léger retard) ;
 * 4. la cantonnière remonte et l'on entre dans le site.
 * Une fois par session ; un clic permet de passer.
 */

const STRIPS = 14;
const DURATION = 4600;

/* ---------- cantonnière en papier peint bordeaux (entièrement visible, jamais coupée) ---------- */
function Valance({ swags, vw, className }: { swags: number; vw: number; className: string }) {
  const TOP = 34;
  const SAG = 92;
  const H = 214;
  const w = vw / swags;
  const pt = (i: number, t: number) => {
    const x0 = w * i;
    const cx = x0 + w / 2;
    const x1 = x0 + w;
    return {
      x: (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * cx + t * t * x1,
      y: (1 - t) * (1 - t) * TOP + 2 * (1 - t) * t * (TOP + SAG * 2) + t * t * TOP,
    };
  };
  const id = `v${swags}`;
  return (
    <svg className={className} viewBox={`0 0 ${vw} ${H}`} xmlns="http://www.w3.org/2000/svg">
      <defs>
        <pattern id={`${id}-wall`} patternUnits="userSpaceOnUse" width="592" height="632">
          <image href="/papier-peint-bordeaux-v2.jpg" width="592" height="632" />
        </pattern>
        <linearGradient id={`${id}-vel`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#12020a" stopOpacity="0.75" />
          <stop offset="0.35" stopColor="#12020a" stopOpacity="0.05" />
          <stop offset="0.65" stopColor="#ffffff" stopOpacity="0.06" />
          <stop offset="0.88" stopColor="#12020a" stopOpacity="0.35" />
          <stop offset="1" stopColor="#12020a" stopOpacity="0.7" />
        </linearGradient>
        <linearGradient id={`${id}-gold`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fbe3a0" />
          <stop offset="0.4" stopColor="#c99a45" />
          <stop offset="0.75" stopColor="#8a5f1c" />
          <stop offset="1" stopColor="#e9c776" />
        </linearGradient>
        <linearGradient id={`${id}-rod`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#120a05" />
          <stop offset="0.55" stopColor="#2e1c0e" />
          <stop offset="1" stopColor="#090503" />
        </linearGradient>
        <radialGradient id={`${id}-ros`} cx="0.38" cy="0.32" r="0.75">
          <stop offset="0" stopColor="#fff1c4" />
          <stop offset="0.45" stopColor="#d4a24a" />
          <stop offset="1" stopColor="#5e3d0e" />
        </radialGradient>
      </defs>

      {Array.from({ length: swags }).map((_, i) => {
        const x0 = w * i;
        const x1 = x0 + w;
        const cx = x0 + w / 2;
        return (
          <g key={i}>
            <path d={`M${x0} ${TOP - 6} L${x1} ${TOP - 6} L${x1} ${TOP} Q${cx} ${TOP + SAG * 2} ${x0} ${TOP} Z`} fill={`url(#${id}-wall)`} />
            <path d={`M${x0} ${TOP - 6} L${x1} ${TOP - 6} L${x1} ${TOP} Q${cx} ${TOP + SAG * 2} ${x0} ${TOP} Z`} fill={`url(#${id}-vel)`} />
            {[0.3, 0.48, 0.64, 0.8, 0.92].map((r, k) => (
              <path
                key={k}
                d={`M${x0 + 10} ${TOP + 1} Q${cx} ${TOP + SAG * 2 * r} ${x1 - 10} ${TOP + 1}`}
                fill="none"
                stroke={k % 2 ? "rgba(0,0,0,0.28)" : "rgba(255,200,210,0.08)"}
                strokeWidth={k % 2 ? 6 : 3}
              />
            ))}
            <path d={`M${x0} ${TOP} Q${cx} ${TOP + SAG * 2} ${x1} ${TOP}`} fill="none" stroke={`url(#${id}-gold)`} strokeWidth="5" />
            <path d={`M${x0} ${TOP + 3} Q${cx} ${TOP + SAG * 2 + 3} ${x1} ${TOP + 3}`} fill="none" stroke="#fbe3a0" strokeOpacity="0.35" strokeWidth="1" strokeDasharray="2 5" />
          </g>
        );
      })}

      <rect x="0" y="0" width={vw} height={TOP - 4} fill={`url(#${id}-rod)`} />
      <rect x="0" y={TOP - 7} width={vw} height="4" fill={`url(#${id}-gold)`} />
      <rect x="0" y={TOP - 13} width={vw} height="1.2" fill="#fbe3a0" opacity="0.35" />

      {Array.from({ length: swags + 1 }).map((_, i) => {
        const x = w * i;
        return (
          <g key={i}>
            <circle cx={x} cy={TOP} r="15" fill={`url(#${id}-ros)`} stroke="#5e3d0e" strokeWidth="1.2" />
            <circle cx={x} cy={TOP} r="7.5" fill="none" stroke="#fff1c4" strokeOpacity="0.7" strokeWidth="1.2" />
            <circle cx={x} cy={TOP} r="2.6" fill="#fff1c4" opacity="0.8" />
          </g>
        );
      })}
    </svg>
  );
}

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
const DUST = Array.from({ length: 26 }).map((_, i) => ({
  left: (i * 37.7) % 100,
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

      {/* cantonnière */}
      <div className="curtain-valance absolute inset-x-0 top-0">
        <Valance swags={5} vw={1600} className="hidden h-auto w-full md:block" />
        <Valance swags={3} vw={960} className="block h-auto w-full md:hidden" />
      </div>

      {/* voile noir de départ */}
      <div className="curtain-dark pointer-events-none absolute inset-0 bg-black" />
    </div>
  );
}

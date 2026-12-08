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

/* ---------- cantonnière bordeaux (entièrement visible, jamais coupée) ---------- */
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
  let fringe = "";
  for (let i = 0; i < swags; i++)
    for (let k = 1; k < 56; k++) {
      const { x, y } = pt(i, k / 56);
      fringe += `M${x.toFixed(1)} ${y.toFixed(1)}v${14 + (k % 3) * 2}`;
    }
  const id = `v${swags}`;
  return (
    <svg className={className} viewBox={`0 0 ${vw} ${H}`} xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id={`${id}-vel`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1e040a" />
          <stop offset="0.3" stopColor="#5e1022" />
          <stop offset="0.62" stopColor="#7a1a2e" />
          <stop offset="0.85" stopColor="#400A16" />
          <stop offset="1" stopColor="#1a0308" />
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
            <path d={`M${x0} ${TOP - 6} L${x1} ${TOP - 6} L${x1} ${TOP} Q${cx} ${TOP + SAG * 2} ${x0} ${TOP} Z`} fill={`url(#${id}-vel)`} />
            {[0.3, 0.48, 0.64, 0.8, 0.92].map((r, k) => (
              <path
                key={k}
                d={`M${x0 + 10} ${TOP + 1} Q${cx} ${TOP + SAG * 2 * r} ${x1 - 10} ${TOP + 1}`}
                fill="none"
                stroke={k % 2 ? "rgba(0,0,0,0.42)" : "rgba(255,160,175,0.14)"}
                strokeWidth={k % 2 ? 6 : 3}
              />
            ))}
            <path d={`M${x0} ${TOP} Q${cx} ${TOP + SAG * 2} ${x1} ${TOP}`} fill="none" stroke={`url(#${id}-gold)`} strokeWidth="5" />
            <path d={`M${x0} ${TOP + 3} Q${cx} ${TOP + SAG * 2 + 3} ${x1} ${TOP + 3}`} fill="none" stroke="#fbe3a0" strokeOpacity="0.35" strokeWidth="1" strokeDasharray="2 5" />
          </g>
        );
      })}

      <path d={fringe} stroke={`url(#${id}-gold)`} strokeWidth="2" strokeLinecap="round" />

      <rect x="0" y="0" width={vw} height={TOP - 4} fill={`url(#${id}-rod)`} />
      <rect x="0" y={TOP - 7} width={vw} height="4" fill={`url(#${id}-gold)`} />
      <rect x="0" y={TOP - 13} width={vw} height="1.2" fill="#fbe3a0" opacity="0.35" />

      {Array.from({ length: swags + 1 }).map((_, i) => {
        const x = w * i;
        return (
          <g key={i}>
            <path d={`M${x} ${TOP + 8} C${x - 5} ${TOP + 40} ${x + 4} ${TOP + 64} ${x} ${TOP + 86}`} stroke={`url(#${id}-gold)`} strokeWidth="2.5" fill="none" />
            <circle cx={x} cy={TOP + 92} r="7" fill={`url(#${id}-ros)`} />
            <path d={`M${x - 6} ${TOP + 97} Q${x - 15} ${TOP + 140} ${x - 16} ${TOP + 160} L${x + 16} ${TOP + 160} Q${x + 15} ${TOP + 140} ${x + 6} ${TOP + 97} Z`} fill={`url(#${id}-gold)`} />
            {[-11, -5.5, 0, 5.5, 11].map((d) => (
              <path key={d} d={`M${x + d * 0.5} ${TOP + 101} L${x + d * 1.35} ${TOP + 158}`} stroke="rgba(80,50,10,0.55)" strokeWidth="0.9" />
            ))}
            <rect x={x - 16} y={TOP + 156} width="32" height="3" rx="1.5" fill="#6e4a14" opacity="0.7" />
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

/* poussières dorées dans la lumière */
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

      {/* lumière du lustre et poussières dorées */}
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

      {/* emblème doré */}
      <div className="curtain-emblem pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
        <div className="curtain-logo h-32 w-32 md:h-44 md:w-44" />
        <div className="mt-5 flex items-center gap-4">
          <span className="curtain-line h-px w-14 bg-gradient-to-r from-transparent to-[#d9b46a] md:w-20" />
          <span className="font-book text-[10px] uppercase tracking-[0.45em] text-[#e8c987] md:text-xs">Droit des affaires</span>
          <span className="curtain-line h-px w-14 bg-gradient-to-l from-transparent to-[#d9b46a] md:w-20" />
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

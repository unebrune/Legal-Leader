"use client";

import { useEffect, useState } from "react";

/**
 * Rideau d'ouverture façon salon royal : velours noir, cantonnière bordeaux
 * à franges dorées. Il s'ouvre une fois par session, puis disparaît.
 */
const SWAGS = 4;
const VW = 1600;
const TOP = 46;
const SAG = 168;

function swagPoint(i: number, t: number) {
  const x0 = (VW / SWAGS) * i;
  const x1 = x0 + VW / SWAGS;
  const cx = (x0 + x1) / 2;
  const x = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * cx + t * t * x1;
  const y = (1 - t) * (1 - t) * TOP + 2 * (1 - t) * t * (TOP + SAG * 2) + t * t * TOP;
  return { x, y };
}

const fringe: string[] = [];
for (let i = 0; i < SWAGS; i++) {
  for (let k = 1; k < 64; k++) {
    const { x, y } = swagPoint(i, k / 64);
    const len = 20 + (k % 3) * 3;
    fringe.push(`M${x.toFixed(1)} ${y.toFixed(1)}v${len}`);
  }
}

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
    }, 4000);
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
      {/* panneaux de velours noir */}
      <div className="curtain-panel curtain-left" />
      <div className="curtain-panel curtain-right" />

      {/* lumière chaude du lustre */}
      <div className="curtain-glow pointer-events-none absolute inset-0" />

      {/* emblème central */}
      <div className="curtain-emblem pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
        <img src="/mon-logo.png" alt="" className="h-28 w-28 object-contain drop-shadow-[0_0_24px_rgba(217,180,106,0.45)] md:h-36 md:w-36" />
        <div className="mt-5 flex items-center gap-3 text-[#d9b46a]/80">
          <span className="h-px w-10 bg-current" />
          <span className="font-book text-[10px] uppercase tracking-[0.4em]">Droit des affaires</span>
          <span className="h-px w-10 bg-current" />
        </div>
      </div>

      {/* cantonnière bordeaux à franges dorées */}
      <svg
        className="curtain-valance absolute inset-x-0 top-0 h-[clamp(130px,24vh,240px)] w-full"
        viewBox={`0 0 ${VW} 290`}
        preserveAspectRatio="xMidYMin slice"
      >
        <defs>
          <linearGradient id="cv-velvet" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#2a050d" />
            <stop offset="0.35" stopColor="#6a1426" />
            <stop offset="0.7" stopColor="#400A16" />
            <stop offset="1" stopColor="#1e040a" />
          </linearGradient>
          <linearGradient id="cv-gold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#f3d68e" />
            <stop offset="0.45" stopColor="#b8872f" />
            <stop offset="1" stopColor="#7a5418" />
          </linearGradient>
          <linearGradient id="cv-rod" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#1a0f08" />
            <stop offset="0.5" stopColor="#3a2412" />
            <stop offset="1" stopColor="#0e0704" />
          </linearGradient>
          <radialGradient id="cv-rosette" cx="0.4" cy="0.35" r="0.7">
            <stop offset="0" stopColor="#fbe7a8" />
            <stop offset="0.5" stopColor="#c9963c" />
            <stop offset="1" stopColor="#6e4a14" />
          </radialGradient>
        </defs>

        {Array.from({ length: SWAGS }).map((_, i) => {
          const x0 = (VW / SWAGS) * i;
          const x1 = x0 + VW / SWAGS;
          const cx = (x0 + x1) / 2;
          return (
            <g key={i}>
              <path d={`M${x0} ${TOP - 10} L${x1} ${TOP - 10} L${x1} ${TOP} Q${cx} ${TOP + SAG * 2} ${x0} ${TOP} Z`} fill="url(#cv-velvet)" />
              {/* plis du drapé */}
              {[0.28, 0.5, 0.7, 0.86].map((r, k) => (
                <path
                  key={k}
                  d={`M${x0 + 18} ${TOP + 2} Q${cx} ${TOP + SAG * 2 * r} ${x1 - 18} ${TOP + 2}`}
                  fill="none"
                  stroke={k % 2 ? "rgba(0,0,0,0.45)" : "rgba(255,170,180,0.16)"}
                  strokeWidth={k % 2 ? 7 : 4}
                />
              ))}
              {/* galon doré */}
              <path d={`M${x0} ${TOP} Q${cx} ${TOP + SAG * 2} ${x1} ${TOP}`} fill="none" stroke="url(#cv-gold)" strokeWidth="7" />
            </g>
          );
        })}

        {/* franges */}
        <path d={fringe.join("")} stroke="url(#cv-gold)" strokeWidth="2.4" strokeLinecap="round" opacity="0.95" />

        {/* tringle */}
        <rect x="0" y="0" width={VW} height={TOP - 6} fill="url(#cv-rod)" />
        <rect x="0" y={TOP - 10} width={VW} height="5" fill="url(#cv-gold)" />

        {/* rosaces et pompons */}
        {Array.from({ length: SWAGS + 1 }).map((_, i) => {
          const x = (VW / SWAGS) * i;
          return (
            <g key={i}>
              <path d={`M${x} ${TOP} C${x - 6} ${TOP + 40} ${x - 4} ${TOP + 70} ${x} ${TOP + 92}`} stroke="url(#cv-gold)" strokeWidth="3" fill="none" />
              <ellipse cx={x} cy={TOP + 98} rx="9" ry="8" fill="url(#cv-rosette)" />
              <path d={`M${x - 8} ${TOP + 104} L${x - 17} ${TOP + 168} L${x + 17} ${TOP + 168} L${x + 8} ${TOP + 104} Z`} fill="url(#cv-gold)" />
              {[-12, -6, 0, 6, 12].map((d) => (
                <path key={d} d={`M${x + d * 0.6} ${TOP + 108} L${x + d * 1.3} ${TOP + 166}`} stroke="rgba(90,60,15,0.6)" strokeWidth="1" />
              ))}
              <circle cx={x} cy={TOP} r="17" fill="url(#cv-rosette)" stroke="#6e4a14" strokeWidth="1.5" />
              <circle cx={x} cy={TOP} r="8" fill="none" stroke="#fbe7a8" strokeOpacity="0.7" strokeWidth="1.5" />
            </g>
          );
        })}
      </svg>
    </div>
  );
}

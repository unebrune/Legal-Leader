"use client";

import { useEffect, useRef } from "react";

/**
 * Balance de la justice (SVG, fond transparent), laiton doré sur socle en bois.
 * Au défilement, le fléau arrive penché puis oscille et trouve son équilibre ;
 * les plateaux restent bien verticaux, un reflet doré marque l'équilibre.
 */
const PIVOT = { x: 160, y: 78 };
const ARM = 112; // demi-longueur du fléau
const DROP = 118; // longueur des chaînes

export default function Scales({ className = "" }: { className?: string }) {
  const wrap = useRef<HTMLDivElement>(null);
  const beam = useRef<SVGGElement>(null);
  const left = useRef<SVGGElement>(null);
  const right = useRef<SVGGElement>(null);
  const glint = useRef<SVGCircleElement>(null);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;

    const update = () => {
      frame = 0;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const p = Math.min(1, Math.max(0, (vh - r.top) / (vh * 0.8)));
      // penchée à l'arrivée, oscillation amortie jusqu'à l'équilibre
      const angle = reduce ? 0 : 15 * Math.pow(1 - p, 1.4) * Math.cos(p * Math.PI * 3.2);
      const rad = (angle * Math.PI) / 180;
      const dx = Math.cos(rad) * ARM;
      const dy = Math.sin(rad) * ARM;

      beam.current?.setAttribute("transform", `rotate(${angle} ${PIVOT.x} ${PIVOT.y})`);
      left.current?.setAttribute("transform", `translate(${PIVOT.x - dx} ${PIVOT.y - dy})`);
      right.current?.setAttribute("transform", `translate(${PIVOT.x + dx} ${PIVOT.y + dy})`);
      if (glint.current) glint.current.style.opacity = String(p > 0.9 ? (p - 0.9) * 10 * 0.9 : 0);
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  const Pan = () => (
    <g>
      {/* chaînes */}
      <path d={`M0 0 L-34 ${DROP}`} stroke="url(#sc-chain)" strokeWidth="1.6" strokeDasharray="3 2" />
      <path d={`M0 0 L34 ${DROP}`} stroke="url(#sc-chain)" strokeWidth="1.6" strokeDasharray="3 2" />
      <path d={`M0 0 L0 ${DROP - 4}`} stroke="url(#sc-chain)" strokeWidth="1.2" strokeDasharray="3 2" opacity="0.6" />
      <circle cx="0" cy="0" r="4.5" fill="url(#sc-brass)" stroke="#5e3d0e" strokeWidth="0.8" />
      {/* plateau */}
      <path d={`M-46 ${DROP} Q0 ${DROP + 34} 46 ${DROP} Z`} fill="url(#sc-pan)" stroke="#6e4a14" strokeWidth="1" />
      <ellipse cx="0" cy={DROP} rx="46" ry="6" fill="url(#sc-rim)" stroke="#6e4a14" strokeWidth="0.8" />
      <ellipse cx="-12" cy={DROP + 10} rx="14" ry="3" fill="#fff4d0" opacity="0.35" />
    </g>
  );

  return (
    <div ref={wrap} className={className} aria-hidden="true">
      <svg viewBox="0 0 320 330" className="h-full w-full overflow-visible">
        <defs>
          <linearGradient id="sc-brass" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#6b4a1c" />
            <stop offset="0.3" stopColor="#d9b46a" />
            <stop offset="0.5" stopColor="#f6e2ad" />
            <stop offset="0.72" stopColor="#c19446" />
            <stop offset="1" stopColor="#5e3d0e" />
          </linearGradient>
          <linearGradient id="sc-beam" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#f6e2ad" />
            <stop offset="0.45" stopColor="#d4a24a" />
            <stop offset="1" stopColor="#6e4a14" />
          </linearGradient>
          <linearGradient id="sc-chain" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#e9c776" />
            <stop offset="1" stopColor="#8a5f1c" />
          </linearGradient>
          <linearGradient id="sc-pan" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#f3d68e" />
            <stop offset="0.5" stopColor="#c99a45" />
            <stop offset="1" stopColor="#6e4a14" />
          </linearGradient>
          <linearGradient id="sc-rim" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#8a5f1c" />
            <stop offset="0.5" stopColor="#fbe7b0" />
            <stop offset="1" stopColor="#8a5f1c" />
          </linearGradient>
          <linearGradient id="sc-wood" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#9a5a2e" />
            <stop offset="0.45" stopColor="#6a3417" />
            <stop offset="1" stopColor="#2e1408" />
          </linearGradient>
          <radialGradient id="sc-shadow" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#2a160c" stopOpacity="0.45" />
            <stop offset="1" stopColor="#2a160c" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* ombre au sol */}
        <ellipse cx="160" cy="312" rx="120" ry="14" fill="url(#sc-shadow)" />

        {/* socle en bois */}
        <ellipse cx="160" cy="300" rx="70" ry="12" fill="#2e1408" />
        <path d="M90 288 L90 300 A70 12 0 0 0 230 300 L230 288 Z" fill="url(#sc-wood)" />
        <ellipse cx="160" cy="288" rx="70" ry="12" fill="#8a4a24" />
        <ellipse cx="160" cy="288" rx="56" ry="8.5" fill="none" stroke="#d9b46a" strokeOpacity="0.55" strokeWidth="1.2" />
        <path d="M120 284 L124 272 L196 272 L200 284 Z" fill="url(#sc-brass)" />

        {/* colonne */}
        <rect x="154" y="88" width="12" height="186" rx="4" fill="url(#sc-brass)" />
        <rect x="149" y="150" width="22" height="7" rx="3" fill="url(#sc-brass)" />
        <rect x="149" y="226" width="22" height="7" rx="3" fill="url(#sc-brass)" />

        {/* plateaux (restent verticaux) */}
        <g ref={left} transform={`translate(${PIVOT.x - ARM} ${PIVOT.y})`}>
          <Pan />
        </g>
        <g ref={right} transform={`translate(${PIVOT.x + ARM} ${PIVOT.y})`}>
          <Pan />
        </g>

        {/* fléau */}
        <g ref={beam}>
          <path
            d={`M${PIVOT.x - ARM - 6} ${PIVOT.y} Q${PIVOT.x} ${PIVOT.y - 16} ${PIVOT.x + ARM + 6} ${PIVOT.y} L${PIVOT.x + ARM + 6} ${PIVOT.y + 5} Q${PIVOT.x} ${PIVOT.y - 9} ${PIVOT.x - ARM - 6} ${PIVOT.y + 5} Z`}
            fill="url(#sc-beam)"
            stroke="#6e4a14"
            strokeWidth="0.8"
          />
          <circle cx={PIVOT.x - ARM - 6} cy={PIVOT.y + 2} r="5" fill="url(#sc-brass)" />
          <circle cx={PIVOT.x + ARM + 6} cy={PIVOT.y + 2} r="5" fill="url(#sc-brass)" />
        </g>

        {/* pivot et fleuron sommital */}
        <circle cx={PIVOT.x} cy={PIVOT.y} r="10" fill="url(#sc-brass)" stroke="#5e3d0e" strokeWidth="1" />
        <circle cx={PIVOT.x} cy={PIVOT.y} r="3.5" fill="#fff1c4" />
        <path d={`M${PIVOT.x} ${PIVOT.y - 44} C${PIVOT.x - 9} ${PIVOT.y - 30} ${PIVOT.x - 8} ${PIVOT.y - 18} ${PIVOT.x} ${PIVOT.y - 10} C${PIVOT.x + 8} ${PIVOT.y - 18} ${PIVOT.x + 9} ${PIVOT.y - 30} ${PIVOT.x} ${PIVOT.y - 44} Z`} fill="url(#sc-brass)" stroke="#6e4a14" strokeWidth="0.8" />
        <circle cx={PIVOT.x} cy={PIVOT.y - 48} r="5" fill="url(#sc-brass)" />

        {/* reflet à l'équilibre */}
        <circle ref={glint} cx={PIVOT.x} cy={PIVOT.y} r="26" fill="#fff4d0" opacity="0" style={{ mixBlendMode: "soft-light", transition: "opacity 0.3s" }} />
      </svg>
    </div>
  );
}

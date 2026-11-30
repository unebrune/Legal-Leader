"use client";

import { useEffect, useRef } from "react";

/**
 * Marteau de juge (SVG, fond transparent). Il reste à sa place ;
 * seul son mouvement suit le défilement : il est levé quand la section
 * arrive, puis s'abat sur le socle avec un petit rebond et un éclat doré.
 */
export default function Gavel({ className = "" }: { className?: string }) {
  const wrap = useRef<HTMLDivElement>(null);
  const hammer = useRef<SVGGElement>(null);
  const glow = useRef<SVGEllipseElement>(null);
  const block = useRef<SVGGElement>(null);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;
      // 0 : le marteau entre par le bas de l'écran ; 1 : il est au tiers haut
      const p = Math.min(1, Math.max(0, (vh - rect.top) / (vh * 0.75)));
      const HIT = 0.72;
      let angle: number;
      if (p < HIT) {
        // levé puis descente qui accélère (comme un vrai geste)
        const t = p / HIT;
        angle = 26 * (1 - t * t * t);
      } else {
        // petit rebond après l'impact
        const t = (p - HIT) / (1 - HIT);
        angle = 5 * Math.sin(Math.PI * Math.min(1, t * 1.6)) * (1 - t);
      }
      if (reduce) angle = 0;
      const impact = p >= HIT - 0.02 && p < HIT + 0.14 ? 1 - Math.abs(p - HIT - 0.04) / 0.12 : 0;

      if (hammer.current) hammer.current.style.transform = `rotate(${angle}deg)`;
      if (glow.current) glow.current.style.opacity = String(Math.max(0, impact) * 0.9);
      if (block.current) block.current.style.transform = `translateY(${Math.max(0, impact) * 1.5}px)`;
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

  return (
    <div ref={wrap} className={className} aria-hidden="true">
      <svg viewBox="0 0 420 330" className="h-full w-full overflow-visible">
        <defs>
          <linearGradient id="gv-wood" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#9a5a2e" />
            <stop offset="0.35" stopColor="#7a3f1d" />
            <stop offset="0.7" stopColor="#4e2410" />
            <stop offset="1" stopColor="#2e1408" />
          </linearGradient>
          <linearGradient id="gv-head" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#3a1a0b" />
            <stop offset="0.22" stopColor="#7c401d" />
            <stop offset="0.45" stopColor="#a8693a" />
            <stop offset="0.62" stopColor="#7a3e1c" />
            <stop offset="1" stopColor="#2c1307" />
          </linearGradient>
          <linearGradient id="gv-brass" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#6b4a1c" />
            <stop offset="0.3" stopColor="#d9b46a" />
            <stop offset="0.5" stopColor="#f6e2ad" />
            <stop offset="0.7" stopColor="#c19446" />
            <stop offset="1" stopColor="#5a3c14" />
          </linearGradient>
          <linearGradient id="gv-handle" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#b0703f" />
            <stop offset="0.45" stopColor="#7a3f1d" />
            <stop offset="1" stopColor="#3a1a0b" />
          </linearGradient>
          <linearGradient id="gv-block-top" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#a5653a" />
            <stop offset="0.5" stopColor="#7d421f" />
            <stop offset="1" stopColor="#4a2210" />
          </linearGradient>
          <linearGradient id="gv-block-side" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#2c1307" />
            <stop offset="0.35" stopColor="#6a3417" />
            <stop offset="0.55" stopColor="#8a4d26" />
            <stop offset="1" stopColor="#2a1206" />
          </linearGradient>
          <radialGradient id="gv-glow">
            <stop offset="0" stopColor="#f6e2ad" stopOpacity="0.9" />
            <stop offset="1" stopColor="#f6e2ad" stopOpacity="0" />
          </radialGradient>
          <filter id="gv-soft" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="10" />
          </filter>
          {/* Veinage du bois (vertical pour la tête, horizontal pour le manche et le socle) */}
          <filter id="gv-grain-v" x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.55 0.018" numOctaves="3" seed="7" result="n" />
            <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.12  0 0 0 0 0.05  0 0 0 0 0.01  0 0 0 0.9 -0.28" result="g" />
            <feComposite in="g" in2="SourceGraphic" operator="in" result="gi" />
            <feBlend in="gi" in2="SourceGraphic" mode="multiply" />
          </filter>
          <filter id="gv-grain-h" x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.012 0.5" numOctaves="3" seed="3" result="n" />
            <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.12  0 0 0 0 0.05  0 0 0 0 0.01  0 0 0 0.9 -0.3" result="g" />
            <feComposite in="g" in2="SourceGraphic" operator="in" result="gi" />
            <feBlend in="gi" in2="SourceGraphic" mode="multiply" />
          </filter>
          <filter id="gv-shadow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="6" dy="10" stdDeviation="8" floodColor="#2a1a0c" floodOpacity="0.35" />
          </filter>
          <linearGradient id="gv-spec" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#ffffff" stopOpacity="0" />
            <stop offset="0.5" stopColor="#fff3dc" stopOpacity="0.55" />
            <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Ombre au sol */}
        <ellipse cx="190" cy="300" rx="175" ry="16" fill="#4e3a22" opacity="0.28" filter="url(#gv-soft)" />

        {/* Socle (sound block) */}
        <g ref={block} style={{ transition: "transform 120ms ease-out" }}>
          <path d="M40 254 v26 a120 24 0 0 0 240 0 v-26 z" fill="url(#gv-block-side)" filter="url(#gv-grain-h)" />
          <path d="M40 268 a120 24 0 0 0 240 0" fill="none" stroke="#d9b46a" strokeOpacity="0.55" strokeWidth="2" />
          <ellipse cx="160" cy="254" rx="120" ry="24" fill="url(#gv-block-top)" filter="url(#gv-grain-h)" />
          <ellipse cx="160" cy="254" rx="120" ry="24" fill="none" stroke="#f0c98f" strokeOpacity="0.35" strokeWidth="1" />
          <ellipse cx="160" cy="254" rx="96" ry="18" fill="none" stroke="#2e1408" strokeOpacity="0.35" strokeWidth="1.5" />
          <ellipse cx="135" cy="248" rx="55" ry="7" fill="#ffffff" opacity="0.12" />
          <ellipse ref={glow} cx="160" cy="252" rx="90" ry="20" fill="url(#gv-glow)" opacity="0" />
        </g>

        {/* Marteau : pivote autour de la main (bout du manche) */}
        <g ref={hammer} filter="url(#gv-shadow)" style={{ transformOrigin: "396px 212px", transformBox: "view-box", willChange: "transform" }}>
          {/* Manche */}
          <path d="M186 168 L392 202 Q404 206 400 216 Q396 224 386 222 L184 192 Z" fill="url(#gv-handle)" filter="url(#gv-grain-h)" />
          <path d="M186 168 L392 202 Q404 206 400 216 Q396 224 386 222 L184 192 Z" fill="none" stroke="#1e0c04" strokeOpacity="0.45" strokeWidth="1" />
          <path d="M190 172 L388 205" stroke="#e3b583" strokeOpacity="0.35" strokeWidth="2" strokeLinecap="round" />
          {/* Pommeau */}
          <ellipse cx="398" cy="212" rx="13" ry="16" fill="url(#gv-head)" transform="rotate(10 398 212)" />
          <ellipse cx="396" cy="205" rx="5" ry="4" fill="#ffffff" opacity="0.2" />
          {/* Bague laiton du manche */}
          <path d="M196 166 L210 168 L207 196 L193 194 Z" fill="url(#gv-brass)" />

          {/* Tête du marteau */}
          <g transform="rotate(9 160 180)">
            <rect x="116" y="104" width="88" height="148" rx="16" fill="url(#gv-head)" filter="url(#gv-grain-v)" />
            <rect x="116" y="104" width="88" height="148" rx="16" fill="none" stroke="#1e0c04" strokeOpacity="0.5" strokeWidth="1" />
            {/* faces de frappe */}
            <rect x="110" y="104" width="100" height="16" rx="7" fill="url(#gv-head)" filter="url(#gv-grain-v)" />
            <rect x="110" y="236" width="100" height="16" rx="7" fill="url(#gv-head)" filter="url(#gv-grain-v)" />
            {/* bagues laiton */}
            <rect x="113" y="124" width="94" height="9" rx="3" fill="url(#gv-brass)" />
            <rect x="113" y="223" width="94" height="9" rx="3" fill="url(#gv-brass)" />
            <rect x="116" y="170" width="88" height="16" rx="3" fill="url(#gv-brass)" opacity="0.9" />
            <rect x="113" y="124" width="94" height="2" fill="#fff4d2" opacity="0.5" />
            <rect x="113" y="223" width="94" height="2" fill="#fff4d2" opacity="0.5" />
            {/* reflet vertical */}
            <rect x="140" y="108" width="22" height="140" rx="8" fill="url(#gv-spec)" opacity="0.55" />
            <rect x="149" y="126" width="3" height="104" rx="1.5" fill="#fff6e6" opacity="0.35" />
          </g>
        </g>
      </svg>
    </div>
  );
}

"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type Step = { title: string; text: string };

/**
 * « Notre méthodologie » : un chemin doré se dessine au rythme du scroll
 * et relie les étapes. Chaque étape (carte en verre liquide) s'allume
 * quand le chemin l'atteint. Les cartes suivent légèrement la souris
 * (inclinaison + reflet lumineux).
 */
export default function MethodPath({ steps }: { steps: Step[] }) {
  const wrap = useRef<HTMLDivElement>(null);
  const nodes = useRef<(HTMLDivElement | null)[]>([]);
  const path = useRef<SVGPathElement>(null);
  const glow = useRef<SVGPathElement>(null);
  const orb = useRef<SVGGElement>(null);
  const [d, setD] = useState("");
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [active, setActive] = useState<number>(-1);
  const nodeY = useRef<number[]>([]);

  // Construit le tracé à partir de la position réelle des pastilles
  const build = useCallback(() => {
    const el = wrap.current;
    if (!el) return;
    const box = el.getBoundingClientRect();
    const pts = nodes.current
      .filter(Boolean)
      .map((n) => {
        const r = n!.getBoundingClientRect();
        return { x: r.left + r.width / 2 - box.left, y: r.top + r.height / 2 - box.top };
      });
    if (!pts.length) return;
    nodeY.current = pts.map((p) => p.y);
    const mobile = box.width < 768;
    const start = { x: pts[0].x, y: 0 };
    const end = { x: pts[pts.length - 1].x, y: box.height };
    const all = [start, ...pts, end];
    let s = `M ${all[0].x} ${all[0].y}`;
    for (let i = 1; i < all.length; i++) {
      const a = all[i - 1];
      const b = all[i];
      const sway = mobile ? 18 : Math.min(150, box.width * 0.11);
      const dir = i % 2 === 0 ? 1 : -1;
      const my = (a.y + b.y) / 2;
      s += ` C ${a.x + sway * dir} ${a.y + (my - a.y) * 0.9}, ${b.x + sway * dir} ${b.y - (b.y - my) * 0.9}, ${b.x} ${b.y}`;
    }
    setSize({ w: box.width, h: box.height });
    setD(s);
  }, []);

  useEffect(() => {
    build();
    const ro = new ResizeObserver(build);
    if (wrap.current) ro.observe(wrap.current);
    window.addEventListener("resize", build);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", build);
    };
  }, [build]);

  // Dessin du chemin au scroll
  useEffect(() => {
    const p = path.current;
    const g = glow.current;
    const el = wrap.current;
    if (!p || !g || !el || !d) return;
    const total = p.getTotalLength();
    p.style.strokeDasharray = `${total}`;
    g.style.strokeDasharray = `${total}`;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let frame = 0;
    const update = () => {
      frame = 0;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const progress = reduce ? 1 : Math.min(1, Math.max(0, (vh * 0.62 - r.top) / r.height));
      const drawn = total * progress;
      p.style.strokeDashoffset = `${total - drawn}`;
      g.style.strokeDashoffset = `${total - drawn}`;
      const head = p.getPointAtLength(Math.max(0.01, drawn));
      if (orb.current) {
        orb.current.setAttribute("transform", `translate(${head.x} ${head.y})`);
        orb.current.style.opacity = progress > 0.005 && progress < 0.995 ? "1" : "0";
      }
      let a = -1;
      nodeY.current.forEach((y, i) => {
        if (head.y >= y - 4 || progress >= 0.999) a = i;
      });
      setActive((prev) => (prev === a ? prev : a));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [d]);

  // Micro-interaction : inclinaison + reflet qui suit la souris
  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    el.style.setProperty("--rx", `${(0.5 - y) * 7}deg`);
    el.style.setProperty("--ry", `${(x - 0.5) * 9}deg`);
    el.style.setProperty("--mx", `${x * 100}%`);
    el.style.setProperty("--my", `${y * 100}%`);
  };
  const onLeave = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
  };

  return (
    <div ref={wrap} className="relative mx-auto max-w-5xl py-6">
      {/* Chemin */}
      <svg className="pointer-events-none absolute inset-0 h-full w-full overflow-visible" width={size.w} height={size.h} aria-hidden="true">
        <defs>
          <linearGradient id="mp-gold" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#e9cf9f" />
            <stop offset="0.5" stopColor="#c29a62" />
            <stop offset="1" stopColor="#8a6238" />
          </linearGradient>
          <filter id="mp-blur" x="-20%" y="-5%" width="140%" height="110%">
            <feGaussianBlur stdDeviation="6" />
          </filter>
          <radialGradient id="mp-orb">
            <stop offset="0" stopColor="#fffaf0" />
            <stop offset="0.45" stopColor="#f3dcae" stopOpacity="0.9" />
            <stop offset="1" stopColor="#d8b995" stopOpacity="0" />
          </radialGradient>
        </defs>
        {/* trace fantôme (chemin complet, très discret) */}
        <path d={d} fill="none" stroke="#e9cf9f" strokeOpacity="0.22" strokeWidth="2" strokeDasharray="2 10" strokeLinecap="round" />
        {/* halo lumineux */}
        <path ref={glow} d={d} fill="none" stroke="#e9cf9f" strokeOpacity="0.75" strokeWidth="10" strokeLinecap="round" filter="url(#mp-blur)" />
        {/* trait principal */}
        <path ref={path} d={d} fill="none" stroke="url(#mp-gold)" strokeWidth="2.5" strokeLinecap="round" />
        {/* tête lumineuse du chemin */}
        <g ref={orb} style={{ transition: "opacity 0.3s" }}>
          <circle r="22" fill="url(#mp-orb)" />
          <circle r="5" fill="#fffdf8" />
        </g>
      </svg>

      <ol className="relative space-y-16 md:space-y-28">
        {steps.map((s, i) => {
          const on = i <= active;
          const right = i % 2 === 1;
          return (
            <li key={s.title} className="relative grid grid-cols-[48px_1fr] items-center gap-5 md:grid-cols-[1fr_72px_1fr] md:gap-10">
              {/* Pastille sur le chemin */}
              <div
                ref={(el) => {
                  nodes.current[i] = el;
                }}
                className={`mp-node relative z-10 col-start-1 row-start-1 flex h-12 w-12 items-center justify-center justify-self-center rounded-full font-heading text-sm font-medium md:col-start-2 md:h-[72px] md:w-[72px] md:text-lg ${
                  on ? "mp-node--on" : ""
                }`}
              >
                {String(i + 1).padStart(2, "0")}
              </div>

              {/* Carte en verre liquide */}
              <div
                className={`col-start-2 row-start-1 ${right ? "md:col-start-3" : "md:col-start-1"} [perspective:1200px]`}
              >
                <div
                  onMouseMove={onMove}
                  onMouseLeave={onLeave}
                  data-side={right ? "right" : "left"}
                  className={`liquid-glass mp-card ${on ? "mp-card--on" : ""} p-7 md:p-9 ${
                    right ? "md:text-left" : "md:text-right"
                  }`}
                >
                  <span className="liquid-pill inline-flex rounded-full px-3.5 py-1 text-[10px] font-semibold uppercase tracking-[0.24em] text-brown-600">
                    Étape {i + 1}
                  </span>
                  <h3 className="mt-4 font-heading text-xl font-medium tracking-tight text-ink-950 md:text-2xl">{s.title}</h3>
                  <p className="mt-2.5 text-[15px] leading-relaxed text-brown-800/75">{s.text}</p>
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

"use client";

import { useRef } from "react";
import Reveal from "./ScrollReveal";

const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII"];

/**
 * Plaque en relief (vélin beige, filet doré) qui s'incline légèrement vers le curseur,
 * avec un reflet de lumière qui suit la souris. Cachet de cire numéroté.
 */
export default function OfferingCard({ title, description, index = 0 }: { title: string; description: string; index?: number }) {
  const ref = useRef<HTMLDivElement>(null);

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el || e.pointerType !== "mouse") return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    el.style.setProperty("--rx", `${(0.5 - y) * 7}deg`);
    el.style.setProperty("--ry", `${(x - 0.5) * 9}deg`);
    el.style.setProperty("--mx", `${x * 100}%`);
    el.style.setProperty("--my", `${y * 100}%`);
  };
  const onLeave = () => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
  };

  return (
    <Reveal delay={index * 110} className="h-full [perspective:1200px]">
      <div ref={ref} onPointerMove={onMove} onPointerLeave={onLeave} className="offering-plate group relative h-full px-8 pb-9 pt-10 md:px-10">
        <span className="offering-glare pointer-events-none absolute inset-0 rounded-[inherit]" />
        <span className="offering-frame pointer-events-none absolute inset-[10px] rounded-[20px]" />
        <div className="relative flex items-start gap-5">
          <span className="mp-wax offering-seal shrink-0">{ROMAN[index] ?? index + 1}</span>
          <div>
            <h3 className="font-book text-xl italic leading-snug text-[#400A16] md:text-[1.35rem]">{title}</h3>
            <span className="mt-3 block h-px w-12 bg-[#9a7a52]/70 transition-all duration-500 group-hover:w-24" />
            <p className="mt-4 text-[15px] leading-relaxed text-[#3a2416]">{description}</p>
          </div>
        </div>
      </div>
    </Reveal>
  );
}

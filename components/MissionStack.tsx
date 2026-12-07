"use client";

import { useEffect, useRef } from "react";

/**
 * Cartes en verre qui s'empilent au défilement : chaque carte reste
 * accrochée en haut, la suivante glisse par-dessus et la précédente
 * recule légèrement (effet profondeur).
 */
export default function MissionStack({ items }: { items: { label: string; text: string }[] }) {
  const refs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const cards = refs.current.filter(Boolean) as HTMLDivElement[];
      cards.forEach((card, i) => {
        const next = cards[i + 1];
        if (!next) {
          card.style.transform = "";
          card.style.filter = "";
          return;
        }
        const a = card.getBoundingClientRect();
        const b = next.getBoundingClientRect();
        // 0 quand la suivante est loin, 1 quand elle recouvre la carte
        const p = Math.min(1, Math.max(0, 1 - (b.top - a.top) / a.height));
        card.style.transform = `scale(${1 - p * 0.06})`;
        card.style.filter = `brightness(${1 - p * 0.08})`;
      });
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
  }, [items.length]);

  return (
    <div className="relative">
      {items.map((item, i) => (
        <div
          key={i}
          className="sticky pb-6 md:pb-10"
          style={{ top: `calc(110px + ${i * 22}px)` }}
        >
          <div
            ref={(el) => {
              refs.current[i] = el;
            }}
            className="mission-glass-dark origin-top px-6 py-8 text-left transition-[filter] duration-200 md:px-9 md:py-10"
          >
            {item.label && (
              <span className="mission-pill-dark mb-5 inline-flex items-center rounded-full px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#F5ECDF]">
                {item.label}
              </span>
            )}
            <p className="text-[14px] leading-[1.75] text-[#F5ECDF]/85 md:text-[15px]">
              {item.text}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}

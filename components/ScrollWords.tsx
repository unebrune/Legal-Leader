"use client";

import { useEffect, useRef } from "react";
import { toParagraphs } from "@/lib/text";

/**
 * Texte qui « s'écrit » au défilement : chaque mot passe de très pâle
 * à foncé au fur et à mesure que l'on descend dans la page.
 */
export default function ScrollWords({
  text,
  className = "",
  paragraphClassName = "",
}: {
  text: string;
  className?: string;
  paragraphClassName?: string;
}) {
  const container = useRef<HTMLDivElement>(null);
  const paragraphs = toParagraphs(text).map((p) => p.split(/\s+/).filter(Boolean));
  const total = paragraphs.reduce((n, p) => n + p.length, 0);

  useEffect(() => {
    const el = container.current;
    if (!el) return;
    const words = Array.from(el.querySelectorAll<HTMLSpanElement>("[data-word]"));
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      words.forEach((w) => (w.style.opacity = "1"));
      return;
    }

    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;
      // 0 quand le haut du texte arrive aux 3/4 de l'écran, 1 quand le bas atteint le milieu
      const start = vh * 0.8;
      const end = vh * 0.45;
      const progress = Math.min(1, Math.max(0, (start - rect.top) / (rect.height + start - end)));
      const lit = progress * (words.length + 4);
      words.forEach((w, i) => {
        const o = Math.min(1, Math.max(0, lit - i) / 4);
        w.style.opacity = String(0.14 + o * 0.86);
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
  }, [text]);

  return (
    <div ref={container} className={className} aria-label={paragraphs.map((p) => p.join(" ")).join(" ")}>
      {paragraphs.map((words, pi) => (
        <p key={pi} className={paragraphClassName} aria-hidden="true">
          {words.map((w, wi) => (
            <span key={wi} data-word className="transition-opacity duration-200" style={{ opacity: total ? 0.14 : 1 }}>
              {w}{" "}
            </span>
          ))}
        </p>
      ))}
    </div>
  );
}

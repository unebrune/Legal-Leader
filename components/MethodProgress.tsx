"use client";

import { useEffect, useRef } from "react";

type Step = { title: string; text: string };

const ROMAN = ["I", "II", "III", "IV", "V", "VI"];

/**
 * Méthode en 4 étapes : une barre dorée (façon règle de bureau ancienne) se remplit
 * au défilement ; un cachet de cire bordeaux avance dessus et vient « sceller »
 * chaque étape, dont la fiche parchemin se révèle.
 * Grand écran : la section reste épinglée pendant le remplissage.
 * Mobile : frise verticale qui se remplit au fil du défilement.
 */
export default function MethodProgress({ steps, header }: { steps: Step[]; header?: React.ReactNode }) {
  const wrap = useRef<HTMLDivElement>(null);
  const n = steps.length;

  useEffect(() => {
    const root = wrap.current;
    if (!root) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;

    const update = () => {
      frame = 0;
      const desktop = window.innerWidth >= 1024;
      const r = root.getBoundingClientRect();
      const vh = window.innerHeight;
      let p: number;
      if (reduce) p = 1;
      else if (desktop) p = (-r.top) / Math.max(1, r.height - vh); // section épinglée
      else p = (vh * 0.62 - r.top) / Math.max(1, r.height); // frise verticale
      p = Math.min(1, Math.max(0, p));
      // marge pour que la dernière étape se scelle avant la fin
      const fill = Math.min(1, p * 1.08);
      root.style.setProperty("--fill", String(fill));
      root.querySelectorAll<HTMLElement>("[data-step]").forEach((el) => {
        const i = Number(el.dataset.step);
        const at = (i + 0.5) / n;
        el.dataset.on = fill >= at - 0.02 ? "1" : "0";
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
  }, [n]);

  return (
    <div ref={wrap} className="method-progress relative lg:h-[260vh]" style={{ ["--fill" as string]: 0 }}>
      <div className="lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col lg:justify-center lg:pt-20">
        {header && <div className="mb-12 lg:mb-14">{header}</div>}
        {/* ---------- Grand écran : barre horizontale ---------- */}
        <div className="relative hidden lg:block">
          <div className="mp-rail relative mx-auto h-[14px] w-full">
            <span className="mp-rail-fill absolute inset-y-0 left-0" />
            <span className="mp-rail-end mp-rail-end-l" aria-hidden="true">❦</span>
            <span className="mp-rail-end mp-rail-end-r" aria-hidden="true">❦</span>
            {/* cachet qui avance */}
            <span className="mp-seal-head absolute top-1/2" aria-hidden="true">
              <span className="mp-wax">LL</span>
            </span>
            {steps.map((_, i) => (
              <span
                key={i}
                data-step={i}
                className="mp-milestone absolute top-1/2"
                style={{ left: `${((i + 0.5) / n) * 100}%` }}
              >
                <span className="mp-wax mp-wax-step">{ROMAN[i]}</span>
              </span>
            ))}
          </div>

          <div className="mt-16 grid gap-6" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}>
            {steps.map((s, i) => (
              <div key={i} data-step={i} className="mp-sheet relative px-7 pb-8 pt-9">
                <span className="mp-sheet-tie" aria-hidden="true" />
                <p className="font-book text-[10px] uppercase tracking-[0.42em] text-[#6b4a33]">Étape {ROMAN[i]}</p>
                <h3 className="font-book mt-3 text-2xl italic text-[#400A16]">{s.title}</h3>
                <span className="mt-4 block h-px w-12 bg-[#9a7a52]/60" />
                <p className="mt-4 text-[14.5px] leading-relaxed text-[#3a2416]">{s.text}</p>
              </div>
            ))}
          </div>
        </div>

        {/* ---------- Mobile / tablette : frise verticale ---------- */}
        <div className="relative pl-14 lg:hidden">
          <div className="mp-rail-v absolute bottom-2 left-[18px] top-2 w-[8px]">
            <span className="mp-rail-v-fill absolute inset-x-0 top-0" />
          </div>
          <div className="space-y-8">
            {steps.map((s, i) => (
              <div key={i} data-step={i} className="mp-row relative">
                <span className="mp-wax mp-wax-step mp-wax-v absolute -left-[50px] top-6">{ROMAN[i]}</span>
                <div className="mp-sheet relative px-6 pb-6 pt-7">
                  <p className="font-book text-[10px] uppercase tracking-[0.42em] text-[#6b4a33]">Étape {ROMAN[i]}</p>
                  <h3 className="font-book mt-2 text-xl italic text-[#400A16]">{s.title}</h3>
                  <p className="mt-3 text-[14.5px] leading-relaxed text-[#3a2416]">{s.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

"use client";

import { useEffect, useLayoutEffect, useRef } from "react";

const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

/**
 * Parchemin qui se déroule à l'arrivée sur la page :
 * le rouleau du bas descend et découvre la feuille (et le texte) au fur et à mesure.
 */
export default function ParchmentScroll({ children }: { children: React.ReactNode }) {
  const sheetRef = useRef<HTMLDivElement>(null);
  const rollRef = useRef<HTMLDivElement>(null);
  const shadowRef = useRef<HTMLDivElement>(null);
  const topRef = useRef<HTMLDivElement>(null);

  useIsoLayoutEffect(() => {
    const sheet = sheetRef.current;
    const roll = rollRef.current;
    const shadow = shadowRef.current;
    const top = topRef.current;
    if (!sheet || !roll || !shadow || !top) return;

    let raf = 0;
    let H = sheet.offsetHeight;

    const apply = (r: number) => {
      sheet.style.clipPath = `inset(0 0 ${Math.max(0, H - r)}px 0)`;
      roll.style.transform = `translate3d(0, ${r}px, 0)`;
      roll.style.setProperty("--spin", `${-r * 0.9}px`);
      shadow.style.height = `${r}px`;
    };

    const finish = () => {
      sheet.style.clipPath = "none";
      roll.style.transform = "";
      roll.style.top = "100%";
      roll.classList.add("parch-roll-done");
      shadow.style.height = "100%";
      top.classList.remove("parch-roll-busy");
    };

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      finish();
      return;
    }

    apply(0);
    top.classList.add("parch-roll-busy");

    const vh = window.innerHeight;
    // 1re partie : on déroule doucement jusqu'au bas de l'écran ; 2e partie : le reste file plus vite.
    const first = Math.min(H, Math.max(320, vh - sheet.getBoundingClientRect().top - 40));
    const T1 = 2100;
    const T2 = H > first ? Math.min(1400, 500 + (H - first) * 0.25) : 0;
    const delay = 450;
    const easeOut = (x: number) => 1 - Math.pow(1 - x, 3);
    const easeInOut = (x: number) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);

    let start = 0;
    const tick = (t: number) => {
      if (!start) start = t;
      const el = t - start - delay;
      if (el < 0) {
        raf = requestAnimationFrame(tick);
        return;
      }
      H = sheet.offsetHeight;
      let r: number;
      if (el < T1) r = first * easeInOut(el / T1);
      else if (el < T1 + T2) r = first + (H - first) * easeOut((el - T1) / T2);
      else {
        finish();
        return;
      }
      apply(r);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div className="parch-stage">
      <div ref={shadowRef} className="parch-shadow" aria-hidden />

      <div ref={topRef} className="parch-roll parch-roll-top" aria-hidden>
        <RollBody />
      </div>

      <div ref={sheetRef} className="parch-sheet" style={{ clipPath: "inset(0 0 100% 0)" }}>
        {children}
      </div>

      <div ref={rollRef} className="parch-roll parch-roll-bottom" aria-hidden>
        <RollBody />
      </div>

      <noscript>
        <style>{`.parch-sheet{clip-path:none!important}.parch-roll-bottom{top:100%!important}`}</style>
      </noscript>
    </div>
  );
}

function RollBody() {
  return (
    <>
      <span className="parch-knob parch-knob-l">
        <span className="parch-knob-ball" />
        <span className="parch-knob-ring" />
        <span className="parch-knob-rod" />
      </span>
      <span className="parch-roll-paper">
        <span className="parch-roll-end parch-roll-end-l" />
        <span className="parch-roll-end parch-roll-end-r" />
      </span>
      <span className="parch-knob parch-knob-r">
        <span className="parch-knob-rod" />
        <span className="parch-knob-ring" />
        <span className="parch-knob-ball" />
      </span>
    </>
  );
}

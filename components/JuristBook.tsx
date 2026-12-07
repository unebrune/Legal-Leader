"use client";

import { useEffect, useRef } from "react";

type Chapter = { label: string; text: string };

const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII"];

/**
 * Livre de juriste ouvert, piloté par le défilement :
 * – la plume écrit le texte du chapitre mot après mot ;
 * – une fois le texte écrit, la page se tourne vers le chapitre suivant.
 * Sur mobile, les chapitres s'affichent comme des pages de papier simples.
 */
export default function JuristBook({ chapters }: { chapters: Chapter[] }) {
  const wrap = useRef<HTMLDivElement>(null);
  const leaves = useRef<(HTMLDivElement | null)[]>([]);
  const shades = useRef<(HTMLDivElement | null)[]>([]);
  const texts = useRef<(HTMLDivElement | null)[]>([]);
  const quill = useRef<HTMLDivElement>(null);
  const n = chapters.length;

  useEffect(() => {
    const root = wrap.current;
    if (!root || n === 0) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const wordsOf = texts.current.map((t) =>
      t ? Array.from(t.querySelectorAll<HTMLSpanElement>("[data-w]")) : []
    );

    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = root.getBoundingClientRect();
      const total = rect.height - window.innerHeight;
      const p = reduce ? 0 : Math.min(1, Math.max(0, -rect.top / Math.max(1, total)));
      const seg = 1 / n;

      let quillShown = false;
      for (let i = 0; i < n; i++) {
        const local = (p - i * seg) / seg; // 0 → 1 dans le chapitre i
        // écriture : 0 → 0.62 du chapitre ; page tournée : 0.72 → 1
        const write = reduce ? 1 : Math.min(1, Math.max(0, local / 0.62));
        const turn = i < n - 1 ? Math.min(1, Math.max(0, (local - 0.72) / 0.28)) : 0;

        const words = wordsOf[i];
        const lit = write * words.length;
        words.forEach((w, k) => {
          const o = Math.min(1, Math.max(0, lit - k));
          w.style.opacity = String(o);
          w.style.filter = o < 1 ? `blur(${(1 - o) * 2}px)` : "";
        });

        // plume posée sur le dernier mot écrit
        if (!quillShown && write > 0 && write < 1 && words.length && quill.current) {
          const idx = Math.min(words.length - 1, Math.max(0, Math.floor(lit)));
          const w = words[idx];
          const page = texts.current[i]?.closest("[data-face]") as HTMLElement | null;
          const book = quill.current.parentElement;
          if (page && book) {
            const wr = w.getBoundingClientRect();
            const br = book.getBoundingClientRect();
            const x = wr.left - br.left + wr.width * Math.min(1, Math.max(0, lit - idx));
            const y = wr.top - br.top + wr.height * 0.7;
            const wobble = Math.sin(lit * 2.3) * 6;
            quill.current.style.transform = `translate(${x}px, ${y}px) rotate(${wobble}deg)`;
            quill.current.style.opacity = "1";
            quillShown = true;
          }
        }

        const leaf = leaves.current[i];
        if (leaf) {
          const angle = -180 * easeInOut(turn);
          leaf.style.transform = `rotateY(${angle}deg)`;
          // la feuille en train de tourner passe au-dessus de tout
          leaf.style.zIndex = String(turn > 0 && turn < 1 ? 60 : turn >= 1 ? 20 + i : 40 - i);
          const sh = shades.current[i];
          if (sh) sh.style.opacity = String(Math.sin(Math.PI * turn) * 0.55);
        }
      }
      if (!quillShown && quill.current) quill.current.style.opacity = "0";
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

  if (n === 0) return null;

  const LeftPage = ({ c, i }: { c: Chapter; i: number }) => (
    <div className="book-paper book-paper-left flex h-full flex-col items-center px-[9%] pb-[8%] pt-[12%] text-center">
      <p className="font-book text-[10px] uppercase tracking-[0.42em] text-[#6b4a33]">Chapitre</p>
      <p className="font-book mt-2 text-5xl leading-none text-[#400A16] md:text-6xl">{ROMAN[i] ?? i + 1}</p>
      <div className="my-6 flex items-center gap-3 text-[#9a7a52]">
        <span className="h-px w-10 bg-current opacity-60" />
        <span className="text-lg leading-none">❦</span>
        <span className="h-px w-10 bg-current opacity-60" />
      </div>
      <h3 className="font-book text-balance text-2xl italic leading-snug text-[#2a140b] md:text-[1.7rem]">{c.label}</h3>
      <div className="mt-auto">
        <p className="font-book text-[10px] uppercase tracking-[0.35em] text-[#6b4a33]/80">LegalLeader · Droit des affaires</p>
        <p className="font-book mt-3 text-xs text-[#6b4a33]/70">{i * 2 + 1}</p>
      </div>
    </div>
  );

  const RightPage = ({ c, i }: { c: Chapter; i: number }) => {
    const words = c.text.split(/\s+/).filter(Boolean);
    return (
      <div className="book-paper book-paper-right flex h-full flex-col px-[9%] pb-[7%] pt-[10%]">
        <p className="font-book mb-4 text-[10px] uppercase tracking-[0.38em] text-[#6b4a33]">
          Art. {ROMAN[i] ?? i + 1} — {c.label}
        </p>
        <div
          ref={(el) => {
            texts.current[i] = el;
          }}
          className="book-ink font-book text-justify text-[13.5px] leading-[1.75] text-[#2a140b] md:text-[14.5px] [hyphens:auto]"
          lang="fr"
          aria-label={c.text}
        >
          {words.map((w, k) => (
            <span key={k} data-w aria-hidden="true" style={{ opacity: 0 }}>
              {k === 0 ? (
                <>
                  <span className="book-dropcap">{w.charAt(0)}</span>
                  {w.slice(1)}
                </>
              ) : (
                w
              )}{" "}
            </span>
          ))}
        </div>
        <p className="font-book mt-auto pt-4 text-center text-xs text-[#6b4a33]/70">{i * 2 + 2}</p>
      </div>
    );
  };

  return (
    <>
      {/* Mobile : pages de papier simples */}
      <div className="space-y-6 md:hidden">
        {chapters.map((c, i) => (
          <div key={i} className="book-paper rounded-[6px] px-6 py-8 shadow-[0_20px_40px_-20px_rgba(0,0,0,0.7)]">
            <p className="font-book text-[10px] uppercase tracking-[0.38em] text-[#6b4a33]">Chapitre {ROMAN[i] ?? i + 1}</p>
            <h3 className="font-book mt-2 text-xl italic text-[#400A16]">{c.label}</h3>
            <p className="font-book mt-4 text-justify text-[14px] leading-[1.75] text-[#2a140b]">{c.text}</p>
          </div>
        ))}
      </div>

      {/* Bureau et grand écran : livre ouvert piloté par le défilement */}
      <div ref={wrap} className="relative hidden md:block" style={{ height: `${n * 85 + 60}vh` }}>
        <div className="sticky top-0 flex h-screen items-center justify-center pt-16">
          <div className="book-stage relative w-full max-w-[860px]">
            {/* couverture en cuir bordeaux */}
            <div className="book-cover absolute -inset-x-[2.2%] -inset-y-[3.2%]" />
            {/* tranches des pages */}
            <div className="book-edges absolute inset-0" />

            <div className="book relative aspect-[1.42/1] w-full">
              {/* page de gauche de base : 1er chapitre */}
              <div className="absolute inset-y-0 left-0 w-1/2">
                <LeftPage c={chapters[0]} i={0} />
              </div>
              {/* page de droite de base : dernier chapitre */}
              <div className="absolute inset-y-0 right-0 w-1/2" data-face>
                <RightPage c={chapters[n - 1]} i={n - 1} />
              </div>

              {/* feuilles qui tournent : recto = texte du chapitre i, verso = titre du chapitre i+1 */}
              {chapters.slice(0, -1).map((c, i) => (
                <div
                  key={i}
                  ref={(el) => {
                    leaves.current[i] = el;
                  }}
                  className="book-leaf absolute inset-y-0 right-0 w-1/2"
                  style={{ zIndex: 40 - i }}
                >
                  <div className="book-face absolute inset-0" data-face>
                    <RightPage c={c} i={i} />
                  </div>
                  <div className="book-face book-face-back absolute inset-0">
                    <LeftPage c={chapters[i + 1]} i={i + 1} />
                  </div>
                  <div
                    ref={(el) => {
                      shades.current[i] = el;
                    }}
                    className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(35,15,8,0.55),rgba(35,15,8,0)_70%)] opacity-0"
                  />
                </div>
              ))}

              {/* reliure : ombre au creux du livre */}
              <div className="book-gutter pointer-events-none absolute inset-y-0 left-1/2 z-[70] w-[9%] -translate-x-1/2" />
              {/* signet en soie */}
              <div className="book-ribbon pointer-events-none absolute -bottom-[9%] left-[53%] z-[71] h-[16%] w-[14px]" />

              {/* plume */}
              <div ref={quill} className="pointer-events-none absolute left-0 top-0 z-[80] opacity-0 transition-opacity duration-300" aria-hidden="true">
                <svg width="74" height="120" viewBox="0 0 74 120" className="-translate-y-[119px] -translate-x-[3px] drop-shadow-[6px_10px_8px_rgba(35,15,8,0.35)]">
                  <defs>
                    <linearGradient id="feather" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0" stopColor="#f4ead8" />
                      <stop offset="0.45" stopColor="#8a6a4a" />
                      <stop offset="1" stopColor="#3a2214" />
                    </linearGradient>
                  </defs>
                  <path d="M70 2 C40 10 18 40 10 78 C22 60 40 44 70 2 Z" fill="url(#feather)" stroke="#2a160c" strokeWidth="0.9" />
                  <path d="M70 2 C52 26 30 56 12 86" stroke="#8a7760" strokeWidth="1.2" fill="none" />
                  <path d="M58 14 l-10 3 M50 24 l-11 3 M42 35 l-11 3 M34 47 l-10 3 M27 58 l-9 3" stroke="#f0e2c8" strokeOpacity="0.55" strokeWidth="0.8" />
                  <path d="M12 86 L4 116" stroke="#3a2412" strokeWidth="2.4" strokeLinecap="round" />
                  <path d="M4 116 L2 120" stroke="#1a0c05" strokeWidth="1.6" strokeLinecap="round" />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

function easeInOut(t: number) {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

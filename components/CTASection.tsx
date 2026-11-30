import Link from "next/link";
import Reveal from "./ScrollReveal";
import { getContent } from "@/lib/content";

export default async function CTASection() {
  const t = await getContent();
  return (
    <section className="relative overflow-hidden bg-[#EFE6D6] py-20 md:py-28">
      {/* Halos dorés flous derrière la bulle, pour que le verre se voie */}
      <div className="pointer-events-none absolute left-[12%] top-1/2 h-[380px] w-[380px] -translate-y-1/2 rounded-full bg-[#d8b995]/60 blur-[90px]" />
      <div className="pointer-events-none absolute right-[10%] top-1/3 h-[340px] w-[340px] rounded-full bg-[#a18c79]/45 blur-[90px]" />
      <div className="pointer-events-none absolute bottom-0 left-1/2 h-[260px] w-[520px] -translate-x-1/2 rounded-full bg-[#c9a27a]/35 blur-[90px]" />

      <div className="container-xl relative">
        <Reveal className="cta-glass mx-auto max-w-5xl px-7 py-14 text-center md:px-16 md:py-20">
          <div className="relative">
            <p className="mb-5 text-xs font-semibold uppercase tracking-[0.28em] text-brown-500">{t("cta.eyebrow")}</p>
            <h2 className="mx-auto max-w-xl text-balance font-heading text-3xl font-medium tracking-tight text-ink-950 md:text-4xl">
              {t("cta.title")}
            </h2>
            <p className="mx-auto mt-5 max-w-lg text-balance text-brown-800/70">
              {t("cta.text")}
            </p>
            <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                href="/contact#devis"
                className="inline-flex items-center justify-center rounded-full bg-ink-950 px-7 py-3.5 text-sm font-medium tracking-wide text-beige-50 shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_10px_24px_-8px_rgba(29,22,15,0.6)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_16px_30px_-10px_rgba(29,22,15,0.7)]"
              >
                Demander un devis
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center justify-center rounded-full border border-white/80 bg-white/55 px-7 py-3.5 text-sm font-medium tracking-wide text-ink-950 shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_8px_20px_-8px_rgba(78,58,34,0.3)] backdrop-blur transition-all duration-300 hover:-translate-y-0.5 hover:bg-white/80"
              >
                Prendre rendez-vous
              </Link>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

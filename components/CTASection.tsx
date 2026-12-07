import Link from "next/link";
import Reveal from "./ScrollReveal";
import { getContent } from "@/lib/content";

export default async function CTASection() {
  const t = await getContent();
  return (
    <section className="relative overflow-hidden bg-[#D7C9B8] py-20 md:py-28">
      {/* Halos dorés flous derrière la bulle, pour que le verre se voie */}
      <div className="pointer-events-none absolute left-[12%] top-1/2 h-[380px] w-[380px] -translate-y-1/2 rounded-full bg-[#bfae9a]/60 blur-[90px]" />
      <div className="pointer-events-none absolute right-[10%] top-1/3 h-[340px] w-[340px] rounded-full bg-[#a18c79]/45 blur-[90px]" />
      <div className="pointer-events-none absolute bottom-0 left-1/2 h-[260px] w-[520px] -translate-x-1/2 rounded-full bg-[#c9a27a]/35 blur-[90px]" />

      <div className="container-xl relative">
        <Reveal className="bordeaux-glass relative overflow-hidden !rounded-[36px] mx-auto max-w-5xl px-7 py-14 text-center md:px-16 md:py-20">
          <div className="relative">
            <p className="mb-5 text-xs font-semibold uppercase tracking-[0.28em] text-[#E9C9B0]">{t("cta.eyebrow")}</p>
            <h2 className="mx-auto max-w-xl text-balance font-heading text-3xl font-medium tracking-tight text-[#F5ECDF] md:text-4xl">
              {t("cta.title")}
            </h2>
            <p className="mx-auto mt-5 max-w-lg text-balance text-[#F5ECDF]/70">
              {t("cta.text")}
            </p>
            <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                href="/contact#devis"
                className="inline-flex items-center justify-center rounded-full border border-[#ffd2d7]/35 bg-[#2A050D] px-7 py-3.5 text-sm font-medium tracking-wide text-[#F5ECDF] shadow-[inset_0_1px_0_rgba(255,220,225,0.2),0_10px_24px_-10px_rgba(0,0,0,0.6)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#6b4a33]/60 hover:bg-[#230F08]"
              >
                Demander un devis
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center justify-center rounded-full border border-white/80 bg-[#F5ECDF] px-7 py-3.5 text-sm font-medium tracking-wide text-[#400A16] shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_8px_20px_-8px_rgba(78,58,34,0.3)] backdrop-blur transition-all duration-300 hover:-translate-y-0.5 hover:bg-white"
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

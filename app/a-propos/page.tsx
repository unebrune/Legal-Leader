import type { Metadata } from "next";
import SectionHeading from "@/components/SectionHeading";
import CTASection from "@/components/CTASection";
import Reveal from "@/components/ScrollReveal";
import RichText from "@/components/RichText";
import { getContent, toParagraphs } from "@/lib/content";
import JuristBook from "@/components/JuristBook";
import MethodPath from "@/components/MethodPath";

export const metadata: Metadata = {
  title: "À propos",
  description:
    "LegalLeader, cabinet de droit des affaires à Paris : mission, valeurs, méthodologie et positionnement legal tech au service des entrepreneurs.",
};

export const revalidate = 300;

export default async function AboutPage() {
  const t = await getContent();
  return (
    <>
      {/* Header : paysage de montagnes en fond, texte centré */}
      <section
        className="hero-video-section relative overflow-hidden bg-ink-950 bg-cover bg-center"
        style={{ backgroundImage: "url(/a-propos-salon.jpg)" }}
      >
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(35,15,8,0.62)_0%,rgba(42,29,18,0.5)_55%,rgba(42,29,18,0.35)_100%)]" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-ink-950/70 to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-ink-950" />

        <div className="container-xl relative flex min-h-[80svh] flex-col items-center justify-center pb-20 pt-32 text-center md:pb-24 md:pt-36">
          <p className="eyebrow mb-5 text-[10px] animate-fade-up md:text-[11px]">{t("about.hero.eyebrow")}</p>
          <h1
            className="mx-auto max-w-2xl text-balance font-heading text-3xl font-medium leading-[1.12] tracking-tight text-beige-50 animate-fade-up md:text-[2.6rem]"
            style={{ animationDelay: "80ms" }}
          >
            {t("about.hero.title")}
          </h1>
          <div
            className="mx-auto mt-6 max-w-xl space-y-4 text-balance text-[15px] leading-relaxed text-beige-100/80 animate-fade-up md:text-base"
            style={{ animationDelay: "160ms" }}
          >
            <RichText text={t("about.hero.text")} />
          </div>
        </div>
      </section>

      {/* Notre mission — papier peint damassé bordeaux, image à gauche, cartes de verre à droite */}
      <section
        className="relative overflow-x-clip bg-[#3a0a14] pb-16 pt-20 md:pb-24 md:pt-28"
        style={{ backgroundImage: "url(/papier-peint-bordeaux-v2.jpg)", backgroundRepeat: "repeat", backgroundSize: "592px auto" }}
      >
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(40,10,16,0.1)_0%,rgba(30,8,12,0.45)_100%)]" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-ink-950/60 to-transparent" />

        <div className="container-xl relative">
          <Reveal className="mx-auto mb-12 max-w-2xl text-center md:mb-16">
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.28em] text-[#E9C9B0]">{t("about.mission.eyebrow")}</p>
            <h2 className="text-balance font-heading text-3xl font-medium tracking-tight text-[#F5ECDF] md:text-4xl">
              {t("about.mission.title")}
            </h2>
          </Reveal>

          <div className="mx-auto grid max-w-7xl items-start gap-10 lg:grid-cols-[0.62fr_1.38fr] lg:gap-12">
            {/* Image du bureau, sans bordure, en zoom lent continu — reste visible pendant le défilement */}
            <div className="lg:sticky lg:top-0 lg:flex lg:h-screen lg:items-center lg:pt-16">
              <div className="relative mx-auto w-full max-w-md overflow-hidden rounded-[30px] shadow-[0_40px_80px_-30px_rgba(0,0,0,0.7)]">
                <img
                  src="/mission-bureau.jpg"
                  alt="Bureau du cabinet LegalLeader"
                  className="hero-zoom aspect-[4/5] w-full object-cover lg:max-h-[68vh]"
                />
                <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,rgba(29,10,14,0.45),transparent_45%)]" />
                <div className="absolute bottom-5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-white/40 bg-white/15 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.5),0_8px_20px_-8px_rgba(0,0,0,0.5)] backdrop-blur-md">
                  Droit des affaires
                </div>
              </div>
            </div>

            {/* Livre de juriste : la plume écrit chaque chapitre, puis la page se tourne */}
            <JuristBook
              chapters={toParagraphs(t("about.mission.text")).map((text, i) => ({
                label: ["Nos domaines d'intervention", "Notre équipe", "La relation client", "Notre ambition"][i] ?? "",
                text,
              }))}
            />
          </div>
        </div>
      </section>

      {/* Nos engagements — fond beige, valeurs en rectangles de verre qui apparaissent au défilement */}
      <section className="relative overflow-x-clip bg-[#D7C9B8] pb-24 pt-10 md:pb-32 md:pt-16">
        <div className="pointer-events-none absolute left-1/2 top-1/2 h-[460px] w-[900px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#bfae9a]/40 blur-[120px]" />
        <div className="container-xl relative">
          <Reveal className="mx-auto max-w-2xl text-center">
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.28em] text-[#400A16]">{t("about.values.eyebrow")}</p>
            <h2 className="text-balance font-heading text-3xl font-medium tracking-tight text-ink-950 md:text-4xl">
              {t("about.values.title")}
            </h2>
          </Reveal>
          <div className="mx-auto mt-12 grid max-w-5xl gap-5 sm:grid-cols-2 md:mt-16 md:gap-6">
            {[
              { title: "Rigueur", text: "Une exigence constante dans l'analyse juridique et la rédaction de vos actes." },
              { title: "Éthique", text: "Transparence totale sur les délais, les honoraires et les risques identifiés." },
              { title: "Efficacité digitale", text: "Des outils modernes pour fluidifier chaque échange et chaque formalité." },
              { title: "Engagement client", text: "Un juriste dédié, joignable, investi dans la réussite de votre projet." },
            ].map((v, i) => (
              <Reveal key={v.title} delay={i * 160} className="h-full">
                <div className="bordeaux-card group h-full px-7 py-9 text-center transition-transform duration-500 hover:-translate-y-1.5 md:px-9 md:py-11">
                  <span className="mission-pill-dark relative inline-flex rounded-full px-5 py-2 font-heading text-sm font-medium tracking-wide text-white md:text-base">
                    {v.title}
                  </span>
                  <p className="relative mx-auto mt-5 max-w-sm text-[15px] leading-relaxed text-white/85">{v.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Notre méthodologie — chemin doré qui se dessine au scroll, étapes en verre liquide */}
      <section className="relative overflow-x-clip bg-[linear-gradient(180deg,#22050b_0%,#400A16_50%,#22050b_100%)] py-20 md:py-32">
        <div className="pointer-events-none absolute -left-32 top-1/4 h-[520px] w-[520px] rounded-full bg-[#7a1f33]/30 blur-[120px]" />
        <div className="pointer-events-none absolute -right-32 top-1/2 h-[520px] w-[520px] rounded-full bg-[#c9a27a]/15 blur-[120px]" />
        <div className="pointer-events-none absolute bottom-0 left-1/3 h-[360px] w-[520px] rounded-full bg-[#5a1222]/40 blur-[100px]" />

        <div className="container-xl relative">
          <Reveal className="mx-auto mb-14 max-w-2xl text-center md:mb-20">
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.28em] text-gold-400">{t("about.method.eyebrow")}</p>
            <h2 className="text-balance font-heading text-3xl font-medium tracking-tight text-beige-50 md:text-5xl">
              {t("about.method.title")}
            </h2>
            <p className="mx-auto mt-5 max-w-xl text-balance text-base leading-relaxed text-beige-100/70">{t("about.method.text")}</p>
          </Reveal>

          <MethodPath
            steps={[
              { title: "Diagnostic initial", text: "Analyse approfondie de votre situation et de vos objectifs avant toute recommandation." },
              { title: "Suivi digitalisé", text: "Espace client sécurisé pour centraliser documents, échanges et statut de votre dossier en temps réel." },
              { title: "Contrôle qualité", text: "Double relecture juridique systématique avant toute transmission ou dépôt officiel." },
            ]}
          />
        </div>
      </section>

      {/* Notre positionnement — bloc marron détaché, angles arrondis, posé sur le beige */}
      <div className="bg-[#D7C9B8] px-3 py-6 sm:px-5 md:px-8 md:py-10">
      <section className="section-pad relative overflow-hidden rounded-[32px] bg-ink-950 shadow-[0_30px_60px_-30px_rgba(35,15,8,0.6)] md:rounded-[56px]">
        <div className="container-xl">
          <SectionHeading
            eyebrow={t("about.position.eyebrow")}
            title={t("about.position.title")}
            align="center"
          />
          <Reveal delay={80} className="mx-auto mt-6 max-w-2xl space-y-5 text-balance text-center text-base leading-relaxed text-beige-100/65">
            <RichText text={t("about.position.text")} />
          </Reveal>
        </div>
      </section>
      </div>

      <CTASection />
    </>
  );
}

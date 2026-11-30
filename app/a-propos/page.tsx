import type { Metadata } from "next";
import { Target, Compass, Workflow, Award } from "lucide-react";
import SectionHeading from "@/components/SectionHeading";
import ValueCard from "@/components/ValueCard";
import CTASection from "@/components/CTASection";
import Reveal from "@/components/ScrollReveal";
import RichText from "@/components/RichText";
import { getContent } from "@/lib/content";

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
        style={{ backgroundImage: "url(/a-propos-montagnes.jpg)" }}
      >
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(29,22,15,0.62)_0%,rgba(42,29,18,0.5)_55%,rgba(42,29,18,0.35)_100%)]" />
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

      <section className="section-pad">
        <div className="container-xl grid gap-14 md:grid-cols-2 md:gap-20">
          <SectionHeading
            eyebrow={t("about.mission.eyebrow")}
            title={t("about.mission.title")}
          />
          <Reveal delay={80} className="space-y-5 text-justify hyphens-auto text-base leading-relaxed text-beige-100/65">
            <RichText text={t("about.mission.text")} />
          </Reveal>
        </div>
      </section>

      <section className="section-pad border-t border-beige-100/10">
        <div className="container-xl">
          <SectionHeading
            eyebrow={t("about.values.eyebrow")}
            title={t("about.values.title")}
            align="center"
          />
          <div className="mx-auto mt-14 grid max-w-4xl gap-9 sm:grid-cols-2">
            <ValueCard
              index={0}
              icon={Target}
              title="Rigueur"
              description="Une exigence constante dans l'analyse juridique et la rédaction de vos actes."
            />
            <ValueCard
              index={1}
              icon={Compass}
              title="Éthique"
              description="Transparence totale sur les délais, les honoraires et les risques identifiés."
            />
            <ValueCard
              index={2}
              icon={Workflow}
              title="Efficacité digitale"
              description="Des outils modernes pour fluidifier chaque échange et chaque formalité."
            />
            <ValueCard
              index={3}
              icon={Award}
              title="Engagement client"
              description="Un juriste dédié, joignable, investi dans la réussite de votre projet."
            />
          </div>
        </div>
      </section>

      <section className="section-pad border-t border-beige-100/10">
        <div className="container-xl grid gap-14 md:grid-cols-2 md:gap-20">
          <SectionHeading
            eyebrow={t("about.method.eyebrow")}
            title={t("about.method.title")}
            description={t("about.method.text")}
          />
          <div className="space-y-6">
            {[
              { title: "Diagnostic initial", text: "Analyse approfondie de votre situation et de vos objectifs avant toute recommandation." },
              { title: "Suivi digitalisé", text: "Espace client sécurisé pour centraliser documents, échanges et statut de votre dossier en temps réel." },
              { title: "Contrôle qualité", text: "Double relecture juridique systématique avant toute transmission ou dépôt officiel." },
            ].map((item, i) => (
              <Reveal key={item.title} delay={i * 90} className="flex gap-4">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-gold-500/30 font-heading text-xs font-medium text-gold-400">
                  {i + 1}
                </span>
                <div>
                  <h3 className="font-heading text-base font-medium text-beige-50">{item.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-beige-100/60">{item.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section-pad border-t border-beige-100/10">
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

      <CTASection />
    </>
  );
}

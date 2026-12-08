import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import SectionHeading from "@/components/SectionHeading";
import LawBookCover from "@/components/LawBookCover";
import CTASection from "@/components/CTASection";
import Reveal from "@/components/ScrollReveal";
import { services } from "@/lib/data/services";
import ScrollWords from "@/components/ScrollWords";
import MethodProgress from "@/components/MethodProgress";
import { getContent } from "@/lib/content";

export const metadata: Metadata = {
  title: "Nos services juridiques pour entreprises",
  description:
    "Création de société (SAS, SARL, SCI), modifications statutaires, fermeture d'entreprise, contrats commerciaux, propriété intellectuelle et veille juridique annuelle. Cabinet basé à Paris, intervenant dans toute la France.",
};

export const revalidate = 300;

export default async function ServicesPage() {
  const t = await getContent();
  return (
    <>
      {/* Header : fond animé, uniquement le grand titre */}
      <section className="hero-video-section relative overflow-hidden bg-ink-950">
        <div
          className="services-hero-bg absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: "url(/services-salon-royal.jpg)" }}
          aria-hidden="true"
        />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(35,15,8,0.55)_0%,rgba(42,29,18,0.45)_55%,rgba(42,29,18,0.3)_100%)]" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-ink-950/70 to-transparent" />

        <div className="container-xl relative flex min-h-[78svh] flex-col items-center justify-center pb-20 pt-32 text-center md:pt-36">
          <p className="eyebrow mb-5 text-[10px] animate-fade-up md:text-[11px]">{t("services.hero.eyebrow")}</p>
          <h1
            className="mx-auto max-w-3xl text-balance font-heading text-3xl font-medium leading-[1.12] tracking-tight text-white animate-fade-up [text-shadow:0_2px_30px_rgba(35,15,8,0.45)] md:text-[2.8rem]"
            style={{ animationDelay: "80ms" }}
          >
            {t("services.hero.title")}
          </h1>
        </div>
      </section>

      {/* Texte de présentation à gauche (justifié, s'écrit au défilement), image pleine hauteur à droite */}
      <section className="relative overflow-hidden bg-[#D7C9B8]">
        <div className="pointer-events-none absolute left-1/4 top-1/2 h-[460px] w-[620px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#E6DCCF] blur-[100px]" />

        {/* image : recouvre toute la moitié droite sur grand écran */}
        <div className="relative h-[320px] w-full sm:h-[420px] lg:absolute lg:inset-y-0 lg:right-0 lg:h-auto lg:w-1/2">
          <img
            src="/services-livre-maillet.jpg"
            alt="Code juridique ouvert, maillet de justice et statuette de la Justice"
            className="h-full w-full object-cover object-center"
          />
          <div className="pointer-events-none absolute inset-y-0 left-0 hidden w-24 bg-gradient-to-r from-[#D7C9B8]/70 to-transparent lg:block" />
        </div>

        <div className="container-xl relative py-16 md:py-24 lg:py-28">
          <div className="lg:w-1/2 lg:pr-14 xl:pr-20">
            <ScrollWords
              text={t("services.hero.text")}
              className="space-y-7 md:space-y-8"
              paragraphClassName="text-justify font-heading text-lg font-medium leading-[1.55] tracking-tight text-ink-950 [hyphens:auto] md:text-[1.3rem] md:leading-[1.55]"
            />
          </div>
        </div>
      </section>

      {/* Nos services : couvertures de codes juridiques sur papier peint bordeaux */}
      <section
        className="relative overflow-hidden bg-[#3a0a14] py-20 md:py-28"
        style={{ backgroundImage: "url(/papier-peint-bordeaux-v2.jpg)", backgroundRepeat: "repeat", backgroundSize: "592px auto" }}
      >
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(30,4,10,0.25)_0%,rgba(20,3,8,0.6)_100%)]" />
        <div className="container-xl relative">
          <Reveal className="mx-auto mb-14 max-w-2xl text-center md:mb-20">
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.28em] text-[#E9C9B0]">Nos expertises</p>
            <h2 className="font-heading text-4xl font-medium tracking-[0.08em] text-[#F5ECDF] md:text-6xl">NOS SERVICES</h2>
          </Reveal>
          <div className="mx-auto grid max-w-5xl grid-cols-1 gap-x-10 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((service, i) => (
              <LawBookCover key={service.slug} service={service} index={i} />
            ))}
          </div>
        </div>
      </section>

      {/* Méthode — bloc marron détaché aux angles arrondis ; barre dorée qui se remplit au défilement */}
      <div className="bg-[#D7C9B8] px-3 py-6 sm:px-5 md:px-8 md:py-10">
        <section className="relative overflow-clip rounded-[32px] bg-ink-950 py-20 shadow-[0_30px_60px_-30px_rgba(35,15,8,0.6)] [clip-path:inset(0_round_32px)] md:rounded-[56px] md:py-24 md:[clip-path:inset(0_round_56px)] lg:py-0">
          <div className="pointer-events-none absolute left-1/2 top-1/3 h-[420px] w-[900px] -translate-x-1/2 rounded-full bg-[#400A16]/25 blur-[140px]" />
          <div className="container-xl relative">
            <div className="mx-auto max-w-6xl">
              <MethodProgress
                header={
                  <SectionHeading
                    eyebrow="Une méthode claire"
                    title="Comment nous travaillons avec vous"
                    description="Chaque mission suit un cadre simple et transparent, du premier échange à la clôture de votre dossier."
                    align="center"
                  />
                }
                steps={[
                  { title: "Diagnostic", text: "Analyse de votre besoin et recommandation juridique personnalisée." },
                  { title: "Proposition", text: "Devis clair, délais annoncés, juriste dédié identifié." },
                  { title: "Exécution", text: "Rédaction, formalités et suivi via votre espace client sécurisé." },
                  { title: "Livraison", text: "Documents finalisés, notifications en temps réel, archivage sécurisé." },
                ]}
              />
            </div>
          </div>
        </section>
      </div>

      <CTASection />
    </>
  );
}

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import OfferingCard from "@/components/OfferingCard";
import LawBookCover from "@/components/LawBookCover";
import CTASection from "@/components/CTASection";
import Reveal from "@/components/ScrollReveal";
import { services, getServiceBySlug } from "@/lib/data/services";

export function generateStaticParams() {
  return services.map((s) => ({ slug: s.slug }));
}

export function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Metadata {
  const service = getServiceBySlug(params.slug);
  if (!service) return {};

  return {
    title: service.title,
    description: `${service.summary} Mots-clés : ${service.keywords.join(", ")}. Cabinet LegalLeader — Paris et toute la France.`,
  };
}

export default function ServiceDetailPage({
  params,
}: {
  params: { slug: string };
}) {
  const service = getServiceBySlug(params.slug);
  if (!service) notFound();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    serviceType: service.title,
    provider: {
      "@type": "LegalService",
      name: "LegalLeader",
    },
    areaServed: "FR",
    description: service.summary,
  };

  const otherServices = services.filter((s) => s.slug !== service.slug).slice(0, 3);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Header : soie bordeaux en fond, texte centré */}
      <section className="relative flex min-h-[78vh] items-center overflow-hidden bg-[#2a050d] pb-20 pt-36 md:pb-28 md:pt-40">
        <div
          className="hero-zoom absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: "url(/service-soie-bordeaux.jpg)" }}
        />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(20,3,8,0.25)_0%,rgba(20,3,8,0.6)_100%)]" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-black/45 to-transparent" />

        <div className="container-xl relative mx-auto flex max-w-4xl flex-col items-center text-center">
          <nav className="mb-8 text-xs text-[#F5ECDF]/60" aria-label="Fil d'ariane">
            <Link href="/services" className="hover:text-[#F5ECDF]">Services</Link>
            <span className="mx-2">/</span>
            <span className="text-[#F5ECDF]/85">{service.shortTitle}</span>
          </nav>
          <h1 className="text-balance font-heading text-4xl font-medium tracking-tight text-white [text-shadow:0_2px_30px_rgba(0,0,0,0.45)] md:text-6xl">
            {service.title}
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-balance text-lg leading-relaxed text-[#F5ECDF]/85">
            {service.intro}
          </p>
          <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href="/contact#devis" className="btn-primary">
              Demander un devis
              <ArrowRight size={16} />
            </Link>
            <Link href="/contact" className="btn-secondary">
              Parler à un juriste
            </Link>
          </div>
        </div>
      </section>

      {/* Ce que couvre cette prestation — papier peint bordeaux, plaques en relief */}
      <section
        className="relative overflow-hidden bg-[#3a0a14] py-20 md:py-28"
        style={{ backgroundImage: "url(/papier-peint-bordeaux-v2.jpg)", backgroundRepeat: "repeat", backgroundSize: "592px auto" }}
      >
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(30,4,10,0.25)_0%,rgba(20,3,8,0.6)_100%)]" />
        <div className="container-xl relative">
          <Reveal className="mx-auto mb-12 max-w-2xl text-center md:mb-16">
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.28em] text-[#E9C9B0]">La prestation</p>
            <h2 className="text-balance font-heading text-3xl font-medium tracking-tight text-[#F5ECDF] md:text-4xl">
              Ce que couvre cette prestation
            </h2>
          </Reveal>
          <div className="mx-auto grid max-w-5xl gap-7 md:grid-cols-2 md:gap-8">
            {service.offerings.map((offering, i) => (
              <OfferingCard key={offering.title} title={offering.title} description={offering.description} index={i} />
            ))}
          </div>
        </div>
      </section>

      {/* Méthodologie + FAQ — bloc marron détaché aux angles arrondis */}
      <div className="bg-[#D7C9B8] px-3 py-6 sm:px-5 md:px-8 md:py-10">
        <section className="relative overflow-hidden rounded-[32px] bg-ink-950 py-16 shadow-[0_30px_60px_-30px_rgba(35,15,8,0.6)] md:rounded-[56px] md:py-24">
          <div className="pointer-events-none absolute -left-40 top-10 h-[420px] w-[420px] rounded-full bg-[#400A16]/30 blur-[130px]" />
          <div className="pointer-events-none absolute -right-40 bottom-0 h-[420px] w-[420px] rounded-full bg-[#D7C9B8]/[0.06] blur-[120px]" />

          <div className="container-xl relative grid gap-16 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
            {/* Méthodologie : frise verticale à cachets de cire */}
            <div>
              <p className="mb-3 text-xs font-semibold uppercase tracking-[0.28em] text-[#E9C9B0]">Pas à pas</p>
              <h2 className="font-heading text-3xl font-medium tracking-tight text-[#F5ECDF] md:text-4xl">Notre méthodologie</h2>
              <ol className="relative mt-10">
                <span className="absolute bottom-6 left-[25px] top-6 w-px bg-gradient-to-b from-[#D7C9B8]/70 via-[#D7C9B8]/35 to-transparent" />
                {service.process.map((step, i) => (
                  <Reveal as="li" key={step} delay={i * 110} className="relative flex items-center gap-6 pb-7 last:pb-0">
                    <span className="mp-wax shrink-0 !h-[52px] !w-[52px] !text-[14px]">{["I", "II", "III", "IV", "V", "VI"][i] ?? i + 1}</span>
                    <div className="flex-1 rounded-2xl border border-[#D7C9B8]/[0.14] bg-white/[0.03] px-5 py-4 transition-colors duration-300 hover:border-[#D7C9B8]/30 hover:bg-white/[0.05]">
                      <p className="text-[15px] leading-relaxed text-[#F5ECDF]/85">{step}</p>
                    </div>
                  </Reveal>
                ))}
              </ol>
            </div>

            {/* FAQ : accordéon */}
            <div>
              <p className="mb-3 text-xs font-semibold uppercase tracking-[0.28em] text-[#E9C9B0]">Vos questions</p>
              <h2 className="font-heading text-3xl font-medium tracking-tight text-[#F5ECDF] md:text-4xl">Questions fréquentes</h2>
              <div className="mt-10 space-y-4">
                {service.faq.map((item, i) => (
                  <Reveal key={item.question} delay={i * 110}>
                    <details className="faq-item group" open={i === 0}>
                      <summary className="flex cursor-pointer list-none items-center justify-between gap-6 px-6 py-5 md:px-7">
                        <span className="font-book text-lg italic leading-snug text-[#F5ECDF] md:text-xl">{item.question}</span>
                        <span className="faq-toggle relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#D7C9B8]/40 text-[#D7C9B8]">
                          <span className="absolute h-px w-3.5 bg-current" />
                          <span className="faq-toggle-v absolute h-3.5 w-px bg-current" />
                        </span>
                      </summary>
                      <div className="faq-body">
                        <div className="overflow-hidden">
                          <p className="px-6 pb-6 text-[15px] leading-relaxed text-[#F5ECDF]/70 md:px-7">{item.answer}</p>
                        </div>
                      </div>
                    </details>
                  </Reveal>
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Autres services — bloc arrondi sur papier peint bordeaux, en couvertures de livres */}
      <div className="bg-[#D7C9B8] px-3 pb-6 sm:px-5 md:px-8 md:pb-10">
        <section
          className="relative overflow-hidden rounded-[32px] bg-[#3a0a14] py-16 shadow-[0_30px_60px_-30px_rgba(35,15,8,0.6)] md:rounded-[56px] md:py-24"
          style={{ backgroundImage: "url(/papier-peint-bordeaux-v2.jpg)", backgroundRepeat: "repeat", backgroundSize: "592px auto" }}
        >
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(30,4,10,0.25)_0%,rgba(20,3,8,0.6)_100%)]" />
          <div className="container-xl relative">
            <Reveal className="mx-auto mb-12 max-w-2xl text-center md:mb-16">
              <p className="mb-4 text-xs font-semibold uppercase tracking-[0.28em] text-[#E9C9B0]">Pour aller plus loin</p>
              <h2 className="text-balance font-heading text-3xl font-medium tracking-tight text-[#F5ECDF] md:text-4xl">
                Autres services associés
              </h2>
            </Reveal>
            <div className="mx-auto grid max-w-5xl grid-cols-1 gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {otherServices.map((s) => (
                <LawBookCover key={s.slug} service={s} index={services.findIndex((x) => x.slug === s.slug)} />
              ))}
            </div>
          </div>
        </section>
      </div>

      <CTASection />
    </>
  );
}

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, ArrowRight } from "lucide-react";
import OfferingCard from "@/components/OfferingCard";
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

      <section className="section-pad border-t border-beige-100/10">
        <div className="container-xl grid gap-14 md:grid-cols-2 md:gap-20">
          <div>
            <h2 className="font-heading text-2xl font-medium text-beige-50">
              Notre méthodologie
            </h2>
            <ol className="mt-8 space-y-6">
              {service.process.map((step, i) => (
                <Reveal as="li" key={step} delay={i * 90} className="flex gap-4">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-gold-500/30 font-heading text-xs font-medium text-gold-400">
                    {i + 1}
                  </span>
                  <p className="pt-1 text-sm leading-relaxed text-beige-100/70">{step}</p>
                </Reveal>
              ))}
            </ol>
          </div>

          <div>
            <h2 className="font-heading text-2xl font-medium text-beige-50">
              Questions fréquentes
            </h2>
            <div className="mt-8 space-y-5">
              {service.faq.map((item, i) => (
                <Reveal key={item.question} delay={i * 90} className="glass-panel p-6">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-gold-500" />
                    <div>
                      <h3 className="font-heading text-sm font-medium text-beige-50">
                        {item.question}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-beige-100/60">
                        {item.answer}
                      </p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="section-pad border-t border-beige-100/10">
        <div className="container-xl">
          <h2 className="font-heading text-2xl font-medium text-beige-50">
            Autres services associés
          </h2>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {otherServices.map((s) => (
              <Link
                key={s.slug}
                href={`/services/${s.slug}`}
                className="glass-panel group p-6 transition-all duration-300 ease-fluid hover:border-gold-500/30"
              >
                <h3 className="font-heading text-sm font-medium text-beige-50">{s.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-beige-100/55">{s.summary}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <CTASection />
    </>
  );
}

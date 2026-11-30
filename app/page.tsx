import Link from "next/link";
import { ArrowRight, ShieldCheck, Cpu, Gem, Waves, Sparkles } from "lucide-react";
import SectionHeading from "@/components/SectionHeading";
import ServiceCard from "@/components/ServiceCard";
import ValueCard from "@/components/ValueCard";
import Testimonials from "@/components/Testimonials";
import BlogCard from "@/components/BlogCard";
import CTASection from "@/components/CTASection";
import Reveal from "@/components/ScrollReveal";
import AnimatedCounter from "@/components/AnimatedCounter";
import { services } from "@/lib/data/services";
import { getPosts } from "@/lib/posts";
import { getContent } from "@/lib/content";
import RichText from "@/components/RichText";
import LogoMarquee from "@/components/LogoMarquee";

export const revalidate = 300;

export default async function HomePage() {
  const t = await getContent();
  const featuredServices = services.slice(0, 3);
  const latestPosts = (await getPosts()).slice(0, 3);

  return (
    <>
      {/* Hero */}
      <section className="hero-video-section relative overflow-hidden bg-ink-950 bg-cover bg-center" style={{ backgroundImage: "url(/hero-poster.jpg)" }}>
        <video
          className="hero-video pointer-events-none absolute inset-0 h-full w-full object-cover"
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          poster="/hero-poster.jpg"
          aria-hidden="true"
        >
          <source src="/hero-mobile.mp4" type="video/mp4" media="(max-width: 767px)" />
          <source src="/hero.mp4" type="video/mp4" />
        </video>
        {/* Voile brun pour garder le texte lisible sur la vidéo claire */}
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(100deg,rgba(29,22,15,0.92)_0%,rgba(42,29,18,0.78)_45%,rgba(42,29,18,0.45)_100%)]" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-ink-950" />
        <div className="pointer-events-none absolute inset-0 bg-noise opacity-[0.04]" />

        <div className="container-xl relative flex min-h-[100svh] flex-col justify-center pb-20 pt-36 md:pb-28 md:pt-44">
          <p className="eyebrow mb-6 animate-fade-up">
            {t("home.hero.eyebrow")}
          </p>
          <h1
            className="max-w-3xl text-balance font-heading text-4xl font-medium leading-[1.08] tracking-tight text-beige-50 animate-fade-up sm:text-5xl md:text-6xl"
            style={{ animationDelay: "80ms" }}
          >
            {t("home.hero.title")}
          </h1>
          <p
            className="mt-7 max-w-xl text-balance text-lg leading-relaxed text-beige-100/65 animate-fade-up"
            style={{ animationDelay: "160ms" }}
          >
            {t("home.hero.text")}
          </p>
          <div
            className="mt-10 flex flex-col gap-3 animate-fade-up sm:flex-row"
            style={{ animationDelay: "240ms" }}
          >
            <Link href="/contact#devis" className="btn-primary">
              Demander un devis
              <ArrowRight size={16} />
            </Link>
            <Link href="/contact" className="btn-secondary">
              PRENDRE RDV
            </Link>
          </div>

          <dl
            className="mt-20 grid max-w-2xl grid-cols-3 gap-8 border-t border-beige-100/10 pt-8 animate-fade-up"
            style={{ animationDelay: "320ms" }}
          >
            <div>
              <dt className="text-xs uppercase tracking-wide text-beige-100/45">Dossiers traités</dt>
              <dd className="mt-1 font-heading text-2xl font-medium text-beige-50">
                <AnimatedCounter value={10000} suffix="+" />
              </dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-beige-100/45">Délai moyen de constitution</dt>
              <dd className="mt-1 font-heading text-2xl font-medium text-beige-50">
                <AnimatedCounter value={24} suffix=" h" />
              </dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-beige-100/45">Couverture</dt>
              <dd className="mt-1 font-heading text-2xl font-medium text-beige-50">Toute la France</dd>
            </div>
          </dl>
        </div>
      </section>

      {/* Intro */}
      <section className="section-pad">
        <div className="container-xl grid gap-14 md:grid-cols-2 md:gap-20">
          <SectionHeading
            eyebrow={t("home.intro.eyebrow")}
            title={t("home.intro.title")}
          />
          <Reveal delay={80} className="space-y-5 text-base leading-relaxed text-beige-100/65">
            <RichText text={t("home.intro.text")} />
          </Reveal>
        </div>
      </section>
      {/* Ils nous ont fait confiance */}
<section className="section-pad border-t border-beige-100/10">
  <div className="container-xl">
    <SectionHeading title="Ils nous ont fait confiance" align="center" />
    <div className="mt-14">
      <LogoMarquee />
    </div>
  </div>
</section>

      {/* Services overview */}
      <section className="section-pad border-t border-beige-100/10">
        <div className="container-xl">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <SectionHeading
              eyebrow={t("home.expertise.eyebrow")}
              title={t("home.expertise.title")}
              description={t("home.expertise.text")}
            />
            <Link
              href="/services"
              className="link-underline inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-gold-400"
            >
              Voir tous les services
              <ArrowRight size={15} />
            </Link>
          </div>

          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {featuredServices.map((service, i) => (
              <ServiceCard key={service.slug} service={service} index={i} />
            ))}
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="section-pad border-t border-beige-100/10">
        <div className="container-xl grid gap-14 md:grid-cols-[0.9fr_1.1fr] md:gap-20">
          <SectionHeading
            eyebrow={t("home.values.eyebrow")}
            title={t("home.values.title")}
            description={t("home.values.text")}
          />
          <div className="grid gap-9 sm:grid-cols-2">
            <ValueCard
              index={0}
              icon={ShieldCheck}
              title="CONFIANCE"
              description="Confidentialité stricte, transparence sur les délais et les honoraires, engagement contractuel clair."
            />
            <ValueCard
              index={1}
              icon={Cpu}
              title="EXPERTISE TECHNIQUE"
              description="Des juristes spécialisés en droit des affaires, à jour des dernières évolutions réglementaires."
            />
            <ValueCard
              index={2}
              icon={Sparkles}
              title="MODERNITE"
              description="Une approche legal tech : espace client digital, suivi en temps réel, formalités automatisées."
            />
            <ValueCard
              index={3}
              icon={Gem}
              title="DISCRETION & EXIGENCE"
              description="Un service premium et sur mesure, pensé pour les dirigeants qui n'ont pas de temps à perdre."
            />
            <ValueCard
              index={4}
              icon={Waves}
              title="FLUIDITE"
              description="Des process simplifiés et un accompagnement sans friction, de la prise de contact à la clôture."
            />
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="section-pad border-t border-beige-100/10">
        <div className="container-xl">
          <SectionHeading
            eyebrow="Ils nous font confiance"
            title="La parole à nos clients"
            align="center"
          />
          <div className="mt-14">
            <Testimonials />
          </div>
        </div>
      </section>

      {/* Blog preview */}
      <section className="section-pad border-t border-beige-100/10">
        <div className="container-xl">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <SectionHeading
              eyebrow={t("home.blog.eyebrow")}
              title={t("home.blog.title")}
            />
            <Link
              href="/blog"
              className="link-underline inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-gold-400"
            >
              Voir tous les articles
              <ArrowRight size={15} />
            </Link>
          </div>
          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {latestPosts.map((post, i) => (
              <BlogCard key={post.slug} post={post} index={i} />
            ))}
          </div>
        </div>
      </section>

      <CTASection />
    </>
  );
}

import Link from "next/link";
import { ArrowRight, ShieldCheck, Cpu, Gem, Waves, Sparkles } from "lucide-react";
import SectionHeading from "@/components/SectionHeading";
import ServiceFan from "@/components/ServiceFan";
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

      {/* Services overview — éventail de cartes en verre sur fond beige */}
      <section className="relative overflow-hidden bg-[#EFE6D6] py-20 md:py-28">
        <div className="pointer-events-none absolute -left-40 top-24 h-[520px] w-[520px] rounded-full bg-[#d8b995]/45 blur-[110px]" />
        <div className="pointer-events-none absolute -right-32 bottom-0 h-[460px] w-[460px] rounded-full bg-[#a18c79]/35 blur-[110px]" />
        <div className="pointer-events-none absolute left-1/2 top-1/2 h-[380px] w-[640px] -translate-x-1/2 rounded-full bg-[#f8efe0] blur-[90px]" />

        <div className="container-xl relative">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <Reveal className="max-w-2xl">
              <p className="mb-4 text-xs font-semibold uppercase tracking-[0.28em] text-brown-500">{t("home.expertise.eyebrow")}</p>
              <h2 className="text-balance font-heading text-3xl font-medium tracking-tight text-ink-950 md:text-4xl">
                {t("home.expertise.title")}
              </h2>
              <p className="mt-4 text-balance text-base leading-relaxed text-brown-800/70">{t("home.expertise.text")}</p>
            </Reveal>
            <Link
              href="/services"
              className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-full border border-white/70 bg-white/50 px-5 py-2.5 text-sm font-medium text-ink-950 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_6px_16px_rgba(78,58,34,0.12)] backdrop-blur transition-colors hover:bg-white/80 md:self-auto"
            >
              Voir tous les services
              <ArrowRight size={15} />
            </Link>
          </div>

          <div className="mt-12 lg:mt-16">
            <ServiceFan
              services={services.map((s) => ({ slug: s.slug, title: s.title, summary: s.summary, icon: s.icon }))}
            />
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

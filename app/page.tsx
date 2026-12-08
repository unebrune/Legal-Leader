import Link from "next/link";
import { ArrowRight } from "lucide-react";
import SectionHeading from "@/components/SectionHeading";
import ServiceFan from "@/components/ServiceFan";
import Scales from "@/components/Scales";
import Testimonials from "@/components/Testimonials";
import BlogCard from "@/components/BlogCard";
import CTASection from "@/components/CTASection";
import Reveal from "@/components/ScrollReveal";
import AnimatedCounter from "@/components/AnimatedCounter";
import { services } from "@/lib/data/services";
import { getPosts } from "@/lib/posts";
import { getContent } from "@/lib/content";
import ScrollWords from "@/components/ScrollWords";
import LogoMarquee from "@/components/LogoMarquee";
import CurtainHem from "@/components/CurtainHem";

export const revalidate = 300;

export default async function HomePage() {
  const t = await getContent();
  const latestPosts = (await getPosts()).slice(0, 3);

  return (
    <>
      {/* Hero */}
      <section className="hero-video-section relative overflow-hidden bg-ink-950">
        {/* Photo de fond : léger zoom puis retour, en boucle */}
        <div
          className="hero-zoom absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: "url(/hero-bibliotheque.jpg)" }}
          aria-hidden="true"
        />
        {/* Voile léger : l'image est déjà sombre, on garde juste le centre lisible */}
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(20,6,4,0.55)_0%,rgba(20,6,4,0.3)_50%,rgba(20,6,4,0.15)_100%)]" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-ink-950" />
        <div className="pointer-events-none absolute inset-0 bg-noise opacity-[0.04]" />

        <div className="container-xl relative flex min-h-[100svh] flex-col items-center justify-center pb-16 pt-32 text-center md:pb-20 md:pt-36">
          <p className="eyebrow mb-5 text-[10px] animate-fade-up md:text-[11px]">
            {t("home.hero.eyebrow")}
          </p>
          <h1
            className="mx-auto max-w-2xl text-balance font-heading text-3xl font-medium leading-[1.1] tracking-tight text-beige-50 animate-fade-up sm:text-4xl md:text-5xl"
            style={{ animationDelay: "80ms" }}
          >
            {t("home.hero.title")}
          </h1>
          <p
            className="mx-auto mt-5 max-w-lg text-balance text-[15px] leading-relaxed text-beige-100/70 animate-fade-up md:text-base"
            style={{ animationDelay: "160ms" }}
          >
            {t("home.hero.text")}
          </p>
          <div
            className="mt-8 flex flex-col items-center justify-center gap-2.5 animate-fade-up sm:flex-row"
            style={{ animationDelay: "240ms" }}
          >
            <Link href="/contact#devis" className="inline-flex items-center justify-center rounded-full border border-[#6a1a2a]/60 bg-[#400A16] px-6 py-3 text-[13px] font-medium tracking-wide text-[#F5ECDF] shadow-[inset_0_1px_0_rgba(255,220,225,0.25),0_8px_22px_-8px_rgba(0,0,0,0.5)] transition-all duration-300 hover:border-[#6b4a33]/60 hover:bg-[#230F08]">
              Demander un devis
            </Link>
            <Link href="/contact" className="glass-pill !px-6 !py-3 !text-[13px]">
              Prendre rendez-vous
            </Link>
          </div>

          <dl
            className="mx-auto mt-14 grid w-full max-w-xl grid-cols-3 gap-4 border-t border-beige-100/15 pt-6 animate-fade-up md:mt-16 md:gap-8"
            style={{ animationDelay: "320ms" }}
          >
            <div>
              <dt className="flex min-h-[2.6em] items-end justify-center text-[10px] uppercase leading-tight tracking-wide text-beige-100/50 md:text-[11px]">Dossiers traités</dt>
              <dd className="mt-1 font-heading text-lg font-medium text-beige-50 md:text-xl">
                <AnimatedCounter value={10000} suffix="+" />
              </dd>
            </div>
            <div>
              <dt className="flex min-h-[2.6em] items-end justify-center text-[10px] uppercase leading-tight tracking-wide text-beige-100/50 md:text-[11px]">Délai moyen de constitution</dt>
              <dd className="mt-1 font-heading text-lg font-medium text-beige-50 md:text-xl">
                <AnimatedCounter value={24} suffix=" h" />
              </dd>
            </div>
            <div>
              <dt className="flex min-h-[2.6em] items-end justify-center text-[10px] uppercase leading-tight tracking-wide text-beige-100/50 md:text-[11px]">Couverture</dt>
              <dd className="mt-1 font-heading text-lg font-medium text-beige-50 md:text-xl">Toute la France</dd>
            </div>
          </dl>
        </div>
      </section>

      {/* Intro — texte centré qui s'écrit au défilement, fond papier peint bordeaux */}
      <section
        className="relative overflow-hidden bg-[#3a0a14] py-20 md:py-28"
        style={{ backgroundImage: "url(/papier-peint-bordeaux-v2.jpg)", backgroundRepeat: "repeat", backgroundSize: "592px auto" }}
      >
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(30,4,10,0.55)_0%,rgba(30,4,10,0.25)_55%,rgba(20,3,8,0.5)_100%)]" />
        <div className="container-xl relative mx-auto max-w-4xl text-center">
          <Reveal>
            <p className="mb-5 text-xs font-semibold uppercase tracking-[0.28em] text-[#E9C9B0]">{t("home.intro.eyebrow")}</p>
            <h2 className="mx-auto max-w-2xl text-balance font-heading text-2xl font-medium tracking-tight text-[#F5ECDF]/80 md:text-3xl">
              {t("home.intro.title")}
            </h2>
          </Reveal>
          <ScrollWords
            text={t("home.intro.text")}
            className="mx-auto mt-8 max-w-3xl space-y-6 md:mt-10 md:space-y-7"
            paragraphClassName="text-balance font-heading text-lg font-medium leading-[1.45] tracking-tight text-[#F5ECDF] md:text-[1.55rem] md:leading-[1.4]"
          />
        </div>
      </section>

      {/* Ils nous ont fait confiance */}
      <section className="relative z-20 border-t border-beige-100/10 bg-ink-950 pb-14 pt-10 md:pb-16 md:pt-12">
        <div className="container-xl">
          <p className="mb-7 text-center text-xs font-semibold uppercase tracking-[0.28em] text-gold-500">
            Ils nous ont fait confiance
          </p>
          <LogoMarquee />
        </div>
        <CurtainHem />
      </section>

      {/* Services overview — éventail de cartes en verre sur fond beige */}
      <section className="relative overflow-hidden bg-[#D7C9B8] py-20 md:py-28">
        <div className="pointer-events-none absolute -left-40 top-24 h-[520px] w-[520px] rounded-full bg-[#bfae9a]/45 blur-[110px]" />
        <div className="pointer-events-none absolute -right-32 bottom-0 h-[460px] w-[460px] rounded-full bg-[#a18c79]/35 blur-[110px]" />
        <div className="pointer-events-none absolute left-1/2 top-1/2 h-[380px] w-[640px] -translate-x-1/2 rounded-full bg-[#E6DCCF] blur-[90px]" />

        {/* Marteau de juge, fixe en haut à droite : seul son geste suit le défilement */}
        <Scales className="pointer-events-none absolute right-[3%] top-24 hidden h-[230px] w-[225px] lg:block xl:right-[6%] xl:top-24 xl:h-[270px] xl:w-[262px]" />

        <div className="container-xl relative">
          <Reveal className="mx-auto max-w-2xl text-center">
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.28em] text-[#400A16]">{t("home.expertise.eyebrow")}</p>
            <h2 className="text-balance font-heading text-3xl font-medium tracking-tight text-ink-950 md:text-4xl">
              {t("home.expertise.title")}
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-balance text-base leading-relaxed text-brown-800/70">{t("home.expertise.text")}</p>
            <Link
              href="/services"
              className="mt-7 inline-flex items-center gap-1.5 rounded-full border border-[#6a1a2a]/60 bg-[#400A16] px-5 py-2.5 text-sm font-medium text-[#F5ECDF] shadow-[inset_0_1px_0_rgba(255,220,225,0.25),0_6px_16px_-6px_rgba(64,10,22,0.55)] transition-all duration-300 hover:border-[#6b4a33]/60 hover:bg-[#230F08]"
            >
              Voir tous les services
              <ArrowRight size={15} />
            </Link>
          </Reveal>

          <div className="mt-12 lg:mt-16">
            <ServiceFan
              services={services.map((s) => ({ slug: s.slug, title: s.title, summary: s.summary }))}
            />
          </div>
        </div>
      </section>

      {/* Values — photo « coincée » derrière (effet parallaxe) et bulles en verre */}
      <section className="parallax-section relative overflow-hidden py-24 md:py-32">
        <div className="parallax-bg" style={{ backgroundImage: "url(/bureau-cabinet.jpg)" }} aria-hidden="true" />
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(100deg,rgba(35,15,8,0.9)_0%,rgba(35,15,8,0.7)_45%,rgba(35,15,8,0.45)_100%)]" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-ink-950/70 to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-ink-950 to-transparent" />

        <div className="container-xl relative grid gap-14 lg:grid-cols-[0.85fr_1.15fr] lg:items-center lg:gap-20">
          <SectionHeading
            eyebrow={t("home.values.eyebrow")}
            title={t("home.values.title")}
            titleClassName="text-[#D7C9B8]"
            description={t("home.values.text")}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              { title: "Confiance", text: "Confidentialité stricte, transparence sur les délais et les honoraires, engagement contractuel clair." },
              { title: "Expertise technique", text: "Des juristes spécialisés en droit des affaires, à jour des dernières évolutions réglementaires." },
              { title: "Modernité", text: "Une approche legal tech : espace client digital, suivi en temps réel, formalités automatisées." },
              { title: "Discrétion & exigence", text: "Un service premium et sur mesure, pensé pour les dirigeants qui n'ont pas de temps à perdre." },
              { title: "Fluidité", text: "Des process simplifiés et un accompagnement sans friction, de la prise de contact à la clôture." },
            ].map((v, i) => (
              <Reveal key={v.title} delay={i * 90} className={i === 4 ? "sm:col-span-2" : ""}>
                <div className="value-glass h-full p-6">
                  <span className="glass-pill !px-4 !py-2 text-[11px] uppercase tracking-[0.18em]">{v.title}</span>
                  <p className="mt-4 text-sm leading-relaxed text-beige-100/80">{v.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials — avis qui défilent en cartes bordeaux sur fond beige */}
      <section className="relative overflow-hidden bg-[#D7C9B8] pb-8 pt-20 md:pb-12 md:pt-28">
        <div className="pointer-events-none absolute -right-40 -top-20 h-[480px] w-[480px] rounded-full bg-[#bfae9a]/45 blur-[110px]" />
        <div className="pointer-events-none absolute -left-32 bottom-0 h-[420px] w-[420px] rounded-full bg-[#a18c79]/30 blur-[110px]" />

        <div className="container-xl relative">
          <Reveal className="mx-auto max-w-2xl text-center">
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.28em] text-[#400A16]">Ils nous font confiance</p>
            <h2 className="text-balance font-heading text-3xl font-medium tracking-tight text-ink-950 md:text-4xl">
              La parole à nos clients
            </h2>
          </Reveal>
        </div>
        <div className="relative mt-8 md:mt-12">
          <Testimonials />
        </div>
      </section>

      {/* Blog preview — bloc marron aux angles arrondis, posé sur le beige */}
      <div className="bg-[#D7C9B8] px-3 py-6 sm:px-5 md:px-8 md:py-10">
      <section className="relative overflow-hidden rounded-[32px] bg-ink-950 py-20 shadow-[0_30px_60px_-30px_rgba(35,15,8,0.6)] md:rounded-[56px] md:py-28">
        <div className="pointer-events-none absolute left-1/2 top-1/3 h-[520px] w-[900px] -translate-x-1/2 rounded-full bg-[#bfae9a]/[0.12] blur-[120px]" />
        <div className="container-xl relative">
          <Reveal className="mx-auto max-w-2xl text-center">
            <p className="eyebrow mb-4">{t("home.blog.eyebrow")}</p>
            <h2 className="text-balance font-heading text-3xl font-medium tracking-[0.06em] text-[#D7C9B8] md:text-6xl">
              {t("home.blog.title")}
            </h2>
          </Reveal>

          <div className="mx-auto mt-12 grid max-w-[1320px] gap-7 md:mt-16 md:grid-cols-3 lg:gap-8">
            {latestPosts.map((post, i) => (
              <BlogCard key={post.slug} post={post} index={i} />
            ))}
          </div>

          <div className="mt-12 flex justify-center">
            <Link href="/blog" className="inline-flex items-center gap-2 rounded-full border border-[#6a1a2a]/60 bg-[#400A16] px-6 py-3 text-sm font-medium text-[#F5ECDF] shadow-[inset_0_1px_0_rgba(255,220,225,0.25),0_8px_22px_-8px_rgba(0,0,0,0.5)] transition-all duration-300 hover:border-[#6b4a33]/60 hover:bg-[#230F08]">
              Voir toutes les actualités
              <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </section>
      </div>

      <CTASection />
    </>
  );
}

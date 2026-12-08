import type { Metadata } from "next";
import { MapPin, Phone, Mail, MessageCircle, Linkedin, Clock } from "lucide-react";
import ContactForm from "@/components/ContactForm";
import Reveal from "@/components/ScrollReveal";
import RichText from "@/components/RichText";
import { getContent } from "@/lib/content";

export const metadata: Metadata = {
  title: "Contact & Devis",
  description:
    "Contactez LegalLeader pour un devis ou une consultation en droit des affaires. Cabinet basé à Paris, intervention dans toute la France.",
};

export const revalidate = 300;

export default async function ContactPage() {
  const t = await getContent();
  return (
    <>
      {/* Header : grande bibliothèque en fond, texte centré */}
      <section className="relative flex min-h-[72vh] items-center overflow-hidden bg-ink-950 pb-20 pt-36 md:pb-28 md:pt-40">
        <div
          className="hero-zoom absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: "url(/contact-bibliotheque.jpg)" }}
        />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(20,6,4,0.62)_0%,rgba(20,6,4,0.35)_55%,rgba(20,6,4,0.2)_100%)]" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-black/45 to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-b from-transparent to-ink-950" />

        <div className="container-xl relative mx-auto flex max-w-3xl flex-col items-center text-center">
          <p className="mb-5 text-xs font-semibold uppercase tracking-[0.28em] text-[#E9C9B0]">{t("contact.hero.eyebrow")}</p>
          <h1 className="text-balance font-heading text-4xl font-medium tracking-tight text-white [text-shadow:0_2px_30px_rgba(0,0,0,0.5)] md:text-6xl">
            {t("contact.hero.title")}
          </h1>
          <div className="mx-auto mt-6 max-w-2xl space-y-5 text-balance text-lg leading-relaxed text-[#F5ECDF]/85">
            <RichText text={t("contact.hero.text")} />
          </div>
        </div>
      </section>

      <section id="devis" className="section-pad scroll-mt-24">
        <div className="container-xl grid gap-12 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
          <Reveal className="space-y-8">
            <div className="contact-panel p-7 md:p-8">
              <h2 className="mb-5 text-xs font-semibold uppercase tracking-[0.28em] text-[#400A16]">Coordonnées</h2>
              <ul className="space-y-4 text-sm">
                <li className="flex items-start gap-3">
                  <MapPin size={18} className="mt-0.5 shrink-0 text-[#400A16]" />
                  <span className="text-ink-950/80">
                    Avenue Marceau
                    <br />
                    75008 PARIS
                  </span>
                </li>
                <li className="flex items-center gap-3">
                  <Phone size={18} className="shrink-0 text-[#400A16]" />
                  <a href="tel:+33781239321" className="text-ink-950/80 hover:text-[#400A16]">
                    +33 7 81 23 93 21
                  </a>
                </li>
                <li className="flex items-center gap-3">
                  <Mail size={18} className="shrink-0 text-[#400A16]" />
                  <a href="mailto:contact@legal-leader.fr" className="text-ink-950/80 hover:text-[#400A16]">
                    contact@legal-leader.fr
                  </a>
                </li>
                <li className="flex items-center gap-3">
                  <Clock size={18} className="shrink-0 text-[#400A16]" />
                  <span className="text-ink-950/80">Lun–Ven, 9h–19h</span>
                </li>
              </ul>

              <div className="mt-6 flex gap-3 border-t border-[#400A16]/15 pt-6">
                <a
                  href="https://wa.me/33600000000"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#400A16]/25 text-[#400A16] transition-colors hover:bg-[#400A16] hover:text-[#F5ECDF] hover:border-[#400A16] hover:text-[#400A16]"
                  aria-label="WhatsApp"
                >
                  <MessageCircle size={17} />
                </a>
                <a
                  href="https://linkedin.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#400A16]/25 text-[#400A16] transition-colors hover:bg-[#400A16] hover:text-[#F5ECDF] hover:border-[#400A16] hover:text-[#400A16]"
                  aria-label="LinkedIn"
                >
                  <Linkedin size={17} />
                </a>
              </div>
            </div>

            <div className="contact-panel p-2.5">
              <iframe
                title="Localisation du cabinet LegalLeader, avenue Marceau, Paris"
                src="https://maps.google.com/maps?q=Avenue%20Marceau%2C%2075008%20Paris&z=15&hl=fr&output=embed"
                width="100%"
                height="300"
                className="block rounded-[20px]"
                style={{ border: 0, filter: "sepia(0.25) saturate(0.85)" }}
                loading="lazy"
                allowFullScreen
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </Reveal>

          <Reveal delay={100}>
            <ContactForm />
          </Reveal>
        </div>
      </section>
    </>
  );
}

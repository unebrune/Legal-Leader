
type Testimonial = {
  quote: string;
  name: string;
  role: string;
};

// Placeholder testimonials — replace with verified client quotes once provided.
const TESTIMONIALS: Testimonial[] = [
  {
    quote:
      "LegalLeader a structuré la création de notre SAS en moins d'une semaine, avec une clarté et une réactivité rares dans le secteur juridique.",
    name: "T. Moreau",
    role: "Fondateur, société de conseil — Paris",
  },
  {
    quote:
      "Un accompagnement précis sur nos modifications statutaires, avec un suivi digitalisé qui nous a fait gagner un temps précieux.",
    name: "S. Bakri",
    role: "Dirigeant, SARL commerce — Île-de-France",
  },
  {
    quote:
      "Le dépôt de notre marque a été géré de bout en bout, avec une pédagogie appréciable sur chaque étape de la procédure.",
    name: "A. Lefèvre",
    role: "Co-fondatrice, start-up tech — Paris",
  },
];

/**
 * Avis clients qui défilent automatiquement (pause au survol),
 * en cartes de verre sur fond beige.
 */
export default function Testimonials() {
  // Liste dupliquée pour une boucle continue
  const track = [...TESTIMONIALS, ...TESTIMONIALS, ...TESTIMONIALS, ...TESTIMONIALS];

  return (
    <div className="group relative overflow-hidden pb-20 pt-6 [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)] md:[mask-image:linear-gradient(to_right,transparent,black_14%,black_86%,transparent)]">

      <div className="flex w-max animate-testimonials gap-5 px-6 group-hover:[animation-play-state:paused] md:gap-6">
        {track.map((t, i) => (
          <figure
            key={i}
            aria-hidden={i >= TESTIMONIALS.length}
            className="service-glass relative flex w-[300px] shrink-0 flex-col p-7 md:w-[400px] md:p-9"
          >
            <span aria-hidden className="relative font-heading text-6xl leading-none text-brown-500/30">“</span>
            <blockquote className="relative -mt-3 flex-1 text-[15px] leading-relaxed text-ink-950/85 md:text-base">
              {t.quote}
            </blockquote>
            <figcaption className="relative mt-7 flex items-center gap-3 border-t border-brown-700/10 pt-5">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/80 bg-white/55 font-heading text-sm font-medium text-brown-700 shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_4px_12px_rgba(78,58,34,0.12)]">
                {t.name.replace(/[^A-Za-zÀ-ÿ]/g, "").slice(0, 2).toUpperCase()}
              </span>
              <span>
                <span className="block text-sm font-medium text-ink-950">{t.name}</span>
                <span className="block text-xs text-brown-800/60">{t.role}</span>
              </span>
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}

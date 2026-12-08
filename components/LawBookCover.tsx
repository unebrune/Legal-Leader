import Link from "next/link";
import Reveal from "./ScrollReveal";
import type { ServiceDetail } from "@/lib/data/services";

const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];

/* trois reliures qui alternent : bordeaux, marron, vélin beige */
const BINDINGS = ["book-bordeaux", "book-brown", "book-vellum"] as const;

/**
 * Service présenté comme la couverture d'un code juridique relié cuir :
 * dos à nervures, filets et fers dorés, tranche des pages.
 * Au survol, le livre se soulève et la couverture s'entrouvre.
 */
export default function LawBookCover({ service, index = 0 }: { service: ServiceDetail; index?: number }) {
  const binding = BINDINGS[index % BINDINGS.length];
  return (
    <Reveal delay={index * 90}>
      <Link
        href={`/services/${service.slug}`}
        className="lawbook group relative mx-auto block aspect-[3/4.1] w-full max-w-[320px]"
        aria-label={`${service.title} — en savoir plus`}
      >
        {/* pages visibles quand la couverture s'entrouvre */}
        <span className="lawbook-pages absolute inset-y-[1.5%] left-[4%] right-[1%]" />
        <span className={`lawbook-cover ${binding} absolute inset-0`}>
          {/* dos à nervures */}
          <span className="lawbook-spine absolute inset-y-0 left-0 w-[11%]" />
          {/* encadrement doré */}
          <span className="lawbook-frame absolute inset-y-[6%] left-[17%] right-[7%]" />
          <span className="lawbook-frame-inner absolute inset-y-[8%] left-[19.5%] right-[9.5%]" />

          <span className="relative flex h-full flex-col items-center justify-between pb-[14%] pl-[22%] pr-[12%] pt-[15%] text-center">
            <span className="lawbook-gilt font-book text-[10px] uppercase tracking-[0.45em]">Tome {ROMAN[index] ?? index + 1}</span>

            <span className="flex flex-col items-center">
              <span className="lawbook-gilt text-lg leading-none">❦</span>
              <span className="lawbook-title font-book mt-4 text-balance text-[1.15rem] uppercase leading-snug tracking-[0.12em] md:text-[1.25rem]">
                {service.title}
              </span>
              <span className="lawbook-gilt mt-4 flex items-center gap-2">
                <span className="h-px w-8 bg-current opacity-70" />
                <span className="text-[8px]">◆</span>
                <span className="h-px w-8 bg-current opacity-70" />
              </span>
            </span>

            <span className="flex flex-col items-center gap-2">
              <span className="lawbook-gilt font-book text-[9px] uppercase tracking-[0.4em]">LegalLeader</span>
              <span className="lawbook-cta font-book text-[10px] uppercase tracking-[0.3em] opacity-0 transition-opacity duration-500 group-hover:opacity-100">
                Ouvrir ›
              </span>
            </span>
          </span>
        </span>
      </Link>
    </Reveal>
  );
}

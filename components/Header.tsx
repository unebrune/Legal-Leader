"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";

const NAV_LINKS = [
  { href: "/a-propos", label: "À propos" },
  { href: "/services", label: "Services" },
  { href: "/blog", label: "Actualités" },
  { href: "/contact", label: "Contact" },
];

/**
 * Barre de navigation flottante « bulle » : verre dépoli, reflet lumineux
 * en haut, légère teinte dorée à gauche et ombre portée pour le relief.
 * Elle flotte au-dessus du contenu (n'occupe pas de place dans la page).
 */
export default function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <header className="sticky top-0 z-50 h-0 w-full">
      <div className="px-3 pt-3 md:px-6 md:pt-4">
        <div className={`glass-nav mx-auto max-w-6xl ${scrolled || open ? "glass-nav--solid" : ""} ${open ? "rounded-[28px]" : "rounded-full"}`}>
          <div className="relative flex h-[52px] items-center justify-between gap-4 pl-3 pr-2 md:h-14 md:pl-5 md:pr-2">
            <Link href="/" className="flex shrink-0 items-center gap-2.5" aria-label="LegalLeader — Retour à l'accueil">
              <img src="/mon-logo.png" alt="" className="h-9 w-auto object-contain md:h-10" />
              <span className="hidden flex-col leading-none sm:flex">
                <span className="font-heading text-[13px] font-semibold tracking-wide text-beige-50">LEGALLEADER</span>
                <span className="mt-0.5 text-[8px] uppercase tracking-[0.24em] text-beige-100/60">Droit des affaires</span>
              </span>
            </Link>

            <nav className="hidden items-center gap-6 xl:flex xl:gap-7" aria-label="Navigation principale">
              {NAV_LINKS.map((link) => {
                const active = pathname.startsWith(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`relative whitespace-nowrap text-[11.5px] font-medium uppercase tracking-[0.14em] transition-colors duration-300 ${
                      active ? "text-beige-50" : "text-beige-100/75 hover:text-beige-50"
                    }`}
                  >
                    {link.label}
                    {active && <span className="absolute -bottom-1.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-gold-500" />}
                  </Link>
                );
              })}
            </nav>

            <div className="flex items-center gap-1.5">
              <Link href="/contact" className="glass-pill hidden whitespace-nowrap !px-4 !py-2 !text-[11px] md:inline-flex">
                Prendre rendez-vous
              </Link>
              <Link
                href="/contact#devis"
                className="hidden whitespace-nowrap rounded-full border border-[#6a1a2a]/60 bg-[#400A16] px-4 py-2 text-[11px] font-medium tracking-wide text-[#F5ECDF] shadow-[inset_0_1px_0_rgba(255,220,225,0.25),0_6px_20px_rgba(0,0,0,0.3)] transition-all duration-300 hover:border-[#6b4a33]/60 hover:bg-[#230F08] md:inline-flex"
              >
                Demander un devis
              </Link>
              <button
                type="button"
                onClick={() => setOpen((v) => !v)}
                className="glass-pill !h-9 !w-9 !p-0 xl:hidden"
                aria-expanded={open}
                aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
              >
                {open ? <X size={16} /> : <Menu size={16} />}
              </button>
            </div>
          </div>

          {open && (
            <nav className="relative flex flex-col gap-1 border-t border-white/10 px-3 pb-4 pt-3 xl:hidden" aria-label="Navigation mobile">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="rounded-2xl px-4 py-3 text-sm uppercase tracking-[0.14em] text-beige-100/85 transition-colors hover:bg-white/5 hover:text-beige-50"
                >
                  {link.label}
                </Link>
              ))}
              <div className="mt-2 flex flex-col gap-2 px-1 md:hidden">
                <Link href="/contact" className="glass-pill w-full !py-3">
                  Prendre rendez-vous
                </Link>
                <Link href="/contact#devis" className="rounded-full bg-[#400A16] py-3 text-center text-xs font-medium tracking-wide text-[#F5ECDF] transition-colors hover:bg-[#230F08]">
                  Demander un devis
                </Link>
              </div>
            </nav>
          )}
        </div>
      </div>
    </header>
  );
}

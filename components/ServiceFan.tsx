"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import ServiceIcon from "./ServiceIcon";

type FanService = { slug: string; title: string; summary: string; icon: string };

/**
 * Services présentés en éventail de grandes cartes en verre.
 * Au survol, la carte passe devant, se redresse et grandit ; un clic
 * ouvre la page du service. Sur mobile : défilement horizontal.
 */
export default function ServiceFan({ services }: { services: FanService[] }) {
  const n = services.length;
  const center = (n - 1) / 2;
  const [active, setActive] = useState<number | null>(null);

  return (
    <>
      {/* Desktop : éventail */}
      <div
        className="relative mx-auto hidden h-[520px] w-full max-w-6xl lg:block"
        onMouseLeave={() => setActive(null)}
      >
        {services.map((s, i) => {
          const offset = i - center;
          const isActive = active === i;
          const dimmed = active !== null && !isActive;
          const x = offset * 182;
          const rotate = isActive ? 0 : offset * 4.5;
          const y = isActive ? -28 : Math.abs(offset) ** 2 * 9;
          const scale = isActive ? 1.1 : 1 - Math.abs(offset) * 0.025;
          const z = isActive ? 50 : 20 - Math.round(Math.abs(offset) * 2);

          return (
            <Link
              key={s.slug}
              href={`/services/${s.slug}`}
              onMouseEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              className="service-glass group absolute left-1/2 top-8 flex h-[420px] w-[280px] flex-col p-7 focus:outline-none"
              style={{
                transform: `translateX(calc(-50% + ${x}px)) translateY(${y}px) rotate(${rotate}deg) scale(${scale})`,
                zIndex: z,
                opacity: dimmed ? 0.72 : 1,
              }}
            >
              <CardContent service={s} index={i} active={isActive} />
            </Link>
          );
        })}
      </div>

      {/* Mobile / tablette : cartes qui défilent */}
      <div className="-mx-6 flex snap-x snap-mandatory gap-4 overflow-x-auto px-6 pb-6 pt-2 md:-mx-10 md:px-10 lg:hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {services.map((s, i) => (
          <Link
            key={s.slug}
            href={`/services/${s.slug}`}
            className="service-glass group flex h-[400px] w-[78vw] max-w-[320px] shrink-0 snap-center flex-col p-7"
          >
            <CardContent service={s} index={i} active={false} />
          </Link>
        ))}
      </div>
    </>
  );
}

function CardContent({ service, index, active }: { service: FanService; index: number; active: boolean }) {
  return (
    <>
      <div className="relative flex items-start justify-between">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/70 bg-white/45 text-brown-700 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_6px_16px_rgba(78,58,34,0.12)]">
          <ServiceIcon name={service.icon} size={24} strokeWidth={1.6} />
        </span>
        <span className="font-heading text-4xl font-medium text-brown-700/20">
          {String(index + 1).padStart(2, "0")}
        </span>
      </div>

      <div className="relative mt-auto">
        <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.28em] text-brown-500">Expertise</p>
        <h3 className="font-heading text-xl font-medium leading-tight tracking-tight text-ink-950">
          {service.title}
        </h3>
        <p className="mt-3 line-clamp-4 text-sm leading-relaxed text-brown-800/75">{service.summary}</p>
        <span
          className={`mt-6 inline-flex items-center gap-1.5 rounded-full border border-white/70 bg-white/50 px-4 py-2 text-xs font-medium text-ink-950 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)] transition-all duration-300 group-hover:gap-2.5 group-hover:bg-white/80 ${
            active ? "bg-white/80" : ""
          }`}
        >
          Découvrir
          <ArrowUpRight size={14} />
        </span>
      </div>
    </>
  );
}

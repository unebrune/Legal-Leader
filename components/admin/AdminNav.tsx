"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Inbox, Newspaper, Type, ExternalLink, LogOut, Users } from "lucide-react";
import { signOut } from "@/app/admin/actions";

const LINKS = [
  { href: "/admin", label: "Tableau de bord", icon: LayoutDashboard, exact: true },
  { href: "/admin/demandes", label: "Demandes", icon: Inbox },
  { href: "/admin/clients", label: "Clients", icon: Users },
  { href: "/admin/actualites", label: "Actualités", icon: Newspaper },
  { href: "/admin/textes", label: "Textes du site", icon: Type },
];

export default function AdminNav({ email, newRequests, unreadMessages = 0 }: { email: string; newRequests: number; unreadMessages?: number }) {
  const pathname = usePathname();

  return (
    <aside className="admin-sidebar m-3 rounded-[26px] md:sticky md:top-4 md:m-0 md:flex md:h-[calc(100vh-2rem)] md:w-64 md:shrink-0 md:flex-col">
      <div className="flex items-center justify-between px-5 py-5 md:block md:px-6 md:py-7">
        <Link href="/admin" className="flex items-center gap-3">
          <span className="mp-wax flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-heading text-sm font-semibold text-[#F3ECE2]">LL</span>
          <span className="leading-tight">
            <span className="block font-heading text-lg font-medium tracking-tight text-white">LegalLeader</span>
            <span className="block text-[10px] font-semibold uppercase tracking-[0.28em] text-[#D7C9B8]/80">Administration</span>
          </span>
        </Link>
      </div>

      <p className="hidden px-6 pb-2 text-[10px] font-semibold uppercase tracking-[0.24em] text-[#D7C9B8]/50 md:block">Menu</p>
      <nav className="flex gap-1 overflow-x-auto px-3 pb-3 md:flex-1 md:flex-col md:overflow-visible md:pb-0">
        {LINKS.map(({ href, label, icon: Icon, exact }) => {
          const active = exact ? pathname === href : pathname.startsWith(href) || (href === "/admin/clients" && pathname.startsWith("/admin/dossiers"));
          const badge = href === "/admin/demandes" ? newRequests : href === "/admin/clients" ? unreadMessages : 0;
          return (
            <Link
              key={href}
              href={href}
              className={`flex shrink-0 items-center gap-3 rounded-2xl px-3.5 py-3 text-sm transition-all duration-300 ${
                active
                  ? "bg-[#D7C9B8] font-medium text-ink-950 shadow-[0_10px_25px_-10px_rgba(215,201,184,0.6),inset_0_1px_0_rgba(255,255,255,0.7)]"
                  : "text-[#F3ECE2]/70 hover:translate-x-1 hover:bg-white/[0.07] hover:text-white"
              }`}
            >
              <Icon size={17} className={active ? "text-[#400A16]" : ""} />
              {label}
              {badge > 0 && (
                <span className="admin-pulse ml-auto rounded-full bg-[#400A16] px-2 py-0.5 text-[11px] font-semibold text-[#F3ECE2]">
                  {badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="flex items-center gap-1 border-t border-white/10 px-3 py-2 md:block md:space-y-1 md:py-4">
        <a href="/" target="_blank" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-[#F3ECE2]/65 hover:bg-white/[0.07] hover:text-white">
          <ExternalLink size={16} /> Voir le site
        </a>
        <form action={signOut}>
          <button className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-[#F3ECE2]/65 hover:bg-white/[0.07] hover:text-white">
            <LogOut size={16} /> Se déconnecter
          </button>
        </form>
        <p className="hidden truncate px-3 pt-2 text-xs text-[#D7C9B8]/50 md:block">{email}</p>
      </div>
    </aside>
  );
}

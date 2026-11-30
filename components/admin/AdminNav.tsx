"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Inbox, Newspaper, Type, ExternalLink, LogOut } from "lucide-react";
import { signOut } from "@/app/admin/actions";

const LINKS = [
  { href: "/admin", label: "Tableau de bord", icon: LayoutDashboard, exact: true },
  { href: "/admin/demandes", label: "Demandes", icon: Inbox },
  { href: "/admin/actualites", label: "Actualités", icon: Newspaper },
  { href: "/admin/textes", label: "Textes du site", icon: Type },
];

export default function AdminNav({ email, newRequests }: { email: string; newRequests: number }) {
  const pathname = usePathname();

  return (
    <aside className="border-b border-beige-100/10 bg-brown-900/60 md:sticky md:top-0 md:flex md:h-screen md:w-64 md:shrink-0 md:flex-col md:border-b-0 md:border-r">
      <div className="flex items-center justify-between px-5 py-5 md:block md:px-6 md:py-7">
        <Link href="/admin" className="font-heading text-lg font-medium tracking-tight text-beige-50">
          LegalLeader
          <span className="ml-2 align-middle text-[10px] font-semibold uppercase tracking-[0.2em] text-gold-500">Admin</span>
        </Link>
      </div>

      <nav className="flex gap-1 overflow-x-auto px-3 pb-3 md:flex-1 md:flex-col md:overflow-visible md:pb-0">
        {LINKS.map(({ href, label, icon: Icon, exact }) => {
          const active = exact ? pathname === href : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={`flex shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors ${
                active ? "bg-beige-100/10 text-beige-50" : "text-beige-100/60 hover:bg-beige-100/5 hover:text-beige-50"
              }`}
            >
              <Icon size={17} className={active ? "text-gold-400" : ""} />
              {label}
              {href === "/admin/demandes" && newRequests > 0 && (
                <span className="ml-auto rounded-full bg-gold-500 px-2 py-0.5 text-[11px] font-semibold text-ink-950">
                  {newRequests}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="flex items-center gap-1 border-t border-beige-100/10 px-3 py-2 md:block md:space-y-1 md:py-4">
        <a href="/" target="_blank" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-beige-100/60 hover:bg-beige-100/5 hover:text-beige-50">
          <ExternalLink size={16} /> Voir le site
        </a>
        <form action={signOut}>
          <button className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-beige-100/60 hover:bg-beige-100/5 hover:text-beige-50">
            <LogOut size={16} /> Se déconnecter
          </button>
        </form>
        <p className="hidden truncate px-3 pt-2 text-xs text-beige-100/35 md:block">{email}</p>
      </div>
    </aside>
  );
}

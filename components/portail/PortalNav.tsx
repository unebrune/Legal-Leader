"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, FolderLock } from "lucide-react";
import LogoutButton from "@/components/LogoutButton";

const TABS = [
  { href: "/espace-client/tableau-de-bord", label: "Tableau de bord", icon: LayoutDashboard, exact: true },
  { href: "/espace-client/documents", label: "Mes documents", icon: FolderLock },
];

/** Onglets du portail client. */
export default function PortalNav() {
  const pathname = usePathname();
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <nav className="flex gap-1 rounded-full border border-white/15 bg-black/25 p-1 backdrop-blur-md">
        {TABS.map(({ href, label, icon: Icon, exact }) => {
          const active = exact ? pathname === href || pathname.startsWith(href + "/") : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium transition-all sm:text-sm ${
                active ? "bg-[#D7C9B8] text-[#400A16] shadow-[inset_0_1px_0_rgba(255,255,255,0.7)]" : "text-[#F5ECDF]/80 hover:bg-white/10 hover:text-white"
              }`}
            >
              <Icon size={15} /> {label}
            </Link>
          );
        })}
      </nav>
      <LogoutButton />
    </div>
  );
}

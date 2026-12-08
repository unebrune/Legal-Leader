import Link from "next/link";
import { Users, UserPlus, ChevronRight, MessageSquare, FolderOpen } from "lucide-react";
import { requireAdmin } from "@/lib/admin";

function initials(name: string) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase()).join("");
}

export default async function ClientsPage({ searchParams }: { searchParams: { q?: string; supprime?: string } }) {
  const { supabase } = await requireAdmin();
  const q = (searchParams.q ?? "").replace(/[,()%*]/g, " ").trim();

  let query = supabase
    .from("ec_clients")
    .select("id, full_name, email, company, created_at, ec_dossiers(id, status, ec_messages(id, sender_type, read_by_admin))")
    .order("created_at", { ascending: false });
  if (q) query = query.or(`full_name.ilike.%${q}%,email.ilike.%${q}%,company.ilike.%${q}%`);
  const { data: clients, error } = await query;

  return (
    <div className="mx-auto max-w-5xl">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="admin-title">Clients</h1>
          <p className="mt-2 text-sm text-[#F3ECE2]/60">Les comptes de l'espace client, leurs dossiers et leurs messages.</p>
        </div>
        <Link href="/admin/clients/nouveau" className="btn-primary">
          <UserPlus size={16} /> Nouveau client
        </Link>
      </div>

      {searchParams.supprime && <p className="admin-success mt-6">Le client et ses dossiers ont été supprimés.</p>}

      <form className="mt-6 md:w-72">
        <input name="q" defaultValue={q} placeholder="Rechercher un nom, un email…" className="input-field py-2" />
      </form>

      {error ? (
        <div className="admin-card mt-6 p-6 text-sm text-red-200">
          Impossible de charger les clients : {error.message}
          <p className="mt-2 text-[#F3ECE2]/60">Avez-vous bien lancé le script <code>espace-client.sql</code> dans Supabase ?</p>
        </div>
      ) : !clients || clients.length === 0 ? (
        <div className="admin-card mt-6 flex flex-col items-center gap-3 p-12 text-center">
          <span className="admin-icon !h-14 !w-14"><Users size={22} /></span>
          <p className="font-heading text-base text-white">Aucun client pour le moment</p>
          <p className="max-w-sm text-sm text-[#F3ECE2]/55">Créez un compte pour donner accès à l'espace client : il recevra ses identifiants de votre part.</p>
          <Link href="/admin/clients/nouveau" className="btn-primary mt-2"><UserPlus size={16} /> Créer un client</Link>
        </div>
      ) : (
        <ul className="mt-6 space-y-3">
          {clients.map((c) => {
            const dossiers = (c.ec_dossiers ?? []) as { id: string; status: string; ec_messages: { sender_type: string; read_by_admin: boolean }[] }[];
            const unread = dossiers.reduce((n, d) => n + (d.ec_messages ?? []).filter((m) => m.sender_type === "client" && !m.read_by_admin).length, 0);
            const active = dossiers.filter((d) => d.status !== "termine").length;
            return (
              <li key={c.id}>
                <Link href={`/admin/clients/${c.id}`} className="admin-card group flex items-center gap-4 p-5 transition-colors hover:bg-white/[0.04]">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#400A16] text-sm font-semibold text-[#F3ECE2] shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]">
                    {initials(c.full_name)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-white">
                      {c.full_name}
                      {c.company && <span className="ml-2 text-sm font-normal text-[#D7C9B8]/60">{c.company}</span>}
                    </p>
                    <p className="truncate text-xs text-[#D7C9B8]/60">{c.email}</p>
                  </div>
                  <span className="hidden items-center gap-1.5 text-xs text-[#F3ECE2]/60 sm:flex">
                    <FolderOpen size={14} /> {active} dossier{active > 1 ? "s" : ""} actif{active > 1 ? "s" : ""}
                  </span>
                  {unread > 0 && (
                    <span className="flex items-center gap-1.5 rounded-full bg-[#D7C9B8] px-2.5 py-1 text-[11px] font-semibold text-[#400A16]">
                      <MessageSquare size={12} /> {unread}
                    </span>
                  )}
                  <ChevronRight size={16} className="text-white/30 transition-transform group-hover:translate-x-1" />
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

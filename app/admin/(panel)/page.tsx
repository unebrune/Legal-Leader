import Link from "next/link";
import { Inbox, Newspaper, Type, ArrowRight, Plus } from "lucide-react";
import { requireAdmin, statusMeta } from "@/lib/admin";

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
}

export default async function AdminDashboard() {
  const { supabase } = await requireAdmin();

  const [{ count: newCount }, { count: openCount }, { count: postCount }, { data: latest }] = await Promise.all([
    supabase.from("quote_requests").select("id", { count: "exact", head: true }).eq("status", "new"),
    supabase.from("quote_requests").select("id", { count: "exact", head: true }).eq("status", "in_progress"),
    supabase.from("blog_posts").select("id", { count: "exact", head: true }).eq("published", true),
    supabase.from("quote_requests").select("id, created_at, full_name, service_interest, status").order("created_at", { ascending: false }).limit(5),
  ]);

  const stats = [
    { label: "Nouvelles demandes", value: newCount ?? 0, href: "/admin/demandes?statut=new" },
    { label: "Demandes en cours", value: openCount ?? 0, href: "/admin/demandes?statut=in_progress" },
    { label: "Articles publiés", value: postCount ?? 0, href: "/admin/actualites" },
  ];

  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="admin-title">Bonjour 👋</h1>
      <p className="mt-2 text-sm text-beige-100/55">Voici ce qui se passe sur legal-leader.fr.</p>

      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
        {stats.map((s) => (
          <Link key={s.label} href={s.href} className="admin-card p-5 transition-colors hover:border-gold-500/30">
            <p className="text-xs uppercase tracking-wide text-beige-100/45">{s.label}</p>
            <p className="mt-2 font-heading text-3xl font-medium text-beige-50">{s.value}</p>
          </Link>
        ))}
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-[1.4fr_1fr]">
        <section className="admin-card min-w-0 p-6">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-heading text-base font-medium text-beige-50">
              <Inbox size={17} className="text-gold-400" /> Dernières demandes
            </h2>
            <Link href="/admin/demandes" className="text-sm text-gold-400 hover:underline">Tout voir</Link>
          </div>
          {!latest || latest.length === 0 ? (
            <p className="mt-6 text-sm text-beige-100/50">Aucune demande pour le moment.</p>
          ) : (
            <ul className="mt-4 divide-y divide-beige-100/10">
              {latest.map((r) => {
                const s = statusMeta(r.status);
                return (
                  <li key={r.id}>
                    <Link href={`/admin/demandes/${r.id}`} className="flex items-center gap-3 py-3 hover:text-beige-50">
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm text-beige-50">{r.full_name}</p>
                        <p className="truncate text-xs text-beige-100/45">{r.service_interest || "Demande générale"} · {formatDate(r.created_at)}</p>
                      </div>
                      <span className={`admin-badge ${s.tone}`}>{s.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className="space-y-3">
          <Link href="/admin/actualites/nouveau" className="admin-card flex items-center gap-4 p-5 transition-colors hover:border-gold-500/30">
            <span className="admin-icon"><Plus size={18} /></span>
            <div className="flex-1">
              <p className="text-sm font-medium text-beige-50">Publier une actualité</p>
              <p className="text-xs text-beige-100/50">Titre, image, texte</p>
            </div>
            <ArrowRight size={16} className="text-beige-100/40" />
          </Link>
          <Link href="/admin/actualites" className="admin-card flex items-center gap-4 p-5 transition-colors hover:border-gold-500/30">
            <span className="admin-icon"><Newspaper size={18} /></span>
            <div className="flex-1">
              <p className="text-sm font-medium text-beige-50">Gérer les actualités</p>
              <p className="text-xs text-beige-100/50">Modifier, masquer, supprimer</p>
            </div>
            <ArrowRight size={16} className="text-beige-100/40" />
          </Link>
          <Link href="/admin/textes" className="admin-card flex items-center gap-4 p-5 transition-colors hover:border-gold-500/30">
            <span className="admin-icon"><Type size={18} /></span>
            <div className="flex-1">
              <p className="text-sm font-medium text-beige-50">Modifier les textes du site</p>
              <p className="text-xs text-beige-100/50">Accueil, À propos, Services…</p>
            </div>
            <ArrowRight size={16} className="text-beige-100/40" />
          </Link>
        </section>
      </div>
    </div>
  );
}

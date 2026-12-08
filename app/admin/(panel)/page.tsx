import Link from "next/link";
import { Inbox, Newspaper, Type, ArrowRight, Plus, Sparkles, Clock3, CheckCircle2, FileText, ExternalLink } from "lucide-react";
import { requireAdmin, statusMeta } from "@/lib/admin";
import CountUp from "@/components/admin/CountUp";

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
}

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");
}

export default async function AdminDashboard() {
  const { supabase, user } = await requireAdmin();

  const [
    { count: newCount },
    { count: openCount },
    { count: doneCount },
    { count: totalCount },
    { count: postCount },
    { data: latest },
    { data: lastPost },
  ] = await Promise.all([
    supabase.from("quote_requests").select("id", { count: "exact", head: true }).eq("status", "new"),
    supabase.from("quote_requests").select("id", { count: "exact", head: true }).eq("status", "in_progress"),
    supabase.from("quote_requests").select("id", { count: "exact", head: true }).eq("status", "done"),
    supabase.from("quote_requests").select("id", { count: "exact", head: true }),
    supabase.from("blog_posts").select("id", { count: "exact", head: true }).eq("published", true),
    supabase.from("quote_requests").select("id, created_at, full_name, service_interest, status").order("created_at", { ascending: false }).limit(5),
    supabase.from("blog_posts").select("title, slug, date").eq("published", true).order("date", { ascending: false }).limit(1),
  ]);

  const total = totalCount ?? 0;
  const pct = (n: number | null) => (total > 0 ? Math.round(((n ?? 0) / total) * 100) : 0);

  const stats = [
    { label: "Nouvelles demandes", value: newCount ?? 0, href: "/admin/demandes?statut=new", icon: Sparkles, bar: pct(newCount), hint: "à traiter" },
    { label: "Demandes en cours", value: openCount ?? 0, href: "/admin/demandes?statut=in_progress", icon: Clock3, bar: pct(openCount), hint: "en suivi" },
    { label: "Demandes traitées", value: doneCount ?? 0, href: "/admin/demandes?statut=done", icon: CheckCircle2, bar: pct(doneCount), hint: `sur ${total} au total` },
    { label: "Articles publiés", value: postCount ?? 0, href: "/admin/actualites", icon: FileText, bar: 100, hint: "en ligne" },
  ];

  const hour = Number(new Date().toLocaleString("fr-FR", { hour: "2-digit", hour12: false, timeZone: "Europe/Paris" }));
  const greeting = hour >= 18 || hour < 5 ? "Bonsoir" : "Bonjour";
  const firstName = (user.email ?? "").split("@")[0].split(/[._-]/)[0];
  const name = firstName ? firstName.charAt(0).toUpperCase() + firstName.slice(1) : "";
  const today = new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Paris" });

  const actions = [
    { href: "/admin/actualites/nouveau", icon: Plus, title: "Publier une actualité", text: "Titre, image, texte" },
    { href: "/admin/actualites", icon: Newspaper, title: "Gérer les actualités", text: "Modifier, masquer, supprimer" },
    { href: "/admin/textes", icon: Type, title: "Modifier les textes du site", text: "Accueil, À propos, Services…" },
  ];

  const nNew = newCount ?? 0;

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Bandeau d'accueil */}
      <section className="admin-card admin-rise overflow-hidden p-7 md:p-9">
        <div className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full bg-[radial-gradient(circle_at_35%_35%,rgba(215,201,184,0.35),rgba(64,10,22,0.2)_55%,transparent_70%)]" />
        <div className="relative flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-[#D7C9B8]/80">{today}</p>
            <h1 className="mt-3 font-heading text-4xl font-medium tracking-tight text-white md:text-5xl">
              {greeting}
              {name ? `, ${name}` : ""}
            </h1>
            <p className="mt-3 max-w-lg text-[15px] leading-relaxed text-[#F3ECE2]/70">
              {nNew > 0
                ? `Vous avez ${nNew} nouvelle${nNew > 1 ? "s" : ""} demande${nNew > 1 ? "s" : ""} en attente de réponse.`
                : "Aucune nouvelle demande en attente. Tout est à jour sur legal-leader.fr."}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/admin/demandes"
              className="inline-flex items-center gap-2 rounded-full bg-[#D7C9B8] px-5 py-3 text-sm font-medium text-ink-950 shadow-[0_12px_30px_-12px_rgba(215,201,184,0.7),inset_0_1px_0_rgba(255,255,255,0.7)] transition-transform hover:-translate-y-0.5"
            >
              <Inbox size={16} /> Voir les demandes
            </Link>
            <a
              href="/"
              target="_blank"
              className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/[0.06] px-5 py-3 text-sm text-white backdrop-blur-md transition-colors hover:bg-white/[0.12]"
            >
              <ExternalLink size={15} /> Voir le site
            </a>
          </div>
        </div>
      </section>

      {/* Chiffres */}
      <div className="grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-4">
        {stats.map((s, i) => (
          <Link
            key={s.label}
            href={s.href}
            className="admin-card admin-stat admin-rise group p-4 md:p-6"
            style={{ ["--delay" as string]: `${0.08 * (i + 1)}s` }}
          >
            <span className="admin-stat-orb" aria-hidden />
            <div className="relative flex items-center justify-between">
              <span className="admin-icon">
                <s.icon size={18} />
              </span>
              <ArrowRight size={16} className="text-white/30 transition-all duration-300 group-hover:translate-x-1 group-hover:text-white" />
            </div>
            <p className="relative mt-5 font-heading text-4xl md:mt-6 md:text-5xl font-medium leading-none tracking-tight text-white">
              <CountUp value={s.value} />
            </p>
            <p className="relative mt-2 text-sm font-medium text-[#F3ECE2]/85">{s.label}</p>
            <div className="relative mt-5 flex items-center gap-3">
              <div className="admin-progress flex-1">
                <span style={{ width: `${Math.max(s.bar, s.value > 0 ? 6 : 0)}%`, animationDelay: `${0.1 * (i + 1)}s` }} />
              </div>
              <span className="hidden text-[11px] text-[#D7C9B8]/60 sm:inline">{s.hint}</span>
            </div>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.5fr_1fr]">
        {/* Dernières demandes */}
        <section className="admin-card admin-rise min-w-0 p-6 md:p-7" style={{ ["--delay" as string]: "0.4s" }}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="admin-icon">
                <Inbox size={18} />
              </span>
              <div>
                <h2 className="font-heading text-lg font-medium text-white">Dernières demandes</h2>
                <p className="text-xs text-[#D7C9B8]/60">Reçues via le formulaire de contact</p>
              </div>
            </div>
            <Link
              href="/admin/demandes"
              className="rounded-full border border-white/15 px-4 py-1.5 text-xs text-[#F3ECE2]/80 transition-colors hover:bg-white/10 hover:text-white"
            >
              Tout voir
            </Link>
          </div>

          {!latest || latest.length === 0 ? (
            <div className="mt-6 flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/15 bg-white/[0.03] px-6 py-12 text-center">
              <span className="admin-icon mb-4 !h-14 !w-14">
                <Inbox size={22} />
              </span>
              <p className="font-heading text-base text-white">Aucune demande pour le moment</p>
              <p className="mt-1 max-w-xs text-sm text-[#F3ECE2]/55">Les messages envoyés depuis la page Contact apparaîtront ici.</p>
            </div>
          ) : (
            <ul className="mt-5 space-y-2">
              {latest.map((r) => {
                const s = statusMeta(r.status);
                return (
                  <li key={r.id}>
                    <Link
                      href={`/admin/demandes/${r.id}`}
                      className="flex items-center gap-4 rounded-2xl border border-transparent px-3 py-3 transition-all hover:border-white/10 hover:bg-white/[0.06]"
                    >
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#400A16] text-xs font-semibold text-[#F3ECE2] shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]">
                        {initials(r.full_name || "?")}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-white">{r.full_name}</p>
                        <p className="truncate text-xs text-[#D7C9B8]/60">
                          {r.service_interest || "Demande générale"} · {formatDate(r.created_at)}
                        </p>
                      </div>
                      <span className={`admin-badge ${s.tone}`}>{s.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* Actions rapides */}
        <section className="space-y-4">
          <p
            className="admin-rise px-1 text-[11px] font-semibold uppercase tracking-[0.28em] text-[#D7C9B8]/70"
            style={{ ["--delay" as string]: "0.45s" }}
          >
            Actions rapides
          </p>
          {actions.map((a, i) => (
            <Link
              key={a.href}
              href={a.href}
              className="admin-card admin-stat admin-rise group flex items-center gap-4 p-5"
              style={{ ["--delay" as string]: `${0.5 + 0.08 * i}s` }}
            >
              <span className="admin-icon transition-colors duration-300 group-hover:bg-[#D7C9B8] group-hover:text-[#400A16]">
                <a.icon size={18} />
              </span>
              <div className="flex-1">
                <p className="text-sm font-medium text-white">{a.title}</p>
                <p className="text-xs text-[#D7C9B8]/60">{a.text}</p>
              </div>
              <ArrowRight size={16} className="text-white/30 transition-all duration-300 group-hover:translate-x-1 group-hover:text-white" />
            </Link>
          ))}

          {lastPost && lastPost[0] && (
            <a
              href={`/blog/${lastPost[0].slug}`}
              target="_blank"
              className="admin-card admin-rise block p-5 transition-colors hover:bg-white/[0.04]"
              style={{ ["--delay" as string]: "0.75s" }}
            >
              <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#D7C9B8]/70">Dernier article en ligne</p>
              <p className="mt-2 line-clamp-2 font-heading text-base text-white">{lastPost[0].title}</p>
              <p className="mt-1 text-xs text-[#D7C9B8]/55">
                {new Date(lastPost[0].date).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}
              </p>
            </a>
          )}
        </section>
      </div>
    </div>
  );
}

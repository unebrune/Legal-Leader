import Link from "next/link";
import { Inbox } from "lucide-react";
import { requireAdmin, statusMeta, REQUEST_STATUSES } from "@/lib/admin";

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

export default async function DemandesPage({ searchParams }: { searchParams: { statut?: string; q?: string } }) {
  const { supabase } = await requireAdmin();
  const statut = searchParams.statut ?? "actives";
  const q = (searchParams.q ?? "").replace(/[,()%*]/g, " ").trim();

  let query = supabase
    .from("quote_requests")
    .select("id, created_at, full_name, email, phone, company, service_interest, message, status")
    .order("created_at", { ascending: false })
    .limit(200);

  if (statut === "actives") query = query.in("status", ["new", "in_progress"]);
  else if (statut !== "toutes") query = query.eq("status", statut);
  if (q) query = query.or(`full_name.ilike.%${q}%,email.ilike.%${q}%,company.ilike.%${q}%`);

  const { data: requests, error } = await query;

  const filters = [
    { value: "actives", label: "À traiter" },
    ...REQUEST_STATUSES.map((s) => ({ value: s.value, label: s.label })),
    { value: "toutes", label: "Toutes" },
  ];

  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="admin-title">Demandes</h1>
      <p className="mt-2 text-sm text-beige-100/55">Les demandes envoyées depuis le formulaire de contact du site.</p>

      <div className="mt-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap gap-2">
          {filters.map((f) => (
            <Link
              key={f.value}
              href={`/admin/demandes?statut=${f.value}${q ? `&q=${encodeURIComponent(q)}` : ""}`}
              className={`rounded-full border px-3.5 py-1.5 text-xs transition-colors ${
                statut === f.value ? "border-gold-500/50 bg-gold-500/10 text-gold-400" : "border-beige-100/15 text-beige-100/60 hover:text-beige-50"
              }`}
            >
              {f.label}
            </Link>
          ))}
        </div>
        <form className="md:w-64">
          <input type="hidden" name="statut" value={statut} />
          <input name="q" defaultValue={q} placeholder="Rechercher un nom, un email…" className="input-field py-2" />
        </form>
      </div>

      {error ? (
        <div className="admin-card mt-6 p-6 text-sm text-red-200">
          Impossible de charger les demandes : {error.message}
        </div>
      ) : !requests || requests.length === 0 ? (
        <div className="admin-card mt-6 flex flex-col items-center gap-3 p-12 text-center">
          <Inbox size={28} className="text-gold-500" />
          <p className="text-sm text-beige-100/60">Aucune demande dans cette catégorie.</p>
        </div>
      ) : (
        <ul className="mt-6 space-y-3">
          {requests.map((r) => {
            const s = statusMeta(r.status);
            return (
              <li key={r.id}>
                <Link href={`/admin/demandes/${r.id}`} className="admin-card block p-5 transition-colors hover:border-gold-500/30">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <p className="font-medium text-beige-50">{r.full_name}</p>
                    {r.company && <p className="text-sm text-beige-100/50">{r.company}</p>}
                    <span className={`admin-badge ml-auto ${s.tone}`}>{s.label}</span>
                  </div>
                  <p className="mt-1 text-xs text-beige-100/45">
                    {r.service_interest || "Demande générale"} · {formatDate(r.created_at)}
                  </p>
                  <p className="mt-3 line-clamp-2 text-sm text-beige-100/65">{r.message}</p>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

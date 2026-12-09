import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, FileText, Trash2, Send, Building, User, ListChecks, CalendarDays, History, AlertTriangle } from "lucide-react";
import { requireAdmin } from "@/lib/admin";
import {
  DOSSIER_STATUSES,
  DOC_STATUSES,
  REQUEST_KINDS,
  REQUEST_STATUS_LABELS,
  docCategory,
  docStatus,
  dossierProgress,
  formatDate,
  formatSize,
  requestKind,
} from "@/lib/espace";
import { SERVICE_NAMES } from "@/lib/service-names";
import {
  updateDossier,
  deleteDossier,
  sendCabinetMessage,
  deleteDocument,
  reviewDocument,
  createRequest,
  setRequestStatus,
  deleteRequest,
  createEvent,
  deleteEvent,
} from "@/app/admin/clients-actions";
import SubmitButton from "@/components/admin/SubmitButton";
import ConfirmButton from "@/components/admin/ConfirmButton";
import CabinetUpload from "@/components/admin/CabinetUpload";
import LiveRefresh from "@/components/admin/LiveRefresh";
import AdminDownload from "@/components/admin/AdminDownload";

function when(iso: string) {
  return new Date(iso).toLocaleString("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Paris" });
}

const DOC_TONES: Record<string, string> = {
  recu: "border-[#D7C9B8]/40 text-[#F3ECE2]",
  verification: "border-amber-300/40 text-amber-200",
  valide: "border-emerald-300/40 text-emerald-200",
  refuse: "border-red-300/40 text-red-200",
};

type Doc = {
  id: string;
  file_name: string;
  storage_path: string;
  uploaded_by: string;
  category: string;
  status: string;
  review_comment: string | null;
  reviewed_at: string | null;
  version: number;
  version_of: string | null;
  size_bytes: number | null;
  created_at: string;
};

export default async function AdminDossierPage({ params }: { params: { id: string } }) {
  const { supabase } = await requireAdmin();
  const { data: d } = await supabase.from("ec_dossiers").select("*, ec_clients(id, full_name, email)").eq("id", params.id).single();
  if (!d) notFound();
  const client = d.ec_clients as { id: string; full_name: string; email: string };

  const [{ data: documents }, { data: messages }, { data: requests }, { data: events }, { data: activity }] = await Promise.all([
    supabase.from("ec_documents").select("*").eq("dossier_id", d.id).order("created_at", { ascending: false }),
    supabase.from("ec_messages").select("*").eq("dossier_id", d.id).order("created_at", { ascending: true }),
    supabase.from("ec_requests").select("*").eq("dossier_id", d.id).order("created_at", { ascending: false }),
    supabase.from("ec_events").select("*").eq("dossier_id", d.id).order("starts_at"),
    supabase.from("ec_activity").select("id, kind, actor, title, detail, created_at").eq("dossier_id", d.id).order("created_at", { ascending: false }).limit(40),
  ]);

  // marquer les messages du client comme lus
  if ((messages ?? []).some((m) => m.sender_type === "client" && !m.read_by_admin)) {
    await supabase.from("ec_messages").update({ read_by_admin: true }).eq("dossier_id", d.id).eq("sender_type", "client").eq("read_by_admin", false);
  }

  // documents regroupés par version
  const docs = (documents ?? []) as Doc[];
  const roots = docs.filter((x) => !x.version_of);
  const groups = roots
    .map((root) => {
      const versions = [root, ...docs.filter((x) => x.version_of === root.id)].sort((a, b) => b.version - a.version);
      return { root, latest: versions[0], versions };
    })
    .sort((a, b) => b.latest.created_at.localeCompare(a.latest.created_at));
  const toReview = groups.filter((g) => g.latest.uploaded_by === "client" && (g.latest.status === "recu" || g.latest.status === "verification")).length;
  const openRequests = (requests ?? []).filter((r) => r.status === "a_faire").length;

  return (
    <div className="mx-auto max-w-6xl">
      <LiveRefresh dossierId={d.id} />
      <Link href={`/admin/clients/${client.id}`} className="inline-flex items-center gap-1.5 text-sm text-[#F3ECE2]/60 hover:text-white">
        <ArrowLeft size={15} /> {client.full_name}
      </Link>

      {/* En-tête : statut + progression */}
      <div className="admin-card mt-5 p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="font-mono text-xs tracking-wider text-[#D7C9B8]/70">{d.reference}</p>
            <h1 className="admin-title mt-1">{d.title}</h1>
            <p className="mt-1 text-sm text-[#F3ECE2]/55">
              {d.service_type || "Sans prestation"} · ouvert le {new Date(d.created_at).toLocaleDateString("fr-FR")}
            </p>
          </div>
          <div className="flex gap-2 text-xs">
            {toReview > 0 && <span className="rounded-full bg-[#D7C9B8] px-3 py-1 font-semibold text-[#400A16]">{toReview} document{toReview > 1 ? "s" : ""} à vérifier</span>}
            {openRequests > 0 && <span className="rounded-full border border-white/20 px-3 py-1 text-[#F3ECE2]/80">{openRequests} demande{openRequests > 1 ? "s" : ""} en attente</span>}
          </div>
        </div>
        <form action={updateDossier} className="mt-5 flex flex-wrap items-end gap-3 border-t border-white/10 pt-5">
          <input type="hidden" name="id" value={d.id} />
          <label className="block">
            <span className="admin-label">Statut</span>
            <select name="status" defaultValue={d.status} className="input-field w-auto py-2">
              {DOSSIER_STATUSES.map((s) => (
                <option key={s.value} value={s.value} className="bg-brown-900">
                  {s.label}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="admin-label">Avancement (%) — vide = automatique ({dossierProgress(d.status, null)} %)</span>
            <input name="progress" type="number" min={0} max={100} step={5} defaultValue={d.progress ?? ""} placeholder="auto" className="input-field w-40 py-2" />
          </label>
          <SubmitButton small>Mettre à jour</SubmitButton>
        </form>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.25fr_1fr]">
        <div className="min-w-0 space-y-6">
          {/* Documents : vérification */}
          <section className="admin-card p-6">
            <h2 className="font-heading text-lg text-white">Documents</h2>
            <p className="mt-1 text-xs text-[#D7C9B8]/60">Validez ou refusez les pièces du client. Le motif de refus et vos commentaires lui sont visibles.</p>
            <div className="mt-4">
              <CabinetUpload clientId={client.id} dossierId={d.id} />
            </div>
            <ul className="mt-5 space-y-3">
              {groups.length === 0 && <p className="text-sm text-[#F3ECE2]/55">Aucun document pour l'instant.</p>}
              {groups.map(({ root, latest, versions }) => (
                <li key={root.id} className="rounded-2xl border border-white/10 bg-black/15 p-4">
                  <div className="flex items-start gap-3">
                    <FileText size={16} className="mt-0.5 shrink-0 text-[#D7C9B8]" />
                    <div className="min-w-0 flex-1">
                      <p className="flex flex-wrap items-center gap-2 text-sm text-white">
                        <span className="truncate">{latest.file_name}</span>
                        {latest.version > 1 && <span className="rounded-full bg-white/10 px-1.5 text-[10px]">v{latest.version}</span>}
                        <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${DOC_TONES[latest.status] ?? DOC_TONES.recu}`}>{docStatus(latest.status).label}</span>
                      </p>
                      <p className="text-[11px] text-[#D7C9B8]/60">
                        {docCategory(latest.category).label} · {latest.uploaded_by === "cabinet" ? "envoyé par vous" : "envoyé par le client"} · {when(latest.created_at)}
                        {latest.size_bytes ? ` · ${formatSize(latest.size_bytes)}` : ""}
                      </p>
                      {latest.review_comment && <p className="mt-1 text-[11px] text-[#F3ECE2]/70">Commentaire : {latest.review_comment}</p>}
                    </div>
                    <AdminDownload documentId={latest.id} />
                    <form action={deleteDocument}>
                      <input type="hidden" name="id" value={latest.id} />
                      <input type="hidden" name="dossier_id" value={d.id} />
                      <button type="submit" className="admin-icon-btn hover:!border-red-400/40 hover:!text-red-200" aria-label="Supprimer">
                        <Trash2 size={14} />
                      </button>
                    </form>
                  </div>

                  {latest.uploaded_by === "client" && (
                    <form action={reviewDocument} className="mt-3 space-y-2 border-t border-white/10 pt-3">
                      <input type="hidden" name="id" value={latest.id} />
                      <input type="hidden" name="dossier_id" value={d.id} />
                      <div className="flex flex-wrap gap-2">
                        <select name="status" defaultValue={latest.status === "recu" ? "valide" : latest.status} className="input-field w-auto py-1.5 text-xs">
                          {DOC_STATUSES.map((s) => (
                            <option key={s.value} value={s.value} className="bg-brown-900">
                              {s.label}
                            </option>
                          ))}
                        </select>
                        <input name="comment" defaultValue={latest.review_comment ?? ""} placeholder="Commentaire ou motif de refus (visible par le client)" className="input-field min-w-[200px] flex-1 py-1.5 text-xs" />
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <label className="flex items-center gap-2 text-[11px] text-[#F3ECE2]/70">
                          <input type="checkbox" name="ask_new" className="accent-[#D7C9B8]" /> En cas de refus, demander une nouvelle pièce
                        </label>
                        <SubmitButton small>Enregistrer</SubmitButton>
                      </div>
                    </form>
                  )}

                  {versions.length > 1 && (
                    <details className="mt-3">
                      <summary className="cursor-pointer text-[11px] font-semibold text-[#D7C9B8]">Historique : {versions.length} versions</summary>
                      <ul className="mt-2 space-y-1.5">
                        {versions.map((v) => (
                          <li key={v.id} className="flex items-center gap-2 text-[11px] text-[#F3ECE2]/70">
                            <span className="w-7 font-semibold text-white">v{v.version}</span>
                            <span className="min-w-0 flex-1 truncate">
                              {v.file_name} · {when(v.created_at)} · {docStatus(v.status).label}
                              {v.review_comment ? ` — ${v.review_comment}` : ""}
                            </span>
                            <AdminDownload documentId={v.id} />
                          </li>
                        ))}
                      </ul>
                    </details>
                  )}
                </li>
              ))}
            </ul>
          </section>

          {/* Demandes au client */}
          <section className="admin-card p-6">
            <h2 className="flex items-center gap-2 font-heading text-lg text-white">
              <ListChecks size={18} className="text-[#D7C9B8]" /> Demandes au client
            </h2>
            <p className="mt-1 text-xs text-[#D7C9B8]/60">Elles apparaissent dans « Mes actions à effectuer » du client.</p>
            <ul className="mt-4 space-y-2">
              {(requests ?? []).length === 0 && <p className="text-sm text-[#F3ECE2]/55">Aucune demande.</p>}
              {(requests ?? []).map((r) => (
                <li key={r.id} className="rounded-2xl border border-white/10 bg-black/15 p-4">
                  <div className="flex items-start gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="flex flex-wrap items-center gap-2 text-sm text-white">
                        {r.title}
                        {r.urgent && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-red-400/15 px-2 py-0.5 text-[10px] text-red-200">
                            <AlertTriangle size={10} /> urgent
                          </span>
                        )}
                        <span className="rounded-full border border-white/15 px-2 py-0.5 text-[10px] text-[#F3ECE2]/75">{REQUEST_STATUS_LABELS[r.status] ?? r.status}</span>
                      </p>
                      <p className="text-[11px] text-[#D7C9B8]/60">
                        {requestKind(r.kind).label}
                        {r.due_date ? ` · avant le ${formatDate(r.due_date)}` : ""} · créée {when(r.created_at)}
                      </p>
                      {r.description && <p className="mt-1 text-xs text-[#F3ECE2]/70">{r.description}</p>}
                      {r.response && (
                        <p className="mt-2 rounded-xl bg-white/[0.06] px-3 py-2 text-xs text-[#F3ECE2]">
                          <span className="font-semibold">Réponse du client : </span>
                          {r.response}
                        </p>
                      )}
                    </div>
                    <div className="flex shrink-0 gap-1">
                      <form action={setRequestStatus}>
                        <input type="hidden" name="id" value={r.id} />
                        <input type="hidden" name="dossier_id" value={d.id} />
                        <input type="hidden" name="status" value={r.status === "a_faire" ? "cloture" : "a_faire"} />
                        <button type="submit" className="rounded-full border border-white/15 px-3 py-1 text-[11px] text-[#F3ECE2]/80 hover:bg-white/10">
                          {r.status === "a_faire" ? "Clôturer" : "Rouvrir"}
                        </button>
                      </form>
                      <form action={deleteRequest}>
                        <input type="hidden" name="id" value={r.id} />
                        <input type="hidden" name="dossier_id" value={d.id} />
                        <button type="submit" className="admin-icon-btn hover:!text-red-200" aria-label="Supprimer la demande">
                          <Trash2 size={13} />
                        </button>
                      </form>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <form action={createRequest} className="mt-4 grid gap-3 border-t border-white/10 pt-4 sm:grid-cols-2">
              <input type="hidden" name="dossier_id" value={d.id} />
              <select name="kind" defaultValue="document" className="input-field">
                {REQUEST_KINDS.map((k) => (
                  <option key={k.value} value={k.value} className="bg-brown-900">
                    {k.label}
                  </option>
                ))}
              </select>
              <input name="due_date" type="date" className="input-field" aria-label="À faire avant le" />
              <input name="title" required placeholder="Ex. : Extrait Kbis de moins de 3 mois" className="input-field sm:col-span-2" />
              <textarea name="description" rows={2} placeholder="Précisions pour le client (facultatif)" className="input-field sm:col-span-2" />
              <label className="flex items-center gap-2 text-xs text-[#F3ECE2]/75">
                <input type="checkbox" name="urgent" className="accent-[#D7C9B8]" /> Urgent
              </label>
              <div className="flex justify-end">
                <SubmitButton small>Envoyer la demande</SubmitButton>
              </div>
            </form>
          </section>
        </div>

        <div className="min-w-0 space-y-6">
          {/* Messagerie */}
          <section className="admin-card flex flex-col p-6">
            <h2 className="font-heading text-lg text-white">Messages</h2>
            <div className="mt-4 flex max-h-[460px] min-h-[200px] flex-1 flex-col gap-3 overflow-y-auto pr-1">
              {(messages ?? []).length === 0 && <p className="text-sm text-[#F3ECE2]/55">Aucun message. Écrivez le premier ci-dessous.</p>}
              {(messages ?? []).map((m) => {
                const mine = m.sender_type === "cabinet";
                return (
                  <div key={m.id} className={`max-w-[85%] ${mine ? "self-end" : "self-start"}`}>
                    <div
                      className={`whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                        mine ? "rounded-br-md bg-[#D7C9B8] text-[#230F08]" : "rounded-bl-md border border-white/10 bg-white/[0.07] text-[#F3ECE2]"
                      }`}
                    >
                      {m.content}
                    </div>
                    <p className={`mt-1 flex items-center gap-1 text-[10px] text-[#D7C9B8]/55 ${mine ? "justify-end" : ""}`}>
                      {mine ? <Building size={10} /> : <User size={10} />} {mine ? "Vous" : client.full_name} · {when(m.created_at)}
                    </p>
                  </div>
                );
              })}
            </div>
            <form action={sendCabinetMessage} className="mt-4 flex items-end gap-2 border-t border-white/10 pt-4">
              <input type="hidden" name="dossier_id" value={d.id} />
              <textarea name="content" required rows={2} placeholder={`Répondre à ${client.full_name}…`} className="input-field flex-1 resize-none" />
              <SubmitButton small>
                <Send size={14} /> Envoyer
              </SubmitButton>
            </form>
          </section>

          {/* Rendez-vous et échéances du dossier */}
          <section className="admin-card p-6">
            <h2 className="flex items-center gap-2 font-heading text-lg text-white">
              <CalendarDays size={18} className="text-[#D7C9B8]" /> Rendez-vous et échéances
            </h2>
            <ul className="mt-4 space-y-2">
              {(events ?? []).length === 0 && <p className="text-sm text-[#F3ECE2]/55">Aucun pour ce dossier.</p>}
              {(events ?? []).map((e) => (
                <li key={e.id} className="flex items-center gap-3 rounded-2xl border border-white/10 bg-black/15 px-4 py-2.5">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm text-white">
                      <span className="text-[#D7C9B8]/70">{e.kind === "rdv" ? "RDV" : "Échéance"} · </span>
                      {e.title}
                    </p>
                    <p className="text-[11px] text-[#D7C9B8]/60">
                      {formatDate(e.starts_at, true)}
                      {e.location ? ` · ${e.location}` : ""}
                    </p>
                  </div>
                  <form action={deleteEvent}>
                    <input type="hidden" name="id" value={e.id} />
                    <input type="hidden" name="back" value={`/admin/dossiers/${d.id}`} />
                    <button type="submit" className="admin-icon-btn hover:!text-red-200" aria-label="Supprimer">
                      <Trash2 size={13} />
                    </button>
                  </form>
                </li>
              ))}
            </ul>
            <form action={createEvent} className="mt-4 grid gap-3 border-t border-white/10 pt-4 sm:grid-cols-2">
              <input type="hidden" name="client_id" value={client.id} />
              <input type="hidden" name="dossier_id" value={d.id} />
              <select name="kind" className="input-field" defaultValue="rdv">
                <option value="rdv" className="bg-brown-900">Rendez-vous</option>
                <option value="echeance" className="bg-brown-900">Échéance</option>
              </select>
              <input name="title" required placeholder="Intitulé" className="input-field" />
              <input name="date" type="date" required className="input-field" />
              <input name="time" type="time" defaultValue="10:00" className="input-field" />
              <input name="location" placeholder="Lieu ou lien visio (facultatif)" className="input-field sm:col-span-2" />
              <div className="flex justify-end sm:col-span-2">
                <SubmitButton small>Ajouter</SubmitButton>
              </div>
            </form>
          </section>

          {/* Historique */}
          <section className="admin-card p-6">
            <h2 className="flex items-center gap-2 font-heading text-lg text-white">
              <History size={18} className="text-[#D7C9B8]" /> Historique
            </h2>
            <ol className="mt-4 max-h-[420px] space-y-3 overflow-y-auto pr-1">
              {(activity ?? []).length === 0 && <p className="text-sm text-[#F3ECE2]/55">Aucune activité enregistrée.</p>}
              {(activity ?? []).map((a) => (
                <li key={a.id} className="border-l-2 border-white/10 pl-3">
                  <p className="text-sm text-white">{a.title}</p>
                  {a.detail && <p className="line-clamp-2 text-xs text-[#F3ECE2]/60">{a.detail}</p>}
                  <p className="text-[10px] text-[#D7C9B8]/55">
                    {a.actor === "cabinet" ? "Cabinet" : client.full_name} · {when(a.created_at)}
                  </p>
                </li>
              ))}
            </ol>
          </section>

          {/* Infos dossier */}
          <form action={updateDossier} className="admin-card space-y-4 p-6">
            <input type="hidden" name="id" value={d.id} />
            <h2 className="font-heading text-lg text-white">Informations du dossier</h2>
            <div>
              <label className="admin-label" htmlFor="title">
                Titre
              </label>
              <input id="title" name="title" defaultValue={d.title} className="input-field" />
            </div>
            <div>
              <label className="admin-label" htmlFor="service_type">
                Prestation
              </label>
              <select id="service_type" name="service_type" defaultValue={d.service_type ?? ""} className="input-field">
                <option value="" className="bg-brown-900">
                  —
                </option>
                {[...SERVICE_NAMES, "Autre"].map((s) => (
                  <option key={s} value={s} className="bg-brown-900">
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="admin-label" htmlFor="description">
                Description (visible par le client)
              </label>
              <textarea id="description" name="description" rows={4} defaultValue={d.description ?? ""} className="input-field" />
            </div>
            <div className="flex justify-end">
              <SubmitButton small>Enregistrer</SubmitButton>
            </div>
          </form>

          <form action={deleteDossier} className="flex justify-end">
            <input type="hidden" name="id" value={d.id} />
            <input type="hidden" name="client_id" value={client.id} />
            <ConfirmButton message="Supprimer ce dossier, ses documents, demandes et messages ? Cette action est irréversible.">
              <Trash2 size={15} /> Supprimer le dossier
            </ConfirmButton>
          </form>
        </div>
      </div>
    </div>
  );
}

"use client";

import { useMemo, useState } from "react";
import { FileText, FileImage, Download, History, RefreshCcw, Loader2, Search, AlertTriangle, FolderOpen } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { DOC_CATEGORIES, DOC_STATUSES, docCategory, formatDate, formatSize } from "@/lib/espace";
import type { PortalDocument } from "@/lib/portal-types";
import DocStatusBadge from "./DocStatusBadge";
import DocumentUploader from "./DocumentUploader";

type DossierOption = { id: string; title: string; reference: string | null };

type Group = { root: PortalDocument; latest: PortalDocument; versions: PortalDocument[] };

function groupDocuments(docs: PortalDocument[]): Group[] {
  const roots = docs.filter((d) => !d.version_of);
  const groups = roots.map((root) => {
    const versions = [root, ...docs.filter((d) => d.version_of === root.id)].sort((a, b) => b.version - a.version || b.created_at.localeCompare(a.created_at));
    return { root, latest: versions[0], versions };
  });
  // versions orphelines (racine supprimée) : affichées seules
  docs
    .filter((d) => d.version_of && !roots.some((r) => r.id === d.version_of))
    .forEach((d) => groups.push({ root: d, latest: d, versions: [d] }));
  return groups.sort((a, b) => b.latest.created_at.localeCompare(a.latest.created_at));
}

/**
 * Espace documentaire du client : consultation, téléchargement par lien
 * temporaire (60 s), classement par dossier / catégorie, statut, motif de
 * refus, nouvelles versions et historique.
 */
export default function DocumentLibrary({
  userId,
  documents,
  dossiers,
  fixedDossierId,
}: {
  userId: string;
  documents: PortalDocument[];
  dossiers: DossierOption[];
  fixedDossierId?: string;
}) {
  const [dossier, setDossier] = useState(fixedDossierId ?? "all");
  const [category, setCategory] = useState("all");
  const [status, setStatus] = useState("all");
  const [q, setQ] = useState("");
  const [openHistory, setOpenHistory] = useState<string | null>(null);
  const [openVersion, setOpenVersion] = useState<string | null>(null);
  const [downloading, setDownloading] = useState<string | null>(null);
  const [dlError, setDlError] = useState("");

  const groups = useMemo(() => groupDocuments(documents), [documents]);
  const filtered = groups.filter(({ latest }) => {
    if (dossier !== "all" && latest.dossier_id !== dossier) return false;
    if (category !== "all" && latest.category !== category) return false;
    if (status !== "all" && latest.status !== status) return false;
    if (q && !latest.file_name.toLowerCase().includes(q.toLowerCase())) return false;
    return true;
  });

  const dossierName = (id: string) => {
    const d = dossiers.find((x) => x.id === id);
    return d ? `${d.reference ? d.reference + " · " : ""}${d.title}` : "";
  };

  async function download(doc: PortalDocument) {
    setDownloading(doc.id);
    setDlError("");
    const supabase = createClient();
    const { data, error } = await supabase.storage.from("client-documents").createSignedUrl(doc.storage_path, 60, { download: doc.file_name });
    setDownloading(null);
    if (error || !data?.signedUrl) {
      setDlError("Téléchargement impossible pour le moment. Réessayez.");
      return;
    }
    window.location.href = data.signedUrl;
  }

  const isImage = (d: PortalDocument) => (d.mime_type ?? "").startsWith("image/");

  return (
    <div className="space-y-5">
      {/* Filtres */}
      <div className={`grid gap-3 ${fixedDossierId ? "sm:grid-cols-3" : "sm:grid-cols-2 lg:grid-cols-4"}`}>
        <label className="relative block">
          <Search size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-950/40" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher un document…" className="contact-input !py-2.5 pl-10" />
        </label>
        {!fixedDossierId && (
          <select value={dossier} onChange={(e) => setDossier(e.target.value)} className="contact-input !py-2.5" aria-label="Filtrer par dossier">
            <option value="all">Tous les dossiers</option>
            {dossiers.map((d) => (
              <option key={d.id} value={d.id}>
                {d.reference ? `${d.reference} · ` : ""}
                {d.title}
              </option>
            ))}
          </select>
        )}
        <select value={category} onChange={(e) => setCategory(e.target.value)} className="contact-input !py-2.5" aria-label="Filtrer par catégorie">
          <option value="all">Toutes les catégories</option>
          {DOC_CATEGORIES.map((c) => (
            <option key={c.value} value={c.value}>
              {c.label}
            </option>
          ))}
        </select>
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="contact-input !py-2.5" aria-label="Filtrer par statut">
          <option value="all">Tous les statuts</option>
          {DOC_STATUSES.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
      </div>

      {dlError && <p className="rounded-xl border border-red-700/25 bg-red-50 px-3 py-2 text-xs text-red-800">{dlError}</p>}

      {groups.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-[#400A16]/20 px-6 py-10 text-center">
          <FolderOpen size={26} className="text-[#400A16]/60" />
          <p className="font-heading text-base font-semibold text-ink-950">Aucun document pour l'instant</p>
          <p className="max-w-sm text-sm text-ink-950/60">Les pièces que vous déposez et celles envoyées par votre juriste apparaîtront ici.</p>
        </div>
      ) : filtered.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-[#400A16]/20 px-6 py-8 text-center text-sm text-ink-950/60">Aucun document ne correspond à ces filtres.</p>
      ) : (
        <ul className="space-y-3">
          {filtered.map(({ root, latest, versions }) => {
            const canNewVersion = latest.uploaded_by === "client" || latest.status === "refuse";
            return (
              <li key={root.id} className="rounded-2xl border border-[#400A16]/12 bg-[#FAF6F0]/80 p-4 shadow-[0_1px_0_rgba(255,255,255,0.7)_inset,0_6px_18px_-12px_rgba(35,15,8,0.4)] sm:p-5">
                <div className="flex flex-wrap items-start gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#400A16] text-[#F3ECE2] shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]">
                    {isImage(latest) ? <FileImage size={18} /> : <FileText size={18} />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate font-medium text-ink-950">{latest.file_name}</p>
                      {latest.version > 1 && <span className="rounded-full bg-[#400A16]/10 px-2 py-0.5 text-[10px] font-semibold text-[#400A16]">v{latest.version}</span>}
                      <DocStatusBadge status={latest.status} />
                    </div>
                    <p className="mt-1 text-xs text-ink-950/55">
                      {docCategory(latest.category).label}
                      {!fixedDossierId && dossierName(latest.dossier_id) ? ` · ${dossierName(latest.dossier_id)}` : ""}
                    </p>
                    <p className="mt-0.5 text-xs text-ink-950/55">
                      {latest.uploaded_by === "cabinet" ? "Transmis par votre juriste" : "Déposé par vous"} le {formatDate(latest.created_at, true)}
                      {latest.size_bytes ? ` · ${formatSize(latest.size_bytes)}` : ""}
                    </p>
                  </div>
                  <div className="flex w-full flex-wrap gap-2 sm:pl-[60px]">
                    <button
                      type="button"
                      onClick={() => download(latest)}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#400A16] px-4 py-2 text-xs font-medium text-[#F5ECDF] transition-colors hover:bg-[#230F08]"
                    >
                      {downloading === latest.id ? <Loader2 size={13} className="animate-spin" /> : <Download size={13} />} Télécharger
                    </button>
                    {canNewVersion && (
                      <button
                        type="button"
                        onClick={() => setOpenVersion(openVersion === root.id ? null : root.id)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#400A16]/25 px-4 py-2 text-xs font-medium text-[#400A16] transition-colors hover:bg-[#400A16]/5"
                      >
                        <RefreshCcw size={13} /> Nouvelle version
                      </button>
                    )}
                    {versions.length > 1 && (
                      <button
                        type="button"
                        onClick={() => setOpenHistory(openHistory === root.id ? null : root.id)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#400A16]/25 px-4 py-2 text-xs font-medium text-[#400A16] transition-colors hover:bg-[#400A16]/5"
                      >
                        <History size={13} /> {versions.length} versions
                      </button>
                    )}
                  </div>
                </div>

                {latest.status === "refuse" && (
                  <div className="mt-4 flex items-start gap-2 rounded-xl border border-[#7a1616]/20 bg-[#f3d3d3]/50 px-4 py-3 text-sm text-[#5c1010]">
                    <AlertTriangle size={16} className="mt-0.5 shrink-0" />
                    <div>
                      <p className="font-semibold">Document refusé{latest.reviewed_at ? ` le ${formatDate(latest.reviewed_at)}` : ""}</p>
                      <p className="mt-0.5 whitespace-pre-wrap">{latest.review_comment || "Votre juriste n'a pas précisé de motif. Contactez-la via la messagerie du dossier."}</p>
                      <p className="mt-1 text-xs">Déposez une nouvelle version corrigée avec le bouton « Nouvelle version ».</p>
                    </div>
                  </div>
                )}
                {latest.status !== "refuse" && latest.review_comment && (
                  <p className="mt-3 rounded-xl bg-[#F3ECE2] px-4 py-2.5 text-xs text-ink-950/75">
                    <span className="font-semibold text-[#400A16]">Commentaire de votre juriste : </span>
                    {latest.review_comment}
                  </p>
                )}

                {openVersion === root.id && (
                  <div className="mt-4 border-t border-[#400A16]/10 pt-4">
                    <DocumentUploader
                      userId={userId}
                      dossiers={dossiers}
                      dossierId={root.dossier_id}
                      compact
                      versionOf={{ id: root.version_of ?? root.id, file_name: root.file_name, category: root.category, nextVersion: Math.max(...versions.map((v) => v.version)) + 1 }}
                      onDone={() => setOpenVersion(null)}
                    />
                  </div>
                )}

                {openHistory === root.id && (
                  <ol className="mt-4 space-y-2 border-t border-[#400A16]/10 pt-4">
                    {versions.map((v) => (
                      <li key={v.id} className="flex flex-wrap items-center gap-3 text-xs text-ink-950/70">
                        <span className="w-8 font-semibold text-[#400A16]">v{v.version}</span>
                        <span className="min-w-0 flex-1 truncate">
                          {v.file_name} · {formatDate(v.created_at, true)}
                        </span>
                        <DocStatusBadge status={v.status} />
                        <button type="button" onClick={() => download(v)} className="inline-flex items-center gap-1 text-[#400A16] underline-offset-2 hover:underline">
                          <Download size={12} /> Télécharger
                        </button>
                      </li>
                    ))}
                  </ol>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

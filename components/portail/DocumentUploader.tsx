"use client";

import { useRef, useState, type ChangeEvent, type DragEvent } from "react";
import { useRouter } from "next/navigation";
import { UploadCloud, Loader2, CheckCircle2, AlertCircle, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { ACCEPT_ATTR, DOC_CATEGORIES, checkFile, safeFileName } from "@/lib/espace";

type DossierOption = { id: string; title: string; reference: string | null };

/**
 * Dépôt sécurisé de documents (PDF, Word, images — 20 Mo max).
 * Le fichier est rangé dans le dossier de stockage privé du client :
 * <id client>/<id dossier>/<fichier>. Supabase refuse tout autre emplacement.
 */
export default function DocumentUploader({
  userId,
  dossiers,
  dossierId,
  requestId,
  versionOf,
  defaultCategory = "autre",
  compact = false,
  onDone,
}: {
  userId: string;
  dossiers: DossierOption[];
  dossierId?: string;
  requestId?: string;
  versionOf?: { id: string; file_name: string; category: string; nextVersion: number };
  defaultCategory?: string;
  compact?: boolean;
  onDone?: () => void;
}) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [target, setTarget] = useState(dossierId ?? dossiers[0]?.id ?? "");
  const [category, setCategory] = useState(versionOf?.category ?? defaultCategory);
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const [done, setDone] = useState(0);
  const [drag, setDrag] = useState(false);
  const single = !!versionOf || !!requestId;

  async function upload(files: File[]) {
    if (!files.length) return;
    if (!target) {
      setErrors(["Choisissez d'abord le dossier concerné."]);
      return;
    }
    setBusy(true);
    setErrors([]);
    setDone(0);
    const supabase = createClient();
    const errs: string[] = [];
    let ok = 0;

    for (const file of single ? files.slice(0, 1) : files) {
      const check = checkFile(file);
      if (!check.ok) {
        errs.push(check.error);
        continue;
      }
      const path = `${userId}/${target}/${Date.now()}-${safeFileName(file.name)}`;
      const { error: upErr } = await supabase.storage.from("client-documents").upload(path, file, { contentType: check.mime, upsert: false });
      if (upErr) {
        errs.push(
          /mime|type/i.test(upErr.message)
            ? `« ${file.name} » : format refusé.`
            : /size|large/i.test(upErr.message)
              ? `« ${file.name} » dépasse 20 Mo.`
              : `« ${file.name} » : l'envoi a échoué, réessayez.`
        );
        continue;
      }
      const { error: insErr } = await supabase.from("ec_documents").insert({
        dossier_id: target,
        user_id: userId,
        file_name: file.name.slice(0, 200),
        storage_path: path,
        uploaded_by: "client",
        status: "recu",
        category,
        mime_type: check.mime,
        size_bytes: file.size,
        version: versionOf ? versionOf.nextVersion : 1,
        version_of: versionOf ? versionOf.id : null,
        request_id: requestId ?? null,
      });
      if (insErr) {
        await supabase.storage.from("client-documents").remove([path]);
        errs.push(`« ${file.name} » : enregistrement impossible.`);
        continue;
      }
      ok++;
    }

    setErrors(errs);
    setDone(ok);
    setBusy(false);
    if (inputRef.current) inputRef.current.value = "";
    if (ok > 0) {
      router.refresh();
      onDone?.();
    }
  }

  const onInput = (e: ChangeEvent<HTMLInputElement>) => upload(Array.from(e.target.files ?? []));
  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDrag(false);
    if (!busy) upload(Array.from(e.dataTransfer.files ?? []));
  };

  return (
    <div className="space-y-3">
      {(!dossierId && dossiers.length > 1) || !versionOf ? (
        <div className={`grid gap-3 ${!dossierId && dossiers.length > 1 ? "sm:grid-cols-2" : ""}`}>
          {!dossierId && dossiers.length > 1 && (
            <label className="block">
              <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wide text-[#400A16]/75">Dossier</span>
              <select value={target} onChange={(e) => setTarget(e.target.value)} className="contact-input !py-2.5">
                {dossiers.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.reference ? `${d.reference} · ` : ""}
                    {d.title}
                  </option>
                ))}
              </select>
            </label>
          )}
          {!versionOf && (
            <label className="block">
              <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wide text-[#400A16]/75">Catégorie</span>
              <select value={category} onChange={(e) => setCategory(e.target.value)} className="contact-input !py-2.5">
                {DOC_CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>
      ) : null}

      <label
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={onDrop}
        className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed text-center transition-colors ${
          compact ? "px-4 py-4" : "px-6 py-8"
        } ${drag ? "border-[#400A16] bg-[#400A16]/[0.06]" : "border-[#400A16]/25 bg-[#F3ECE2]/60 hover:border-[#400A16]/50"} ${busy ? "pointer-events-none opacity-70" : ""}`}
      >
        {busy ? <Loader2 size={compact ? 20 : 26} className="animate-spin text-[#400A16]" /> : <UploadCloud size={compact ? 20 : 26} className="text-[#400A16]" />}
        <span className="text-sm font-medium text-ink-950">
          {busy
            ? "Envoi sécurisé en cours…"
            : versionOf
              ? `Déposer la version ${versionOf.nextVersion} de « ${versionOf.file_name} »`
              : single
                ? "Choisir le fichier à transmettre"
                : "Glissez vos fichiers ici ou cliquez pour les choisir"}
        </span>
        <span className="text-[11px] text-ink-950/55">PDF, Word ou image · 20 Mo maximum par fichier</span>
        <input ref={inputRef} type="file" accept={ACCEPT_ATTR} multiple={!single} onChange={onInput} className="hidden" disabled={busy} />
      </label>

      {done > 0 && (
        <p className="flex items-center gap-2 rounded-xl border border-emerald-700/20 bg-emerald-50 px-3 py-2 text-xs text-emerald-900">
          <CheckCircle2 size={14} /> {done > 1 ? `${done} documents transmis` : "Document transmis"} : votre juriste va le vérifier.
        </p>
      )}
      {errors.length > 0 && (
        <div className="space-y-1 rounded-xl border border-red-700/25 bg-red-50 px-3 py-2 text-xs text-red-800">
          {errors.map((e, i) => (
            <p key={i} className="flex items-start gap-2">
              <AlertCircle size={13} className="mt-0.5 shrink-0" /> {e}
            </p>
          ))}
          <button type="button" onClick={() => setErrors([])} className="flex items-center gap-1 pt-1 text-[11px] underline">
            <X size={11} /> Fermer
          </button>
        </div>
      )}
    </div>
  );
}

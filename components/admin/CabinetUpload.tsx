"use client";

import { useState, type ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Upload } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { ACCEPT_ATTR, DOC_CATEGORIES, checkFile, safeFileName } from "@/lib/espace";
import { registerCabinetDocument } from "@/app/admin/clients-actions";

/** Envoi d'un document du cabinet vers le dossier du client (PDF, Word, images — 20 Mo). */
export default function CabinetUpload({ clientId, dossierId }: { clientId: string; dossierId: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [category, setCategory] = useState("autre");

  async function onChange(e: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    if (!files.length) return;
    setBusy(true);
    setError("");
    const supabase = createClient();
    for (const file of files) {
      const check = checkFile(file);
      if (!check.ok) {
        setError(check.error);
        continue;
      }
      const path = `${clientId}/${dossierId}/${Date.now()}-${safeFileName(file.name)}`;
      const { error: upErr } = await supabase.storage.from("client-documents").upload(path, file, { contentType: check.mime });
      if (upErr) {
        setError("Envoi impossible : " + upErr.message);
        continue;
      }
      const err = await registerCabinetDocument(dossierId, file.name, path, { mime: check.mime, size: file.size, category });
      if (err) {
        await supabase.storage.from("client-documents").remove([path]);
        setError("Enregistrement impossible : " + err);
      }
    }
    setBusy(false);
    e.target.value = "";
    router.refresh();
  }

  return (
    <div className="space-y-2">
      <select value={category} onChange={(e) => setCategory(e.target.value)} className="input-field py-2 text-xs" aria-label="Catégorie">
        {DOC_CATEGORIES.map((c) => (
          <option key={c.value} value={c.value} className="bg-brown-900">
            {c.label}
          </option>
        ))}
      </select>
      <label className="btn-secondary w-full cursor-pointer justify-center !py-3 text-xs">
        {busy ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
        {busy ? "Envoi en cours…" : "Envoyer un document au client"}
        <input type="file" multiple accept={ACCEPT_ATTR} onChange={onChange} className="hidden" disabled={busy} />
      </label>
      {error && <p className="text-xs text-red-300">{error}</p>}
    </div>
  );
}

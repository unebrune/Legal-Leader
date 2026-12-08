"use client";

import { useState, type ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Upload } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { safeFileName } from "@/lib/espace";
import { registerCabinetDocument } from "@/app/admin/clients-actions";

/** Envoi d'un document du cabinet vers le dossier du client. */
export default function CabinetUpload({ clientId, dossierId }: { clientId: string; dossierId: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function onChange(e: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    if (!files.length) return;
    setBusy(true);
    setError("");
    const supabase = createClient();
    for (const file of files) {
      if (file.size > 25 * 1024 * 1024) {
        setError(`« ${file.name} » dépasse 25 Mo.`);
        continue;
      }
      const path = `${clientId}/${dossierId}/${Date.now()}-${safeFileName(file.name)}`;
      const { error: upErr } = await supabase.storage.from("client-documents").upload(path, file);
      if (upErr) {
        setError("Envoi impossible : " + upErr.message);
        continue;
      }
      const err = await registerCabinetDocument(dossierId, file.name, path);
      if (err) setError("Enregistrement impossible : " + err);
    }
    setBusy(false);
    e.target.value = "";
    router.refresh();
  }

  return (
    <div>
      <label className="btn-secondary w-full cursor-pointer justify-center !py-3 text-xs">
        {busy ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
        {busy ? "Envoi en cours…" : "Envoyer un document au client"}
        <input type="file" multiple onChange={onChange} className="hidden" disabled={busy} />
      </label>
      {error && <p className="mt-2 text-xs text-red-300">{error}</p>}
    </div>
  );
}

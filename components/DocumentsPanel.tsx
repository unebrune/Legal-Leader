"use client";

import { useEffect, useState, type ChangeEvent } from "react";
import { FileText, Upload, Loader2, Download } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { safeFileName } from "@/lib/espace";

type Document = {
  id: string;
  file_name: string;
  storage_path: string;
  uploaded_by?: string | null;
  created_at: string;
};

const MAX = 25 * 1024 * 1024;

export default function DocumentsPanel({
  dossierId,
  userId,
  initialDocuments,
}: {
  dossierId: string;
  userId: string;
  initialDocuments: Document[];
}) {
  const [documents, setDocuments] = useState(initialDocuments);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  // nouveaux documents envoyés par le cabinet, en direct
  useEffect(() => {
    const supabase = createClient();
    const channel = supabase
      .channel(`docs-${dossierId}`)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "ec_documents", filter: `dossier_id=eq.${dossierId}` }, (payload) => {
        const doc = payload.new as Document;
        setDocuments((prev) => (prev.some((d) => d.id === doc.id) ? prev : [doc, ...prev]));
      })
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [dossierId]);

  async function handleUpload(e: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    if (!files.length) return;
    setUploading(true);
    setError("");
    const supabase = createClient();

    for (const file of files) {
      if (file.size > MAX) {
        setError(`« ${file.name} » dépasse 25 Mo.`);
        continue;
      }
      const path = `${userId}/${dossierId}/${Date.now()}-${safeFileName(file.name)}`;
      const { error: uploadError } = await supabase.storage.from("client-documents").upload(path, file);
      if (uploadError) {
        setError("L'envoi a échoué. Réessayez ou contactez votre juriste.");
        continue;
      }
      const { data, error: insertError } = await supabase
        .from("ec_documents")
        .insert({ dossier_id: dossierId, user_id: userId, file_name: file.name, storage_path: path, uploaded_by: "client" })
        .select("id, file_name, storage_path, uploaded_by, created_at")
        .single();
      if (!insertError && data) setDocuments((prev) => (prev.some((d) => d.id === data.id) ? prev : [data as Document, ...prev]));
    }
    setUploading(false);
    e.target.value = "";
  }

  async function handleDownload(doc: Document) {
    const supabase = createClient();
    const { data } = await supabase.storage.from("client-documents").createSignedUrl(doc.storage_path, 120);
    if (data?.signedUrl) window.open(data.signedUrl, "_blank");
  }

  return (
    <div className="contact-panel p-7">
      <h2 className="font-heading text-lg font-semibold text-ink-950">Documents</h2>
      <p className="mt-1 text-xs text-ink-950/60">Vos pièces sont transmises de façon chiffrée et confidentielle (25 Mo max par fichier).</p>

      <label className="mt-5 flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#400A16] px-6 py-3 text-sm font-medium text-[#F5ECDF] shadow-[0_10px_25px_-10px_rgba(64,10,22,0.7)] transition-colors hover:bg-[#230F08]">
        {uploading ? <Loader2 size={15} className="animate-spin" /> : <Upload size={15} />}
        {uploading ? "Envoi en cours…" : "Envoyer un document"}
        <input type="file" multiple onChange={handleUpload} className="hidden" disabled={uploading} />
      </label>
      {error && <p className="mt-2 text-xs text-red-800">{error}</p>}

      <ul className="mt-6 space-y-2">
        {documents.length === 0 && <p className="text-sm text-ink-950/55">Aucun document pour l'instant.</p>}
        {documents.map((doc) => (
          <li key={doc.id}>
            <button
              onClick={() => handleDownload(doc)}
              className="contact-input flex w-full items-center gap-3 !py-2.5 text-left transition-colors hover:!border-[#400A16]/40"
            >
              <FileText size={16} className="shrink-0 text-[#400A16]" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm text-ink-950">{doc.file_name}</span>
                <span className="block text-[11px] text-ink-950/50">
                  {doc.uploaded_by === "cabinet" ? "Envoyé par votre juriste" : "Envoyé par vous"} · {new Date(doc.created_at).toLocaleDateString("fr-FR")}
                </span>
              </span>
              <Download size={15} className="shrink-0 text-[#400A16]/70" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

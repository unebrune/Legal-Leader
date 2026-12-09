"use client";

import { useState } from "react";
import { Download, Loader2 } from "lucide-react";
import { getDocumentUrl } from "@/app/admin/clients-actions";

/** Téléchargement via un lien temporaire généré à la demande (2 minutes). */
export default function AdminDownload({ documentId }: { documentId: string }) {
  const [busy, setBusy] = useState(false);
  return (
    <button
      type="button"
      className="admin-icon-btn"
      aria-label="Télécharger"
      disabled={busy}
      onClick={async () => {
        setBusy(true);
        const url = await getDocumentUrl(documentId);
        setBusy(false);
        if (url) window.location.href = url;
        else alert("Téléchargement impossible.");
      }}
    >
      {busy ? <Loader2 size={14} className="animate-spin" /> : <Download size={14} />}
    </button>
  );
}

"use client";

import { useRef, useState } from "react";
import { ImagePlus, Loader2, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

const MAX_MB = 5;

/**
 * Envoie l'image dans Supabase Storage (bucket « images ») et renvoie
 * son adresse publique dans un champ caché du formulaire.
 */
export default function ImageUpload({ name, defaultValue = "" }: { name: string; defaultValue?: string }) {
  const [url, setUrl] = useState(defaultValue);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const input = useRef<HTMLInputElement>(null);

  async function handleFile(file: File) {
    setError("");
    if (!file.type.startsWith("image/")) return setError("Ce fichier n'est pas une image.");
    if (file.size > MAX_MB * 1024 * 1024) return setError(`Image trop lourde (maximum ${MAX_MB} Mo).`);

    setLoading(true);
    try {
      const supabase = createClient();
      const ext = (file.name.split(".").pop() || "jpg").toLowerCase();
      const path = `actualites/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
      const { error: upErr } = await supabase.storage.from("images").upload(path, file, {
        cacheControl: "31536000",
        contentType: file.type,
      });
      if (upErr) throw upErr;
      const { data } = supabase.storage.from("images").getPublicUrl(path);
      setUrl(data.publicUrl);
    } catch (err) {
      setError("Envoi impossible : " + (err instanceof Error ? err.message : "erreur inconnue"));
    } finally {
      setLoading(false);
      if (input.current) input.current.value = "";
    }
  }

  return (
    <div>
      <input type="hidden" name={name} value={url} />
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          const f = e.dataTransfer.files?.[0];
          if (f) handleFile(f);
        }}
        className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-dashed border-beige-100/20 bg-white/[0.02]"
      >
        {url ? (
          <>
            <img src={url} alt="" className="h-full w-full object-cover" />
            <button
              type="button"
              onClick={() => setUrl("")}
              className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-ink-950/80 text-beige-50 hover:bg-ink-950"
              title="Retirer l'image"
            >
              <X size={16} />
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={() => input.current?.click()}
            className="flex h-full w-full flex-col items-center justify-center gap-2 text-sm text-beige-100/55 hover:text-beige-50"
          >
            {loading ? <Loader2 size={24} className="animate-spin text-gold-400" /> : <ImagePlus size={26} className="text-gold-400" />}
            {loading ? "Envoi en cours…" : "Cliquez ou glissez une image ici"}
            <span className="text-xs text-beige-100/35">JPG, PNG ou WebP · format paysage conseillé (1600 × 1000)</span>
          </button>
        )}
      </div>
      {url && (
        <button type="button" onClick={() => input.current?.click()} className="mt-2 text-xs text-gold-400 hover:underline">
          {loading ? "Envoi en cours…" : "Remplacer l'image"}
        </button>
      )}
      {error && <p className="admin-error mt-2">{error}</p>}
      <input
        ref={input}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) handleFile(f);
        }}
      />
    </div>
  );
}

/** Statuts des dossiers clients (partagés admin / espace client). */
export const DOSSIER_STATUSES = [
  { value: "nouveau", label: "Nouveau" },
  { value: "en_cours", label: "En cours" },
  { value: "en_attente", label: "En attente de vos pièces" },
  { value: "termine", label: "Terminé" },
] as const;

export function dossierStatus(value: string | null) {
  return DOSSIER_STATUSES.find((s) => s.value === value) ?? DOSSIER_STATUSES[0];
}

/** Nom de fichier sûr pour le stockage (sans accents ni espaces). */
export function safeFileName(name: string) {
  const dot = name.lastIndexOf(".");
  const base = (dot > 0 ? name.slice(0, dot) : name)
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-zA-Z0-9-_]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80) || "document";
  const ext = dot > 0 ? name.slice(dot + 1).toLowerCase().replace(/[^a-z0-9]/g, "") : "";
  return ext ? `${base}.${ext}` : base;
}


export const SITE_URL = "https://www.legal-leader.fr";

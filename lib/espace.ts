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

/* ------------------------------------------------------------------ *
 *  Portail client v2                                                  *
 * ------------------------------------------------------------------ */

/** Progression affichée : valeur fixée par le cabinet, sinon déduite du statut. */
export function dossierProgress(status: string | null, progress?: number | null) {
  if (typeof progress === "number") return Math.max(0, Math.min(100, progress));
  switch (status) {
    case "termine":
      return 100;
    case "en_cours":
      return 55;
    case "en_attente":
      return 40;
    default:
      return 10;
  }
}

export const DOC_STATUSES = [
  { value: "recu", label: "Reçu", tone: "bg-[#F3ECE2] text-[#400A16] border-[#400A16]/25" },
  { value: "verification", label: "En cours de vérification", tone: "bg-[#E9C9B0] text-[#5a1222] border-[#5a1222]/25" },
  { value: "valide", label: "Validé", tone: "bg-[#d6e2cc] text-[#24401f] border-[#24401f]/25" },
  { value: "refuse", label: "Refusé", tone: "bg-[#f3d3d3] text-[#7a1616] border-[#7a1616]/25" },
] as const;

export function docStatus(value: string | null) {
  return DOC_STATUSES.find((s) => s.value === value) ?? DOC_STATUSES[0];
}

export const DOC_CATEGORIES = [
  { value: "identite", label: "Pièces d'identité" },
  { value: "statuts", label: "Statuts & actes de société" },
  { value: "contrats", label: "Contrats" },
  { value: "comptabilite", label: "Comptabilité & fiscalité" },
  { value: "proces_verbaux", label: "Procès-verbaux & décisions" },
  { value: "correspondances", label: "Correspondances" },
  { value: "autre", label: "Autre" },
] as const;

export function docCategory(value: string | null) {
  return DOC_CATEGORIES.find((c) => c.value === value) ?? DOC_CATEGORIES[DOC_CATEGORIES.length - 1];
}

export const REQUEST_KINDS = [
  { value: "document", label: "Document à transmettre" },
  { value: "information", label: "Information à compléter" },
  { value: "validation", label: "Demande de validation" },
] as const;

export function requestKind(value: string | null) {
  return REQUEST_KINDS.find((k) => k.value === value) ?? REQUEST_KINDS[0];
}

export const REQUEST_STATUS_LABELS: Record<string, string> = {
  a_faire: "À faire",
  repondu: "Répondu",
  valide: "Validé",
  refuse: "Refusé",
  cloture: "Clôturé",
};

/** Fichiers acceptés : PDF, Word et images — 20 Mo maximum. */
export const MAX_FILE_SIZE = 20 * 1024 * 1024;
export const ALLOWED_MIME: Record<string, string> = {
  "application/pdf": "PDF",
  "application/msword": "Word",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "Word",
  "image/jpeg": "Image",
  "image/png": "Image",
  "image/webp": "Image",
  "image/heic": "Image",
  "image/heif": "Image",
};
const EXT_MIME: Record<string, string> = {
  pdf: "application/pdf",
  doc: "application/msword",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  heic: "image/heic",
  heif: "image/heif",
};
export const ACCEPT_ATTR = ".pdf,.doc,.docx,.jpg,.jpeg,.png,.webp,.heic,.heif";

/** Vérifie type et taille ; renvoie le type MIME retenu ou un message d'erreur. */
export function checkFile(file: { name: string; type: string; size: number }): { ok: true; mime: string } | { ok: false; error: string } {
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  const mime = ALLOWED_MIME[file.type] ? file.type : EXT_MIME[ext];
  if (!mime || !EXT_MIME[ext]) {
    return { ok: false, error: `« ${file.name} » : format non accepté (PDF, Word ou image uniquement).` };
  }
  if (file.size > MAX_FILE_SIZE) return { ok: false, error: `« ${file.name} » dépasse 20 Mo.` };
  if (file.size === 0) return { ok: false, error: `« ${file.name} » est vide.` };
  return { ok: true, mime };
}

export function formatSize(bytes: number | null | undefined) {
  if (!bytes) return "";
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} Ko`;
  return `${(bytes / (1024 * 1024)).toFixed(1).replace(".", ",")} Mo`;
}

export function formatDate(iso: string | null | undefined, withTime = false) {
  if (!iso) return "";
  return new Date(iso).toLocaleString("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
    ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}),
    timeZone: "Europe/Paris",
  });
}

/** Types et utilitaires du portail client (utilisables côté navigateur). */

export type PortalDossier = {
  id: string;
  reference: string | null;
  title: string;
  service_type: string | null;
  description: string | null;
  status: string;
  progress: number | null;
  created_at: string;
  updated_at: string | null;
};

export type PortalRequest = {
  id: string;
  dossier_id: string;
  kind: "document" | "information" | "validation";
  title: string;
  description: string | null;
  urgent: boolean;
  due_date: string | null;
  status: string;
  response: string | null;
  responded_at: string | null;
  created_at: string;
};

export type PortalDocument = {
  id: string;
  dossier_id: string;
  file_name: string;
  storage_path: string;
  uploaded_by: string;
  category: string;
  status: string;
  review_comment: string | null;
  reviewed_at: string | null;
  version: number;
  version_of: string | null;
  mime_type: string | null;
  size_bytes: number | null;
  request_id: string | null;
  created_at: string;
};

export type PortalEvent = {
  id: string;
  dossier_id: string | null;
  kind: "rdv" | "echeance";
  title: string;
  starts_at: string;
  location: string | null;
  notes: string | null;
};

export type PortalActivity = {
  id: string;
  dossier_id: string | null;
  kind: string;
  actor: "client" | "cabinet";
  title: string;
  detail: string | null;
  created_at: string;
};

export const DOSSIER_COLS = "id, reference, title, service_type, description, status, progress, created_at, updated_at";
export const DOCUMENT_COLS =
  "id, dossier_id, file_name, storage_path, uploaded_by, category, status, review_comment, reviewed_at, version, version_of, mime_type, size_bytes, request_id, created_at";
export const REQUEST_COLS = "id, dossier_id, kind, title, description, urgent, due_date, status, response, responded_at, created_at";

export function firstName(fullName: string | null | undefined, email?: string | null) {
  const n = (fullName ?? "").trim().split(/\s+/)[0];
  if (n) return n.charAt(0).toUpperCase() + n.slice(1);
  return (email ?? "").split("@")[0];
}

/** Une action est urgente si marquée comme telle ou due dans les 3 jours (ou dépassée). */
export function isUrgent(r: Pick<PortalRequest, "urgent" | "due_date">) {
  if (r.urgent) return true;
  if (!r.due_date) return false;
  const due = new Date(r.due_date + "T23:59:59").getTime();
  return due - Date.now() < 3 * 24 * 3600 * 1000;
}

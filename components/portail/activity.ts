import { FileText, MessageSquare, RefreshCw, FolderOpen, ListChecks, CalendarDays, CheckCircle2, Bell, type LucideIcon } from "lucide-react";

const ICONS: Record<string, LucideIcon> = {
  document: FileText,
  document_statut: CheckCircle2,
  message: MessageSquare,
  statut: RefreshCw,
  dossier: FolderOpen,
  demande: ListChecks,
  demande_reponse: ListChecks,
  agenda: CalendarDays,
};

export function activityIcon(kind: string): LucideIcon {
  return ICONS[kind] ?? Bell;
}

/** « il y a 5 min », « hier », « le 3 décembre »… */
export function timeAgo(iso: string) {
  const diff = (Date.now() - new Date(iso).getTime()) / 1000;
  if (diff < 60) return "à l'instant";
  if (diff < 3600) return `il y a ${Math.floor(diff / 60)} min`;
  if (diff < 86400) return `il y a ${Math.floor(diff / 3600)} h`;
  if (diff < 172800) return "hier";
  if (diff < 7 * 86400) return `il y a ${Math.floor(diff / 86400)} jours`;
  return "le " + new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "long", timeZone: "Europe/Paris" });
}

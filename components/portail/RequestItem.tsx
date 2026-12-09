"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FileUp, PenLine, ShieldCheck, AlertTriangle, CalendarClock, Loader2, Check, X, ArrowUpRight } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { REQUEST_STATUS_LABELS, formatDate } from "@/lib/espace";
import { isUrgent, type PortalRequest } from "@/lib/portal-types";
import DocumentUploader from "./DocumentUploader";

const ICONS = { document: FileUp, information: PenLine, validation: ShieldCheck };

/** Une action demandée par le cabinet : pièce à fournir, information à compléter ou validation. */
export default function RequestItem({
  request,
  userId,
  dossier,
  showDossier = false,
}: {
  request: PortalRequest;
  userId: string;
  dossier: { id: string; title: string; reference: string | null } | undefined;
  showDossier?: boolean;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [answer, setAnswer] = useState("");
  const [comment, setComment] = useState("");
  const Icon = ICONS[request.kind] ?? FileUp;
  const urgent = isUrgent(request);
  const pending = request.status === "a_faire";

  async function sendAnswer(e: FormEvent) {
    e.preventDefault();
    if (!answer.trim()) return;
    setBusy(true);
    setError("");
    const { error } = await createClient().rpc("ec_answer_request", { req: request.id, answer });
    setBusy(false);
    if (error) return setError("Réponse non enregistrée. Réessayez.");
    router.refresh();
  }

  async function decide(approve: boolean) {
    if (!approve && !comment.trim()) {
      setOpen(true);
      return setError("Indiquez la raison de votre refus pour votre juriste.");
    }
    setBusy(true);
    setError("");
    const { error } = await createClient().rpc("ec_decide_request", { req: request.id, approve, comment });
    setBusy(false);
    if (error) return setError("Décision non enregistrée. Réessayez.");
    router.refresh();
  }

  return (
    <li className={`rounded-2xl border p-4 transition-colors sm:p-5 ${urgent && pending ? "border-[#7a1616]/30 bg-[#fbeeee]" : "border-[#400A16]/12 bg-[#FAF6F0]/80"}`}>
      <div className="flex items-start gap-3">
        <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${urgent && pending ? "bg-[#7a1616] text-white" : "bg-[#400A16] text-[#F3ECE2]"}`}>
          <Icon size={17} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-medium text-ink-950">{request.title}</p>
            {urgent && pending && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#7a1616] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">
                <AlertTriangle size={10} /> Urgent
              </span>
            )}
            {!pending && <span className="rounded-full bg-[#400A16]/10 px-2 py-0.5 text-[10px] font-semibold text-[#400A16]">{REQUEST_STATUS_LABELS[request.status] ?? request.status}</span>}
          </div>
          {request.description && <p className="mt-1 whitespace-pre-wrap text-sm text-ink-950/70">{request.description}</p>}
          <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-ink-950/55">
            {request.due_date && (
              <span className="inline-flex items-center gap-1">
                <CalendarClock size={11} /> À faire avant le {formatDate(request.due_date)}
              </span>
            )}
            {showDossier && dossier && (
              <Link href={`/espace-client/tableau-de-bord/${dossier.id}`} className="inline-flex items-center gap-0.5 text-[#400A16] hover:underline">
                {dossier.reference ?? dossier.title} <ArrowUpRight size={11} />
              </Link>
            )}
          </p>
          {!pending && request.response && (
            <p className="mt-2 rounded-xl bg-[#F3ECE2] px-3 py-2 text-xs text-ink-950/75">
              <span className="font-semibold">Votre réponse : </span>
              {request.response}
            </p>
          )}
        </div>
      </div>

      {pending && (
        <div className="mt-4 sm:pl-[52px]">
          {request.kind === "document" &&
            (open ? (
              <DocumentUploader userId={userId} dossiers={dossier ? [dossier] : []} dossierId={request.dossier_id} requestId={request.id} compact />
            ) : (
              <button type="button" onClick={() => setOpen(true)} className="inline-flex items-center gap-1.5 rounded-full bg-[#400A16] px-4 py-2 text-xs font-medium text-[#F5ECDF] hover:bg-[#230F08]">
                <FileUp size={13} /> Transmettre le document
              </button>
            ))}

          {request.kind === "information" && (
            <form onSubmit={sendAnswer} className="space-y-2">
              <textarea value={answer} onChange={(e) => setAnswer(e.target.value)} rows={3} maxLength={5000} placeholder="Votre réponse…" className="contact-input resize-none" />
              <button type="submit" disabled={busy || !answer.trim()} className="inline-flex items-center gap-1.5 rounded-full bg-[#400A16] px-4 py-2 text-xs font-medium text-[#F5ECDF] hover:bg-[#230F08] disabled:opacity-50">
                {busy ? <Loader2 size={13} className="animate-spin" /> : <Check size={13} />} Envoyer ma réponse
              </button>
            </form>
          )}

          {request.kind === "validation" && (
            <div className="space-y-2">
              {open && (
                <textarea value={comment} onChange={(e) => setComment(e.target.value)} rows={2} maxLength={5000} placeholder="Commentaire (obligatoire en cas de refus)" className="contact-input resize-none" />
              )}
              <div className="flex flex-wrap gap-2">
                <button type="button" disabled={busy} onClick={() => decide(true)} className="inline-flex items-center gap-1.5 rounded-full bg-[#400A16] px-4 py-2 text-xs font-medium text-[#F5ECDF] hover:bg-[#230F08] disabled:opacity-50">
                  {busy ? <Loader2 size={13} className="animate-spin" /> : <Check size={13} />} Je valide
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => (open ? decide(false) : setOpen(true))}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#400A16]/25 px-4 py-2 text-xs font-medium text-[#400A16] hover:bg-[#400A16]/5 disabled:opacity-50"
                >
                  <X size={13} /> {open ? "Confirmer le refus" : "Je refuse / j'ai une remarque"}
                </button>
              </div>
            </div>
          )}
          {error && <p className="mt-2 text-xs text-red-800">{error}</p>}
        </div>
      )}
    </li>
  );
}

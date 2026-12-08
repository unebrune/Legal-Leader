import Link from "next/link";
import { ArrowUpRight, Clock, MessageSquare } from "lucide-react";
import { dossierStatus } from "@/lib/espace";

type Dossier = {
  id: string;
  title: string;
  service_type: string | null;
  status: string;
  updated_at?: string | null;
  created_at: string;
};

const TONES: Record<string, string> = {
  nouveau: "bg-[#400A16] text-[#F3ECE2] border-[#400A16]",
  en_cours: "bg-[#F3ECE2] text-[#400A16] border-[#400A16]/30",
  en_attente: "bg-[#E9C9B0] text-[#5a1222] border-[#5a1222]/30",
  termine: "bg-[#c9d6c0] text-[#24401f] border-[#24401f]/25",
};

export default function DossierCard({ dossier, unread = 0 }: { dossier: Dossier; unread?: number }) {
  const s = dossierStatus(dossier.status);
  return (
    <Link href={`/espace-client/tableau-de-bord/${dossier.id}`} className="contact-panel group flex flex-col gap-5 p-7 transition-transform duration-500 hover:-translate-y-1">
      <div className="flex items-center justify-between gap-3">
        <span className={`rounded-full border px-3 py-1 text-[11px] font-semibold ${TONES[dossier.status] ?? TONES.nouveau}`}>{s.label}</span>
        <span className="flex items-center gap-1.5 text-xs text-ink-950/55">
          <Clock size={13} />
          {new Date(dossier.updated_at ?? dossier.created_at).toLocaleDateString("fr-FR")}
        </span>
      </div>
      <div>
        <h3 className="font-heading text-lg font-semibold text-ink-950">{dossier.title}</h3>
        {dossier.service_type && <p className="mt-1 text-sm text-ink-950/60">{dossier.service_type}</p>}
      </div>
      <div className="mt-auto flex items-center justify-between">
        <span className="flex items-center gap-1.5 text-sm font-semibold text-[#400A16] transition-all duration-300 group-hover:gap-2.5">
          Voir le dossier <ArrowUpRight size={15} />
        </span>
        {unread > 0 && (
          <span className="flex items-center gap-1.5 rounded-full bg-[#400A16] px-2.5 py-1 text-[11px] font-semibold text-[#F3ECE2]">
            <MessageSquare size={12} /> {unread} nouveau{unread > 1 ? "x" : ""}
          </span>
        )}
      </div>
    </Link>
  );
}

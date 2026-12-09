import { docStatus } from "@/lib/espace";

export default function DocStatusBadge({ status }: { status: string }) {
  const s = docStatus(status);
  return <span className={`inline-flex shrink-0 items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${s.tone}`}>{s.label}</span>;
}

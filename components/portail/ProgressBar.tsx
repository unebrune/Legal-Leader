/** Barre de progression d'un dossier. */
export default function ProgressBar({ value, light = false }: { value: number; light?: boolean }) {
  return (
    <div className="flex items-center gap-3" aria-label={`Avancement : ${value} %`}>
      <div className={`h-2 flex-1 overflow-hidden rounded-full ${light ? "bg-white/15" : "bg-[#400A16]/10"}`}>
        <div
          className="h-full rounded-full bg-gradient-to-r from-[#6b1a2a] to-[#400A16] transition-[width] duration-1000"
          style={{ width: `${value}%` }}
        />
      </div>
      <span className={`w-10 text-right text-xs font-semibold tabular-nums ${light ? "text-white" : "text-[#400A16]"}`}>{value}%</span>
    </div>
  );
}

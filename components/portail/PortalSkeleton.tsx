import EspaceShell from "@/components/EspaceShell";

/** État de chargement du portail (squelettes aux couleurs du site). */
export default function PortalSkeleton({ blocks = 4 }: { blocks?: number }) {
  return (
    <EspaceShell>
      <div className="animate-pulse" aria-busy="true" aria-label="Chargement de votre espace">
        <div className="flex justify-between">
          <div className="h-10 w-72 rounded-full bg-white/10" />
          <div className="h-10 w-32 rounded-full bg-white/10" />
        </div>
        <div className="mt-10 h-4 w-48 rounded bg-white/10" />
        <div className="mt-4 h-12 w-80 max-w-full rounded-xl bg-white/15" />
        <div className="mt-8 grid grid-cols-2 gap-4 xl:grid-cols-4">
          {Array.from({ length: blocks }).map((_, i) => (
            <div key={i} className="h-40 rounded-[28px] bg-[#D7C9B8]/25" />
          ))}
        </div>
        <div className="mt-8 grid gap-6 xl:grid-cols-[1.6fr_1fr]">
          <div className="h-96 rounded-[28px] bg-[#D7C9B8]/20" />
          <div className="h-96 rounded-[28px] bg-[#D7C9B8]/20" />
        </div>
      </div>
    </EspaceShell>
  );
}

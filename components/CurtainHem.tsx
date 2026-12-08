/**
 * Bas de section en forme de bas de rideau : festons drapés de la couleur
 * de la section, sans ornement doré. Se pose en dessous de la
 * section (débord sur la suivante).
 */
export default function CurtainHem({ color = "#230F08", swags = 6 }: { color?: string; swags?: number }) {
  const VW = 1600;
  const DEPTH = 56; // creux des festons
  const w = VW / swags;
  const H = 110;
  const id = `hem-${swags}`;

  let shape = `M0 0`;
  for (let i = 0; i < swags; i++) {
    const x0 = w * i;
    shape += ` L${x0} 0 Q${x0 + w / 2} ${DEPTH * 2} ${x0 + w} 0`;
  }
  shape += ` L${VW} -2 L0 -2 Z`;

  return (
    <div className="pointer-events-none absolute inset-x-0 top-full z-20 -mt-px">
      <svg viewBox={`0 0 ${VW} ${H}`} className="block h-auto w-full drop-shadow-[0_12px_14px_rgba(0,0,0,0.35)]" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id={`${id}-shade`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#000" stopOpacity="0" />
            <stop offset="1" stopColor="#000" stopOpacity="0.4" />
          </linearGradient>
        </defs>

        <path d={shape} fill={color} />
        <path d={shape} fill={`url(#${id}-shade)`} />
        {/* plis du drapé */}
        {Array.from({ length: swags }).map((_, i) => {
          const x0 = w * i;
          const cx = x0 + w / 2;
          return [0.35, 0.6, 0.82].map((r, k) => (
            <path
              key={`${i}-${k}`}
              d={`M${x0 + 12} 0 Q${cx} ${DEPTH * 2 * r} ${x0 + w - 12} 0`}
              fill="none"
              stroke={k % 2 ? "rgba(255,225,190,0.07)" : "rgba(0,0,0,0.35)"}
              strokeWidth={k % 2 ? 3 : 5}
            />
          ));
        })}
      </svg>
    </div>
  );
}

/**
 * Bas de section en forme de bas de rideau : festons drapés de la couleur
 * de la section, galon doré, franges et pompons. Se pose en dessous de la
 * section (débord sur la suivante).
 */
export default function CurtainHem({ color = "#230F08", swags = 6 }: { color?: string; swags?: number }) {
  const VW = 1600;
  const DEPTH = 56; // creux des festons
  const w = VW / swags;
  const H = 110;
  const id = `hem-${swags}`;

  const pt = (i: number, t: number) => {
    const x0 = w * i;
    const cx = x0 + w / 2;
    const x1 = x0 + w;
    return {
      x: (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * cx + t * t * x1,
      y: 2 * (1 - t) * t * DEPTH * 2,
    };
  };

  let shape = `M0 0`;
  for (let i = 0; i < swags; i++) {
    const x0 = w * i;
    shape += ` L${x0} 0 Q${x0 + w / 2} ${DEPTH * 2} ${x0 + w} 0`;
  }
  shape += ` L${VW} -2 L0 -2 Z`;

  let fringe = "";
  for (let i = 0; i < swags; i++)
    for (let k = 1; k < 44; k++) {
      const { x, y } = pt(i, k / 44);
      fringe += `M${x.toFixed(1)} ${(y + 1).toFixed(1)}v${11 + (k % 3) * 2}`;
    }

  return (
    <div className="pointer-events-none absolute inset-x-0 top-full z-20 -mt-px">
      <svg viewBox={`0 0 ${VW} ${H}`} className="block h-auto w-full drop-shadow-[0_12px_14px_rgba(0,0,0,0.35)]" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id={`${id}-gold`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#fbe3a0" />
            <stop offset="0.45" stopColor="#c99a45" />
            <stop offset="1" stopColor="#8a5f1c" />
          </linearGradient>
          <linearGradient id={`${id}-shade`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#000" stopOpacity="0" />
            <stop offset="1" stopColor="#000" stopOpacity="0.4" />
          </linearGradient>
          <radialGradient id={`${id}-knob`} cx="0.38" cy="0.32" r="0.75">
            <stop offset="0" stopColor="#fff1c4" />
            <stop offset="0.45" stopColor="#d4a24a" />
            <stop offset="1" stopColor="#5e3d0e" />
          </radialGradient>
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
        {/* galon doré */}
        {Array.from({ length: swags }).map((_, i) => {
          const x0 = w * i;
          return <path key={i} d={`M${x0} 0 Q${x0 + w / 2} ${DEPTH * 2} ${x0 + w} 0`} fill="none" stroke={`url(#${id}-gold)`} strokeWidth="3.5" />;
        })}
        <path d={fringe} stroke={`url(#${id}-gold)`} strokeWidth="1.6" strokeLinecap="round" />
        {/* pompons aux jonctions */}
        {Array.from({ length: swags + 1 }).map((_, i) => {
          const x = w * i;
          return (
            <g key={i}>
              <circle cx={x} cy="4" r="6" fill={`url(#${id}-knob)`} />
              <path d={`M${x - 4} 9 Q${x - 9} 30 ${x - 10} 42 L${x + 10} 42 Q${x + 9} 30 ${x + 4} 9 Z`} fill={`url(#${id}-gold)`} />
              <rect x={x - 10} y="40" width="20" height="2.4" rx="1" fill="#6e4a14" opacity="0.7" />
            </g>
          );
        })}
      </svg>
    </div>
  );
}

/** Fond de l'espace admin : salon velours + bulles de verre flottantes. */
const BUBBLES = [
  { s: 180, x: "8%", y: "12%", d: "24s", delay: "0s" },
  { s: 90, x: "78%", y: "8%", d: "18s", delay: "-6s" },
  { s: 260, x: "70%", y: "62%", d: "30s", delay: "-12s" },
  { s: 60, x: "40%", y: "80%", d: "16s", delay: "-3s" },
  { s: 120, x: "25%", y: "55%", d: "22s", delay: "-9s" },
  { s: 40, x: "90%", y: "35%", d: "14s", delay: "-2s" },
  { s: 70, x: "55%", y: "20%", d: "20s", delay: "-14s" },
];

export default function AdminBackdrop() {
  return (
    <>
      <div className="admin-backdrop" aria-hidden />
      <div className="admin-bubbles" aria-hidden>
        <div className="admin-glow" style={{ width: 520, height: 520, left: "-8%", top: "-10%", background: "#400A16", ["--d" as string]: "28s" }} />
        <div className="admin-glow" style={{ width: 440, height: 440, right: "-6%", bottom: "-12%", background: "#6b1a2a", ["--d" as string]: "34s" }} />
        <div className="admin-glow" style={{ width: 300, height: 300, left: "45%", top: "35%", background: "#D7C9B8", opacity: 0.12, ["--d" as string]: "40s" }} />
        {BUBBLES.map((b, i) => (
          <span
            key={i}
            className="admin-bubble"
            style={{ width: b.s, height: b.s, left: b.x, top: b.y, ["--d" as string]: b.d, ["--delay" as string]: b.delay }}
          />
        ))}
      </div>
    </>
  );
}

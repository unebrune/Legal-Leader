/** Fond de l'espace admin : salon velours + halos bordeaux fixes. */
export default function AdminBackdrop() {
  return (
    <>
      <div className="admin-backdrop" aria-hidden />
      <div className="admin-bubbles" aria-hidden>
        <div className="admin-glow" style={{ width: 520, height: 520, left: "-8%", top: "-10%", background: "#400A16", ["--d" as string]: "28s" }} />
        <div className="admin-glow" style={{ width: 440, height: 440, right: "-6%", bottom: "-12%", background: "#6b1a2a", ["--d" as string]: "34s" }} />
        <div className="admin-glow" style={{ width: 300, height: 300, left: "45%", top: "35%", background: "#D7C9B8", opacity: 0.12, ["--d" as string]: "40s" }} />
      </div>
    </>
  );
}

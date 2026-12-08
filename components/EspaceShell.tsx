/** Fond commun de l'espace client : papier peint bordeaux + voile sombre. */
export default function EspaceShell({ children }: { children: React.ReactNode }) {
  return (
    <section
      className="relative min-h-[88vh] overflow-hidden bg-[#3a0a14] pb-24 pt-32 md:pb-28 md:pt-40"
      style={{ backgroundImage: "url(/papier-peint-bordeaux-v2.jpg)", backgroundRepeat: "repeat", backgroundSize: "592px auto" }}
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_30%,rgba(64,10,22,0.3)_0%,rgba(30,4,10,0.8)_75%)]" />
      <div className="container-xl relative">{children}</div>
    </section>
  );
}

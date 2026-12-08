import { services } from "@/lib/data/services";

/** Noms des prestations, en casse normale (« Création d'entreprise »). */
export const SERVICE_NAMES = services.map((s) => {
  const t = s.title.trim().toLowerCase();
  return t.charAt(0).toUpperCase() + t.slice(1);
});

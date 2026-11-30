import { createPublicClient, isSupabaseConfigured } from "@/lib/supabase/public";

/**
 * Textes modifiables depuis l'admin (/admin/textes).
 *
 * Chaque texte a une valeur par défaut (le texte actuel du site). Si la
 * cliente le modifie dans l'admin, la nouvelle valeur est enregistrée dans
 * la table Supabase `site_content` et remplace la valeur par défaut.
 *
 * Pour rendre un nouveau texte modifiable : l'ajouter ici, puis l'utiliser
 * dans la page avec `t("cle")`.
 */
export type ContentField = {
  key: string;
  label: string;
  page: string;
  section: string;
  multiline?: boolean;
  defaultValue: string;
};

export const CONTENT_FIELDS: ContentField[] = [
  // ---------------- Accueil ----------------
  { page: "Accueil", section: "Bandeau principal", key: "home.hero.eyebrow", label: "Petit titre", defaultValue: "Cabinet spécialisé en droit des affaires | Paris" },
  { page: "Accueil", section: "Bandeau principal", key: "home.hero.title", label: "Grand titre", defaultValue: "L'excellence juridique au service de vos ambitions" },
  { page: "Accueil", section: "Bandeau principal", key: "home.hero.text", label: "Texte", multiline: true, defaultValue: "LEGALLEADER accompagne entrepreneurs, sociétés commerciales et porteurs de projet à chaque étape de leur croissance avec la rigueur du droit et la fluidité d'un cabinet digital." },
  { page: "Accueil", section: "Notre positionnement", key: "home.intro.eyebrow", label: "Petit titre", defaultValue: "Notre positionnement" },
  { page: "Accueil", section: "Notre positionnement", key: "home.intro.title", label: "Titre", defaultValue: "Un cabinet juridique pensé pour le rythme des entrepreneurs" },
  { page: "Accueil", section: "Notre positionnement", key: "home.intro.text", label: "Texte", multiline: true, defaultValue: "LegalLeader réunit expertise en droit des affaires et approche legal tech pour offrir à ses clients une expérience à la hauteur de leurs ambitions : réactive, transparente et rigoureuse.\n\nChaque dossier : création, structuration, protection ou transmission est traité avec la même exigence : sécuriser juridiquement votre projet sans jamais freiner son élan." },
  { page: "Accueil", section: "Nos expertises", key: "home.expertise.eyebrow", label: "Petit titre", defaultValue: "Notre expertise" },
  { page: "Accueil", section: "Nos expertises", key: "home.expertise.title", label: "Titre", defaultValue: "Un accompagnement juridique complet, du premier jour à la croissance" },
  { page: "Accueil", section: "Nos expertises", key: "home.expertise.text", label: "Texte", multiline: true, defaultValue: "De la constitution à la protection de vos actifs immatériels, nos juristes couvrent l'intégralité du cycle de vie de votre société." },
  { page: "Accueil", section: "Pourquoi LegalLeader", key: "home.values.eyebrow", label: "Petit titre", defaultValue: "Pourquoi LegalLeader" },
  { page: "Accueil", section: "Pourquoi LegalLeader", key: "home.values.title", label: "Titre", defaultValue: "Une exigence constante, une expérience fluide" },
  { page: "Accueil", section: "Pourquoi LegalLeader", key: "home.values.text", label: "Texte", multiline: true, defaultValue: "Cinq principes guident chacun de nos accompagnements, du premier échange à la clôture de votre dossier." },
  { page: "Accueil", section: "Actualités", key: "home.blog.eyebrow", label: "Petit titre", defaultValue: "Actualités juridiques" },
  { page: "Accueil", section: "Actualités", key: "home.blog.title", label: "Titre", defaultValue: "Nos derniers décryptages pour entrepreneurs" },

  // ---------------- À propos ----------------
  { page: "À propos", section: "Bandeau principal", key: "about.hero.eyebrow", label: "Petit titre", defaultValue: "À propos de LegalLeader" },
  { page: "À propos", section: "Bandeau principal", key: "about.hero.title", label: "Grand titre", defaultValue: "Un cabinet juridique conçu pour les entrepreneurs d'entreprise" },
  { page: "À propos", section: "Bandeau principal", key: "about.hero.text", label: "Texte", multiline: true, defaultValue: "LegalLeader est une legaltech dédiée aux entrepreneurs, dirigeants et professionnels qui souhaitent créer, sécuriser et mettre en conformité leur entreprise, tout en bénéficiant d’un accompagnement juridique accessible et personnalisé. Notre objectif est simple : faciliter l’accès au droit et permettre à chaque entrepreneur de se concentrer pleinement sur le développement de son activité." },
  { page: "À propos", section: "Notre mission", key: "about.mission.eyebrow", label: "Petit titre", defaultValue: "Notre mission" },
  { page: "À propos", section: "Notre mission", key: "about.mission.title", label: "Titre", defaultValue: "Sécuriser juridiquement chaque étape de votre croissance" },
  { page: "À propos", section: "Notre mission", key: "about.mission.text", label: "Texte", multiline: true, defaultValue: "Nous intervenons à toutes les étapes de la vie d’une entreprise : création de société, modifications juridiques, approbation annuelle des comptes, fermeture ou cessation d’activité, mais également dans la protection et la sécurisation de vos projets. Dépôt de marques et de brevets, rédaction de CGV, CGU et mentions légales, contrats commerciaux, conformité juridique ou encore accompagnement dans vos différentes démarches liées à des secteurs particuliers comme le transport (DRIEAT), le médical, la restauration et tout autre secteur réglementé : LegalLeader vous accompagne de manière globale et adaptée à vos besoins.\n\nNotre équipe est composée de juristes spécialisés en droit des affaires, droit des sociétés et droit de la concurrence. La particularité de LegalLeader repose sur la polyvalence de ses juristes, qui associent des compétences juridiques, économiques, commerciales et digitales. Cette approche nous permet de comprendre votre entreprise dans son ensemble et de vous proposer des solutions qui prennent en compte aussi bien les enjeux juridiques que les réalités concrètes de votre activité.\n\nChez LegalLeader, nous plaçons également la relation avec nos clients au cœur de notre accompagnement. Chaque dossier est traité avec attention, rigueur et implication. Nous prenons le temps de comprendre votre projet, vos objectifs et vos contraintes afin de vous proposer un accompagnement réellement adapté à votre situation.\n\nParce que derrière chaque entreprise se trouve un projet, une ambition et une vision, nous avons à cœur de participer à votre réussite car elle est également la nôtre." },
  { page: "À propos", section: "Nos engagements", key: "about.values.eyebrow", label: "Petit titre", defaultValue: "Nos engagements" },
  { page: "À propos", section: "Nos engagements", key: "about.values.title", label: "Titre", defaultValue: "Des valeurs qui structurent chaque mission" },
  { page: "À propos", section: "Notre méthodologie", key: "about.method.eyebrow", label: "Petit titre", defaultValue: "Notre méthodologie" },
  { page: "À propos", section: "Notre méthodologie", key: "about.method.title", label: "Titre", defaultValue: "Rigueur juridique, exécution digitale" },
  { page: "À propos", section: "Notre méthodologie", key: "about.method.text", label: "Texte", multiline: true, defaultValue: "Chaque dossier suit un processus structuré pour garantir précision et réactivité, du premier échange à la clôture." },
  { page: "À propos", section: "Notre positionnement", key: "about.position.eyebrow", label: "Petit titre", defaultValue: "Notre positionnement" },
  { page: "À propos", section: "Notre positionnement", key: "about.position.title", label: "Titre", defaultValue: "Legal tech, sans compromis sur l'expertise" },
  { page: "À propos", section: "Notre positionnement", key: "about.position.text", label: "Texte", multiline: true, defaultValue: "LegalLeader réunit expertise en droit des affaires et approche digitale pour offrir à ses clients une expérience juridique à la hauteur de leurs ambitions. Réactivité, transparence et rigueur sont les maîtres mots de notre accompagnement.\n\nChaque dossier, de la création à la structuration, en passant par la protection, le développement et la transmission de l’entreprise, est traité avec la même exigence : sécuriser juridiquement votre projet sans jamais freiner son élan." },

  // ---------------- Services ----------------
  { page: "Services", section: "Bandeau principal", key: "services.hero.eyebrow", label: "Petit titre", defaultValue: "Nos services" },
  { page: "Services", section: "Bandeau principal", key: "services.hero.title", label: "Grand titre", defaultValue: "LegalLeader accompagne les entrepreneurs dans la création, la gestion et l’évolution de leur activité." },
  { page: "Services", section: "Bandeau principal", key: "services.hero.text", label: "Texte", multiline: true, defaultValue: "Nos prestations couvrent les formalités en droit des sociétés, la rédaction de documents juridiques, la protection de l’activité et le suivi des obligations légales. Nous apportons également une information juridique claire pour aider les dirigeants à comprendre les enjeux de leurs décisions.\n\nNotre approche repose sur la rigueur, la clarté et la proximité. Chaque intervention vise à répondre à un besoin concret, tout en donnant à nos clients une meilleure compréhension de leurs démarches et de leurs obligations.\n\nLegalLeader propose également des formations dans ses domaines d’expertise, destinées aux entrepreneurs, aux professionnels et aux futurs praticiens qui souhaitent développer leurs compétences et gagner en autonomie." },

  // ---------------- Actualités ----------------
  { page: "Actualités", section: "Bandeau principal", key: "blog.hero.eyebrow", label: "Petit titre", defaultValue: "Actualités juridiques" },
  { page: "Actualités", section: "Bandeau principal", key: "blog.hero.title", label: "Grand titre", defaultValue: "Décryptages et analyses pour entrepreneurs" },
  { page: "Actualités", section: "Bandeau principal", key: "blog.hero.text", label: "Texte", multiline: true, defaultValue: "Suivez l'actualité du droit des affaires et les évolutions réglementaires qui impactent votre entreprise." },

  // ---------------- Contact ----------------
  { page: "Contact", section: "Bandeau principal", key: "contact.hero.eyebrow", label: "Petit titre", defaultValue: "Contact" },
  { page: "Contact", section: "Bandeau principal", key: "contact.hero.title", label: "Grand titre", defaultValue: "Parlons de votre projet" },
  { page: "Contact", section: "Bandeau principal", key: "contact.hero.text", label: "Texte", multiline: true, defaultValue: "Demande de devis, prise de rendez-vous avec Camilia ou question générale, notre équipe vous répond sous 24h ouvrées." },

  // ---------------- Bloc « Prochaine étape » (bas de page) ----------------
  { page: "Bas de page", section: "Bloc « Prochaine étape »", key: "cta.eyebrow", label: "Petit titre", defaultValue: "Prochaine étape" },
  { page: "Bas de page", section: "Bloc « Prochaine étape »", key: "cta.title", label: "Titre", defaultValue: "Structurez votre projet avec l'appui d'un cabinet qui pense comme un entrepreneur" },
  { page: "Bas de page", section: "Bloc « Prochaine étape »", key: "cta.text", label: "Texte", multiline: true, defaultValue: "Échangeons sur vos enjeux juridiques lors d'un premier rendez-vous, sans engagement." },
];

const DEFAULTS: Record<string, string> = Object.fromEntries(
  CONTENT_FIELDS.map((f) => [f.key, f.defaultValue])
);

/** Charge les textes du site (valeurs admin, sinon valeurs par défaut). */
export async function getContent(): Promise<(key: string) => string> {
  const values: Record<string, string> = { ...DEFAULTS };

  if (isSupabaseConfigured()) {
    try {
      const { data, error } = await createPublicClient()
        .from("site_content")
        .select("key, value");
      if (!error && data) {
        for (const row of data) {
          if (row.value?.trim()) values[row.key] = row.value;
        }
      }
    } catch {
      // Base indisponible : on garde les textes par défaut.
    }
  }

  return (key: string) => values[key] ?? "";
}

export { toParagraphs } from "@/lib/text";

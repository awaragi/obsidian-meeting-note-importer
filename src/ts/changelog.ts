export type SupportedLocale = "en" | "fr" | "es";

export type LocalizedString = { en: string } & Partial<Record<"fr" | "es", string>>;
export type LocalizedList = { en: string[] } & Partial<Record<"fr" | "es", string[]>>;

export interface ChangelogEntry {
  version: string;
  description: LocalizedString;
  new: LocalizedList;
  updated: LocalizedList;
}

/** Newest first. Backfill from 1.1.0. */
export const CHANGELOG: ChangelogEntry[] = [
  {
    version: "1.3.0",
    description: {
      en: "See what’s new when the plugin updates — curated release notes in the app, with easy access from settings.",
      fr: "Découvrez les nouveautés à chaque mise à jour — notes de version dans l'application, aussi accessibles depuis les paramètres.",
      es: "Consulta las novedades al actualizar el plugin: notas de versión en la app, también desde ajustes.",
    },
    new: {
      en: [
        "What’s New modal after an update (or on first run until dismissed)",
        "Settings button to reopen the full release history anytime",
        "Localized notes for English, French, and Spanish",
      ],
      fr: [
        "Modale Nouveautés après une mise à jour (ou au premier lancement jusqu'à « Ne plus afficher »)",
        "Bouton dans les paramètres pour rouvrir tout l'historique des versions",
        "Notes localisées en anglais, français et espagnol",
      ],
      es: [
        "Modal de Novedades tras una actualización (o en el primer inicio hasta descartarlo)",
        "Botón en ajustes para volver a abrir el historial completo de versiones",
        "Notas localizadas en inglés, francés y español",
      ],
    },
    updated: {
      en: [
        "Release process checks that curated notes exist for the version being tagged",
      ],
      fr: [
        "Le processus de release vérifie que des notes existent pour la version taguée",
      ],
      es: [
        "El proceso de release comprueba que existan notas para la versión que se etiqueta",
      ],
    },
  },
  {
    version: "1.2.1",
    description: {
      en: "Compatibility and styling polish for Obsidian’s lint rules and pop-out windows.",
      fr: "Compatibilité et polish de style pour les règles de lint Obsidian et les fenêtres détachées.",
      es: "Compatibilidad y pulido de estilos para las reglas de lint de Obsidian y ventanas emergentes.",
    },
    new: { en: [], fr: [], es: [] },
    updated: {
      en: [
        "Timers use window.setTimeout for pop-out window compatibility",
        "Hidden modal elements use a more specific CSS selector to satisfy Obsidian CSS lint",
      ],
      fr: [
        "Les minuteries utilisent window.setTimeout pour la compatibilité avec les fenêtres détachées",
        "Les éléments masqués de la modale utilisent un sélecteur CSS plus spécifique pour satisfaire le lint CSS d'Obsidian",
      ],
      es: [
        "Los temporizadores usan window.setTimeout para compatibilidad con ventanas emergentes",
        "Los elementos ocultos del modal usan un selector CSS más específico para cumplir el lint CSS de Obsidian",
      ],
    },
  },
  {
    version: "1.2.0",
    description: {
      en: "Create a meeting note without an invite — quick manual entry, a dedicated command, and optional ribbon control.",
      fr: "Créez une note de réunion sans invitation — saisie manuelle rapide, commande dédiée et contrôle optionnel du ruban.",
      es: "Crea una nota de reunión sin invitación: entrada manual rápida, un comando dedicado y control opcional de la cinta.",
    },
    new: {
      en: [
        "Quick/Manual Entry tab with title, date, and start/end times",
        "“New quick meeting note” command that opens the modal on the manual tab",
      ],
      fr: [
        "Onglet Saisie rapide/manuelle avec titre, date et heures de début/fin",
        "Commande « Nouvelle note de réunion rapide » qui ouvre la modale sur l'onglet manuel",
      ],
      es: [
        "Pestaña de entrada rápida/manual con título, fecha y horas de inicio/fin",
        "Comando « Nueva nota de reunión rápida » que abre el modal en la pestaña manual",
      ],
    },
    updated: {
      en: [
        "Optional ribbon icon via a new settings toggle (takes effect after reload)",
        "Manual entry defaults round to your configured time increment",
      ],
      fr: [
        "Icône de ruban optionnelle via un nouveau basculeur dans les paramètres (prend effet après rechargement)",
        "La saisie manuelle arrondit par défaut selon votre incrément de temps configuré",
      ],
      es: [
        "Icono de cinta opcional mediante un nuevo interruptor en ajustes (surte efecto tras recargar)",
        "La entrada manual redondea por defecto según tu incremento de tiempo configurado",
      ],
    },
  },
  {
    version: "1.1.1",
    description: {
      en: "Clearer override labeling and a setting for the default rename toggle when replacing a note.",
      fr: "Libellés d'écrasement plus clairs et un paramètre pour le basculeur de renommage par défaut.",
      es: "Etiquetas de reemplazo más claras y un ajuste para el interruptor de renombrar por defecto.",
    },
    new: {
      en: [
        "Setting to turn “Also rename the note” on by default when overriding",
      ],
      fr: [
        "Paramètre pour activer « Aussi renommer la note » par défaut lors de l'écrasement",
      ],
      es: [
        "Ajuste para activar « También renombrar la nota » por defecto al reemplazar",
      ],
    },
    updated: {
      en: [
        "Override label switches between updating content and renaming based on the rename toggle",
        "Save-location line spacing and Obsidian lint cleanups",
      ],
      fr: [
        "Le libellé d'écrasement bascule entre mise à jour du contenu et renommage selon le basculeur",
        "Espacement de la ligne d'emplacement et correctifs de lint Obsidian",
      ],
      es: [
        "La etiqueta de reemplazo cambia entre actualizar contenido y renombrar según el interruptor",
        "Espaciado de la línea de ubicación y limpiezas de lint de Obsidian",
      ],
    },
  },
  {
    version: "1.1.0",
    description: {
      en: "More control over note filenames and the option to replace the note you already have open.",
      fr: "Plus de contrôle sur les noms de fichiers et la possibilité de remplacer la note déjà ouverte.",
      es: "Más control sobre los nombres de archivo y la opción de reemplazar la nota que ya tienes abierta.",
    },
    new: {
      en: [
        "Configurable note name template with {{date}}, {{title}}, times, and organizer",
        "Override current note toggle in the import modal",
      ],
      fr: [
        "Modèle de nom de note configurable avec {{date}}, {{title}}, heures et organisateur",
        "Basculeur pour écraser la note actuelle dans la modale d'import",
      ],
      es: [
        "Plantilla de nombre de nota configurable con {{date}}, {{title}}, horas y organizador",
        "Interruptor para reemplazar la nota actual en el modal de importación",
      ],
    },
    updated: { en: [], fr: [], es: [] },
  },
];

/** Compare strict x.y.z versions. Returns negative if a < b, 0 if equal, positive if a > b. */
export function compareSemver(a: string, b: string): number {
  const pa = a.split(".").map((p) => Number(p) || 0);
  const pb = b.split(".").map((p) => Number(p) || 0);
  const len = Math.max(pa.length, pb.length);
  for (let i = 0; i < len; i++) {
    const d = (pa[i] ?? 0) - (pb[i] ?? 0);
    if (d !== 0) return d;
  }
  return 0;
}

export function isNewerThan(version: string, other: string): boolean {
  return compareSemver(version, other) > 0;
}

/**
 * Entries newer than lastSeen (exclusive), optionally capped at currentVersion (inclusive).
 * When lastSeen is unset, returns all entries (still capped by currentVersion when provided).
 * Result is newest-first.
 */
export function entriesSince(
  lastSeen: string | undefined,
  entries: ChangelogEntry[],
  currentVersion?: string
): ChangelogEntry[] {
  let list = entries.slice();
  if (currentVersion) {
    list = list.filter((e) => compareSemver(e.version, currentVersion) <= 0);
  }
  if (lastSeen) {
    list = list.filter((e) => isNewerThan(e.version, lastSeen));
  }
  return list.sort((a, b) => compareSemver(b.version, a.version));
}

export function resolveLocalizedString(
  value: LocalizedString,
  localeCode: string
): string {
  if (localeCode === "fr" && value.fr) return value.fr;
  if (localeCode === "es" && value.es) return value.es;
  return value.en;
}

export function resolveLocalizedList(
  value: LocalizedList,
  localeCode: string
): string[] {
  if (localeCode === "fr" && value.fr) return value.fr;
  if (localeCode === "es" && value.es) return value.es;
  return value.en;
}

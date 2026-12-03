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
      fr: "Découvrez les nouveautés à chaque mise à jour : des notes de version directement dans l'application, également accessibles depuis les paramètres.",
      es: "Descubre las novedades con cada actualización: notas de versión dentro de la aplicación, también accesibles desde los ajustes.",
    },
    new: {
      en: [
        "What’s New modal after an update (or on first run until dismissed)",
        "Settings button to reopen the full release history anytime",
        "Localized notes for English, French, and Spanish",
      ],
      fr: [
        "Fenêtre « Nouveautés » affichée après une mise à jour (ou au premier lancement, jusqu'à ce que vous choisissiez « Ne plus afficher »)",
        "Bouton dans les paramètres pour consulter à tout moment l'historique complet des versions",
        "Notes disponibles en anglais, en français et en espagnol",
      ],
      es: [
        "Ventana «Novedades» tras una actualización (o en el primer inicio, hasta que elijas «No volver a mostrar»)",
        "Botón en los ajustes para consultar en cualquier momento el historial completo de versiones",
        "Notas disponibles en inglés, francés y español",
      ],
    },
    updated: {
      en: [
        "Release process checks that curated notes exist for the version being tagged",
      ],
      fr: [
        "La procédure de publication vérifie que des notes de version existent pour chaque nouvelle version",
      ],
      es: [
        "El proceso de publicación comprueba que existan notas de versión para cada nueva versión",
      ],
    },
  },
  {
    version: "1.2.1",
    description: {
      en: "Compatibility and styling polish for Obsidian’s lint rules and pop-out windows.",
      fr: "Améliorations de compatibilité et finitions visuelles, notamment pour les fenêtres détachées et le respect des règles de validation d'Obsidian.",
      es: "Mejoras de compatibilidad y retoques visuales, sobre todo para las ventanas emergentes y el cumplimiento de las reglas de validación de Obsidian.",
    },
    new: { en: [], fr: [], es: [] },
    updated: {
      en: [
        "Timers use window.setTimeout for pop-out window compatibility",
        "Hidden modal elements use a more specific CSS selector to satisfy Obsidian CSS lint",
      ],
      fr: [
        "Meilleur fonctionnement de l'extension dans les fenêtres détachées",
        "Ajustement des styles de la fenêtre d'importation pour respecter les règles CSS d'Obsidian",
      ],
      es: [
        "Mejor funcionamiento del plugin en las ventanas emergentes",
        "Ajuste de los estilos de la ventana de importación para cumplir las reglas CSS de Obsidian",
      ],
    },
  },
  {
    version: "1.2.0",
    description: {
      en: "Create a meeting note without an invite — quick manual entry, a dedicated command, and optional ribbon control.",
      fr: "Créez une note de réunion sans invitation : saisie rapide, commande dédiée et icône du ruban désormais facultative.",
      es: "Crea una nota de reunión sin invitación: entrada rápida, un comando dedicado y un icono del panel lateral ahora opcional.",
    },
    new: {
      en: [
        "Quick/Manual Entry tab with title, date, and start/end times",
        "“New quick meeting note” command that opens the modal on the manual tab",
      ],
      fr: [
        "Onglet « Saisie rapide » avec titre, date et heures de début et de fin",
        "Commande « Nouvelle note de réunion rapide », qui ouvre directement l'onglet « Saisie rapide »",
      ],
      es: [
        "Pestaña «Entrada rápida» con título, fecha y horas de inicio y fin",
        "Comando «Nueva nota de reunión rápida», que abre directamente la pestaña «Entrada rápida»",
      ],
    },
    updated: {
      en: [
        "Optional ribbon icon via a new settings toggle (takes effect after reload)",
        "Manual entry defaults round to your configured time increment",
      ],
      fr: [
        "Nouvelle option pour masquer l'icône du ruban (prend effet après le rechargement d'Obsidian)",
        "Les heures proposées en saisie rapide sont arrondies selon l'incrément de temps choisi",
      ],
      es: [
        "Nueva opción para ocultar el icono del panel lateral (se aplica tras recargar Obsidian)",
        "Las horas propuestas en la entrada rápida se redondean según el incremento de tiempo elegido",
      ],
    },
  },
  {
    version: "1.1.1",
    description: {
      en: "Clearer override labeling and a setting for the default rename toggle when replacing a note.",
      fr: "Des libellés plus clairs lors du remplacement d'une note, et un nouveau paramètre pour activer le renommage par défaut.",
      es: "Etiquetas más claras al sobrescribir una nota y un nuevo ajuste para activar el renombrado por defecto.",
    },
    new: {
      en: [
        "Setting to turn “Also rename the note” on by default when overriding",
      ],
      fr: [
        "Paramètre pour cocher d'office « Renommer aussi la note en conséquence » lors d'un remplacement",
      ],
      es: [
        "Ajuste para activar por defecto «Renombrar también la nota en consecuencia» al sobrescribir",
      ],
    },
    updated: {
      en: [
        "Override label switches between updating content and renaming based on the rename toggle",
        "Save-location line spacing and Obsidian lint cleanups",
      ],
      fr: [
        "Le libellé indique désormais si seul le contenu est mis à jour ou si la note est aussi renommée",
        "Meilleur espacement de la ligne d'emplacement d'enregistrement et corrections pour respecter les règles d'Obsidian",
      ],
      es: [
        "La etiqueta indica ahora si solo se actualiza el contenido o si la nota también se renombra",
        "Mejor espaciado de la línea de ubicación de guardado y correcciones para cumplir las reglas de Obsidian",
      ],
    },
  },
  {
    version: "1.1.0",
    description: {
      en: "More control over note filenames and the option to replace the note you already have open.",
      fr: "Davantage de contrôle sur le nom des fichiers, et la possibilité de remplacer la note déjà ouverte.",
      es: "Más control sobre los nombres de archivo y la posibilidad de sobrescribir la nota que ya tienes abierta.",
    },
    new: {
      en: [
        "Configurable note name template with {{date}}, {{title}}, times, and organizer",
        "Override current note toggle in the import modal",
      ],
      fr: [
        "Modèle de nom de note personnalisable avec {{date}}, {{title}}, les heures et l'organisateur",
        "Option « Remplacer la note actuelle » dans la fenêtre d'importation",
      ],
      es: [
        "Plantilla de nombre de nota personalizable con {{date}}, {{title}}, las horas y el organizador",
        "Opción «Sobrescribir nota actual» en la ventana de importación",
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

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
    version: "1.4.1",
    description: {
      en: "Richer note templates, and a fix for recurring .ics imports that used the series start date instead of the meeting you meant.",
      fr: "Modèles de note plus riches, et correction des imports .ics récurrents qui prenaient la date de début de série au lieu de l'occurrence voulue.",
      es: "Plantillas de nota más completas, y corrección de imports .ics recurrentes que usaban la fecha de inicio de la serie en lugar de la ocurrencia deseada.",
    },
    new: {
      en: [
        "Custom note templates now support {{startTime}}, {{endTime}}, {{organizer}}, {{location}}, {{meetingUrl}}, {{description}}, and {{attendees}} (in addition to {{date}} and {{title}})",
        "When you import a recurring .ics series, pick which occurrence right in the import window — a short list around the file’s timestamp is shown (closest suggested and scrolled into view); Start over or drop another invite to try again",
      ],
      fr: [
        "Les modèles de note personnalisés prennent désormais en charge {{startTime}}, {{endTime}}, {{organizer}}, {{location}}, {{meetingUrl}}, {{description}} et {{attendees}} (en plus de {{date}} et {{title}})",
        "Lors de l'import d'une série .ics récurrente, choisissez l'occurrence directement dans la fenêtre d'import — une courte liste autour de l'horodatage du fichier est affichée (la plus proche proposée et visible); Recommencer ou déposez une autre invitation pour réessayer",
      ],
      es: [
        "Las plantillas de nota personalizadas ahora admiten {{startTime}}, {{endTime}}, {{organizer}}, {{location}}, {{meetingUrl}}, {{description}} y {{attendees}} (además de {{date}} y {{title}})",
        "Al importar una serie .ics recurrente, elige la ocurrencia en la misma ventana de importación — se muestra una lista corta alrededor de la marca de tiempo del archivo (la más cercana sugerida y visible); Empezar de nuevo o suelta otra invitación para intentarlo otra vez",
      ],
    },
    updated: {
      en: [],
      fr: [],
      es: [],
    },
  },
  {
    version: "1.4.0",
    description: {
      en: "Create a meeting note straight from a folder’s right-click menu, including in Notebook Navigator.",
      fr: "Créez une note de réunion directement depuis le menu contextuel d'un dossier, y compris dans Notebook Navigator.",
      es: "Crea una nota de reunión directamente desde el menú contextual de una carpeta, también en Notebook Navigator.",
    },
    new: {
      en: [
        "“New/Import meeting note” on folders in the file explorer",
        "The same item in Notebook Navigator when that plugin is installed",
        "Setting to show or hide the folder menu item (takes effect on the next right-click)",
      ],
      fr: [
        "« Nouvelle/Importer une note de réunion » sur les dossiers dans l'explorateur de fichiers",
        "Le même élément dans Notebook Navigator lorsque ce plugin est installé",
        "Paramètre pour afficher ou masquer l'élément de menu de dossier (prend effet au prochain clic droit)",
      ],
      es: [
        "« Nueva/Importar nota de reunión » en carpetas del explorador de archivos",
        "El mismo elemento en Notebook Navigator cuando ese plugin está instalado",
        "Ajuste para mostrar u ocultar el elemento de menú de carpeta (se aplica en el siguiente clic derecho)",
      ],
    },
    updated: {
      en: [
        "Import window options appear immediately when the window opens",
        "The note is always saved where the window says it will",
      ],
      fr: [
        "Les options de la fenêtre d'importation s'affichent immédiatement à l'ouverture",
        "La note est toujours enregistrée à l'emplacement indiqué dans la fenêtre",
      ],
      es: [
        "Las opciones de la ventana de importación aparecen de inmediato al abrirla",
        "La nota siempre se guarda donde indica la ventana",
      ],
    },
  },
  {
    version: "1.3.0",
    description: {
      en: "See what’s new when the plugin updates, and skip a step when importing into a blank note.",
      fr: "Découvrez les nouveautés à chaque mise à jour, et gagnez une étape lorsque vous importez dans une note vide.",
      es: "Descubre las novedades con cada actualización y ahórrate un paso al importar en una nota vacía.",
    },
    new: {
      en: [
        "A “What’s New” window appears after each update (and on first launch, until you choose “Do not show again”)",
        "A button in settings to view the full release history at any time",
        "Release notes in English, French, and Spanish",
        "New setting to automatically turn on “Override current note” (and, optionally, renaming) when the open note is empty",
      ],
      fr: [
        "Une fenêtre « Nouveautés » s'affiche après chaque mise à jour (et au premier lancement, jusqu'à ce que vous choisissiez « Ne plus afficher »)",
        "Un bouton dans les paramètres pour consulter à tout moment l'historique complet des versions",
        "Notes de version en anglais, en français et en espagnol",
        "Nouveau paramètre pour activer automatiquement « Remplacer la note actuelle » (et, au choix, le renommage) quand la note ouverte est vide",
      ],
      es: [
        "Una ventana «Novedades» aparece tras cada actualización (y en el primer inicio, hasta que elijas «No volver a mostrar»)",
        "Un botón en los ajustes para consultar en cualquier momento el historial completo de versiones",
        "Notas de versión en inglés, francés y español",
        "Nuevo ajuste para activar automáticamente «Sobrescribir nota actual» (y, si quieres, el renombrado) cuando la nota abierta está vacía",
      ],
    },
    updated: { en: [], fr: [], es: [] },
  },
  {
    version: "1.2.1",
    description: {
      en: "Small fixes for pop-out windows and visual tweaks to follow Obsidian’s guidelines.",
      fr: "Petites corrections pour les fenêtres détachées et retouches visuelles pour suivre les recommandations d'Obsidian.",
      es: "Pequeñas correcciones para las ventanas emergentes y retoques visuales para seguir las pautas de Obsidian.",
    },
    new: { en: [], fr: [], es: [] },
    updated: {
      en: [
        "Works more reliably in pop-out windows",
        "Style adjustments in the import window to follow Obsidian’s guidelines",
      ],
      fr: [
        "Fonctionne de façon plus fiable dans les fenêtres détachées",
        "Ajustements de style dans la fenêtre d'importation pour suivre les recommandations d'Obsidian",
      ],
      es: [
        "Funciona de forma más fiable en las ventanas emergentes",
        "Ajustes de estilo en la ventana de importación para seguir las pautas de Obsidian",
      ],
    },
  },
  {
    version: "1.2.0",
    description: {
      en: "Create a meeting note without an invitation: quick manual entry, a dedicated command, and an optional ribbon icon.",
      fr: "Créez une note de réunion sans invitation : saisie rapide, commande dédiée et icône du ruban désormais facultative.",
      es: "Crea una nota de reunión sin invitación: entrada rápida, un comando dedicado y un icono del panel lateral ahora opcional.",
    },
    new: {
      en: [
        "“Quick/Manual Entry” tab with title, date, and start and end times",
        "“New quick meeting note” command that opens straight to the Quick/Manual Entry tab",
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
        "New setting to hide the ribbon icon (takes effect after reloading Obsidian)",
        "Suggested start and end times in quick entry are rounded to your chosen time increment",
      ],
      fr: [
        "Nouveau paramètre pour masquer l'icône du ruban (prend effet après le rechargement d'Obsidian)",
        "Les heures de début et de fin proposées en saisie rapide sont arrondies selon l'incrément de temps choisi",
      ],
      es: [
        "Nuevo ajuste para ocultar el icono del panel lateral (se aplica tras recargar Obsidian)",
        "Las horas de inicio y fin propuestas en la entrada rápida se redondean según el incremento de tiempo elegido",
      ],
    },
  },
  {
    version: "1.1.1",
    description: {
      en: "Clearer labels when overriding a note, plus a setting to rename it by default.",
      fr: "Des libellés plus clairs lors du remplacement d'une note, et un paramètre pour la renommer par défaut.",
      es: "Etiquetas más claras al sobrescribir una nota y un ajuste para renombrarla por defecto.",
    },
    new: {
      en: [
        "Setting to turn on “Also rename the note accordingly” by default when overriding",
      ],
      fr: [
        "Paramètre pour activer par défaut « Renommer aussi la note en conséquence » lors d'un remplacement",
      ],
      es: [
        "Ajuste para activar por defecto «Renombrar también la nota en consecuencia» al sobrescribir",
      ],
    },
    updated: {
      en: [
        "The label now shows whether only the content is updated or the note is also renamed",
        "Better spacing for the save location line, plus fixes to follow Obsidian’s guidelines",
      ],
      fr: [
        "Le libellé indique désormais si seul le contenu est mis à jour ou si la note est aussi renommée",
        "Meilleur espacement de la ligne d'emplacement d'enregistrement, et corrections pour suivre les recommandations d'Obsidian",
      ],
      es: [
        "La etiqueta indica ahora si solo se actualiza el contenido o si la nota también se renombra",
        "Mejor espaciado de la línea de ubicación de guardado y correcciones para seguir las pautas de Obsidian",
      ],
    },
  },
  {
    version: "1.1.0",
    description: {
      en: "More control over note filenames, and the option to replace the note you already have open.",
      fr: "Davantage de contrôle sur le nom des fichiers, et la possibilité de remplacer la note déjà ouverte.",
      es: "Más control sobre los nombres de archivo y la posibilidad de sobrescribir la nota que ya tienes abierta.",
    },
    new: {
      en: [
        "Customizable note name template using the meeting date, title, times, and organizer",
        "“Override current note” option in the import window",
      ],
      fr: [
        "Modèle de nom de note personnalisable à partir de la date, du titre, des heures et de l'organisateur de la réunion",
        "Option « Remplacer la note actuelle » dans la fenêtre d'importation",
      ],
      es: [
        "Plantilla de nombre de nota personalizable con la fecha, el título, las horas y el organizador de la reunión",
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

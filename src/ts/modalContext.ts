import type { EmptyNoteOverrideBehavior, IcalMeetingNotesSettings } from "./settingsTab";
import { resolveEmptyNoteSeed, type EmptyNoteSeed } from "./emptyNoteSeed";

/** How the modal was opened. */
export type EntryPoint =
  | { kind: "default"; tab: "file" | "manual" }
  | { kind: "folder"; tab: "file" | "manual"; folderPath: string };

export interface ActiveFileFacts {
  path: string;
  /** Parent folder path; empty string means vault root. */
  parentPath: string;
}

export interface ContextFacts {
  activeFile: ActiveFileFacts | null;
  activeFileIsEmpty: boolean;
}

export type FolderSource = "explicit" | "active" | "fallback";

export interface ResolvedFolder {
  folder: string;
  source: FolderSource;
}

export interface ModalContext {
  initialTab: "file" | "manual";
  targetFolder: string;
  folderSource: FolderSource;
  /** Path of the active file that can be overridden; null hides the override toggles. */
  overrideCandidatePath: string | null;
  seed: EmptyNoteSeed;
}

export interface ResolveFolderInput {
  explicitFolder?: string;
  useActiveFolder: boolean;
  activeFileParent?: string;
  notesFolder: string;
}

/** Normalise vault-root markers (`/` or empty) to `""`. */
function normaliseFolder(path: string | undefined): string {
  if (!path || path === "/") return "";
  return path;
}

/**
 * Resolve the target folder and where it came from.
 * Precedence: explicit > active (when enabled and a parent is known) > fallback.
 */
export function resolveFolder(input: ResolveFolderInput): ResolvedFolder {
  if (input.explicitFolder !== undefined) {
    return { folder: normaliseFolder(input.explicitFolder), source: "explicit" };
  }
  if (input.useActiveFolder && input.activeFileParent !== undefined) {
    return { folder: normaliseFolder(input.activeFileParent), source: "active" };
  }
  return { folder: normaliseFolder(input.notesFolder), source: "fallback" };
}

type ContextSettings = Pick<
  IcalMeetingNotesSettings,
  "useActiveFolder" | "notesFolder" | "emptyNoteOverrideBehavior" | "overrideRenameDefault"
>;

/**
 * Pure: decide what the import modal should show from entry, facts, and settings.
 */
export function resolveModalContext(
  entry: EntryPoint,
  facts: ContextFacts,
  settings: ContextSettings
): ModalContext {
  const { folder, source } = resolveFolder({
    explicitFolder: entry.kind === "folder" ? entry.folderPath : undefined,
    useActiveFolder: settings.useActiveFolder,
    activeFileParent: facts.activeFile?.parentPath,
    notesFolder: settings.notesFolder,
  });

  // Folder entry point always creates; never offer override or empty-note seeding.
  if (entry.kind === "folder") {
    return {
      initialTab: entry.tab,
      targetFolder: folder,
      folderSource: source,
      overrideCandidatePath: null,
      seed: { override: false, rename: false },
    };
  }

  const overrideCandidatePath = facts.activeFile?.path ?? null;
  const seed =
    overrideCandidatePath === null
      ? { override: false, rename: false }
      : resolveEmptyNoteSeed(
          settings.emptyNoteOverrideBehavior as EmptyNoteOverrideBehavior,
          facts.activeFileIsEmpty,
          settings.overrideRenameDefault
        );

  return {
    initialTab: entry.tab,
    targetFolder: folder,
    folderSource: source,
    overrideCandidatePath,
    seed,
  };
}

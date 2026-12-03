import type { ContextFacts, EntryPoint } from "./modalContext";

/** Minimal workspace surface needed to gather modal context facts. */
export interface WorkspaceSeam {
  getActiveFile(): { path: string; parentPath: string } | null;
  readFile(path: string): Promise<string>;
}

type GatherSettings = {
  emptyNoteOverrideBehavior: "none" | "override" | "override-and-rename";
};

/**
 * Gather active-file facts for modal context resolution.
 * Skips the file read when the entry is a folder menu open, when there is
 * no active file, or when empty-note seeding is disabled (`behavior === "none"`).
 * A read failure counts as non-empty.
 */
export async function gatherContextFacts(
  entry: EntryPoint,
  seam: WorkspaceSeam,
  settings: GatherSettings
): Promise<ContextFacts> {
  const active = seam.getActiveFile();
  if (!active) {
    return { activeFile: null, activeFileIsEmpty: false };
  }

  const activeFile = { path: active.path, parentPath: active.parentPath };

  // Folder opens never seed override; skip the read.
  if (entry.kind === "folder" || settings.emptyNoteOverrideBehavior === "none") {
    return { activeFile, activeFileIsEmpty: false };
  }

  try {
    const content = await seam.readFile(active.path);
    return { activeFile, activeFileIsEmpty: content.trim() === "" };
  } catch {
    return { activeFile, activeFileIsEmpty: false };
  }
}

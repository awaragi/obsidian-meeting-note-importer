import type { EmptyNoteOverrideBehavior } from "./settingsTab";

export interface EmptyNoteSeed {
  override: boolean;
  rename: boolean;
}

/**
 * Decide initial override/rename toggle state for an empty (or non-empty) active note.
 * `isEmpty` is already computed by the caller (e.g. content.trim() === "").
 */
export function resolveEmptyNoteSeed(
  behavior: EmptyNoteOverrideBehavior,
  isEmpty: boolean,
  overrideRenameDefault: boolean
): EmptyNoteSeed {
  if (!isEmpty || behavior === "none") {
    return { override: false, rename: false };
  }
  if (behavior === "override-and-rename") {
    return { override: true, rename: true };
  }
  // behavior === "override"
  return { override: true, rename: overrideRenameDefault };
}

# Design

## Context

See proposal.md — Why. Today `IcsDropModal.onOpen()` always sets `overrideNote = false` and renders the override toggle OFF when an active file exists. Empty-body detection needs a vault read (`app.vault.read`), which is async; the modal currently builds UI synchronously. Settings already use `addDropdown` (time increment) and a boolean `overrideRenameDefault` that seeds rename only when the user enables override.

## Goals / Non-Goals

**Goals:**
- Persist `emptyNoteOverrideBehavior: "none" | "override" | "override-and-rename"` (default `"none"`)
- On modal open, if active file body is empty after trim, seed override/rename from that setting
- Keep seed decision unit-testable as a pure function
- Preserve manual toggle control after seeding

**Non-Goals:**
- Matching on basename ("Untitled") or other title heuristics
- Changing behavior for non-empty notes
- Changing what happens when the user manually enables override on a non-empty note (`overrideRenameDefault` unchanged)
- Remembering per-session modal toggle state across opens

## Decisions

**1. Enum dropdown instead of boolean (+ optional second toggle)**  
Three intents (`none` / `override` / `override-and-rename`) map cleanly to one control. Alternatives: boolean + nested rename toggle (more UI, redundant with `overrideRenameDefault` for the middle case). Rejected in favor of a single dropdown.

**2. Empty = trimmed body length zero**  
`content.trim() === ""`. Notes with frontmatter or template scaffolding are not treated as empty. Alternative: Untitled basename — rejected; less reliable across locales and numbered Untitled variants, and not what the user chose.

**3. Pure seed resolver + async read in the modal**  
Extract something like:

```ts
type EmptyNoteOverrideBehavior = "none" | "override" | "override-and-rename";

function resolveEmptyNoteSeed(
  behavior: EmptyNoteOverrideBehavior,
  isEmpty: boolean,
  overrideRenameDefault: boolean
): { override: boolean; rename: boolean }
```

Rules:
- `!isEmpty` or `behavior === "none"` → `{ override: false, rename: false }`
- `behavior === "override"` → `{ override: true, rename: overrideRenameDefault }`
- `behavior === "override-and-rename"` → `{ override: true, rename: true }`

Vault I/O stays in the modal (or a thin async helper); the decision stays pure for unit tests. Alternative: inline in `onOpen` — rejected per project testability rules.

**4. Apply seed after content is known; avoid wrong initial state when possible**  
If `behavior === "none"` or there is no active file, skip the read and keep today’s sync path. Otherwise `await app.vault.read(activeFile)` before finalising toggle UI state (build structure, then set toggle values / visibility from the seed). Prefer correct first paint over flashing OFF→ON. Alternative: paint OFF then flip — simpler but flickery; only fall back if await-before-paint proves awkward with Obsidian `Setting` toggles.

**5. `override-and-rename` only affects empty-note open seed**  
When the user later turns override OFF then ON again in the same modal session, rename re-seeds from `overrideRenameDefault` (existing `onChange` path). Empty-note “force rename” is an initial convenience, not a permanent override of the rename-default setting. Alternative: sticky force-rename for the whole modal session — more surprising; rejected.

**6. Settings placement**  
Dropdown lives next to “Rename note by default when overriding” so both override-related defaults sit together.

## Risks / Trade-offs

- [Async modal open] Vault read can fail or lag → Mitigation: on read failure, treat as non-empty (no auto-seed); keep toggles OFF.
- [Whitespace-only notes] Trim means a note of only newlines counts as empty → Acceptable; matches “blank shell” intent.
- [Interaction with `overrideRenameDefault`] Middle option (`override`) still consults rename-default; third option forces rename ON. Document clearly in the setting description so users understand the two settings’ scopes.
- [Toggle API] Programmatic `setValue` on Obsidian toggles may or may not fire `onChange` → Mitigation: apply visibility/label side effects explicitly when seeding, same as the existing override `onChange` body, rather than relying on `setValue` to cascade.

## Migration Plan

- New field defaults to `"none"` via `DEFAULT_SETTINGS` + existing load merge → no migration script; existing installs unchanged.
- Rollback: remove field and seeding; persisted unknown key is ignored on next default merge if removed from the interface.

## Open Questions

_(none)_

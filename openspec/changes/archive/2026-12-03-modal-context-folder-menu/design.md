# Design

## Context

See proposal.md for motivation. Current state relevant to the approach:

- `IcsDropModal.onOpen` is `async`. It reads `getActiveFile()`, paints the tabs and panels, awaits `vault.read` for the empty-note check, then paints the toggles and save-location line. Obsidian does not await `onOpen`, so that last part paints late.
- `resolveTargetFolder(app, settings)` in `noteCreator.ts` is called twice: in the modal for the label, and again in `createMeetingNote` for the real path.
- The modal returns `OverrideOptions { overrideNote: TFile | null; renameNote: boolean }`, which can express "rename without override".
- Unit tests run in Vitest with `environment: "node"` and no `obsidian` runtime. Any module with a runtime `import ... from "obsidian"` cannot be loaded by a test; type-only imports are fine. `CLAUDE.md` forbids `vi.mock`.

## Goals / Non-Goals

**Goals:**
- All asynchronous work and all decisions happen before `new IcsDropModal(...).open()`; the modal only renders a context and reports the user's choice.
- One pure, unit-tested function owns every "what should the modal show" decision.
- Phase 1 is observably identical to 1.3.0 except that toggles no longer paint late. It must be shippable and manually testable on its own before Phase 2 starts.
- Phase 2 adds the folder entry point as a new input to the same pipeline, with no new branching inside the modal beyond "toggles present or not" and the label key.

**Non-Goals:**
- No folder menu item for quick entry; quick entry is reached through the modal's tab.
- No multi-select support (`files-menu`), no items on file context menus, no drag-and-drop onto folders.
- No change to template rendering, note naming, or override/rename file operations.

## Decisions

### D1. Three-stage pipeline: entry → gather → resolve → render

```
EntryPoint ──▶ gatherContextFacts(seam) ──▶ resolveModalContext(entry, facts, settings) ──▶ IcsDropModal(ctx)
  (sync)          (async, Obsidian)              (pure)                                   (sync render)
```

- `EntryPoint`: `{ kind: "default"; tab }` for the ribbon and commands, `{ kind: "folder"; tab; folderPath }` for the folder menu. Phase 1 defines only the `default` variant; Phase 2 adds `folder`.
- `ContextFacts`: `{ activeFile: { path; parentPath } | null; activeFileIsEmpty: boolean }`. Plain data, no `TFile`.
- `ModalContext`: `{ initialTab; targetFolder; folderSource: "explicit" | "active" | "fallback"; overrideCandidatePath: string | null; seed: { override; rename } }`.

Alternative considered: keep resolution in the modal but make `onOpen` render a placeholder then fill in. Rejected: it keeps decisions inside a DOM class and still resolves the folder twice.

### D2. Module layout respects the no-`obsidian`-in-tests constraint

- `src/ts/modalContext.ts` (new, pure; type-only imports): `EntryPoint`, `ContextFacts`, `ModalContext`, `resolveModalContext`, and `resolveFolder({ explicitFolder?, useActiveFolder, activeFileParent?, notesFolder })`. Reuses `resolveEmptyNoteSeed`.
- `src/ts/contextFacts.ts` (new): a `WorkspaceSeam` interface `{ getActiveFile(): { path; parentPath } | null; readFile(path): Promise<string> }` and `gatherContextFacts(entry, seam, settings)`. Pure apart from the injected seam, so it is tested with a hand-written fake.
- `main.ts`: the only place that builds the real seam from `App` (`getActiveFile`, `vault.cachedRead`) and maps `overrideCandidatePath` back to a `TFile` when the user chooses override.
- `noteCreator.ts`: `resolveTargetFolder(app, settings)` stays as a thin adapter over `resolveFolder` for callers without a modal context. `createMeetingNote` gains a `folder` parameter.

Alternative considered: put the seam in `noteCreator.ts`. Rejected: that module imports `obsidian` at runtime, so its logic could not be tested.

### D3. Folder precedence

`explicit` (folder entry) > `active` (`useActiveFolder` and an active file exists) > `fallback` (`notesFolder`). A folder path of `/` or the root normalises to `""`. `folderSource` selects the label key: `explicit` → `modal.save_to_selected`, `active` → `modal.save_to_active`, `fallback` → `modal.save_to`.

### D4. Gather does only the reads that matter

`gatherContextFacts` skips `readFile` when the entry is `folder`, when there is no active file, or when `emptyNoteOverrideBehavior` is `"none"`. A read failure yields `activeFileIsEmpty: false`. The real seam uses `vault.cachedRead`.

### D5. Explicit result action

```ts
type NoteAction =
  | { mode: "create"; folder: string }
  | { mode: "override"; file: TFile; rename: boolean };
```

The modal builds it from its toggle state and `ctx.targetFolder`. `processEvent(event, action?)` branches on `mode`. When `action` is omitted (public programmatic calls), `processEvent` resolves the default folder at call time through `resolveTargetFolder(app, settings)`, matching today's behavior. This replaces `OverrideOptions`.

### D6. Folder menu entry (Phase 2)

Register `this.registerEvent(this.app.workspace.on("file-menu", (menu, file) => ...))` unconditionally in `onload`. Inside the handler, add the item only when `this.settings.showFolderMenu` is true and `file instanceof TFolder`. The item uses the `calendar-plus` icon (same as the ribbon) and calls `openDropModal({ kind: "folder", tab: "file", folderPath: file.path })`. `registerEvent` handles cleanup on unload.

One item rather than two: it matches the ribbon icon, keeps the folder menu uncluttered, and quick entry is one tab click away inside the modal.

### D8. Folder menu setting applies without reload

Unlike `showRibbonIcon`, which gates `addRibbonIcon` in `onload` and needs a reload, `showFolderMenu` is read each time the menu is built. Always registering the handler and checking the setting inside it makes the toggle take effect on the next right-click. Alternative considered: register the handler only when enabled, mirroring the ribbon. Rejected: it would force a reload for no benefit, since checking a boolean per menu open costs nothing.

### D9. Notebook Navigator soft integration

Notebook Navigator does not use Obsidian's `file-menu`; it exposes `app.plugins.plugins["notebook-navigator"].api.menus.registerFolderMenu`. Register the same folder action there when the API exists. Dispose the registration via `this.register(dispose)`.

Load order: try registration in `onload`, again on `workspace.onLayoutReady`, and with a short retry window (a few delayed attempts over ~2s) so a later-loading Notebook Navigator is still hooked during vault startup. If the user enables Notebook Navigator only after our plugin is already running and the retries have finished, a plugin reload is required — acceptable for a soft dependency. Do not add a hard dependency in `manifest.json`.

Empty list-pane menus (right-click in the file list, not on a file) are out of scope: Notebook Navigator does not call `applyFolderMenuExtensions` for those menus, and we do not patch Obsidian's `Menu` to inject items.

### D7. Re-entrancy guard

Because `openDropModal` now awaits before `.open()`, a double-press of a hotkey could open two modals. A plugin-level `opening` flag ignores a second call while one is in flight.

## Risks / Trade-offs

- [Short delay before the modal appears while the active file is read] → Read only when needed (D4) and use `cachedRead`; normal notes take milliseconds.
- [Context could go stale while the modal is open] → The modal blocks workspace interaction, so the active file cannot change meaningfully. The override target is captured as a path when the modal opens and resolved back to a `TFile` at submit time; if it no longer exists, show the existing create-failed notice.
- [The folder is renamed or deleted while the modal is open] → `ensureFolder` recreates the path at creation. Acceptable edge case.
- [Phase 1 regressions in existing flows] → Unit tests cover the resolver; an explicit manual checkpoint in tasks.md gates Phase 2.
## Migration Plan

No data migration. The new `showFolderMenu` setting defaults to `true` through the existing `DEFAULT_SETTINGS` merge, so existing installs get the menu item without any migration step. Ship as 1.4.0. Rollback means reverting to 1.3.0; there is no persisted state to undo.

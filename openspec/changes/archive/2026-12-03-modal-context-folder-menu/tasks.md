# Tasks

> Order matters. Groups 1–4 are Phase 1 (behavior-preserving refactor). Group 5 is a **manual-testing checkpoint**: stop implementation there and wait for the user to confirm before starting Group 6. Groups 6–8 are Phase 2 (folder context menu). Group 9 prepares the 1.4.0 release.

## 1. Pure folder and context resolution (Phase 1)

- [x] 1.1 Create `src/ts/modalContext.ts` with type-only imports, defining `EntryPoint` (`default` variant only), `ContextFacts`, and `ModalContext` per design D1 — verify `npm run typecheck` passes
- [x] 1.2 Add pure `resolveFolder({ explicitFolder?, useActiveFolder, activeFileParent?, notesFolder })` returning `{ folder, source }` with `/` normalised to `""` (design D3) — verify with `src/ts/modalContext.spec.ts` covering active file in a subfolder, active file at root, no active file, and `useActiveFolder` off
- [x] 1.3 Add pure `resolveModalContext(entry, facts, settings)` composing `resolveFolder` and `resolveEmptyNoteSeed` — verify with spec cases: initial tab passthrough, no active file (no candidate, no seed), active non-empty, active empty with each `emptyNoteOverrideBehavior`, and `useActiveFolder` off with an active file (fallback folder, candidate still set)

## 2. Context gathering behind a seam (Phase 1)

- [x] 2.1 Create `src/ts/contextFacts.ts` with the `WorkspaceSeam` interface and `gatherContextFacts(entry, seam, settings)` (design D2, D4) — verify with `src/ts/contextFacts.spec.ts` using a hand-written fake seam: no active file, whitespace-only body counts as empty, read failure counts as non-empty, and no read call when behavior is `"none"`

## 3. Explicit note action and single folder resolution (Phase 1)

- [x] 3.1 Make `resolveTargetFolder(app, settings)` in `noteCreator.ts` a thin adapter over `resolveFolder`, and add a `folder` parameter to `createMeetingNote` so it no longer resolves the folder itself — verify `npm run typecheck` and existing tests pass
- [x] 3.2 Replace `OverrideOptions` with the `NoteAction` union (design D5) and update `processEvent`, `processIcsContent`, `handleDrop`, and `readFileAsText`; when no action is passed, resolve a default create action via `resolveTargetFolder` — verify `npm run typecheck` passes and a programmatic `processEvent(event)` call still creates in the default folder

## 4. Modal renders a precomputed context (Phase 1)

- [x] 4.1 Change `openDropModal(entry)` to build the real seam from `App` (`getActiveFile`, `vault.cachedRead`), await `gatherContextFacts`, call `resolveModalContext`, then open the modal; add the re-entrancy guard from design D7 — verify the ribbon icon, the import command, and the quick-note command all still open the modal on the correct tab
- [x] 4.2 Refactor `IcsDropModal` to take a `ModalContext`, make `onOpen` synchronous, render toggles from `ctx.seed` and the label from `ctx.folderSource`, and build a `NoteAction` from toggle state plus `ctx.targetFolder` (mapping `overrideCandidatePath` back to a `TFile` at submit) — verify `onOpen` contains no `await` and the toggles render in the same frame as the tabs
- [x] 4.3 Run the quality gate `npm run typecheck && npm run lint && npm run test && npm run build` — verify all four pass

## 5. Manual-testing checkpoint (stop here)

- [x] 5.1 Deploy the Phase 1 build to the test vault with `npm run dev:deploy` — verify the plugin reloads without console errors
- [x] 5.2 User manually verifies no regressions: create from a dropped/picked `.ics` with and without a note open; quick entry from the ribbon and both commands; "Save to" shows the expected folder with `useActiveFolder` on and off; the created note lands in the shown folder; override and override+rename on a non-empty note; empty-note seeding for each `emptyNoteOverrideBehavior`; toggles no longer pop in late — verify the user explicitly confirms before Group 6 starts

## 6. Folder entry point in the context pipeline (Phase 2)

- [x] 6.1 Add the `{ kind: "folder"; tab; folderPath }` variant to `EntryPoint`, giving it `explicit` folder precedence, no override candidate, and no seed in `resolveModalContext` — verify with new `modalContext.spec.ts` cases: folder wins over active folder and fallback, root folder resolves to `""`, empty active note with `override-and-rename` yields no candidate and no seed
- [x] 6.2 Make `gatherContextFacts` skip the file read for folder entries — verify with a `contextFacts.spec.ts` case asserting the fake seam's `readFile` is never called

## 7. Folder menu setting, context menu, and strings (Phase 2)

- [x] 7.1 Add `menu.folder_import`, `modal.save_to_selected`, `settings.show_folder_menu.name`, and `settings.show_folder_menu.desc` to `en.json`, `fr.json`, and `es.json` — verify all four keys exist with non-empty values in each locale
- [x] 7.2 Add `showFolderMenu: boolean` (default `true`) to `IcalMeetingNotesSettings` and `DEFAULT_SETTINGS`, and render its toggle immediately after the "Show ribbon icon" toggle, persisting on change — verify the settings tab shows the toggle in that position and the value survives a plugin reload
- [x] 7.3 Register the `file-menu` handler unconditionally with `registerEvent`; inside it, add the single "New/Import meeting note" item (`calendar-plus` icon) only when `showFolderMenu` is true and the target is a `TFolder`, calling `openDropModal({ kind: "folder", tab: "file", folderPath })` (design D6, D8) — verify right-clicking a folder shows the item, a file does not, and turning the setting off hides it on the next right-click without reloading
- [x] 7.4 Map `folderSource: "explicit"` to the `modal.save_to_selected` label and confirm the modal hides the override toggles when there is no candidate — verify opening from a folder shows "Save to selected folder" with the clicked path and no toggles
- [x] 7.5 Run the quality gate `npm run typecheck && npm run lint && npm run test && npm run build` — verify all four pass

## 8. Phase 2 manual verification

- [x] 8.1 Deploy with `npm run dev:deploy` and manually verify: the folder item opens the file tab; the note is created in the clicked folder (subfolder and vault root) with and without a note open, from both the file tab and the quick-entry tab; with an empty active note and `override-and-rename`, the active note is untouched; the "Show folder menu item" toggle hides and shows the item without a reload; ribbon and commands still behave as in Group 5 — verify the user confirms

## 9. Notebook Navigator folder menu

- [x] 9.1 Add a small helper that soft-registers the folder action via `notebook-navigator` `menus.registerFolderMenu`, respecting `showFolderMenu` and calling `openDropModal({ kind: "folder", ... })` — verify with a unit test that registration is a no-op when the API is missing and that the callback adds an item when present
- [x] 9.2 Wire the helper from `onload` with layout-ready and short startup retries (design D9); update the show-folder-menu setting description in en/fr/es to mention Notebook Navigator — verify typecheck/lint/test/build pass and a manual right-click in Notebook Navigator shows the item

## 10. Release preparation for 1.4.0

- [x] 10.1 Bump the version with `node scripts/version.mjs minor` — verify `package.json` and `manifest.json` both read `1.4.0` (skip if already bumped)
- [x] 10.2 Add a 1.4.0 entry at the top of `CHANGELOG` in `src/ts/changelog.ts` with `description`, `new` ("New/Import meeting note" on folders in the file explorer and Notebook Navigator, and the setting to hide it), and `updated` (import window options appear immediately; the note is always saved where the window says), each in `en`, `fr`, and `es` — verify `npm run changelog:check` passes
- [x] 10.3 Run the full release gate `npm run typecheck && npm run lint && npm run test && npm run build && npm run changelog:check` — verify all pass

## Workflow follow-up

- Commit the change (implementation, version bump, and changelog) so `git status --porcelain` is clean.
- Archive the change with `/opsx:archive` after review.
- Publish with `npm run release` only after explicit user confirmation (pushes the branch and the `1.4.0` tag to `origin`).

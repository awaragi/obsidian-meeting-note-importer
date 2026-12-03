# Proposal

## Why

Users who have no note open can only save new meeting notes into the fallback folder; there is no way to say "create it here" for a specific folder. Adding that entry point exposes a structural problem: the import modal decides its own context (active file, empty-note seed, target folder) asynchronously while it renders, and the target folder is resolved a second time at creation. Resolving the context once, before the modal opens, makes the new entry point a small addition and removes the late-painting toggles and duplicated folder resolution.

## What Changes

Delivered in two ordered phases within this change, with a manual-testing checkpoint between them:

**Phase 1 — Resolve the modal context up front (behavior-preserving refactor)**
- Gather the active file, its emptiness, and its parent folder before the modal opens, then resolve the full modal context (initial tab, target folder and where it came from, override candidate, seeded toggle state) with a pure function.
- The modal renders that context synchronously; toggles and the "Save to" line appear together with the rest of the modal instead of after an asynchronous file read.
- The folder shown in the modal is the folder used to create the note; creation no longer resolves the folder a second time.
- The modal's result becomes an explicit action: either "create in folder X" or "override file Y (with or without rename)".
- Public `processIcsContent` / `processEvent` keep working without a modal by resolving a default context themselves.

**Phase 2 — Folder context menu**
- Right-clicking a folder in the file explorer shows one item, "New/Import meeting note", which opens the import modal on the file tab, the same as the ribbon icon.
- The same item is also registered on Notebook Navigator's folder context menu when that plugin is installed (soft dependency via its public `menus.registerFolderMenu` API).
- A new "Show folder menu item" setting, next to "Show ribbon icon", hides or shows that item in both explorers. It is on by default and takes effect immediately.
- The chosen folder takes precedence over the active-file folder and the fallback folder.
- When opened from a folder, the override and rename toggles are not shown and no empty-note seeding applies; the modal always creates a new note in that folder.
- The save-location line shows a distinct "Save to selected folder" label.

**Release**
- Ship as version 1.4.0 with a What's New entry in English, French, and Spanish.

## Capabilities

### New Capabilities
- `folder-context-menu`: Entry point in the file explorer's folder context menu that opens the import modal targeting the clicked folder.

### Modified Capabilities
- `note-creator`: Target-folder resolution gains an explicit-folder rule with highest precedence, and note creation uses the folder resolved when the modal opened rather than resolving it again.
- `override-current-note`: Override toggles are hidden when the modal is opened from a folder; empty-note seeding is determined before the modal is shown; the modal's result is an explicit create-or-override action.
- `settings`: New `showFolderMenu` toggle controlling the folder menu item.
- `i18n`: New strings for the folder menu item, its setting, and the "Save to selected folder" label, in all three locales.

## Impact

- `src/ts/main.ts`: modal opening flow, `IcsDropModal` rendering, result shape, new `file-menu` registration.
- `src/ts/settingsTab.ts`: `showFolderMenu` field, default, and toggle.
- `src/ts/noteCreator.ts`: `resolveTargetFolder` becomes a pure function over plain inputs; `createMeetingNote` accepts the target folder.
- New small modules for context gathering (behind a seam interface) and pure context resolution, with unit tests.
- `src/ts/i18n/{en,fr,es}.json`: new keys.
- `src/ts/changelog.ts`, `package.json`, `manifest.json`: 1.4.0 release entry and version bump.
- No new dependencies. One new setting, defaulting to on, so existing installs get the menu item without migration.

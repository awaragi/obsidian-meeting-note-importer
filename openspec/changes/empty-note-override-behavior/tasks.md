# Tasks

## 1. Settings + i18n

- [x] 1.1 Add `EmptyNoteOverrideBehavior` type and `emptyNoteOverrideBehavior` field to `IcalMeetingNotesSettings` / `DEFAULT_SETTINGS` (`"none"`) in `settingsTab.ts` — verify TypeScript compiles and default merge leaves missing keys as `"none"`
- [x] 1.2 Add `settings.empty_note_override.name`, `.desc`, `.option_none`, `.option_override`, `.option_override_and_rename` to `en.json`, `fr.json`, and `es.json` — verify all five keys exist in each locale file
- [x] 1.3 Render a settings dropdown for `emptyNoteOverrideBehavior` next to the override-rename-default toggle (options wired to i18n keys, persist on change) — verify the settings tab shows three options and saving persists the selection

## 2. Seed resolver (pure)

- [x] 2.1 Add a pure `resolveEmptyNoteSeed(behavior, isEmpty, overrideRenameDefault)` helper (new small module or adjacent to modal helpers) implementing the three behavior rules from design.md — verify with unit tests covering: non-empty, `none`, `override` + renameDefault true/false, `override-and-rename` with renameDefault false, whitespace treated as empty at the call site (helper receives boolean)

## 3. Modal seeding

- [x] 3.1 In `IcsDropModal.onOpen`, when an active file exists and behavior is not `none`, await `vault.read`, treat trim-empty as empty, treat read failure as non-empty, call `resolveEmptyNoteSeed`, and apply override/rename toggle values plus save-to / override-label / rename-row visibility without relying on `setValue` firing `onChange` — verify manually or via focused logic that empty + `override` seeds override ON and empty + `override-and-rename` seeds both ON
- [x] 3.2 Confirm manual override OFF→ON still seeds rename from `overrideRenameDefault` only (existing `onChange` path unchanged) — verify that after an `override-and-rename` open seed, turning override off then on with renameDefault false leaves rename OFF

## 4. Integration check

- [x] 4.1 Run unit tests (`npm test` or project equivalent) and confirm new seed-resolver specs pass alongside existing suites
- [x] 4.2 Smoke-check: settings dropdown labels; modal on empty note for each behavior; modal on non-empty note leaves override OFF

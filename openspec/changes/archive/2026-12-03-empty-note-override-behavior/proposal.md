# Proposal

## Why

Users often create a blank Obsidian note (or open an empty one) intending to fill it with a meeting import. Today the override toggle always starts OFF, so they must flip it every time. An opt-in setting that seeds override (and optionally rename) when the active note body is empty removes that friction without changing the safe default for everyone else.

## What Changes

- Add a settings dropdown `emptyNoteOverrideBehavior` with three values: `none` (default), `override`, and `override-and-rename`.
- When the import modal opens with an active file whose body is empty after trim, seed the override (and optionally rename) toggles according to that setting.
- Non-empty active notes behave exactly as today (override OFF; rename follows `overrideRenameDefault` only when the user enables override).
- Add localised settings strings for the dropdown name, description, and option labels.
- User can still manually flip override/rename after seeding.

## Capabilities

### New Capabilities

_None — this extends existing override and settings behavior._

### Modified Capabilities

- `override-current-note`: Override toggle default is no longer unconditionally OFF; empty-body detection may seed override (and rename) from `emptyNoteOverrideBehavior`. Manual enable of override still seeds rename from `overrideRenameDefault`.
- `settings`: New `emptyNoteOverrideBehavior` enum field with dropdown UI and default `none`.
- `i18n`: New keys for the empty-note behavior setting name, description, and three option labels (en/fr/es).

## Impact

- `src/ts/settingsTab.ts` — setting field, default, dropdown UI
- `src/ts/main.ts` (`IcsDropModal.onOpen`) — async empty-body check and toggle seeding
- Locale JSON files (`en`/`fr`/`es`) — new i18n keys
- Specs: `override-current-note`, `settings`, `i18n`
- Unit-testable pure helper for “is empty body?” / seed decision preferred over embedding logic in the modal

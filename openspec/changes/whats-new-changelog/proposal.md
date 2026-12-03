# Proposal

## Why

Users who update the plugin have no in-app signal of what changed. A curated “What’s New” modal on upgrade (and on first run with no prior version recorded) surfaces the value of each release without relying on GitHub release pages.

## What Changes

- Add a typed `changelog.ts` as the sole source of curated, localized release notes (English required; French and Spanish optional with English fallback).
- Backfill entries for versions **1.1.0**, **1.1.1**, **1.2.0**, and **1.2.1**.
- On plugin load, compare `manifest.version` to persisted `lastSeenVersion` and open a What’s New modal when appropriate.
- Modal lists every changelog entry newer than `lastSeenVersion`, or all entries when `lastSeenVersion` is unset; each version shows description, plus New/Updated only when those lists are non-empty; dismiss control stays pinned outside the scrolling list.
- **Do not show again** persists `lastSeenVersion = current`; closing via **X** leaves `lastSeenVersion` unchanged so the modal returns on the next load.
- Modal chrome (title, section labels, dismiss button) uses existing i18n (`en` / `fr` / `es`).
- Settings tab includes a button that opens the What’s New modal on demand (full bundled history).
- Add a standalone changelog gate script (`scripts/validate-changelog.mjs`) exposed as `npm run changelog:check`, runnable the same way as `lint` / `typecheck` / `test`.
- `npm run release` (`scripts/publish.mjs`) invokes that same script and fails if `changelog.ts` has no valid entry for the current package version.
- GitHub releases keep `--generate-notes` (factual commit-based notes); no `CHANGELOG.md`.

## Capabilities

### New Capabilities
- `whats-new`: Changelog data model, version-range selection, What’s New modal UX, and `lastSeenVersion` persistence / dismiss semantics.

### Modified Capabilities
- `i18n`: Add translation keys for What’s New modal chrome (title, section headings, dismiss action).
- `settings`: Extend plugin load/data persistence so `lastSeenVersion` is stored with plugin data (not as a settings control); consider What’s New during `onload`; add a settings-tab button to reopen the modal.

## Impact

- New module: `src/ts/changelog.ts` (data + pure helpers for range/locale resolution).
- New UI: What’s New modal (Obsidian `Modal`), wired from plugin `onload` and from a settings-tab button.
- Plugin data blob gains `lastSeenVersion` (not a settings control; settings only gets a “show What’s New” button).
- Locale files (`en.json`, `fr.json`, `es.json`) gain modal chrome and settings-button keys.
- New `npm run changelog:check` script; `scripts/publish.mjs` calls it before tagging.
- Release skill/docs updated so AI authors/translates `changelog.ts` and runs `changelog:check` alongside lint/typecheck/test before tagging.
- Unit tests for changelog range filtering and locale fallback (pure functions).

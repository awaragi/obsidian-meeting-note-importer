# Tasks

## 1. Changelog data and pure helpers

- [x] 1.1 Add `src/ts/changelog.ts` with types (`ChangelogEntry`, localized string/list), backfilled entries for 1.1.0–1.2.1 (en required; fr/es filled), and export `CHANGELOG` — verify module typechecks and all four versions are present
- [x] 1.2 Implement pure helpers: semver compare, `entriesSince(lastSeen, entries)`, and locale field resolution with English fallback — verify with `changelog.spec.ts` covering range, empty range, unset lastSeen → all, and fr/es fallback
- [x] 1.3 Author human-toned en/fr/es copy for the four backfill versions (inspired by commits, not verbatim) — verify each entry has non-empty `description.en` and `new`/`updated` arrays (empty arrays allowed)

## 2. Persistence and i18n chrome

- [x] 2.1 Add optional `lastSeenVersion` to plugin data typing/load/save path without a settings-tab control — verify load preserves a stored value and first install leaves it unset
- [x] 2.2 Add `whats_new.*` and `settings.whats_new.*` keys to `en.json`, `fr.json`, and `es.json` per i18n spec — verify `t()` resolves each key non-empty for en/fr/es

## 3. What’s New modal, onload, and settings button

- [x] 3.1 Implement What’s New modal that renders each selected entry with description, New, and Updated headings always visible (empty lists still show headings), using i18n chrome — verify manually or via focused UI wiring that headings render for an entry with empty `new`
- [x] 3.2 Wire **Do not show again** to set `lastSeenVersion` to `manifest.version`, save, and close; wire X/close to leave `lastSeenVersion` unchanged — verify dismiss-forever vs reload-again behavior
- [x] 3.3 From `onload`, after settings load, open the modal only when `entriesSince` is non-empty for current `manifest.version` — verify no modal when lastSeen equals current with no newer entries
- [x] 3.4 Add a settings-tab Setting with a Show button that opens the What’s New modal with all bundled entries (ignores `lastSeenVersion` for the list) — verify the modal opens from settings after dismiss-forever

## 4. Changelog check script and release wiring

- [x] 4.1 Add `scripts/validate-changelog.mjs` that loads `changelog.ts` (via esbuild temp bundle or equivalent) and asserts an entry exists for `package.json` version with non-empty `description.en` — verify `node scripts/validate-changelog.mjs` exits 0 for current tree and non-zero if the matching entry is removed temporarily
- [x] 4.2 Expose it as `npm run changelog:check` in `package.json` (peer of `lint` / `typecheck` / `test`) — verify `npm run changelog:check` invokes the script
- [x] 4.3 Call `changelog:check` from `scripts/publish.mjs` before tagging (do not duplicate validation logic) — verify publish fails when the check fails, after existing dirty/tag guards
- [x] 4.4 Update the release skill (`.claude/skills/release/SKILL.md` and mirror if needed) to author/translate `changelog.ts` and run `changelog:check` in the quality gate with lint/typecheck/test/build — verify the skill text lists `npm run changelog:check`

## Workflow follow-up

- Archive the change after implementation and review are complete.
- Verify the archived specs land under `openspec/specs/whats-new` and updated i18n/settings.

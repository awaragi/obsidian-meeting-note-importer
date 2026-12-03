# Design

## Context

See proposal.md for motivation. Today `onload` loads settings and registers UI only; plugin data is a flat settings object via `loadData`/`saveData`. There is no changelog module. Releases are tagged by `scripts/publish.mjs` (clean version files + absent tag) and GitHub Actions creates releases with `--generate-notes`. i18n already supports `en` / `fr` / `es` with English fallback via `t()` / `locale()`.

## Goals / Non-Goals

**Goals:**
- Single curated source (`changelog.ts`) consumed by the modal and validated at release time
- Pure, unit-testable selection and locale-resolution helpers (Obsidian UI stays thin)
- Persist dismiss-forever via `lastSeenVersion` without settings-UI surface
- Keep GitHub release notes factual via existing `--generate-notes`

**Non-Goals:**
- No `CHANGELOG.md` or markdown→TS sync pipeline
- No network fetch of GitHub releases for in-app notes
- No settings toggle to disable auto What’s New (dismiss-forever is enough; settings only offers a show button)
- No backfill before 1.1.0
- No replacing GitHub `--generate-notes` with curated copy

## Decisions

### D1: `changelog.ts` is the only curated source
- **Choice:** Hand-authored (AI-assisted) TypeScript module exporting typed entries and pure helpers.
- **Why:** Simplest path; matches “AI authoring and translation”; release validates what the app actually ships.
- **Alternatives:** `CHANGELOG.md` + sync (rejected as extra moving parts); fetch GitHub API (rejected: offline + architecture no-outbound).

### D2: Data model
```ts
type SupportedLocale = "en" | "fr" | "es";
type LocalizedString = { en: string } & Partial<Record<"fr" | "es", string>>;
type LocalizedList = { en: string[] } & Partial<Record<"fr" | "es", string[]>>;

interface ChangelogEntry {
  version: string;       // semver "x.y.z"
  description: LocalizedString;
  new: LocalizedList;
  updated: LocalizedList;
}
```
- Runtime resolves a locale with per-field English fallback.
- Entries stored newest-first or sorted by semver at read time (prefer explicit sort in helper for safety).

### D3: Semver compare without a dependency
- **Choice:** Small pure `compareSemver` / `isNewerThan` in the changelog module (split on `.`, numeric compare).
- **Why:** Avoid new runtime dependency for four known versions; keep tests simple.
- **Alternatives:** `semver` package (heavier than needed).

### D4: `lastSeenVersion` on the same data blob
- **Choice:** Add optional `lastSeenVersion?: string` alongside settings fields; save via existing `saveData` path; omit from settings tab and from `DEFAULT_SETTINGS` UI concerns.
- **Why:** No data-shape migration; unknown keys already merge cleanly.
- **Alternatives:** Nested `{ settings, meta }` (cleaner long-term, needs migration now — deferred).

### D5: Modal UX wiring
- After `loadSettings` in `onload`, compute entries for `(lastSeenVersion, manifest.version]` / all if unset; if non-empty, open `WhatsNewModal`.
- Modal renders version blocks in a scrollable body; New/Updated headings only when their lists are non-empty.
- Footer pins **Do not show again** outside the scroll area so it stays visible.
- Do not show again → set `lastSeenVersion = manifest.version`, save, close.
- Window close / X: no persistence change.
- Keep Obsidian `Modal` usage behind the UI layer; selection/locale logic stays pure and testable.

### D5b: Settings button reopens full history
- **Choice:** Settings tab gets a Setting with a button that opens the same What’s New modal with **all** bundled changelog entries (ignore `lastSeenVersion` for the entry list).
- **Why:** Lets users re-read notes after dismiss-forever; “show the log” means the full curated history, not only unseen.
- Dismiss controls behave the same (Do not show again still marks current version seen; X does not).
- **Alternatives:** Show only unseen (weak for re-read); separate read-only changelog view (extra UI).

### D6: Standalone changelog gate (like lint), also used by publish
- **Choice:** Own script `scripts/validate-changelog.mjs` + npm script `changelog:check`, parallel to `lint` / `typecheck` / `test`.
- **Why:** Can be run anytime during authoring (`npm run changelog:check`) and in the pre-release quality gate; publish must not reinvent the check.
- **Wire-up:**
  ```
  package.json:  "changelog:check": "node scripts/validate-changelog.mjs"
  publish.mjs:   run changelog:check after dirty/tag checks, before tagging
  release skill:  typecheck && lint && test && build && changelog:check
  ```
- **Implementation:** Script esbuild-bundles `src/ts/changelog.ts` to a temp CJS module, loads `CHANGELOG`, asserts an entry exists for `package.json` version with non-empty `description.en`. Exit non-zero on failure; do not mutate files.
- **Alternatives:** Inline check only inside `publish.mjs` (rejected — not reusable like lint); separate JSON data file (rejected — keep single `changelog.ts` source).

### D7: i18n chrome vs content
- Modal chrome via `en.json` / `fr.json` / `es.json` keys under `whats_new.*`.
- Entry body translations live inside `changelog.ts` localized fields (AI-maintained).

### D8: Authoring workflow (release skill)
- Before `npm run release`, AI drafts/updates the current version entry in `changelog.ts` (human tone, not verbatim commits) and fills `fr`/`es` when practical.
- Quality gate includes `npm run changelog:check` alongside lint/typecheck/test/build.
- `release:prepare` stays bump-only (notes may not exist yet).

## Risks / Trade-offs

- [First-run / upgrade-to-feature shows full 1.1.0–current history until dismiss] → Acceptable; keep copy concise.
- [X every session until Do not show again] → Intentional; label button clearly.
- [Validating TS from Node] → Mitigate with esbuild temp bundle of changelog module in validate script.
- [Locale drift in changelog bodies] → English required at gate; fr/es best-effort with fallback.
- [Semver edge cases / prereleases] → Out of scope; tags are strict `x.y.z`.

## Migration Plan

- Ship with backfilled entries; existing users have no `lastSeenVersion` → see full backfill once until dismiss.
- No settings migration required.
- Rollback: remove modal call and validation gate; leftover `lastSeenVersion` in data is harmless.

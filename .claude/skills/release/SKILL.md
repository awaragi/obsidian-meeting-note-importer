---
name: release
description: Cut a release of this plugin (obsidian-meeting-note-importer) — bump the version with npm run release:prepare, commit, then tag and push with npm run release. Use when the user asks to "release", "cut a release", "create a patch/minor/major release", or "publish a new version".
license: MIT
metadata:
  author: Pierre Awaragi
  version: "1.1"
---

Cuts a release of this Obsidian plugin using the repo's own release scripts (`scripts/version.mjs`, `scripts/publish.mjs`).

**Input**: A release type — `patch`, `minor`, or `major`. If the user didn't specify one, ask rather than guessing.

**Steps**

1. Author curated What's New notes for the **next** version in `src/ts/changelog.ts` (human tone inspired by commits/diffs — not verbatim). Include `description.en` (required) and `new` / `updated` lists (arrays; empty OK). Add `fr` / `es` translations for the same fields when practical (English is the release gate). If `release:prepare` already bumped the version, the entry version must match `package.json`.

2. Run the quality gate (all must pass — don't bump or tag on a red build):

   ```bash
   npm run typecheck && npm run lint && npm run test && npm run build && npm run changelog:check
   ```

   `changelog:check` asserts `src/ts/changelog.ts` has a valid entry for the current `package.json` version. Run it anytime while drafting notes, the same way as `lint`.

3. Bump (if not already done): `node scripts/version.mjs <patch|minor|major>`. This updates `package.json` and `manifest.json` but doesn't commit. After bumping, ensure the changelog entry version matches and re-run `npm run changelog:check`.

4. Commit the version bump and changelog updates — either as their own commit, or bundled into an existing uncommitted change if there is one. Either way, `git status --porcelain` must be clean before the next step: `npm run release` (via `scripts/publish.mjs`) refuses to run otherwise, and separately refuses if the version's tag already exists in history. Publish also re-runs `changelog:check` before tagging.

5. Confirm with the user before running `npm run release` — it pushes the branch and the new tag to `origin`, which is hard to reverse. Skip this if they already gave explicit go-ahead for this release.

6. `npm run release`. Report the version, commit(s), and that the tag was pushed.

If `scripts/publish.mjs` errors (dirty tree, tag already exists, or changelog:check failed), stop and report it — don't force past with `git tag -f`, `push --force`, or similar.

import { buildSync } from "esbuild";
import { mkdtempSync, readFileSync, rmSync } from "fs";
import { createRequire } from "module";
import { tmpdir } from "os";
import { dirname, join, resolve } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..");
const CHANGELOG_SRC = resolve(ROOT, "src/ts/changelog.ts");
const PKG_PATH = resolve(ROOT, "package.json");

const currentVersion = JSON.parse(readFileSync(PKG_PATH, "utf-8")).version;

const outDir = mkdtempSync(join(tmpdir(), "validate-changelog-"));
const outFile = join(outDir, "changelog.cjs");

try {
  buildSync({
    entryPoints: [CHANGELOG_SRC],
    bundle: true,
    platform: "node",
    format: "cjs",
    outfile: outFile,
    logLevel: "silent",
  });

  const require = createRequire(import.meta.url);
  const mod = require(outFile);
  const CHANGELOG = mod.CHANGELOG;

  if (!Array.isArray(CHANGELOG)) {
    console.error("Error: changelog.ts did not export a CHANGELOG array.");
    process.exit(1);
  }

  const entry = CHANGELOG.find((e) => e && e.version === currentVersion);
  if (!entry) {
    console.error(
      `Error: no changelog entry for version ${currentVersion}. Add one to src/ts/changelog.ts before releasing.`
    );
    process.exit(1);
  }

  const desc = entry.description?.en;
  if (typeof desc !== "string" || desc.trim().length === 0) {
    console.error(
      `Error: changelog entry for ${currentVersion} needs a non-empty description.en.`
    );
    process.exit(1);
  }

  if (!Array.isArray(entry.new?.en) || !Array.isArray(entry.updated?.en)) {
    console.error(
      `Error: changelog entry for ${currentVersion} must have new.en and updated.en arrays (empty allowed).`
    );
    process.exit(1);
  }

  console.log(`changelog:check ok — ${currentVersion}`);
} finally {
  rmSync(outDir, { recursive: true, force: true });
}

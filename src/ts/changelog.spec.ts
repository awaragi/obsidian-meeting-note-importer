import { describe, expect, it } from "vitest";
import {
  CHANGELOG,
  compareSemver,
  entriesSince,
  resolveLocalizedList,
  resolveLocalizedString,
  type ChangelogEntry,
} from "./changelog";

const sample: ChangelogEntry[] = [
  {
    version: "1.2.1",
    description: { en: "d121", fr: "f121" },
    new: { en: ["n121"] },
    updated: { en: ["u121"], es: ["ue121"] },
  },
  {
    version: "1.2.0",
    description: { en: "d120" },
    new: { en: ["n120"] },
    updated: { en: [] },
  },
  {
    version: "1.1.1",
    description: { en: "d111" },
    new: { en: [] },
    updated: { en: ["u111"] },
  },
  {
    version: "1.1.0",
    description: { en: "d110" },
    new: { en: ["n110"] },
    updated: { en: [] },
  },
];

describe("CHANGELOG backfill", () => {
  it("includes 1.1.0 through 1.2.1 with English descriptions", () => {
    const versions = CHANGELOG.map((e) => e.version);
    expect(versions).toEqual(expect.arrayContaining(["1.1.0", "1.1.1", "1.2.0", "1.2.1"]));
    for (const entry of CHANGELOG) {
      expect(entry.description.en.trim().length).toBeGreaterThan(0);
      expect(Array.isArray(entry.new.en)).toBe(true);
      expect(Array.isArray(entry.updated.en)).toBe(true);
    }
  });
});

describe("compareSemver", () => {
  it("orders patch/minor/major", () => {
    expect(compareSemver("1.1.0", "1.1.1")).toBeLessThan(0);
    expect(compareSemver("1.2.0", "1.1.1")).toBeGreaterThan(0);
    expect(compareSemver("1.2.1", "1.2.1")).toBe(0);
  });
});

describe("entriesSince", () => {
  it("returns all newest-first when lastSeen is unset", () => {
    const result = entriesSince(undefined, sample);
    expect(result.map((e) => e.version)).toEqual(["1.2.1", "1.2.0", "1.1.1", "1.1.0"]);
  });

  it("excludes lastSeen and older when lastSeen is set", () => {
    const result = entriesSince("1.1.0", sample);
    expect(result.map((e) => e.version)).toEqual(["1.2.1", "1.2.0", "1.1.1"]);
  });

  it("returns empty when lastSeen equals newest and current caps at that version", () => {
    const result = entriesSince("1.2.1", sample, "1.2.1");
    expect(result).toEqual([]);
  });

  it("caps at currentVersion when provided", () => {
    const result = entriesSince("1.1.0", sample, "1.2.0");
    expect(result.map((e) => e.version)).toEqual(["1.2.0", "1.1.1"]);
  });
});

describe("locale resolution", () => {
  it("falls back to English for missing locale fields", () => {
    const entry = sample[1];
    expect(resolveLocalizedString(entry.description, "fr")).toBe("d120");
    expect(resolveLocalizedList(entry.new, "es")).toEqual(["n120"]);
  });

  it("uses fr/es when present", () => {
    const entry = sample[0];
    expect(resolveLocalizedString(entry.description, "fr")).toBe("f121");
    expect(resolveLocalizedList(entry.updated, "es")).toEqual(["ue121"]);
  });
});

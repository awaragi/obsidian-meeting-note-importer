import { describe, expect, it } from "vitest";
import { resolveEmptyNoteSeed } from "./emptyNoteSeed";

describe("resolveEmptyNoteSeed", () => {
  it("returns both off when the note is not empty", () => {
    expect(resolveEmptyNoteSeed("override-and-rename", false, true)).toEqual({
      override: false,
      rename: false,
    });
  });

  it("returns both off when behavior is none even if empty", () => {
    expect(resolveEmptyNoteSeed("none", true, true)).toEqual({
      override: false,
      rename: false,
    });
  });

  it("seeds override on and rename from overrideRenameDefault when behavior is override", () => {
    expect(resolveEmptyNoteSeed("override", true, false)).toEqual({
      override: true,
      rename: false,
    });
    expect(resolveEmptyNoteSeed("override", true, true)).toEqual({
      override: true,
      rename: true,
    });
  });

  it("seeds both on when behavior is override-and-rename even if renameDefault is false", () => {
    expect(resolveEmptyNoteSeed("override-and-rename", true, false)).toEqual({
      override: true,
      rename: true,
    });
  });

  it("treats caller-provided isEmpty (e.g. whitespace-only trim) as empty", () => {
    // Call site: content.trim() === "" → isEmpty true
    expect(resolveEmptyNoteSeed("override", "".trim() === "", false)).toEqual({
      override: true,
      rename: false,
    });
    expect(resolveEmptyNoteSeed("override", "  \n\t  ".trim() === "", false)).toEqual({
      override: true,
      rename: false,
    });
  });
});

import { describe, expect, it } from "vitest";
import {
  resolveFolder,
  resolveModalContext,
  type ContextFacts,
  type EntryPoint,
} from "./modalContext";

type ContextSettings = {
  useActiveFolder: boolean;
  notesFolder: string;
  emptyNoteOverrideBehavior: "none" | "override" | "override-and-rename";
  overrideRenameDefault: boolean;
};

const BASE_SETTINGS: ContextSettings = {
  useActiveFolder: true,
  notesFolder: "",
  emptyNoteOverrideBehavior: "none",
  overrideRenameDefault: false,
};

function settings(overrides: Partial<ContextSettings> = {}): ContextSettings {
  return { ...BASE_SETTINGS, ...overrides };
}

describe("resolveFolder", () => {
  it("returns the active file parent when useActiveFolder is on", () => {
    expect(
      resolveFolder({
        useActiveFolder: true,
        activeFileParent: "daily/2026",
        notesFolder: "Meetings",
      })
    ).toEqual({ folder: "daily/2026", source: "active" });
  });

  it("normalises a root active parent to empty string", () => {
    expect(
      resolveFolder({
        useActiveFolder: true,
        activeFileParent: "/",
        notesFolder: "Meetings",
      })
    ).toEqual({ folder: "", source: "active" });
  });

  it("falls back to notesFolder when there is no active file parent", () => {
    expect(
      resolveFolder({
        useActiveFolder: true,
        notesFolder: "Meetings",
      })
    ).toEqual({ folder: "Meetings", source: "fallback" });
  });

  it("uses notesFolder when useActiveFolder is off even with an active parent", () => {
    expect(
      resolveFolder({
        useActiveFolder: false,
        activeFileParent: "daily/2026",
        notesFolder: "Meetings",
      })
    ).toEqual({ folder: "Meetings", source: "fallback" });
  });

  it("gives an explicit folder highest precedence", () => {
    expect(
      resolveFolder({
        explicitFolder: "Projects/Acme",
        useActiveFolder: true,
        activeFileParent: "daily/2026",
        notesFolder: "Meetings",
      })
    ).toEqual({ folder: "Projects/Acme", source: "explicit" });
  });

  it("normalises an explicit vault root to empty string", () => {
    expect(
      resolveFolder({
        explicitFolder: "/",
        useActiveFolder: false,
        notesFolder: "Meetings",
      })
    ).toEqual({ folder: "", source: "explicit" });
  });
});

describe("resolveModalContext", () => {
  const defaultEntry: EntryPoint = { kind: "default", tab: "file" };

  it("passes through the initial tab", () => {
    const ctx = resolveModalContext(
      { kind: "default", tab: "manual" },
      { activeFile: null, activeFileIsEmpty: false },
      settings()
    );
    expect(ctx.initialTab).toBe("manual");
  });

  it("has no candidate and no seed when there is no active file", () => {
    const ctx = resolveModalContext(
      defaultEntry,
      { activeFile: null, activeFileIsEmpty: false },
      settings({ useActiveFolder: true, notesFolder: "Meetings" })
    );
    expect(ctx).toMatchObject({
      targetFolder: "Meetings",
      folderSource: "fallback",
      overrideCandidatePath: null,
      seed: { override: false, rename: false },
    });
  });

  it("sets the candidate but leaves seed off for a non-empty active file", () => {
    const facts: ContextFacts = {
      activeFile: { path: "Daily/note.md", parentPath: "Daily" },
      activeFileIsEmpty: false,
    };
    const ctx = resolveModalContext(
      defaultEntry,
      facts,
      settings({ useActiveFolder: true, emptyNoteOverrideBehavior: "override-and-rename" })
    );
    expect(ctx).toMatchObject({
      targetFolder: "Daily",
      folderSource: "active",
      overrideCandidatePath: "Daily/note.md",
      seed: { override: false, rename: false },
    });
  });

  it("seeds override from emptyNoteOverrideBehavior on an empty active file", () => {
    const facts: ContextFacts = {
      activeFile: { path: "Daily/empty.md", parentPath: "Daily" },
      activeFileIsEmpty: true,
    };

    expect(
      resolveModalContext(defaultEntry, facts, settings({ emptyNoteOverrideBehavior: "none" })).seed
    ).toEqual({ override: false, rename: false });

    expect(
      resolveModalContext(
        defaultEntry,
        facts,
        settings({ emptyNoteOverrideBehavior: "override", overrideRenameDefault: false })
      ).seed
    ).toEqual({ override: true, rename: false });

    expect(
      resolveModalContext(
        defaultEntry,
        facts,
        settings({ emptyNoteOverrideBehavior: "override", overrideRenameDefault: true })
      ).seed
    ).toEqual({ override: true, rename: true });

    expect(
      resolveModalContext(
        defaultEntry,
        facts,
        settings({ emptyNoteOverrideBehavior: "override-and-rename", overrideRenameDefault: false })
      ).seed
    ).toEqual({ override: true, rename: true });
  });

  it("uses the fallback folder when useActiveFolder is off but still keeps the override candidate", () => {
    const facts: ContextFacts = {
      activeFile: { path: "Daily/note.md", parentPath: "Daily" },
      activeFileIsEmpty: false,
    };
    const ctx = resolveModalContext(
      defaultEntry,
      facts,
      settings({ useActiveFolder: false, notesFolder: "Meetings" })
    );
    expect(ctx).toMatchObject({
      targetFolder: "Meetings",
      folderSource: "fallback",
      overrideCandidatePath: "Daily/note.md",
      seed: { override: false, rename: false },
    });
  });

  it("gives a folder entry explicit precedence over active and fallback", () => {
    const facts: ContextFacts = {
      activeFile: { path: "Daily/note.md", parentPath: "Daily" },
      activeFileIsEmpty: false,
    };
    const ctx = resolveModalContext(
      { kind: "folder", tab: "file", folderPath: "Projects/Acme" },
      facts,
      settings({ useActiveFolder: true, notesFolder: "Meetings" })
    );
    expect(ctx).toMatchObject({
      targetFolder: "Projects/Acme",
      folderSource: "explicit",
      overrideCandidatePath: null,
      seed: { override: false, rename: false },
    });
  });

  it("resolves a root folder entry to an empty path", () => {
    const ctx = resolveModalContext(
      { kind: "folder", tab: "file", folderPath: "/" },
      { activeFile: null, activeFileIsEmpty: false },
      settings({ notesFolder: "Meetings" })
    );
    expect(ctx).toMatchObject({
      targetFolder: "",
      folderSource: "explicit",
      overrideCandidatePath: null,
    });
  });

  it("never seeds override from a folder entry even when the active note is empty", () => {
    const facts: ContextFacts = {
      activeFile: { path: "Daily/empty.md", parentPath: "Daily" },
      activeFileIsEmpty: true,
    };
    const ctx = resolveModalContext(
      { kind: "folder", tab: "manual", folderPath: "Projects/Acme" },
      facts,
      settings({ emptyNoteOverrideBehavior: "override-and-rename" })
    );
    expect(ctx.overrideCandidatePath).toBeNull();
    expect(ctx.seed).toEqual({ override: false, rename: false });
    expect(ctx.initialTab).toBe("manual");
  });
});

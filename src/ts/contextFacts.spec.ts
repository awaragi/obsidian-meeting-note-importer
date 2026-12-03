import { describe, expect, it } from "vitest";
import { gatherContextFacts, type WorkspaceSeam } from "./contextFacts";
import type { EntryPoint } from "./modalContext";

const defaultEntry: EntryPoint = { kind: "default", tab: "file" };

function fakeSeam(opts: {
  active?: { path: string; parentPath: string } | null;
  content?: string;
  readError?: boolean;
  onRead?: () => void;
}): WorkspaceSeam {
  return {
    getActiveFile: () => opts.active ?? null,
    readFile: async () => {
      opts.onRead?.();
      if (opts.readError) throw new Error("read failed");
      return opts.content ?? "";
    },
  };
}

describe("gatherContextFacts", () => {
  it("returns no active file when the seam has none", async () => {
    const facts = await gatherContextFacts(
      defaultEntry,
      fakeSeam({ active: null }),
      { emptyNoteOverrideBehavior: "override" }
    );
    expect(facts).toEqual({ activeFile: null, activeFileIsEmpty: false });
  });

  it("treats a whitespace-only body as empty", async () => {
    const facts = await gatherContextFacts(
      defaultEntry,
      fakeSeam({
        active: { path: "Daily/empty.md", parentPath: "Daily" },
        content: "  \n\t  ",
      }),
      { emptyNoteOverrideBehavior: "override" }
    );
    expect(facts).toEqual({
      activeFile: { path: "Daily/empty.md", parentPath: "Daily" },
      activeFileIsEmpty: true,
    });
  });

  it("treats a read failure as non-empty", async () => {
    const facts = await gatherContextFacts(
      defaultEntry,
      fakeSeam({
        active: { path: "Daily/note.md", parentPath: "Daily" },
        readError: true,
      }),
      { emptyNoteOverrideBehavior: "override" }
    );
    expect(facts).toEqual({
      activeFile: { path: "Daily/note.md", parentPath: "Daily" },
      activeFileIsEmpty: false,
    });
  });

  it("does not read the file when emptyNoteOverrideBehavior is none", async () => {
    let readCalls = 0;
    const facts = await gatherContextFacts(
      defaultEntry,
      fakeSeam({
        active: { path: "Daily/note.md", parentPath: "Daily" },
        content: "",
        onRead: () => {
          readCalls += 1;
        },
      }),
      { emptyNoteOverrideBehavior: "none" }
    );
    expect(readCalls).toBe(0);
    expect(facts).toEqual({
      activeFile: { path: "Daily/note.md", parentPath: "Daily" },
      activeFileIsEmpty: false,
    });
  });

  it("does not read the file for a folder entry", async () => {
    let readCalls = 0;
    const facts = await gatherContextFacts(
      { kind: "folder", tab: "file", folderPath: "Projects/Acme" },
      fakeSeam({
        active: { path: "Daily/empty.md", parentPath: "Daily" },
        content: "",
        onRead: () => {
          readCalls += 1;
        },
      }),
      { emptyNoteOverrideBehavior: "override-and-rename" }
    );
    expect(readCalls).toBe(0);
    expect(facts.activeFileIsEmpty).toBe(false);
  });
});

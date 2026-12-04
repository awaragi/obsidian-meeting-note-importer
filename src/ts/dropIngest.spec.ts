import { describe, expect, it } from "vitest";
import { ingestDataTransfer } from "./dropIngest";

function fakeDataTransfer(opts: {
  types?: string[];
  data?: Record<string, string>;
  files?: File[];
}): DataTransfer {
  const data = opts.data ?? {};
  const files = opts.files ?? [];
  return {
    types: opts.types ?? Object.keys(data),
    files: files as unknown as FileList,
    items: [] as unknown as DataTransferItemList,
    getData: (type: string) => data[type] ?? "",
  } as unknown as DataTransfer;
}

describe("ingestDataTransfer", () => {
  it("detects inline ICS text", async () => {
    const payload = await ingestDataTransfer(
      fakeDataTransfer({
        data: {
          "text/plain": "BEGIN:VCALENDAR\nBEGIN:VEVENT\nSUMMARY:X\nEND:VEVENT\nEND:VCALENDAR",
        },
      })
    );
    expect(payload?.kind).toBe("ics");
    if (payload?.kind === "ics") {
      expect(payload.raw).toContain("BEGIN:VCALENDAR");
      expect(payload.sourceName).toBe("dropped-event.ics");
    }
  });

  it("detects Outlook When: plain text", async () => {
    const payload = await ingestDataTransfer(
      fakeDataTransfer({
        data: {
          "text/plain":
            "Team Sync\nWhen: Monday, June 15, 2026 at 3:30 PM - 4:00 PM\nWhere: Teams",
        },
      })
    );
    expect(payload?.kind).toBe("outlook");
    if (payload?.kind === "outlook") {
      expect(payload.event.title).toBe("Team Sync");
      expect(payload.event.date).toBe("2026-06-15");
    }
  });

  it("returns null for unrecognized text", async () => {
    const payload = await ingestDataTransfer(
      fakeDataTransfer({ data: { "text/plain": "hello world" } })
    );
    expect(payload).toBeNull();
  });
});

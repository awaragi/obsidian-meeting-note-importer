import { parseOutlookText, type MeetingEvent } from "./icalParser";

export type DropPayload =
  | { kind: "ics"; raw: string; sourceName: string }
  | { kind: "outlook"; event: MeetingEvent };

function readFileText(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const raw = reader.result;
      if (typeof raw === "string") resolve(raw);
      else reject(new Error("Failed to read file as text"));
    };
    reader.onerror = () => reject(reader.error ?? new Error("Failed to read file"));
    reader.readAsText(file, "utf-8");
  });
}

/** Turn a File into an ICS payload (caller decides if contents are valid calendar). */
export async function ingestFile(file: File): Promise<DropPayload> {
  const raw = await readFileText(file);
  return { kind: "ics", raw, sourceName: file.name || "dropped-event.ics" };
}

/**
 * Inspect a DataTransfer the same way the import modal does:
 * files → items → text/calendar|text/plain (ICS or Outlook summary).
 */
export async function ingestDataTransfer(dt: DataTransfer): Promise<DropPayload | null> {
  for (const file of Array.from(dt.files)) {
    if (file.type === "text/calendar" || /\.(ics|ical)$/i.test(file.name) || file.size > 0) {
      return ingestFile(file);
    }
  }

  for (const item of Array.from(dt.items)) {
    if (item.kind === "file") {
      const file = item.getAsFile();
      if (file) return ingestFile(file);
    }
  }

  for (const mimeType of ["text/calendar", "text/plain"]) {
    const text = dt.getData(mimeType);
    if (!text) continue;
    if (text.includes("BEGIN:VCALENDAR")) {
      return { kind: "ics", raw: text, sourceName: "dropped-event.ics" };
    }
    const event = parseOutlookText(text);
    if (event) return { kind: "outlook", event };
  }

  return null;
}

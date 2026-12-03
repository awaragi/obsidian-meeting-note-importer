import { describe, expect, it } from "vitest";
import type { MeetingEvent } from "./icalParser";
import { fillNoteTemplate } from "./noteTemplateFiller";

const BASE_EVENT: MeetingEvent = {
  title: "Team Sync",
  date: "2026-06-15",
  startTime: "15:30",
  endTime: "16:00",
  organizer: "Alice Smith",
  attendees: ["Bob Jones", "Carol White"],
  description: "Review Q2 results",
  location: "Room 3B",
  meetingUrl: "https://meet.example/abc",
};

describe("fillNoteTemplate", () => {
  it("replaces date and title", () => {
    const raw = "# {{date}} - {{title}}";
    expect(fillNoteTemplate(raw, BASE_EVENT)).toBe("# 2026-06-15 - Team Sync");
  });

  it("replaces startTime and endTime", () => {
    const raw = "start: {{startTime}}\nend: {{endTime}}";
    expect(fillNoteTemplate(raw, BASE_EVENT)).toBe("start: 15:30\nend: 16:00");
  });

  it("replaces multiple occurrences of startTime and endTime", () => {
    const raw = "---\nstart: {{startTime}}\nend: {{endTime}}\n---\n# {{startTime}}-{{endTime}}";
    expect(fillNoteTemplate(raw, BASE_EVENT)).toBe(
      "---\nstart: 15:30\nend: 16:00\n---\n# 15:30-16:00"
    );
  });

  it("leaves empty string when startTime is missing", () => {
    const event = { ...BASE_EVENT, startTime: "" };
    expect(fillNoteTemplate("start: {{startTime}}", event)).toBe("start: ");
  });

  it("leaves empty string when endTime is missing", () => {
    const event = { ...BASE_EVENT, endTime: "" };
    expect(fillNoteTemplate("end: {{endTime}}", event)).toBe("end: ");
  });

  it("replaces organizer, location, meetingUrl, and description", () => {
    const raw =
      "organizer: {{organizer}}\nlocation: {{location}}\nurl: {{meetingUrl}}\n{{description}}";
    expect(fillNoteTemplate(raw, BASE_EVENT)).toBe(
      "organizer: Alice Smith\nlocation: Room 3B\nurl: https://meet.example/abc\nReview Q2 results"
    );
  });

  it("joins attendees with commas", () => {
    expect(fillNoteTemplate("people: {{attendees}}", BASE_EVENT)).toBe(
      "people: Bob Jones, Carol White"
    );
  });

  it("leaves empty string when attendees is empty", () => {
    const event = { ...BASE_EVENT, attendees: [] };
    expect(fillNoteTemplate("people: {{attendees}}", event)).toBe("people: ");
  });

  it("returns content unchanged when no placeholders are present", () => {
    const raw = "# Static meeting note";
    expect(fillNoteTemplate(raw, BASE_EVENT)).toBe(raw);
  });
});

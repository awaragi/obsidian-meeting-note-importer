import { describe, expect, it } from "vitest";
import {
  applySeriesInstance,
  pickClosestIndex,
  pickerInstanceSlice,
  resolveIcsImport,
  type SeriesInstance,
} from "./icsSeries";
import type { MeetingEvent } from "./icalParser";

const SINGLE_ICS = `BEGIN:VCALENDAR
VERSION:2.0
BEGIN:VEVENT
SUMMARY:One-off Sync
DTSTART:20261202T200000Z
DTEND:20261202T210000Z
DTSTAMP:20261202T211126Z
END:VEVENT
END:VCALENDAR`;

const DAILY_SERIES_ICS = `BEGIN:VCALENDAR
VERSION:2.0
BEGIN:VEVENT
SUMMARY:Daily Stand-up
DTSTART:20260804T140000Z
DTEND:20260804T143000Z
DTSTAMP:20261203T150936Z
RRULE:FREQ=DAILY;UNTIL=20261218T150000Z;INTERVAL=1
ORGANIZER;CN=Alice:mailto:alice@example.com
ATTENDEE;CN=Bob:mailto:bob@example.com
LOCATION:Microsoft Teams Meeting
DESCRIPTION:Stand-up notes
END:VEVENT
END:VCALENDAR`;

const WEEKLY_WITH_EXDATE_ICS = `BEGIN:VCALENDAR
VERSION:2.0
BEGIN:VEVENT
SUMMARY:Weekday Standup
DTSTART:20261118T154500Z
DTEND:20261118T161500Z
DTSTAMP:20261203T190004Z
RRULE:FREQ=WEEKLY;UNTIL=20270201T154500Z;INTERVAL=1;BYDAY=MO,TU,WE,TH,FR;WKST=SU
EXDATE:20261204T154500Z
ORGANIZER;CN=Himanshu:mailto:h@example.com
ATTENDEE;CN=Pierre:mailto:p@example.com
LOCATION:Teams
END:VEVENT
BEGIN:VEVENT
ORGANIZER;CN=Himanshu:mailto:h@example.com
RECURRENCE-ID:20261203T154500Z
UID:series-1
SUMMARY:Weekday Standup
DTSTART:20261203T154500Z
DTEND:20261203T161500Z
DTSTAMP:20261203T215737Z
LOCATION:Room A
END:VEVENT
END:VCALENDAR`;

describe("resolveIcsImport", () => {
  it("returns a ready event for non-recurring ICS", () => {
    const result = resolveIcsImport(SINGLE_ICS);
    expect(result.kind).toBe("event");
    if (result.kind !== "event") return;
    expect(result.event.title).toBe("One-off Sync");
    expect(result.event.date).toBe("2026-12-02");
  });

  it("throws on empty ICS", () => {
    expect(() => resolveIcsImport("")).toThrow("ICS file is empty.");
  });

  it("lists daily series instances and suggests the day near DTSTAMP", () => {
    const result = resolveIcsImport(DAILY_SERIES_ICS);
    expect(result.kind).toBe("series");
    if (result.kind !== "series") return;

    expect(result.base.title).toBe("Daily Stand-up");
    expect(result.base.date).toBe("2026-08-04");
    expect(result.base.attendees).toContain("Bob");
    expect(result.instances.length).toBeGreaterThan(1);

    const suggested = result.instances[result.suggestedIndex];
    expect(suggested.date).toBe("2026-12-03");
  });

  it("omits EXDATE days and can surface exception location on apply", () => {
    const result = resolveIcsImport(WEEKLY_WITH_EXDATE_ICS);
    expect(result.kind).toBe("series");
    if (result.kind !== "series") return;

    expect(result.instances.some((i) => i.date === "2026-12-04")).toBe(false);

    const dec3 = result.instances.find((i) => i.date === "2026-12-03");
    expect(dec3).toBeTruthy();
    const applied = applySeriesInstance(result.base, dec3!);
    expect(applied.date).toBe("2026-12-03");
    expect(applied.title).toBe("Weekday Standup");
    expect(applied.attendees).toContain("Pierre");
    expect(applied.location).toBe("Room A");
  });
});

describe("pickClosestIndex", () => {
  it("picks the nearest startMs", () => {
    const instances = [
      { startMs: 100, date: "a", startTime: "", endTime: "", location: "", label: "a" },
      { startMs: 200, date: "b", startTime: "", endTime: "", location: "", label: "b" },
      { startMs: 400, date: "c", startTime: "", endTime: "", location: "", label: "c" },
    ] satisfies SeriesInstance[];
    expect(pickClosestIndex(instances, 210)).toBe(1);
  });
});

describe("pickerInstanceSlice", () => {
  const items = [0, 1, 2, 3, 4, 5, 6].map((i) => ({
    startMs: i,
    date: `d${i}`,
    startTime: "",
    endTime: "",
    location: "",
    label: `d${i}`,
  })) satisfies SeriesInstance[];

  it("keeps a few occurrences before and after the center", () => {
    const slice = pickerInstanceSlice(items, 3, 2);
    expect(slice.instances.map((i) => i.date)).toEqual(["d1", "d2", "d3", "d4", "d5"]);
    expect(slice.selectedIndex).toBe(2);
  });

  it("clamps at the edges", () => {
    expect(pickerInstanceSlice(items, 0, 2).instances.map((i) => i.date)).toEqual([
      "d0",
      "d1",
      "d2",
    ]);
    expect(pickerInstanceSlice(items, 6, 2).instances.map((i) => i.date)).toEqual([
      "d4",
      "d5",
      "d6",
    ]);
  });
});

describe("applySeriesInstance", () => {
  it("overwrites date and times while keeping identity fields", () => {
    const base: MeetingEvent = {
      title: "Daily",
      date: "2026-08-04",
      startTime: "10:00",
      endTime: "10:30",
      organizer: "Alice",
      attendees: ["Bob"],
      description: "notes",
      location: "Teams",
      meetingUrl: "https://meet.example/x",
    };
    const instance: SeriesInstance = {
      date: "2026-12-03",
      startTime: "09:00",
      endTime: "09:30",
      location: "",
      startMs: 0,
      label: "x",
    };
    expect(applySeriesInstance(base, instance)).toEqual({
      ...base,
      date: "2026-12-03",
      startTime: "09:00",
      endTime: "09:30",
      location: "Teams",
    });
  });
});

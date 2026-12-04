import * as ICAL from "ical.js";
import {
  formatIcalDate,
  formatIcalTime,
  meetingEventFromVevent,
  MeetingEvent,
} from "./icalParser";

export const SERIES_WINDOW_PAST_DAYS = 14;
export const SERIES_WINDOW_FUTURE_DAYS = 28;
export const SERIES_INSTANCE_CAP = 60;

/** How many occurrences before/after the suggested one to list in the picker. */
export const PICKER_OCCURRENCE_RADIUS = 3;

export interface SeriesInstance {
  date: string;
  startTime: string;
  endTime: string;
  location: string;
  startMs: number;
  label: string;
}

export type IcsImportResolution =
  | { kind: "event"; event: MeetingEvent }
  | {
      kind: "series";
      base: MeetingEvent;
      instances: SeriesInstance[];
      suggestedIndex: number;
    };

export function applySeriesInstance(base: MeetingEvent, instance: SeriesInstance): MeetingEvent {
  return {
    ...base,
    date: instance.date,
    startTime: instance.startTime,
    endTime: instance.endTime,
    location: instance.location || base.location,
  };
}

export function pickClosestIndex(instances: SeriesInstance[], anchorMs: number): number {
  if (instances.length === 0) return 0;
  let best = 0;
  let bestDist = Math.abs(instances[0].startMs - anchorMs);
  for (let i = 1; i < instances.length; i++) {
    const dist = Math.abs(instances[i].startMs - anchorMs);
    if (dist < bestDist) {
      best = i;
      bestDist = dist;
    }
  }
  return best;
}

/**
 * Slice of occurrences for the picker UI: a few before and after `centerIndex`
 * (not the entire expanded series).
 */
export function pickerInstanceSlice(
  instances: SeriesInstance[],
  centerIndex: number,
  radius: number = PICKER_OCCURRENCE_RADIUS
): { instances: SeriesInstance[]; selectedIndex: number } {
  if (instances.length === 0) return { instances: [], selectedIndex: 0 };
  const center = Math.min(Math.max(centerIndex, 0), instances.length - 1);
  const start = Math.max(0, center - radius);
  const end = Math.min(instances.length, center + radius + 1);
  return {
    instances: instances.slice(start, end),
    selectedIndex: center - start,
  };
}

function addDays(d: Date, days: number): Date {
  const out = new Date(d.getTime());
  out.setDate(out.getDate() + days);
  return out;
}

function instanceLabel(start: Date, startTime: string, endTime: string): string {
  const day = start.toLocaleDateString(undefined, {
    weekday: "short",
    year: "numeric",
    month: "short",
    day: "numeric",
  });
  if (startTime && endTime) return `${day} · ${startTime}–${endTime}`;
  if (startTime) return `${day} · ${startTime}`;
  return day;
}

function findMasterVevent(comp: InstanceType<typeof ICAL.Component>) {
  const vevents = comp.getAllSubcomponents("vevent");
  if (vevents.length === 0) return null;
  return vevents.find((v) => !v.hasProperty("recurrence-id")) ?? vevents[0];
}

/**
 * Resolve an ICS import: single event, or a recurring series needing instance pick.
 * @param now injectable clock for tests / DTSTAMP fallback
 */
export function resolveIcsImport(raw: string, now: Date = new Date()): IcsImportResolution {
  if (!raw || raw.trim().length === 0) throw new Error("ICS file is empty.");

  const jcal = ICAL.parse(raw);
  const comp = new ICAL.Component(jcal);
  const master = findMasterVevent(comp);
  if (!master) throw new Error("No VEVENT found in the iCal file.");

  const base = meetingEventFromVevent(master);
  const event = new ICAL.Event(master);

  if (!event.isRecurring()) {
    return { kind: "event", event: base };
  }

  const dtstamp = master.getFirstPropertyValue("dtstamp") as InstanceType<typeof ICAL.Time> | null;
  const anchor = dtstamp ? dtstamp.toJSDate() : now;
  const windowStart = addDays(anchor, -SERIES_WINDOW_PAST_DAYS);
  const windowEnd = addDays(anchor, SERIES_WINDOW_FUTURE_DAYS);

  const expand = event.iterator();
  const instances: SeriesInstance[] = [];
  let next: InstanceType<typeof ICAL.Time> | null;
  let guard = 0;
  const maxIter = 5000;

  while ((next = expand.next()) && guard++ < maxIter) {
    const details = event.getOccurrenceDetails(next);
    const startJs = details.startDate.toJSDate();
    if (startJs < windowStart) continue;
    if (startJs > windowEnd) break;

    const date = formatIcalDate(details.startDate);
    const startTime = formatIcalTime(details.startDate);
    const endTime = formatIcalTime(details.endDate);
    const exceptionLocation = (
      (details.item.component.getFirstPropertyValue("location") as string | null) ?? ""
    ).trim();

    instances.push({
      date,
      startTime,
      endTime,
      location: exceptionLocation || base.location,
      startMs: startJs.getTime(),
      label: instanceLabel(startJs, startTime, endTime),
    });

    if (instances.length >= SERIES_INSTANCE_CAP) break;
  }

  if (instances.length === 0) {
    return { kind: "event", event: base };
  }

  return {
    kind: "series",
    base,
    instances,
    suggestedIndex: pickClosestIndex(instances, anchor.getTime()),
  };
}

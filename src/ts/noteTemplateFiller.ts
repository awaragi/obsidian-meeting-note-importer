import { MeetingEvent } from "./icalParser";

/** Substitute body-template placeholders from a MeetingEvent. */
export function fillNoteTemplate(raw: string, event: MeetingEvent): string {
  const attendees = event.attendees.join(", ");
  return raw
    .replace(/\{\{date\}\}/g, event.date)
    .replace(/\{\{title\}\}/g, event.title)
    .replace(/\{\{startTime\}\}/g, event.startTime)
    .replace(/\{\{endTime\}\}/g, event.endTime)
    .replace(/\{\{organizer\}\}/g, event.organizer)
    .replace(/\{\{location\}\}/g, event.location)
    .replace(/\{\{meetingUrl\}\}/g, event.meetingUrl)
    .replace(/\{\{description\}\}/g, event.description)
    .replace(/\{\{attendees\}\}/g, attendees);
}

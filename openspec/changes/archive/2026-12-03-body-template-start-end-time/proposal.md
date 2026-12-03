# Proposal

## Why

Users can put meeting start/end times (and organizer) in the note filename via placeholders, but the note body template only substituted a subset of event fields. People who want times, organizer, location, URL, description, or attendees in frontmatter or custom layouts could not get them from the template file alone.

## What Changes

- Substitute all scalar/`MeetingEvent` template fields in the note body pipeline (create and override): `{{date}}`, `{{title}}`, `{{startTime}}`, `{{endTime}}`, `{{organizer}}`, `{{location}}`, `{{meetingUrl}}`, `{{description}}`, and `{{attendees}}` (comma-separated).
- Time formats match note-name templates (`HH:mm`, local, 24-hour; empty string when unknown). Missing strings resolve to empty; missing attendees resolve to an empty string.
- Update user-facing docs/settings copy so the template-file setting lists the expanded placeholder set.
- Add/adjust unit coverage for body placeholder substitution.

Out of scope: recurring-meeting date selection (`DTSTART` vs occurrence / `DTSTAMP`); changing heading-injection behavior for attendees/notes blocks; changing the built-in template content.

## Capabilities

### New Capabilities

- (none)

### Modified Capabilities

- `note-creator`: Body template placeholder substitution includes the full set of MeetingEvent placeholders listed above (not only `{{date}}` / `{{title}}`).
- `settings`: Template-file setting description documents the expanded placeholder set.

## Impact

- `src/ts/noteTemplateFiller.ts` — body placeholder fill
- `src/ts/noteCreator.ts` — uses filler for create/override
- `src/ts/i18n/*.json` — `settings.template.desc`
- `README.md` — template placeholder list
- Specs: `note-creator`, `settings`

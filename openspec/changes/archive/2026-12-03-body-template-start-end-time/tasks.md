# Tasks

## 1. Body template substitution

- [x] 1.1 Add a pure `fillNoteTemplate(raw, event)` helper that globally replaces `{{date}}`, `{{title}}`, `{{startTime}}`, and `{{endTime}}` from `MeetingEvent`, and verify with unit tests covering multi-occurrence replace and empty start/end times
- [x] 1.2 Wire `fillNoteTemplate` into both `createMeetingNote` and `overrideMeetingNote` (replacing the inline date/title-only chain) and verify existing noteCreator/integration tests still pass

## 2. Docs and settings copy

- [x] 2.1 Update `settings.template.desc` in en/fr/es to list `{{startTime}}` and `{{endTime}}` alongside date/title, and verify the English string mentions all four placeholders
- [x] 2.2 Update README template/placeholder mentions to include body `{{startTime}}` / `{{endTime}}`, and verify the README no longer claims the body only supports date and title

## 3. Remaining MeetingEvent placeholders

- [x] 3.1 Extend `fillNoteTemplate` to also replace `{{organizer}}`, `{{location}}`, `{{meetingUrl}}`, `{{description}}`, and `{{attendees}}` (comma-separated; empty when none), and verify unit tests cover these substitutions and the empty-attendees case
- [x] 3.2 Update en/fr/es `settings.template.desc` and README to list the full body placeholder set, and verify the English description mentions all nine placeholders

## Workflow follow-up

- Archive the change after review / merge readiness.

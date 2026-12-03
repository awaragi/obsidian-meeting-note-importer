# ics-series-instance Specification

## Purpose
Lets the plugin resolve which occurrence of a recurring ICS series to use when importing a series master, by listing nearby instances and letting the user confirm a suggested default.

## Requirements

### Requirement: Detect recurring ICS series

When the imported ICS contains a series master with recurrence (`RRULE` or `RDATE`), the system SHALL treat the import as needing instance selection rather than using the master `DTSTART` alone for the note date.

#### Scenario: Daily series master needs selection
- **GIVEN** an ICS with one VEVENT that has `RRULE:FREQ=DAILY` and a series-start `DTSTART` in the past
- **WHEN** the ICS is resolved for import
- **THEN** the result indicates a series with one or more selectable instances (not a single ready event dated only at series start)

#### Scenario: Non-recurring ICS stays single
- **GIVEN** an ICS with one VEVENT and no `RRULE` or `RDATE`
- **WHEN** the ICS is resolved for import
- **THEN** the result is a single ready MeetingEvent with no instance picker required

### Requirement: Suggest instance closest to DTSTAMP

The system SHALL expand occurrences in a window around an anchor time and preselect the occurrence whose start is closest to that anchor. The anchor SHALL be the master `DTSTAMP` when present; otherwise the current time.

#### Scenario: Suggestion near DTSTAMP
- **GIVEN** a daily series whose master `DTSTAMP` falls on 2026-12-03 and the expansion window includes that day
- **WHEN** instances are listed for selection
- **THEN** the suggested instance is the occurrence starting on 2026-12-03 (or the closest start if that day has none)

### Requirement: Apply chosen instance onto master event

When the user confirms an instance, the system SHALL produce a MeetingEvent that keeps master identity fields (title, organizer, attendees, description, meetingUrl) and uses the chosen occurrence’s date and start/end times. When the occurrence is an exception with its own location, that location SHALL be used; otherwise the master’s location.

#### Scenario: Confirm instance updates date only
- **GIVEN** a series base event dated at series start and a chosen instance on 2026-12-03 10:00–10:30
- **WHEN** the instance is applied
- **THEN** the MeetingEvent date is 2026-12-03 with those start/end times and the original title and attendees preserved

### Requirement: Instance picker modal for series imports

When ICS resolution yields a series, the system SHALL present a modal listing the expanded instances with the suggested one preselected. Confirming SHALL continue import with the applied MeetingEvent. Cancelling SHALL abort without creating or overriding a note.

#### Scenario: User cancels picker
- **GIVEN** a recurring ICS import that opened the instance picker
- **WHEN** the user cancels the modal
- **THEN** no meeting note is created or overridden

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

### Requirement: Inline instance picker in import modal

When ICS resolution yields a series, the system SHALL present instance selection inline in the import modal’s file panel (replacing the drop-zone contents), with the suggested occurrence preselected and scrolled into view. The import modal’s tabs, override controls, and save-location chrome SHALL remain available. Confirming (Import) SHALL continue import with the applied MeetingEvent and close the import modal. Start over SHALL return the file panel to the original drop zone without closing the import modal and without creating a note.

#### Scenario: User starts over
- **GIVEN** a recurring ICS import showing the inline instance list
- **WHEN** the user chooses Start over
- **THEN** the drop zone is shown again in the file panel and no meeting note is created

#### Scenario: Manual tab still available
- **GIVEN** the inline instance list is visible
- **WHEN** the user switches to the Quick/Manual Entry tab
- **THEN** the manual form is shown and usable

#### Scenario: Drop another payload while picking
- **GIVEN** the inline instance list is visible
- **WHEN** the user drops another calendar payload onto the file panel
- **THEN** ingest runs again (a single event completes import; a new series replaces the list)

#### Scenario: User confirms instance
- **GIVEN** a recurring ICS import showing the inline instance list
- **WHEN** the user confirms Import with an instance selected
- **THEN** the meeting note is created or overridden using that instance’s date/times

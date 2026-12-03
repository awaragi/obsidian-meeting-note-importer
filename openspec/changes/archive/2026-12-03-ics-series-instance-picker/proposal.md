# Proposal

## Why

When a recurring meeting is imported from an `.ics` file, Outlook often exports the **series master** (`DTSTART` = first occurrence + `RRULE`). The plugin currently uses that master `DTSTART` for `{{date}}`, so weekly/daily standups get the series start date instead of the occurrence the user cares about. Outlook drag-and-drop is unaffected — it already supplies a single `When:` instance.

## What Changes

- Detect ICS series masters (`RRULE` / `RDATE`).
- Expand occurrences (honoring `EXDATE` and exception overrides) in a window around `DTSTAMP` (fallback: now).
- Show a modal listing those instances; preselect the occurrence closest to `DTSTAMP`.
- On confirm, create/override the note using master identity fields (title, attendees, URL, …) with the chosen instance’s date/times (and exception location when present).
- Non-recurring ICS and Outlook plain-text paths stay unchanged (no dialog).

## Capabilities

### New Capabilities

- `ics-series-instance`: Resolve which occurrence of a recurring ICS event to use when importing a series master.

### Modified Capabilities

- `ical-parser`: Series-aware ICS resolution (expansion + instance application); single-event parse behavior preserved for non-recurring files.
- `i18n`: Strings for the instance picker modal.

## Impact

- New pure module for series expansion / suggestion
- New Obsidian modal for instance selection
- `processIcsContent` wires the dialog; Outlook drag path untouched
- Unit tests with minimal recurring ICS fixtures
- Remove temporary import debug logging

# Design

## Context

`parseIcs` takes the first VEVENT’s `DTSTART`. Recurring exports (InterIIM, Corient) put the series on that VEVENT. Outlook Mac drag uses `parseOutlookText` and already names one day — confirmed out of scope. See proposal.md.

## Goals / Non-Goals

**Goals:**
- Dialog when ICS is a recurring series
- Suggest occurrence closest to `DTSTAMP` (else now)
- Keep attendees/URL/description from the master; date/time from the chosen occurrence
- Pure, unit-testable expansion/selection logic

**Non-Goals:**
- No dialog for Outlook plain-text or non-recurring ICS
- No change to `DTSTAMP` meaning as a template variable
- No full-series dump into the note

## Decisions

### 1. `resolveIcsImport` returns ready vs needs-instance

**Decision:** Add `resolveIcsImport(raw)` → `{ kind: "event", event }` or `{ kind: "series", base, instances, suggestedIndex }`. Keep `parseIcs` as “MeetingEvent from master/first VEVENT” for simple extraction / existing tests.

**Rationale:** Separates interactive series UX from field extraction.

### 2. Expansion via ical.js `Event` + `RecurExpansion`

**Decision:** Find master VEVENT (no `RECURRENCE-ID`), `new ICAL.Event(master)` so parent-linked exceptions are related, iterate `RecurExpansion` / `event.iterator()`, use `getOccurrenceDetails` for start/end and exception item.

**Rationale:** Already a dependency; handles RRULE, EXDATE, exception overrides.

### 3. Anchor = DTSTAMP, window around it

**Decision:** Anchor = master `DTSTAMP` as JS Date, else `now`. Collect occurrences in `[anchor - 14d, anchor + 28d]` (inclusive by start), cap at 60. `suggestedIndex` = min absolute distance to anchor.

**Rationale:** Matches agreed UX; keeps the list short for daily series.

### 4. Modal returns chosen instance or cancel

**Decision:** Obsidian modal with radio list; Confirm applies `applySeriesInstance(base, instance)`; cancel aborts import (no note).

### 5. Remove import debug loggers

**Decision:** Strip the temporary `[Meeting Note Importer]` drop-path logging added for validation.

## Risks / Trade-offs

- **Very long series / missing DTSTAMP** → window + cap; fallback anchor now.
- **Exception-only thin VEVENTs** → always merge onto master `base`.
- **Timezone display** → continue using existing `formatDate` / `formatTime` via `toJSDate()` local.

## Migration Plan

No settings migration. Behavior change only for recurring `.ics` imports.

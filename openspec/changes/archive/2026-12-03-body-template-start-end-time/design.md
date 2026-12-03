# Design

## Context

Body rendering uses a pure `fillNoteTemplate` helper (create + override). Note-name resolution already substitutes `{{date}}`, `{{title}}`, `{{startTime}}`, `{{endTime}}`, `{{organizer}}`. See proposal.md for motivation. Heading injection for attendees/notes remains separate and unchanged.

## Goals / Non-Goals

**Goals:**
- One shared body-template fill path used by create and override
- Expose every useful `MeetingEvent` field as a `{{placeholder}}`
- Keep substitution as plain global string replace
- Keep fill logic unit-testable without Obsidian

**Non-Goals:**
- No shared abstraction with `resolveNoteName` beyond both reading `MeetingEvent`
- No change to built-in template content
- No change to attendees/notes heading injection
- No fancy attendees formatting (markdown lists, organizer labeling) inside `{{attendees}}`

## Decisions

### 1. Pure `fillNoteTemplate(raw, event)` helper

**Decision**: All body placeholders live in `fillNoteTemplate` in `noteTemplateFiller.ts`, called from create and override.

**Rationale**: Already landed; extending the replace chain here avoids create/override drift.

### 2. Full MeetingEvent placeholder set

**Decision**: Body supports `{{date}}`, `{{title}}`, `{{startTime}}`, `{{endTime}}`, `{{organizer}}`, `{{location}}`, `{{meetingUrl}}`, `{{description}}`, `{{attendees}}`.

**Rationale**: Completes parity with fields users already have on the event. Location/URL/description matter for frontmatter even though invite notes are also injected under a heading.

**Alternative considered**: Note-name parity only (`+ organizer`). Rejected after request to add the other fields, not only organizer.

### 3. `{{attendees}}` is a comma-separated list

**Decision**: Join `event.attendees` with `", "`. Empty array → `""`. Does not include the organizer (same as the `attendees` array on `MeetingEvent`).

**Rationale**: Works in frontmatter and prose. Markdown bullet formatting stays the job of heading injection / the template author’s static structure.

### 4. Docs via i18n + README (no second variable-reference UI block)

**Decision**: Update `settings.template.desc` and README to list the full body placeholder set. Keep the existing note-name variable reference block as-is (filename vars only).

**Rationale**: A long inline description is enough for path settings; duplicating a second chrome block under Template file is noisy.

## Risks / Trade-offs

- **`{{attendees}}` vs injected attendees block** → Users can get duplication if they use both; document by listing placeholders and leaving heading injection unchanged.
- **Long/`description` with newlines in frontmatter** → User responsibility; value is substituted raw.
- **Empty placeholders** (`start: `) look sparse → Same as filename behavior; omit tokens if undesired.

## Migration Plan

No migration. Templates without new tokens are unchanged. Templates that already contain these literals as placeholders will start substituting.

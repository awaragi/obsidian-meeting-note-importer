# Spec Delta

## MODIFIED Requirements

### Requirement: CreateMeetingNote

The system SHALL creates a new markdown meeting note in the vault for the given event.

> Implementation: `t` in `src/ts/i18n.ts` · confidence: heuristic it shall sanitize the event title for use as a filename, load the configured template (or the built-in template), substitute {{date}}, {{title}}, {{startTime}}, {{endTime}}, {{organizer}}, {{location}}, {{meetingUrl}}, {{description}}, and {{attendees}} placeholders, inject the attendees list under the configured attendees heading, inject the meeting url / location / description block under the configured notes heading, ensure the target folder exists, and write the file to the vault. if a note with the same path already exists, it shall return the existing file without overwriting and display a notice to the user.

#### Scenario: SuccessfulNoteCreationWithBuiltInTemplate
<!-- openlore-test: tags=smoke (auto) -->
- **GIVEN** No note exists at the computed path and settings.templateFile is empty
- **WHEN** createMeetingNote is called
- **THEN** A new Markdown file is created using the built-in template with date and title substituted

#### Scenario: SuccessfulNoteCreationWithCustomTemplate
<!-- openlore-test: tags=smoke (auto) -->
- **GIVEN** No note exists at the computed path and settings.templateFile points to a valid vault file
- **WHEN** createMeetingNote is called
- **THEN** The custom template file is read, placeholders are substituted, and the note is created

#### Scenario: NoteAlreadyExists
- **GIVEN** A TFile already exists at the computed file path
- **WHEN** createMeetingNote is called
- **THEN** A user-facing Notice is shown and the existing TFile is returned without modification

#### Scenario: AttendeesBlockInjected
- **GIVEN** The event has an organizer and/or attendees
- **WHEN** createMeetingNote is called
- **THEN** A formatted attendee list is inserted under the heading defined by settings.attendeesHeading

#### Scenario: NotesBlockInjected
- **GIVEN** The event has a meetingUrl, location, or description
- **WHEN** createMeetingNote is called
- **THEN** Meeting URL, location, and description are inserted under the heading defined by
settings.notesHeading

#### Scenario: TargetFolderDoesNotExist
<!-- openlore-test: tags=smoke (auto) -->
- **GIVEN** The resolved target folder path does not exist in the vault
- **WHEN** createMeetingNote is called
- **THEN** The folder is created before the note file is written

#### Scenario: TitleContainsFilesystemUnsafeCharacters
<!-- openlore-test: tags=smoke (auto) -->
- **GIVEN** The event title contains characters such as / : * ? " < > | or \
- **WHEN** createMeetingNote is called
- **THEN** Those characters are replaced with hyphens in the filename, and the note is created successfully

#### Scenario: CustomTemplateFileNotFound
<!-- openlore-test: tags=smoke (auto) -->
- **GIVEN** settings.templateFile is set but does not resolve to a TFile in the vault
- **WHEN** createMeetingNote is called
- **THEN** The built-in template is used as a fallback and the note is created successfully

#### Scenario: CustomTemplateSubstitutesStartAndEndTime
- **GIVEN** No note exists at the computed path and the custom template contains `{{startTime}}` and `{{endTime}}`
- **WHEN** createMeetingNote is called with an event that has startTime `15:30` and endTime `16:00`
- **THEN** the created note content contains `15:30` and `16:00` in place of those placeholders

#### Scenario: CustomTemplateSubstitutesRemainingEventFields
- **GIVEN** No note exists at the computed path and the custom template contains `{{organizer}}`, `{{location}}`, `{{meetingUrl}}`, `{{description}}`, and `{{attendees}}`
- **WHEN** createMeetingNote is called with an event that has those fields populated
- **THEN** the created note content contains the corresponding event values in place of those placeholders

## ADDED Requirements

### Requirement: ReplaceStartTimePlaceholder

The system SHALL replace all occurrences of the literal string `{{startTime}}` in the note body template with the event's startTime string using a global replace. The value SHALL be the same `HH:mm` (local, 24-hour) string used for the note-name template; an empty string when start time is unknown.

#### Scenario: StartTimeAppearsMultipleTimes
- **GIVEN** the template contains `{{startTime}}` in frontmatter and in the body
- **WHEN** the body placeholder replace executes
- **THEN** both occurrences are replaced with the event startTime

#### Scenario: MissingStartTimeLeavesEmpty
- **GIVEN** event.startTime is an empty string and the template contains `start: {{startTime}}`
- **WHEN** the body placeholder replace executes
- **THEN** the result contains `start: ` with no leftover `{{startTime}}` token

### Requirement: ReplaceEndTimePlaceholder

The system SHALL replace all occurrences of the literal string `{{endTime}}` in the note body template with the event's endTime string using a global replace. The value SHALL be the same `HH:mm` (local, 24-hour) string used for the note-name template; an empty string when end time is unknown.

#### Scenario: EndTimeAppearsMultipleTimes
- **GIVEN** the template contains `{{endTime}}` in frontmatter and in the body
- **WHEN** the body placeholder replace executes
- **THEN** both occurrences are replaced with the event endTime

#### Scenario: MissingEndTimeLeavesEmpty
- **GIVEN** event.endTime is an empty string and the template contains `end: {{endTime}}`
- **WHEN** the body placeholder replace executes
- **THEN** the result contains `end: ` with no leftover `{{endTime}}` token

### Requirement: ReplaceOrganizerPlaceholder

The system SHALL replace all occurrences of `{{organizer}}` in the note body template with the event's organizer string (empty when absent).

#### Scenario: OrganizerSubstituted
- **GIVEN** the template contains `organizer: {{organizer}}` and event.organizer is `Alice Smith`
- **WHEN** the body placeholder replace executes
- **THEN** the result contains `organizer: Alice Smith`

### Requirement: ReplaceLocationPlaceholder

The system SHALL replace all occurrences of `{{location}}` in the note body template with the event's location string (empty when absent).

#### Scenario: LocationSubstituted
- **GIVEN** the template contains `location: {{location}}` and event.location is `Room 3B`
- **WHEN** the body placeholder replace executes
- **THEN** the result contains `location: Room 3B`

### Requirement: ReplaceMeetingUrlPlaceholder

The system SHALL replace all occurrences of `{{meetingUrl}}` in the note body template with the event's meetingUrl string (empty when absent).

#### Scenario: MeetingUrlSubstituted
- **GIVEN** the template contains `url: {{meetingUrl}}` and event.meetingUrl is `https://meet.example/abc`
- **WHEN** the body placeholder replace executes
- **THEN** the result contains `url: https://meet.example/abc`

### Requirement: ReplaceDescriptionPlaceholder

The system SHALL replace all occurrences of `{{description}}` in the note body template with the event's description string (empty when absent).

#### Scenario: DescriptionSubstituted
- **GIVEN** the template contains `{{description}}` and event.description is `Review Q2 results`
- **WHEN** the body placeholder replace executes
- **THEN** the result contains `Review Q2 results`

### Requirement: ReplaceAttendeesPlaceholder

The system SHALL replace all occurrences of `{{attendees}}` in the note body template with the event's attendees joined by `", "` (empty string when there are no attendees). The organizer SHALL NOT be included in this value.

#### Scenario: AttendeesJoined
- **GIVEN** event.attendees is `["Bob Jones", "Carol White"]` and the template contains `people: {{attendees}}`
- **WHEN** the body placeholder replace executes
- **THEN** the result contains `people: Bob Jones, Carol White`

#### Scenario: NoAttendeesLeavesEmpty
- **GIVEN** event.attendees is `[]` and the template contains `people: {{attendees}}`
- **WHEN** the body placeholder replace executes
- **THEN** the result contains `people: ` with no leftover `{{attendees}}` token

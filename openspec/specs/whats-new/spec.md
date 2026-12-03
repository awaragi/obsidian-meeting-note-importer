# whats-new Specification

## Purpose
Surfaces curated, localized release notes in a What’s New modal when the plugin version changes, using a bundled changelog and a persisted last-seen version marker.

## Requirements

### Requirement: ChangelogEntries
The system SHALL define a bundled changelog of version entries covering at least 1.1.0, 1.1.1, 1.2.0, and 1.2.1. Each entry MUST include a non-empty English description and New and Updated lists (either list MAY be empty). French and Spanish strings MAY be omitted and MUST fall back to English per field.

#### Scenario: BackfillVersionsPresent
- **WHEN** the changelog is loaded
- **THEN** entries exist for versions 1.1.0, 1.1.1, 1.2.0, and 1.2.1

#### Scenario: EnglishDescriptionRequired
- **WHEN** a changelog entry is defined
- **THEN** its English description is a non-empty string and New and Updated are string arrays

#### Scenario: LocaleFallbackToEnglish
- **GIVEN** the active locale is fr or es and an entry omits that locale for a field
- **WHEN** that entry is resolved for display
- **THEN** the English value for that field is used

### Requirement: EntriesSinceLastSeen
The system SHALL select changelog entries strictly newer than `lastSeenVersion` when it is set, ordered newest-first. When `lastSeenVersion` is unset, the system SHALL select all changelog entries, ordered newest-first.

#### Scenario: RangeAfterLastSeen
- **GIVEN** `lastSeenVersion` is 1.1.0 and the changelog includes 1.1.0 through 1.2.1
- **WHEN** entries since last seen are resolved
- **THEN** the result includes 1.1.1, 1.2.0, and 1.2.1 and excludes 1.1.0

#### Scenario: NoLastSeenShowsAll
- **GIVEN** `lastSeenVersion` is unset
- **WHEN** entries since last seen are resolved
- **THEN** every changelog entry is included, newest first

#### Scenario: SameVersionYieldsEmpty
- **GIVEN** `lastSeenVersion` equals the current plugin version and no newer changelog entries exist
- **WHEN** entries since last seen are resolved
- **THEN** the result is empty

### Requirement: ShowWhatsNewModalOnLoad
After settings load during plugin start, the system SHALL open the What’s New modal when the selected entry list is non-empty. The system MUST NOT open the modal when the list is empty.

#### Scenario: OpensWhenUpdatesExist
- **GIVEN** selected entries since last seen are non-empty
- **WHEN** the plugin finishes loading
- **THEN** the What’s New modal opens

#### Scenario: SkipsWhenNothingToShow
- **GIVEN** selected entries since last seen are empty
- **WHEN** the plugin finishes loading
- **THEN** the What’s New modal does not open

### Requirement: WhatsNewModalContent
The What’s New modal SHALL list each selected version with description prose (no Description heading). New and Updated section headings MUST appear only when their respective lists are non-empty. The dismiss control MUST remain visible outside the scrolling notes list. Modal chrome MUST use i18n keys for the supported locales.

#### Scenario: VersionSectionsRendered
- **GIVEN** the modal opens with one or more entries that have both New and Updated items
- **WHEN** the modal content is shown
- **THEN** each entry shows its version identifier, description text (without a Description heading), a New heading, and an Updated heading

#### Scenario: EmptyListsHideHeadings
- **GIVEN** an entry has an empty New list and a non-empty Updated list
- **WHEN** that entry is rendered
- **THEN** the Updated heading is visible and the New heading is not

#### Scenario: DismissControlPinned
- **GIVEN** the What’s New modal is open with enough entries to scroll
- **WHEN** the notes list is scrolled
- **THEN** the Do not show again control remains visible outside the scrolling list

### Requirement: OpenWhatsNewFromSettings
The settings tab SHALL provide a button that opens the What’s New modal with all bundled changelog entries, regardless of `lastSeenVersion`.

#### Scenario: SettingsButtonOpensFullHistory
- **GIVEN** `lastSeenVersion` equals the current plugin version
- **WHEN** the user activates the settings What’s New button
- **THEN** the What’s New modal opens listing every bundled changelog entry, newest first

### Requirement: DismissSemantics
Choosing **Do not show again** MUST persist `lastSeenVersion` to the current plugin version and close the modal. Dismissing via the modal close control (X) MUST leave `lastSeenVersion` unchanged so the modal can appear again on the next load while updates remain unseen.

#### Scenario: DoNotShowAgainPersists
- **GIVEN** the What’s New modal is open for current version 1.2.1
- **WHEN** the user activates Do not show again
- **THEN** `lastSeenVersion` is saved as 1.2.1 and the modal closes

#### Scenario: CloseWithoutPersisting
- **GIVEN** the What’s New modal is open and `lastSeenVersion` is unset or older than current
- **WHEN** the user closes the modal with X
- **THEN** `lastSeenVersion` is unchanged and a subsequent load with the same versions opens the modal again

### Requirement: ReleaseChangelogGate
The system MUST provide a standalone changelog check script (invoked via npm the same way as lint) that fails when the bundled changelog has no entry whose version equals the current package version, or when that entry’s English description is empty. The release publish step MUST run that same check and MUST NOT tag when it fails.

#### Scenario: StandaloneCheckFailsWhenEntryMissing
- **GIVEN** package version is 1.3.0 and the changelog has no 1.3.0 entry
- **WHEN** the standalone changelog check is run
- **THEN** it exits with a non-zero status

#### Scenario: StandaloneCheckPassesWhenEntryValid
- **GIVEN** package version is 1.2.1 and the changelog includes a 1.2.1 entry with a non-empty English description
- **WHEN** the standalone changelog check is run
- **THEN** it exits successfully

#### Scenario: PublishRunsStandaloneCheck
- **GIVEN** the standalone changelog check would fail
- **WHEN** the release publish script runs
- **THEN** it exits with a non-zero status before creating or pushing a tag

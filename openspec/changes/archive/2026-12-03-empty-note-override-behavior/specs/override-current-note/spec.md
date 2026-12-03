## MODIFIED Requirements

### Requirement: OverrideToggleVisibility
The import modal SHALL display an "Override current note" toggle if and only if `app.workspace.getActiveFile()` returns a non-null value at the time `onOpen()` is called. Unless empty-note seeding applies (see EmptyNoteOverrideSeeding), the toggle SHALL default to OFF on every modal open.

#### Scenario: ActiveFileExists
- **WHEN** the import modal opens and the workspace has an active file whose body is not empty (or `emptyNoteOverrideBehavior` is `none`)
- **THEN** the "Override current note" toggle is rendered and defaults to OFF

#### Scenario: NoActiveFile
- **WHEN** the import modal opens and no file is active in the workspace
- **THEN** the "Override current note" toggle is not rendered

## ADDED Requirements

### Requirement: EmptyNoteOverrideSeeding
When the import modal opens with an active file, the system SHALL determine whether the active file body is empty after trimming leading/trailing whitespace. If the body is empty, the system SHALL seed the override and rename toggles according to `settings.emptyNoteOverrideBehavior`:
- `none`: override OFF, rename OFF (same as non-empty)
- `override`: override ON; rename initialised to `settings.overrideRenameDefault`
- `override-and-rename`: override ON and rename ON

If the body is not empty, no empty-note seeding applies (override OFF). If reading the file fails, the system SHALL treat the note as non-empty (no seeding). After seeding, the user MAY still change either toggle manually. When the user later turns override OFF then ON again in the same modal session, rename SHALL re-initialise from `settings.overrideRenameDefault` (existing RenameToggleVisibility behaviour), not from `override-and-rename`.

#### Scenario: BehaviorNoneLeavesOverrideOff
- **WHEN** the modal opens on an empty active note and `emptyNoteOverrideBehavior` is `none`
- **THEN** the override toggle is OFF

#### Scenario: BehaviorOverrideSeedsOverrideOnly
- **WHEN** the modal opens on an empty active note, `emptyNoteOverrideBehavior` is `override`, and `overrideRenameDefault` is `false`
- **THEN** the override toggle is ON, the rename toggle is visible and OFF, and the override label shows the content-replacement variant

#### Scenario: BehaviorOverrideRespectsRenameDefault
- **WHEN** the modal opens on an empty active note, `emptyNoteOverrideBehavior` is `override`, and `overrideRenameDefault` is `true`
- **THEN** the override toggle is ON, the rename toggle is visible and ON, and the override label shows the rename variant

#### Scenario: BehaviorOverrideAndRenameSeedsBoth
- **WHEN** the modal opens on an empty active note, `emptyNoteOverrideBehavior` is `override-and-rename`, and `overrideRenameDefault` is `false`
- **THEN** the override toggle is ON and the rename toggle is visible and ON (rename forced ON for this seed)

#### Scenario: NonEmptyIgnoresBehavior
- **WHEN** the modal opens on a non-empty active note and `emptyNoteOverrideBehavior` is `override-and-rename`
- **THEN** the override toggle is OFF

#### Scenario: WhitespaceOnlyCountsAsEmpty
- **WHEN** the active file body consists only of whitespace and `emptyNoteOverrideBehavior` is `override`
- **THEN** empty-note seeding applies as for an empty body

#### Scenario: ReadFailureDoesNotSeed
- **WHEN** reading the active file fails and `emptyNoteOverrideBehavior` is `override`
- **THEN** the override toggle remains OFF

#### Scenario: ManualReenableUsesRenameDefault
- **WHEN** the modal opened with `override-and-rename` seeding (override and rename ON), the user turns override OFF, then turns override ON again, and `overrideRenameDefault` is `false`
- **THEN** rename initialises to OFF

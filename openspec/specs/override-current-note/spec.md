# Override-current-note Specification

## Purpose

Provides the "Override current note" feature in the import modal: when a file is active at modal
open time, the user can toggle override mode to write freshly generated meeting-note content into
the active file instead of creating a new one. A secondary rename toggle allows the active file to
be renamed to the computed note name in the same operation.

## Requirements

> `src/ts/main.ts`

### Requirement: OverrideToggleVisibility
The import modal SHALL display an "Override current note" toggle if and only if a file is active in the workspace when the modal is opened and the modal was not opened from a folder context menu item. Unless empty-note seeding applies (see EmptyNoteOverrideSeeding), the toggle SHALL default to OFF on every modal open. The toggle SHALL be visible with its seeded value as soon as the modal is displayed, not after a delay.

#### Scenario: ActiveFileExists
- **WHEN** the import modal opens and the workspace has an active file whose body is not empty (or `emptyNoteOverrideBehavior` is `none`)
- **THEN** the "Override current note" toggle is rendered and defaults to OFF

#### Scenario: NoActiveFile
- **WHEN** the import modal opens and no file is active in the workspace
- **THEN** the "Override current note" toggle is not rendered

#### Scenario: OpenedFromFolderMenu
- **WHEN** the import modal is opened from a folder context menu item while a file is active
- **THEN** the "Override current note" toggle is not rendered

#### Scenario: ToggleRenderedWithModal
- **WHEN** the import modal is displayed with an active file
- **THEN** the toggles and the save-location line are present in the first rendered frame of the modal, with their seeded values

### Requirement: OverrideToggleSaveTo
When the "Override current note" toggle is OFF, the modal SHALL show the "Save to: <folder>" indicator. When the toggle is ON, that indicator SHALL be replaced with a context-sensitive label whose text depends on the rename toggle state:
- Override ON, rename OFF: "Replacing content of / <activeFile.basename>.md"
- Override ON, rename ON: "Replacing note / <activeFile.basename>.md"

The label text SHALL update live as the rename toggle is flipped while override is ON. When override is turned back OFF, the label SHALL reset to the "Replacing content of" variant so it is consistent on the next enable.

#### Scenario: ToggleOffShowsSaveTo
- **WHEN** the override toggle is OFF
- **THEN** the "Save to: <folder>" label is visible and the override label is hidden

#### Scenario: ToggleOnShowsContentLabel
- **WHEN** the override toggle is turned ON with the rename toggle OFF
- **THEN** the "Save to:" label is hidden and "Replacing content of / <filename>.md" is shown

#### Scenario: RenameOnUpdatesLabelToReplaceNote
- **WHEN** the override toggle is ON and the rename toggle is turned ON
- **THEN** the label text changes from "Replacing content of" to "Replacing note"

#### Scenario: RenameOffRevertsLabelToContentVariant
- **WHEN** both toggles are ON and the rename toggle is turned OFF
- **THEN** the label text reverts to "Replacing content of"

#### Scenario: OverrideOffResetsLabel
- **WHEN** the override toggle is turned OFF while the rename toggle was ON
- **THEN** the override label is hidden and the internal text resets to "Replacing content of" for the next enable

### Requirement: RenameToggleVisibility
The modal SHALL display a secondary "Also rename the note accordingly" toggle if and only if the "Override current note" toggle is ON. When the override toggle is turned ON, the rename toggle SHALL initialise to the value of `settings.overrideRenameDefault` (rather than always OFF). When the override toggle is turned OFF, the rename toggle SHALL reset to OFF regardless of the setting. The override label SHALL reflect the seeded rename value immediately — if `overrideRenameDefault` is true the label displays "Replacing note" as soon as override is enabled.

#### Scenario: RenameToggleAppearsWithOverride_DefaultFalse
- **WHEN** the "Override current note" toggle is turned ON and `overrideRenameDefault` is `false`
- **THEN** the rename toggle becomes visible and is initialised to OFF

#### Scenario: RenameToggleAppearsWithOverride_DefaultTrue
- **WHEN** the "Override current note" toggle is turned ON and `overrideRenameDefault` is `true`
- **THEN** the rename toggle becomes visible and is initialised to ON, and the override label shows "Replacing note"

#### Scenario: RenameToggleHiddenWithoutOverride
- **WHEN** the "Override current note" toggle is OFF
- **THEN** the "Also rename the note accordingly" toggle is not visible

#### Scenario: RenameToggleResetsOnOverrideOff
- **WHEN** the override toggle is turned OFF while the rename toggle was ON (regardless of `overrideRenameDefault`)
- **THEN** the rename toggle is reset to OFF

### Requirement: OverrideOptionsPassedToCallback
When the user drops or picks a file, or submits the quick-entry form, the modal SHALL close and pass an explicit action describing the result: either "create a new note in the resolved folder" or "override the active file, with or without rename".

#### Scenario: OverrideOffCallbackOptions
- **WHEN** a file is dropped with the override toggle OFF
- **THEN** the callback receives a create action targeting the folder shown on the save-location line

#### Scenario: OverrideOnNoRenameCallbackOptions
- **WHEN** a file is dropped with the override toggle ON and rename toggle OFF
- **THEN** the callback receives an override action for the active file with rename off

#### Scenario: OverrideOnWithRenameCallbackOptions
- **WHEN** a file is dropped with both toggles ON
- **THEN** the callback receives an override action for the active file with rename on

### Requirement: EmptyNoteOverrideSeeding
When the import modal is opened with an active file (and not from a folder context menu item), the system SHALL determine, before the modal is displayed, whether the active file body is empty after trimming leading/trailing whitespace. If the body is empty, the system SHALL seed the override and rename toggles according to `settings.emptyNoteOverrideBehavior`:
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

#### Scenario: NoSeedingFromFolderMenu
- **WHEN** the modal is opened from a folder context menu item while the active note is empty and `emptyNoteOverrideBehavior` is `override`
- **THEN** no seeding applies and the override toggle is not shown

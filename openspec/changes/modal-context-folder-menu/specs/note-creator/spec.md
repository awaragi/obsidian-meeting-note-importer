# Spec Delta

## MODIFIED Requirements

### Requirement: ResolveTargetFolder

The system SHALL determines the vault folder path where a new meeting note shall be saved.

> Implementation: `resolveTargetFolder` in `src/ts/noteCreator.ts` · confidence: llm when an explicit folder is provided (for example from the folder context menu), it shall return that folder; otherwise, when the 'useactivefolder' setting is enabled, it shall return the folder of the currently active file; otherwise it shall return the folder path from settings.

#### Scenario: ExplicitFolderTakesPrecedence
- **GIVEN** an explicit folder `Projects/Acme` is provided, settings.useActiveFolder is true, and a file is open in `Daily`
- **WHEN** resolveTargetFolder is called
- **THEN** `Projects/Acme` is returned

#### Scenario: ExplicitVaultRoot
- **GIVEN** the explicit folder provided is the vault root
- **WHEN** resolveTargetFolder is called
- **THEN** An empty string is returned, indicating the vault root

#### Scenario: ActiveFolderModeWithOpenFile
- **GIVEN** settings.useActiveFolder is true and a file is currently open in the workspace
- **WHEN** resolveTargetFolder is called
- **THEN** The parent folder path of the active file is returned

#### Scenario: ActiveFolderModeWithNoOpenFile
- **GIVEN** settings.useActiveFolder is true but no file is active in the workspace
- **WHEN** resolveTargetFolder is called
- **THEN** The configured settings.notesFolder is returned as fallback

#### Scenario: ActiveFolderModeWithFileAtVaultRoot
- **GIVEN** settings.useActiveFolder is true and the active file's parent path is '/'
- **WHEN** resolveTargetFolder is called
- **THEN** An empty string is returned, indicating the vault root

#### Scenario: FixedFolderMode
- **GIVEN** settings.useActiveFolder is false
- **WHEN** resolveTargetFolder is called
- **THEN** settings.notesFolder is returned regardless of the active file

## ADDED Requirements

### Requirement: CreateInDisplayedFolder
When a note is created from the import modal, the system SHALL create it in the folder that was resolved when the modal opened and shown on its save-location line, without resolving the folder again at creation time.

#### Scenario: DisplayedFolderIsUsed
- **GIVEN** the modal opened showing "Save to" `Meetings`
- **WHEN** the user creates a note from that modal
- **THEN** the note is created in `Meetings`

#### Scenario: NoModalCallerResolvesDefault
- **WHEN** a meeting note is created programmatically without the import modal
- **THEN** the target folder is resolved at that time using the same precedence rules, with no explicit folder

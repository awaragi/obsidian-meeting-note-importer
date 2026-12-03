# Folder-context-menu Specification

## Purpose

Lets users create a meeting note directly in a chosen vault folder by right-clicking that folder in the file explorer, without needing a note open in that folder.

## Requirements

### Requirement: FolderMenuItem
When the user opens the context menu of a folder in the file explorer and `showFolderMenu` is true, the system SHALL add one item, "New/Import meeting note", which opens the import modal on the file tab, the same tab the ribbon icon opens. The item SHALL NOT be added to the context menu of files.

#### Scenario: FolderShowsItem
- **GIVEN** `showFolderMenu` is true
- **WHEN** the user right-clicks a folder in the file explorer
- **THEN** the context menu contains "New/Import meeting note"

#### Scenario: FileDoesNotShowItem
- **WHEN** the user right-clicks a file in the file explorer
- **THEN** the "New/Import meeting note" item is not shown

#### Scenario: ItemOpensFileTab
- **WHEN** the user selects "New/Import meeting note" on a folder
- **THEN** the import modal opens with the file tab active

### Requirement: FolderMenuVisibilitySetting
The folder menu item SHALL be shown only when `showFolderMenu` is true. A change to the setting SHALL apply to the next context menu opened, without reloading Obsidian.

#### Scenario: HiddenWhenSettingOff
- **GIVEN** `showFolderMenu` is false
- **WHEN** the user right-clicks a folder in the file explorer
- **THEN** the "New/Import meeting note" item is not shown

#### Scenario: ToggleAppliesImmediately
- **GIVEN** `showFolderMenu` is true
- **WHEN** the user turns the setting off and then right-clicks a folder, without reloading Obsidian
- **THEN** the "New/Import meeting note" item is not shown

### Requirement: FolderMenuTargetsClickedFolder
When the import modal is opened from the folder menu item, the note SHALL be created in the clicked folder, regardless of `useActiveFolder`, the active file, or `notesFolder`. The vault root folder SHALL resolve to the vault root.

#### Scenario: CreatesInClickedFolder
- **GIVEN** `useActiveFolder` is true and the active file is in `Daily`
- **WHEN** the user opens the modal from the `Projects/Acme` folder menu and creates a note
- **THEN** the note is created in `Projects/Acme`

#### Scenario: NoActiveFile
- **GIVEN** no file is open and `notesFolder` is `Meetings`
- **WHEN** the user opens the modal from the `Projects/Acme` folder menu and creates a note
- **THEN** the note is created in `Projects/Acme`

#### Scenario: QuickEntryAlsoTargetsFolder
- **WHEN** the user opens the modal from the `Projects/Acme` folder menu, switches to the quick-entry tab, and creates a note
- **THEN** the note is created in `Projects/Acme`

#### Scenario: VaultRootFolder
- **WHEN** the user opens the modal from the vault root folder's menu and creates a note
- **THEN** the note is created at the vault root

### Requirement: FolderMenuSaveLocationLabel
When the modal is opened from the folder menu item, the save-location line SHALL use the "Save to selected folder" label followed by the clicked folder path (or the localised vault-root text for the root folder).

#### Scenario: ShowsSelectedFolderLabel
- **WHEN** the modal is opened from the `Projects/Acme` folder menu
- **THEN** the save-location line reads "Save to selected folder" with value `Projects/Acme`

### Requirement: FolderMenuAlwaysCreates
When the modal is opened from the folder menu item, the system SHALL NOT show the override or rename toggles and SHALL NOT apply empty-note seeding; the result SHALL always be a new note in the clicked folder.

#### Scenario: NoOverrideTogglesFromFolder
- **GIVEN** a file is open in the workspace
- **WHEN** the modal is opened from the folder menu item
- **THEN** neither the "Override current note" nor the rename toggle is shown

#### Scenario: EmptyActiveNoteNotOverwritten
- **GIVEN** the active note is empty and `emptyNoteOverrideBehavior` is `override-and-rename`
- **WHEN** the modal is opened from the folder menu item and the user creates a note
- **THEN** a new note is created in the clicked folder and the active note is unchanged

### Requirement: NotebookNavigatorFolderMenu
When the Notebook Navigator plugin is available and exposes `api.menus.registerFolderMenu`, the system SHALL register the same "New/Import meeting note" folder action there. Registration SHALL be a soft dependency: if Notebook Navigator is absent or its menus API is missing, the plugin SHALL continue normally. The item SHALL respect `showFolderMenu` and open the import modal targeting the clicked folder, the same as the built-in file explorer item.

#### Scenario: RegistersWhenApiPresent
- **GIVEN** Notebook Navigator is loaded with `registerFolderMenu` available and `showFolderMenu` is true
- **WHEN** the user right-clicks a folder in Notebook Navigator
- **THEN** the context menu contains "New/Import meeting note" and selecting it opens the import modal for that folder

#### Scenario: AbsentPluginIsIgnored
- **GIVEN** Notebook Navigator is not installed
- **WHEN** the plugin loads
- **THEN** no error is thrown and the built-in file explorer folder menu still works

#### Scenario: SettingAppliesToNotebookNavigator
- **GIVEN** Notebook Navigator folder menu registration succeeded and `showFolderMenu` is false
- **WHEN** the user right-clicks a folder in Notebook Navigator
- **THEN** the "New/Import meeting note" item is not shown

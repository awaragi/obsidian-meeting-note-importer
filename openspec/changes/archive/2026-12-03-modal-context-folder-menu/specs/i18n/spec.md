# Spec Delta

## ADDED Requirements

### Requirement: FolderContextMenuStrings
The system SHALL add the following keys to all three locale files (en.json, fr.json, es.json):

| Key | EN value |
|-----|----------|
| `menu.folder_import` | `New/Import meeting note` |
| `modal.save_to_selected` | `Save to selected folder` |
| `settings.show_folder_menu.name` | `Show folder menu item` |
| `settings.show_folder_menu.desc` | `Add "New/Import meeting note" to the right-click menu of folders in the file explorer and in Notebook Navigator when that plugin is installed.` |

#### Scenario: FolderMenuKeysPresent
- **WHEN** any supported locale file is loaded
- **THEN** `menu.folder_import`, `modal.save_to_selected`, `settings.show_folder_menu.name`, and `settings.show_folder_menu.desc` each resolve to a non-empty string

#### Scenario: EnglishFolderMenuLabels
- **WHEN** the active locale is English
- **THEN** `menu.folder_import` is `New/Import meeting note`, `modal.save_to_selected` is `Save to selected folder`, and `settings.show_folder_menu.name` is `Show folder menu item`

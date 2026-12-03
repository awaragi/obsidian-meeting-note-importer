# Spec Delta

## ADDED Requirements

### Requirement: ShowFolderMenuSetting
The system SHALL add a `showFolderMenu` boolean field to `IcalMeetingNotesSettings` with a default value of `true`. The settings UI SHALL render a toggle for this field with localised name and description, immediately after the "Show ribbon icon" toggle. The value SHALL be persisted when changed.

#### Scenario: DefaultIsTrue
- **WHEN** no stored value exists for `showFolderMenu` (first install or missing key)
- **THEN** the field resolves to `true` via `DEFAULT_SETTINGS` merge

#### Scenario: PersistsSelection
- **WHEN** the user turns the "Show folder menu item" toggle off and settings are saved
- **THEN** `showFolderMenu` is `false` on the next plugin load

#### Scenario: ToggleRenderedAfterRibbonToggle
- **WHEN** the settings tab is displayed
- **THEN** a toggle labelled with i18n key `settings.show_folder_menu.name`, with description `settings.show_folder_menu.desc`, is rendered immediately after the `settings.show_ribbon.name` toggle

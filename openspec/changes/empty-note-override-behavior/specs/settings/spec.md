## ADDED Requirements

### Requirement: EmptyNoteOverrideBehaviorSetting
The system SHALL include an `emptyNoteOverrideBehavior` field on `IcalMeetingNotesSettings` with type `"none" | "override" | "override-and-rename"` and default value `"none"`. The settings UI SHALL render a dropdown for this field with localised name, description, and one option label per value. The setting controls how the import modal seeds override/rename when the active note body is empty (see override-current-note EmptyNoteOverrideSeeding). It does not change behaviour for non-empty notes or for manually enabling override on a non-empty note.

#### Scenario: DefaultIsNone
- **WHEN** no stored value exists for `emptyNoteOverrideBehavior` (first install or missing key)
- **THEN** `emptyNoteOverrideBehavior` is `"none"` after settings load

#### Scenario: PersistsSelection
- **WHEN** the user selects `override-and-rename` in the settings dropdown and settings are saved
- **THEN** `emptyNoteOverrideBehavior` is `"override-and-rename"` on the next plugin load

#### Scenario: DropdownRendered
- **WHEN** the settings tab is displayed
- **THEN** a dropdown labelled with the i18n key `settings.empty_note_override.name` is visible, with description `settings.empty_note_override.desc`, and options for `none`, `override`, and `override-and-rename` using the corresponding i18n option keys

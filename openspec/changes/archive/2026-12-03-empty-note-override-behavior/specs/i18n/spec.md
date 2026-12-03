## ADDED Requirements

### Requirement: EmptyNoteOverrideBehaviorStrings
The system SHALL add the following keys to all three locale files (en.json, fr.json, es.json):

| Key | EN value |
|-----|----------|
| `settings.empty_note_override.name` | `When active note is empty` |
| `settings.empty_note_override.desc` | `How the import modal should pre-set override options when the currently open note has no content` |
| `settings.empty_note_override.option_none` | `Do nothing` |
| `settings.empty_note_override.option_override` | `Pre-enable override` |
| `settings.empty_note_override.option_override_and_rename` | `Pre-enable override and rename` |

#### Scenario: EmptyNoteOverrideKeysPresent
- **WHEN** any supported locale file is loaded
- **THEN** all five `settings.empty_note_override.*` keys resolve to non-empty strings

#### Scenario: EnglishOptionLabels
- **WHEN** the active locale is English
- **THEN** `settings.empty_note_override.option_none` is `Do nothing`, `option_override` is `Pre-enable override`, and `option_override_and_rename` is `Pre-enable override and rename`

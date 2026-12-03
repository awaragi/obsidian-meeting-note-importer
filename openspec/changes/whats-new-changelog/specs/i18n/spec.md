# Spec Delta

## ADDED Requirements

### Requirement: WhatsNewModalStrings
The system SHALL add the following keys to all three locale files (en.json, fr.json, es.json). Keys SHALL follow the existing dot-notation naming convention.

| Key | EN value |
|-----|----------|
| `whats_new.title` | `{{name}} — What's New` |
| `whats_new.section_new` | `New` |
| `whats_new.section_updated` | `Updated` |
| `whats_new.do_not_show_again` | `Do not show again` |
| `settings.whats_new.name` | `What's New` |
| `settings.whats_new.desc` | `Review release notes for this plugin` |
| `settings.whats_new.button` | `Show` |

#### Scenario: WhatsNewKeysDefinedInEnglish
- **WHEN** the plugin loads with the EN locale
- **THEN** each `whats_new.*` key resolves to a non-empty string

#### Scenario: WhatsNewKeysDefinedInAllLocales
- **WHEN** the plugin loads with locale set to fr or es
- **THEN** each `whats_new.*` key resolves to a non-empty string

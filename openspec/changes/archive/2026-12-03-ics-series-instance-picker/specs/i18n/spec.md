# Spec Delta

## ADDED Requirements

### Requirement: Instance picker strings are localized

The system SHALL provide i18n keys for the series instance picker title, hint, confirm, and cancel actions in English, French, and Spanish.

#### Scenario: English picker title exists
- **WHEN** the locale is English
- **THEN** the instance picker title string resolves to a non-empty localized value

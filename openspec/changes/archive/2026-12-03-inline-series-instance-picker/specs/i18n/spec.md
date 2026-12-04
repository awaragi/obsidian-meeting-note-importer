# Spec Delta

## REMOVED Requirements

### Requirement: Instance picker strings are localized
**Reason:** Wording updated for inline picker (Restore instead of Cancel; no separate title key).
**Migration:** Use hint / confirm / restore keys under `modal.instance_select.*`.

## ADDED Requirements

### Requirement: Inline instance picker strings are localized

The system SHALL provide i18n keys for the inline series instance picker hint, Import confirm, and Restore action in English, French, and Spanish.

#### Scenario: English restore label exists
- **WHEN** the locale is English
- **THEN** the instance picker restore string resolves to a non-empty localized value

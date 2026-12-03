# Spec Delta

## ADDED Requirements

### Requirement: Template file setting documents body placeholders

The settings UI template-file description SHALL document that the note body template supports `{{date}}`, `{{title}}`, `{{startTime}}`, `{{endTime}}`, `{{organizer}}`, `{{location}}`, `{{meetingUrl}}`, `{{description}}`, and `{{attendees}}` placeholders.

#### Scenario: TemplateSettingDescListsBodyPlaceholders
- **WHEN** the user views the Template file setting
- **THEN** the description text mentions `{{startTime}}`, `{{endTime}}`, `{{organizer}}`, `{{location}}`, `{{meetingUrl}}`, `{{description}}`, and `{{attendees}}` in addition to `{{date}}` and `{{title}}`

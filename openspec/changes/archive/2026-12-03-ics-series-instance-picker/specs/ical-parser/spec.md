# Spec Delta

## ADDED Requirements

### Requirement: Resolve ICS import with series awareness

The system SHALL provide a resolve function that parses an ICS string and returns either a ready MeetingEvent (non-recurring) or a series selection payload (base MeetingEvent, instance list, suggested index).

#### Scenario: Empty ICS still errors
- **GIVEN** an empty ICS string
- **WHEN** resolve is called
- **THEN** it throws the same empty-file error as parseIcs

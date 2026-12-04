# Spec Delta

## REMOVED Requirements

### Requirement: Instance picker modal for series imports
**Reason:** Replaced by inline picker in the import modal file panel (no second popup).
**Migration:** Use the inline instance list with Restore / Import in the import window.

## ADDED Requirements

### Requirement: Inline instance picker in import modal

When ICS resolution yields a series, the system SHALL present instance selection inline in the import modal’s file panel (replacing the drop-zone contents), with the suggested occurrence preselected and scrolled into view. The import modal’s tabs, override controls, and save-location chrome SHALL remain available. Confirming (Import) SHALL continue import with the applied MeetingEvent and close the import modal. Restore SHALL return the file panel to the original drop zone without closing the import modal and without creating a note.

#### Scenario: User restores drop zone
- **GIVEN** a recurring ICS import showing the inline instance list
- **WHEN** the user chooses Restore
- **THEN** the drop zone is shown again in the file panel and no meeting note is created

#### Scenario: Manual tab still available
- **GIVEN** the inline instance list is visible
- **WHEN** the user switches to the Quick/Manual Entry tab
- **THEN** the manual form is shown and usable

#### Scenario: Drop another payload while picking
- **GIVEN** the inline instance list is visible
- **WHEN** the user drops another calendar payload onto the file panel
- **THEN** ingest runs again (a single event completes import; a new series replaces the list)

#### Scenario: User confirms instance
- **GIVEN** a recurring ICS import showing the inline instance list
- **WHEN** the user confirms Import with an instance selected
- **THEN** the meeting note is created or overridden using that instance’s date/times

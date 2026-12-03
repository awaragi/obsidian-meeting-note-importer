# Spec Delta

## ADDED Requirements

### Requirement: LastSeenVersionPersistence
The system SHALL persist an optional `lastSeenVersion` string in the plugin data store alongside settings fields. The field MUST NOT appear in the settings UI. Loading plugin data MUST preserve a stored `lastSeenVersion` when present and leave it unset when absent.

#### Scenario: LastSeenVersionRoundTrip
- **GIVEN** `lastSeenVersion` was saved as `1.2.0`
- **WHEN** plugin data is loaded on a subsequent start
- **THEN** `lastSeenVersion` is `1.2.0`

#### Scenario: AbsentLastSeenVersionOnFirstInstall
- **GIVEN** no previously saved plugin data exists
- **WHEN** plugin data is loaded
- **THEN** `lastSeenVersion` is unset

#### Scenario: NotShownInSettingsTab
- **WHEN** the settings tab is rendered
- **THEN** no control is shown for editing `lastSeenVersion` itself

### Requirement: WhatsNewSettingsButton
The settings UI SHALL render a button (with localised name and description) that opens the What’s New modal. The button MUST NOT change `lastSeenVersion` by itself; only modal dismiss actions may persist it.

#### Scenario: ButtonVisibleInSettings
- **WHEN** the settings tab is rendered
- **THEN** a What’s New button is visible with localised label text

#### Scenario: ButtonOpensModal
- **WHEN** the user clicks the What’s New settings button
- **THEN** the What’s New modal opens

## MODIFIED Requirements

### Requirement: LoadPlugin

The system SHALL load persisted settings (including optional `lastSeenVersion`), register the settings tab, conditionally add the ribbon icon when enabled, register import commands, and open the What’s New modal when there are unseen changelog entries for the current plugin version.

#### Scenario: PluginInitialisesSuccessfully
<!-- openlore-test: tags=smoke (auto) -->
- **GIVEN** The plugin is enabled in Obsidian
- **WHEN** onload is called
- **THEN** Settings are loaded, the ribbon icon is visible when enabled, import commands are registered, and What’s New is shown only when unseen changelog entries exist

# Proposal

## Why

The recurring-ICS instance chooser currently opens as a second popup after the import modal closes, which drops override/rename context and feels disconnected. Users want instance selection inside the existing import modal’s drop area so chrome (tabs, override, save location) stays put.

## What Changes

- Keep the import modal open when a recurring `.ics` needs instance selection; replace the drop-zone contents with the instance list (suggested row scrolled into view).
- **Restore** returns the original drop zone (replacing Cancel-as-dismiss).
- Manual tab remains available and switchable while picking.
- Dropping/picking another `.ics` or Outlook event while the list is showing restarts ingest (new single event completes import; new series replaces the list).
- Remove the standalone instance-select popup modal.
- Non-recurring ICS and Outlook plain-text still complete import and close the modal as today.

## Capabilities

### New Capabilities

- (none)

### Modified Capabilities

- `ics-series-instance`: Instance selection UX is inline in the import modal file panel, not a separate modal; Restore resets the drop zone; further drops re-ingest.
- `i18n`: Restore labeling for the inline picker action.

## Impact

- `IcsDropModal` / drop ingest wiring in `main.ts`
- Delete or stop using `instanceSelectModal.ts`
- Possibly a small shared drop-ingest helper
- CSS for picker-inside-drop-zone
- i18n string updates

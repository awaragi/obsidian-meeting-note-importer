# Design

## Context

See proposal. Series resolution (`resolveIcsImport` / `applySeriesInstance`) stays as-is; only presentation and modal lifecycle change.

## Goals / Non-Goals

**Goals:**
- One modal for import + series pick
- Drop zone ↔ instance list swap in the file panel host
- Manual tab always available
- Re-drop replaces / restarts flow
- Restore rebuilds drop zone without closing the modal

**Non-Goals:**
- No change to expansion/DTSTAMP suggestion logic
- No change to manual-entry create path beyond leaving the tab usable

## Decisions

### 1. Modal stays open until import completes or user dismisses the window

**Decision:** File drop / file picker no longer call `close()` before parse. Close only after a ready MeetingEvent is handed to `processEvent`, or when the user closes the modal (X).

### 2. File panel host with two render modes

**Decision:** `buildFilePanel` creates a stable host; `showDropZone()` and `showInstancePicker(series)` empty and refill it. Instance list still accepts dragover/drop (and optional click-to-browse) so another payload can restart ingest.

### 3. Shared ingest helper

**Decision:** Extract DataTransfer / File → `{ ics | outlook }` parsing used by the modal so drop-while-picking and initial drop share one path. Final `processEvent` remains on the plugin via callback.

### 4. Remove standalone `InstanceSelectModal`

**Decision:** Delete the popup module; inline UI owns selection state and Import/Restore buttons.

### 5. Manual tab

**Decision:** Leave tab switching enabled during picker mode. Creating from Manual still closes and creates as today (independent of pending series). Pending series is abandoned if the modal closes or manual create succeeds.

## Risks / Trade-offs

- **Drop on list vs selecting a row** → drop hits the host/zone; row clicks still select radios. Use the same zone wrapper for drop targets in both modes.
- **Action timing** → call `buildAction()` on Import (and on immediate single-event complete), not on first drop, so override toggles stay live.

## Migration Plan

None. Behavior/UX only.

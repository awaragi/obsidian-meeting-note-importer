# Tasks

## 1. Remove temporary debug logging

- [x] 1.1 Revert import-path debug helpers and console logging from `main.ts`, and verify drop handling compiles without those symbols

## 2. Series resolution (pure)

- [x] 2.1 Add ical.js typings needed for Event / RecurExpansion / getAllSubcomponents, and verify typecheck passes for new usage
- [x] 2.2 Implement `resolveIcsImport` + `applySeriesInstance` (expand around DTSTAMP, suggest closest, merge onto master), and verify unit tests cover non-recurring, daily series suggestion, and apply merge
- [x] 2.3 Honor EXDATE / exception overrides in expansion tests with a minimal fixture, and verify excluded dates are absent and exception location can override

## 3. Instance picker UI and wiring

- [x] 3.1 Add i18n strings (en/fr/es) for the picker modal and verify English keys resolve
- [x] 3.2 Implement instance select modal and wire `processIcsContent` to resolve → modal → apply → `processEvent` (cancel aborts), and verify typecheck/lint/tests pass

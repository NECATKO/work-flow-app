# Work Flow Roadmap

This roadmap follows the local-first personal productivity foundation now in place. Each milestone should remain usable and independently testable.

## v0.1 — Personal task manager (current)

- [x] Responsive Today, Inbox, Lists, Completed, Notes, and Settings views
- [x] IndexedDB persistence, seeded Inbox, lists, labels, tasks, and linked Markdown notes
- [x] Due/overdue in-app indicators and task completion history
- [x] Light, dark, and system themes
- [x] JSON export/import backups
- [x] Repository tests and production build verification

## v0.2 — Task experience polish

- [ ] Add list-specific task views and saved filters
- [ ] Add filter controls for labels, status, and due state
- [ ] Replace browser prompts/confirms with accessible in-app dialogs
- [ ] Add keyboard shortcuts and command palette
- [ ] Add bulk complete, reschedule, and archive actions
- [ ] Add end-to-end tests for capture, editing, backup, and mobile navigation

## v0.3 — Habits

- [ ] Add `habits` and `habitCompletions` IndexedDB tables; do not repurpose tasks
- [ ] Support daily and selected-weekday schedules
- [ ] Add today check-ins, streaks, and missed-day recovery
- [ ] Add habit calendar/history and completion-rate views

## v0.4 — Focus and Pomodoro

- [ ] Add `focusSessions` with optional `taskId`, duration, start/end, and interruption fields
- [ ] Build configurable focus/break timer and session history
- [ ] Allow starting focus from an open task
- [ ] Keep the timer usable across tab visibility changes

## v0.5 — Insights

- [ ] Add date-range controls and task completion charts
- [ ] Visualize completion trends, overdue rate, habit consistency, and focus time
- [ ] Keep all analytics derived from locally stored events; no server required

## v0.6 — Optional sync

- [ ] Define a sync repository implementation behind the existing data access boundary
- [ ] Add authentication only when multi-device use becomes a concrete requirement
- [ ] Design conflict handling, encryption/privacy expectations, and migration before enabling cloud storage

## Release guardrails

- Preserve local data through IndexedDB migrations and test each migration with old exports.
- Never enable notifications or sync without an explicit user-facing permission and privacy flow.
- Maintain keyboard access, visible focus, and light/dark contrast for each new screen.

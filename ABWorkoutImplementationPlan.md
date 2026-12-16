# AB Workout Implementation Plan

## Purpose

Build a mobile-first, responsive workout tracker for one person. It should be usable quickly at the gym, persist data locally, and deploy automatically to GitHub Pages on pushes to the main branch. This document is the implementation brief for Codex.

## User context

The user is 43, approximately 92 kg and 183 cm, aiming to maintain fitness and build a little muscle while managing belly fat. They normally train three times per week where possible. They prefer machines because they train without a spotter. They start every session with three minutes of rowing. The app tracks workouts, and does not provide medical advice.

## Starting programme

Use stable IDs for workouts and exercises. Seed exactly these two full-body workouts on first launch, in the order shown.

### Workout A

| Exercise | Working sets | Reps |
| --- | --- | --- |
| Machine chest press | 3 | 8–12 |
| Lat pulldown | 3 | 8–12 |
| Leg press | 3 | 10–15 |
| Machine shoulder press | 2 | 8–12 |
| Seated leg curl | 2 | 10–15 |
| Triceps pushdown | 2 | 10–15 |

### Workout B

| Exercise | Working sets | Reps |
| --- | --- | --- |
| Seated row machine | 3 | 8–12 |
| Leg press | 3 | 10–15 |
| Chest fly machine | 2 | 10–15 |
| Leg curl machine | 3 | 10–15 |
| Biceps curl machine or cable | 2 | 10–15 |
| Calf raises | 2 | 12–20 |

Begin both workouts with three minutes of rowing. Allow 90–120 seconds of rest between sets of larger exercises. Offer an optional rest timer with editable duration. Once all working sets reach the top of the rep range comfortably, suggest a small weight increase next time. The user decides the load. Leave unknown starting weights blank. Allow different weights and reps per set and editable programme targets.

## Scheduling and missed sessions

Maintain a persistent sequence A → B → A → B. The next workout is determined by the last completed session, independent of the calendar. Monday, Wednesday and Friday are suggested training days. A typical first week is A/B/A and the next week B/A/B. If Monday's A is skipped, A remains next on Wednesday or whenever the user returns. If B is skipped, B remains next. Do not automatically mark workouts complete or skip them when dates pass.

Show the next workout prominently on the dashboard. Allow training on any day. Display the next suggested training date based on the usual weekdays, and distinguish suggested dates from actual completion dates. A skipped-day action may record a date and optional note without advancing the queue. An explicit skip-workout action, if implemented, must require confirmation and be distinguishable from a missed day. Avoid adding it in the first release.

## Main screens

### Home

- Show next workout, suggested day, warm-up and a large Start workout button.
- Show last completed workout and a compact recent activity list.
- Show a Resume button when an active session exists.

### Workout

- Record rowing warm-up completion and actual minutes.
- Show exercises in sequence with editable sets, weight in kg and reps.
- Use large numeric inputs suitable for a phone, with decimal weights and quick increment controls.
- Prefill from the most recent completed session for the same exercise. Leave unknown weights blank. Let users add or remove sets and record skipped exercises with a reason.
- Save edits automatically to the active session. Warn before discarding it.
- Complete workout explicitly. Require at least one logged working set or an explicit confirmation to finish a partially completed workout. Advance the queue only on completion.
- Prevent duplicate completion on repeated taps.

### History

- List sessions newest first with actual date, workout and duration.
- Open a session to view sets, warm-up and notes.
- Allow correcting logged weights and reps. Keep completion order stable when editing historical dates. Deletion must confirm and recalculate the next workout from the remaining completion sequence.

### Progress

- Select an exercise to view dated weights, reps and total volume (sum of weight × reps for completed sets).
- Display a simple accessible chart and equivalent table. Explain that machine weights may differ between machines.
- Support optional notes for machine differences.

### Settings

- Edit exercise names, set counts and rep targets, workout order and suggested weekdays.
- Export all data as a versioned JSON file and import a validated backup.
- Preview import counts and request confirmation before replacing existing data. Preserve existing data on invalid imports.
- Provide a confirmed reset option. Explain that browser storage can be cleared by the browser and does not sync between devices.

## Technical approach

Use TypeScript, Vite and a lightweight UI framework such as React. Keep the app entirely static with no backend, accounts, analytics or external runtime dependencies. Use localStorage for the initial version behind a small typed repository interface. Catch storage failures and visibly report unsaved changes. Validate loaded data and preserve corrupt raw data for recovery rather than silently overwriting it.

Suggested structure

```text
src/
  components/
  domain/          programme, schedule and session rules
  storage/         versioned repository, validation and migration
  pages/           home, workout, history, progress, settings
  test/
public/
.github/workflows/deploy.yml
```

Use a versioned data envelope with programme definitions, completed sessions, active session, settings and optional skipped dates. Store session IDs, workout IDs, timestamps, completion order, exercise IDs, set IDs, weight, reps, completion status and notes. Snapshot exercise names and targets into sessions so programme edits do not rewrite history. Store timestamps in ISO format and derive local calendar dates in the browser. Use stable IDs and validate finite non-negative weights and positive integer reps for completed sets.

Keep queue calculation in a pure function. Starting a session captures its workout ID. Completing it writes the completed record and clears the active session together in one storage update. Editing a programme while a session is active must not alter its snapshot. Prevent multiple active sessions. Handle an empty or changed programme safely.

## Mobile and accessibility

Design for 320 px and wider screens. Use readable text, 44 px touch targets, visible keyboard focus, semantic controls, labelled inputs and sufficient colour contrast. Avoid horizontal scrolling. Provide clear saved and error states. Support reduced motion. Test portrait and landscape layouts. Do not require an account or network after the page has loaded. Offline reopening is optional and requires a service worker as a separate enhancement.

## GitHub Pages deployment

Configure Vite base to match the repository path, with root base for a user site or custom domain. Prefer hash routing or a single-page view state to avoid Pages deep-link 404s. Use relative assets and verify the production build under a repository subpath.

Create a GitHub Actions workflow triggered by pushes to main and manual dispatch. Install with npm ci, run tests and build, upload dist using the Pages artifact action, and deploy with the Pages deploy action. Set contents read, pages write and id-token write permissions as required. Use a deployment concurrency group and the github-pages environment. Document enabling GitHub Actions as the Pages source, changing the branch name if needed, and local development commands in README.md.

## Tests and acceptance criteria

- Fresh installation seeds the exact A and B programmes and starts with A.
- Missing one or more suggested days leaves the same workout next.
- Completing A advances to B, then A, including across week boundaries.
- Training on an unscheduled day works.
- Refreshing during a workout restores entered sets.
- Repeated completion does not create duplicate sessions.
- History corrections preserve queue order and programme snapshots.
- Valid export/import round-trips all data; invalid import leaves current data intact.
- Storage unavailable or full produces a visible error.
- Progress calculations exclude incomplete sets.
- Production build loads from a GitHub Pages repository path and refresh works.
- Mobile controls are usable without horizontal scrolling.

Use unit tests for scheduling, validation, storage and volume calculations. Add UI tests for the start–log–complete flow and import errors. Run tests and build in CI.

## Delivery order

1. Scaffold the app, tests and Pages workflow.
2. Implement domain models, seed programme and storage.
3. Build dashboard and workout logging with recovery.
4. Add history, progress, settings and backup.
5. Verify mobile layout and deployment; document setup and limitations.

## Programme details

The set counts and rep ranges above are the starting prescription. Keep them editable. Use a shared exercise ID for leg press across A and B so previous loads can be displayed, while retaining each workout's set targets. Allow the user to choose a machine or cable variant for biceps curls in settings.

# AB Workout

AB Workout is a mobile-first workout tracker for one person. It helps record strength training sessions, keep an A/B programme moving when training days are missed, and review progress over time. It runs as a static browser app, stores data locally, and does not use accounts, a backend, analytics, or a network service. It is a logging tool and does not provide medical advice.

## What it includes

- The starting full-body Workout A and Workout B, beginning with a three-minute rowing warm-up.
- A persistent A → B sequence based on completed sessions, independent of calendar dates. Suggested days default to Monday, Wednesday, and Friday.
- Resumable active sessions, per-set weight and reps, adjustable set counts, skipped exercise notes, and session notes.
- Prefill from the most recent session for the same exercise and a reminder to consider a small weight increase after all prescribed sets reach the top of the rep range.
- Optional rest timer, session history with editable results, exercise progress and volume summaries.
- Editable exercise names, set and rep targets, workout order, and suggested days.
- Versioned JSON backup export/import, import validation, and confirmed reset.
- Responsive layout, keyboard focus indicators, reduced-motion support, and touch-friendly controls.

Your data stays in this browser's local storage. Browser storage can be cleared, is limited by the browser, and does not sync between devices. Export a backup periodically if you want another copy. If existing stored data is malformed, the app keeps a recovery copy under a separate local storage key and displays an error rather than replacing the malformed value.

## Run locally

Requirements: Node.js 22 or newer and npm.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite (usually `http://localhost:5173`). To run the automated tests and create a production build:

```sh
npm test
npm run build
npm run preview
```

The production build is written to `dist/`. Vite emits content-hashed JavaScript and asset filenames, so each new bundle has a new URL and phones cannot reuse an old bundle under the same filename. The HTML entry page includes cache revalidation hints. Vite uses relative asset paths so it can be hosted from a GitHub Pages repository subpath. The app uses in-page navigation, so refreshing its root page works without deep-link rewrites. GitHub Pages controls the final HTTP cache headers, so the HTML refresh behavior ultimately follows its hosting cache policy.

## Deploy to GitHub Pages

The included `.github/workflows/deploy.yml` runs tests and builds the app for pushes to `main`, and can also be started manually from the Actions tab. To enable it:

1. Push this repository to GitHub and confirm the deployment workflow branch matches your default branch (change `main` in the workflow if needed).
2. In the repository settings, open **Pages** and choose **GitHub Actions** as the build and deployment source.
3. Push to the deployment branch or run **Deploy to GitHub Pages** from the Actions tab.

GitHub Pages serves the static app; browser local storage remains local to each device and browser. No service worker is included, so offline reopening after closing the page is not guaranteed.

## Project structure

```text
src/
  domain/       programme, session, queue, validation, and progress rules
  storage/      versioned localStorage repository and JSON backup handling
  test/         test environment setup
  main.tsx      responsive application screens
  style.css     mobile-first interface
.github/workflows/deploy.yml
```

TvZ

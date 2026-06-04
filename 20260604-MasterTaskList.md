# PowerUp Baseball — Master Task List
**Date:** 2026-06-04
**Project:** MJG-Batting-Improvement-App
**Status:** In Progress

### Model Assignment Key
| Model | Tier | Use For |
|-------|------|---------|
| `claude-haiku-4-5` | Simple | Boilerplate, static markup, JSON constants, list rendering |
| `claude-sonnet-4-6` | Intermediate | Data layer, storage, routing, moderate UI logic |
| `claude-opus-4-7` | Medium | Complex UI interactions, multi-state components, business logic |
| `claude-opus-4-8` | Difficult | Architecture design, PR detection engine, PWA caching strategy |

---

## Phase 1 — Project Foundation
**Goal:** Bare-bones app shell that opens in a browser

---

### TASK-001 · Create directory structure + index.html shell
**Model:** `claude-haiku-4-5`
**Difficulty:** Simple
**Estimated Time:** 15 min

**Description:**
Create the full folder structure per PRD Section 2, plus a starter `index.html` that loads the CSS and JS modules, includes iOS/PWA meta tags, and renders a single `#app` div as the mount point.

**Acceptance Criteria:**
- [ ] All directories exist: `css/`, `js/`, `js/data/`, `js/screens/`
- [ ] `index.html` has correct viewport meta, PWA meta tags, links to `css/app.css`, loads `js/app.js` as `type="module"`
- [ ] `#app` div exists as the single render target
- [ ] File opens in Chrome mobile devtools without console errors
- **Completed:** ___________

---

### TASK-002 · Create manifest.json + sw.js (PWA)
**Model:** `claude-opus-4-8`
**Difficulty:** Difficult
**Estimated Time:** 20 min

**Description:**
`manifest.json` with name, short_name, theme_color (#0a0a0a), background_color, display: standalone, start_url, and placeholder icon entries. `sw.js` with cache-first strategy for all static assets — caches on install, serves from cache, falls back to network.

**Acceptance Criteria:**
- [ ] `manifest.json` validates in Chrome DevTools → Application → Manifest
- [ ] Service worker registers without errors
- [ ] App shows "Add to Home Screen" prompt on mobile Chrome
- [ ] After first load, app works offline (no network requests required)
- **Completed:** ___________

---

### TASK-003 · Write css/app.css — base styles + high-contrast theme
**Model:** `claude-sonnet-4-6`
**Difficulty:** Intermediate
**Estimated Time:** 30 min

**Description:**
Full CSS foundation: CSS custom properties for dark/light themes, base reset, typography (min 16px body, 24px+ CTA), minimum 48×48px tap target enforcement via `.btn` class, nav bar styles, card component, stepper component (+/- buttons), slider styles, confetti overlay placeholder.

**Acceptance Criteria:**
- [ ] Dark mode is default (near-black background, white text)
- [ ] `.theme-light` class on `<body>` switches to light mode
- [ ] All `.btn` elements are at minimum 48×48px
- [ ] Readable on a phone screen in simulated bright sunlight (verified in Chrome devtools)
- [ ] No horizontal scroll on 375px wide viewport
- **Completed:** ___________

---

## Phase 2 — Data Layer
**Goal:** All data read/write logic working before any screen is built

---

### TASK-004 · Write js/data/defaults.js — exercise library + workout templates
**Model:** `claude-haiku-4-5`
**Difficulty:** Simple
**Estimated Time:** 20 min

**Description:**
Export two constants: `DEFAULT_EXERCISES` (array of ~20 exercise objects per PRD Section 4) and `DEFAULT_WORKOUTS` (array of 4 workout templates per PRD Section 5). Each exercise has: `id`, `name`, `category`, `est_minutes`, `description`, `sets_reps`, `youtube_url` (empty string if none), `isDefault: true`.

**Acceptance Criteria:**
- [ ] 20 exercises exported matching PRD Section 4 categories and times
- [ ] 4 workout templates exported, each referencing valid exercise IDs
- [ ] `est_minutes_total` computed correctly for each template (sum of exercises)
- [ ] File is plain JS with no external imports — editable by anyone without build tools
- **Completed:** ___________

---

### TASK-005 · Write js/storage.js — localStorage abstraction
**Model:** `claude-sonnet-4-6`
**Difficulty:** Intermediate
**Estimated Time:** 25 min

**Description:**
Thin wrapper over localStorage. Exports functions: `getProfile()`, `saveProfile()`, `getExercises()` (merges DEFAULT_EXERCISES + custom), `saveCustomExercise(ex)`, `deleteCustomExercise(id)`, `getWorkouts()` (merges DEFAULT_WORKOUTS + custom), `saveCustomWorkout(wkt)`, `deleteCustomWorkout(id)`, `getWorkoutLogs()`, `saveWorkoutLog(log)`, `getMetrics()`, `saveMetric(metric)`, `getPRCache()`, `setPRCache(cache)`.

**Acceptance Criteria:**
- [ ] All functions handle missing/null localStorage gracefully (return empty arrays, not throw)
- [ ] `getExercises()` returns defaults merged with custom, deduped by ID
- [ ] `saveCustomExercise()` does not overwrite defaults
- [ ] Verified in browser console: save → reload → data persists
- **Completed:** ___________

---

### TASK-006 · Write js/prs.js — PR detection + confetti
**Model:** `claude-opus-4-8`
**Difficulty:** Difficult
**Estimated Time:** 30 min

**Description:**
`detectPRs(newMetric)` — loads all historical metrics, compares each numeric field against newMetric, returns array of PR field names that were broken. `triggerConfetti()` — CSS-based confetti animation (no external library) that renders 50 colored particles from top of screen, auto-removes after 3 seconds. Export both. Called by log-metrics.js on save.

**Acceptance Criteria:**
- [ ] `detectPRs()` correctly identifies improvements for: max_exit_velocity, avg_exit_velocity, max_distance, med_ball_throw_distance, hard_contact_percentage
- [ ] First-ever entry always counts as a PR for each field
- [ ] `triggerConfetti()` runs without layout shift, auto-cleans DOM
- [ ] No external animation library — CSS keyframes only
- **Completed:** ___________

---

## Phase 3 — Router + App Shell
**Goal:** Navigation between screens works, state is managed

---

### TASK-007 · Write js/app.js — router + global state
**Model:** `claude-sonnet-4-6`
**Difficulty:** Intermediate
**Estimated Time:** 25 min

**Description:**
Hash-based router (`#dashboard`, `#workout-selector`, `#active-workout`, `#log-metrics`, `#manage`, `#history`). Global `APP_STATE` object for transient state (selected workout, active exercise index). `navigate(screen, params)` function. Bottom nav bar rendered by app.js with active state. Loads correct screen module on hash change.

**Acceptance Criteria:**
- [ ] Navigating to each `#hash` renders the correct screen without page reload
- [ ] Back button works (browser history preserved)
- [ ] Active nav item highlighted correctly
- [ ] `APP_STATE.activeWorkout` persists across hash changes within same session
- **Completed:** ___________

---

## Phase 4 — Screens
**Goal:** All 6 screens functional end-to-end

---

### TASK-008 · dashboard.js — PR badges + trend chart + CTA
**Model:** `claude-sonnet-4-6`
**Difficulty:** Intermediate
**Estimated Time:** 30 min

**Description:**
Renders: PR badge row (exit velo + distance), "START TODAY'S WORKOUT" full-width green button → navigates to `#workout-selector`, exit velocity trend line chart for last 8 sessions using Canvas API (no chart library).

**Acceptance Criteria:**
- [ ] PR badges show "--" when no data exists, actual value otherwise
- [ ] CTA button navigates to workout selector
- [ ] Chart renders last 8 session data points with a line connecting them
- [ ] Chart is readable on 375px viewport without horizontal scroll
- **Completed:** ___________

---

### TASK-009 · workout-selector.js — template cards + customization + live time
**Model:** `claude-opus-4-7`
**Difficulty:** Medium
**Estimated Time:** 45 min

**Description:**
4 template cards. Tap → expands to show exercise list as checkboxes (all pre-checked). Live total time counter at top recalculates on every toggle. "+ Add Exercise" opens a modal with the full exercise library (search + scroll), tapping an exercise adds it to the current list. "− Remove" on any exercise. "BEGIN WORKOUT" saves selection to `APP_STATE.activeWorkout` and navigates to `#active-workout`.

**Acceptance Criteria:**
- [ ] All 4 templates render with name, goal, est. time
- [ ] Checking/unchecking exercises updates total time in real time (within 50ms)
- [ ] Exercise library modal shows all exercises, filterable by category
- [ ] Added exercises persist in the current session (not saved permanently unless "Save as Custom Workout" is used)
- [ ] "BEGIN WORKOUT" is disabled until at least 1 exercise is checked
- **Completed:** ___________

---

### TASK-010 · active-workout.js — step-through + timer + completion
**Model:** `claude-opus-4-7`
**Difficulty:** Medium
**Estimated Time:** 45 min

**Description:**
Renders one exercise at a time: name (large), description, sets/reps, optional ▶ YouTube button. For exercises with `est_minutes`, shows a countdown timer with start/pause. "✓ DONE" advances to next. Progress indicator: "Exercise N of M · X min remaining". On last exercise, "COMPLETE SESSION" button saves WorkoutLog to storage and navigates to `#dashboard` with success toast.

**Acceptance Criteria:**
- [ ] Each exercise card shows all fields including ▶ button when youtube_url is set
- [ ] ▶ opens YouTube URL in new tab
- [ ] Timer counts down from `est_minutes × 60`, shows MM:SS, has start/pause
- [ ] "✓ DONE" is 80px tall minimum
- [ ] Completing session saves WorkoutLog with correct exercise IDs and duration
- [ ] After completion, navigates to dashboard showing updated session count
- **Completed:** ___________

---

### TASK-011 · log-metrics.js — fast entry + PR detection
**Model:** `claude-sonnet-4-6`
**Difficulty:** Intermediate
**Estimated Time:** 35 min

**Description:**
Stepper (+/- buttons) for: Max Exit Velo (MPH, step 0.5), Avg Exit Velo (MPH, step 0.5), Max Distance (ft, step 1), Med Ball Throw (ft, step 0.5). Text input for Broad Jump Distance. Slider for Hard Contact % (0–100, step 5). File/URL input for video. "SAVE METRICS" → calls `detectPRs()` → if PRs found, triggers confetti + PR overlay → saves metric to storage.

**Acceptance Criteria:**
- [ ] All stepper +/- buttons are minimum 60×60px
- [ ] Values cannot go below 0
- [ ] Slider shows current % value as it drags
- [ ] PR overlay names which specific records were broken ("New PR: Max Exit Velo!")
- [ ] Tapping "SAVE METRICS" twice in one second is debounced (no duplicate saves)
- **Completed:** ___________

---

### TASK-012 · manage.js — extensibility hub (add/edit exercises + workouts)
**Model:** `claude-opus-4-7`
**Difficulty:** Medium
**Estimated Time:** 50 min

**Description:**
Two tabs: "Exercises" and "Workouts".

**Exercises tab:** List of all exercises (defaults greyed, custom editable). "＋ Add Exercise" button → inline form: Name*, Category (dropdown)*, Est. Minutes* (stepper), Description, Sets/Reps, YouTube URL. Save → calls `saveCustomExercise()`.

**Workouts tab:** List of all workout templates. "＋ Add Workout" button → Name*, Goal description*, multi-select exercise list (checkbox), auto-calculated total time. Save → calls `saveCustomWorkout()`.

Edit/Delete for custom items only (swipe-to-reveal on mobile or long-press).

**Acceptance Criteria:**
- [ ] New exercise appears immediately in the exercise list after save
- [ ] New exercise appears in workout-selector exercise library immediately
- [ ] YouTube URL field accepts any URL and shows ▶ preview link next to it
- [ ] Default exercises cannot be deleted (UI shows them as read-only)
- [ ] Custom workout total time auto-calculates as exercises are selected
- [ ] Form validates required fields before save (name, category, minutes)
- **Completed:** ___________

---

### TASK-013 · history.js — session log list
**Model:** `claude-haiku-4-5`
**Difficulty:** Simple
**Estimated Time:** 20 min

**Description:**
Chronological list of WorkoutLog records (newest first). Each row: date, workout template name, "X/Y exercises", actual duration. Tap row → expands to show full exercise list (names + ✓/✗), session notes, and a link to that day's metrics if a PerformanceMetric exists for the same date.

**Acceptance Criteria:**
- [ ] Empty state shows "No sessions yet — start your first workout!"
- [ ] Each row collapses/expands on tap without layout shift
- [ ] Date formatted as "Thu, Jun 4" (not ISO string)
- [ ] Metrics link opens log-metrics pre-populated with that day's data (view mode)
- **Completed:** ___________

---

## Phase 5 — Integration + Polish

---

### TASK-014 · Wire all screens + end-to-end smoke test
**Model:** `claude-sonnet-4-6`
**Difficulty:** Intermediate
**Estimated Time:** 30 min

**Description:**
Full walkthrough: create profile → select workout → start → complete → log metrics → verify PR fires → check history. Fix any routing bugs, state bleed between sessions, or rendering errors surfaced during the walkthrough.

**Acceptance Criteria:**
- [ ] Complete user journey executes without console errors
- [ ] PR detection fires correctly on first-ever metric entry
- [ ] Refreshing the page returns to dashboard (not broken state)
- [ ] All nav links work from all screens
- **Completed:** ___________

---

### TASK-015 · Mobile UX pass + light/dark toggle
**Model:** `claude-sonnet-4-6`
**Difficulty:** Intermediate
**Estimated Time:** 25 min

**Description:**
Test on 375px (iPhone SE) and 390px (iPhone 14) viewport in Chrome devtools. Fix any overflow, cut-off text, or too-small tap targets found. Implement dark/light toggle button in nav — persists preference to localStorage.

**Acceptance Criteria:**
- [ ] No horizontal scroll on 375px viewport on any screen
- [ ] All interactive elements ≥48×48px verified in devtools
- [ ] Dark/light toggle works and preference survives page refresh
- [ ] Text is legible in Chrome's "simulated bright sunlight" contrast check
- **Completed:** ___________

---

### TASK-016 · GitHub Pages deployment + first push
**Model:** `claude-haiku-4-5`
**Difficulty:** Simple
**Estimated Time:** 15 min

**Description:**
Commit all files, push to `main`, enable GitHub Pages on the repo (source: main branch, root). Verify the live URL loads correctly and PWA installs on mobile.

**Acceptance Criteria:**
- [ ] `https://4n7hcnyG.github.io/MJG-Batting-Improvement-App/` loads without 404
- [ ] PWA manifest recognized (no manifest errors in devtools)
- [ ] Service worker active on production URL
- [ ] App installable from mobile Chrome on that URL
- **Completed:** ___________

---

## Phase 6 — Documentation

---

### TASK-017 · Write StepByStep-Implementation-Guide.md
**Model:** `claude-sonnet-4-6`
**Difficulty:** Intermediate
**Estimated Time:** 20 min

**Description:**
Final guide for AJG: how to serve locally, install as PWA on iOS/Android, push updates, add new exercises via `defaults.js` and via the Manage UI, link YouTube videos to exercises.

**Acceptance Criteria:**
- [ ] Covers: local serve command, iOS install steps, Android install steps
- [ ] Explains how to add an exercise via Manage UI (3-step walkthrough)
- [ ] Explains how to add a new exercise to `defaults.js` (code snippet example)
- [ ] Explains how to push updates to GitHub Pages
- **Completed:** ___________

---

## Summary Table

| Task | Screen/Module | Model | Difficulty | Est. Time | Status |
|------|--------------|-------|-----------|-----------|--------|
| TASK-001 | index.html shell | Haiku | Simple | 15 min | ⬜ |
| TASK-002 | manifest.json + sw.js | Opus 4.8 | Difficult | 20 min | ⬜ |
| TASK-003 | css/app.css | Sonnet | Intermediate | 30 min | ⬜ |
| TASK-004 | defaults.js | Haiku | Simple | 20 min | ⬜ |
| TASK-005 | storage.js | Sonnet | Intermediate | 25 min | ⬜ |
| TASK-006 | prs.js | Opus 4.8 | Difficult | 30 min | ⬜ |
| TASK-007 | app.js router | Sonnet | Intermediate | 25 min | ⬜ |
| TASK-008 | dashboard.js | Sonnet | Intermediate | 30 min | ⬜ |
| TASK-009 | workout-selector.js | Opus 4.7 | Medium | 45 min | ⬜ |
| TASK-010 | active-workout.js | Opus 4.7 | Medium | 45 min | ⬜ |
| TASK-011 | log-metrics.js | Sonnet | Intermediate | 35 min | ⬜ |
| TASK-012 | manage.js | Opus 4.7 | Medium | 50 min | ⬜ |
| TASK-013 | history.js | Haiku | Simple | 20 min | ⬜ |
| TASK-014 | Integration test | Sonnet | Intermediate | 30 min | ⬜ |
| TASK-015 | Mobile UX pass | Sonnet | Intermediate | 25 min | ⬜ |
| TASK-016 | GitHub Pages deploy | Haiku | Simple | 15 min | ⬜ |
| TASK-017 | Implementation Guide | Sonnet | Intermediate | 20 min | ⬜ |
| **TOTAL** | | | | **~6.5 hrs** | |

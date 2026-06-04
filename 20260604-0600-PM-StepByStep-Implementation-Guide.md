# PowerUp Baseball — Step-by-Step Implementation Guide
**Date:** 2026-06-04 · 6:00 PM
**App:** MJG-Batting-Improvement-App
**GitHub:** https://github.com/4n7hcnyG/MJG-Batting-Improvement-App

This guide covers everything you need to run, install, update, and extend the app.

---

## Part 1 — Run Locally on Your Computer

### Option A: Quick (no install needed)
```bash
cd "C:\TempDev\1ComputerUseDemo\MainVolume\src\!MJG-Batting-Improvement-App"
npx serve .
```
Then open `http://localhost:3000` in Chrome.

> First run will ask to install `serve` — say yes.

### Option B: Python (if you have Python installed)
```bash
cd "C:\TempDev\1ComputerUseDemo\MainVolume\src\!MJG-Batting-Improvement-App"
python -m http.server 3000
```
Then open `http://localhost:3000` in Chrome.

### Test on your phone (same WiFi)
1. Find your PC's local IP: open PowerShell → `ipconfig` → look for `IPv4 Address` (e.g., `192.168.1.105`)
2. On your phone browser: `http://192.168.1.105:3000`

---

## Part 2 — Install as PWA on Your Phone

### Android (Chrome)
1. Open the app URL in Chrome
2. Tap the ⋮ menu → **"Add to Home screen"** → **"Install"**
3. App appears on your home screen like a native app

### iPhone / iPad (Safari — required)
1. Open the app URL in **Safari** (not Chrome — iOS only allows PWA install from Safari)
2. Tap the **Share button** (box with arrow pointing up)
3. Scroll down → **"Add to Home Screen"**
4. Tap **"Add"**
5. App appears on home screen

> **Note:** For better iOS icon support, generate PNG icons:
> 1. Open `icons/icon.svg` in any browser
> 2. Screenshot or use an online SVG→PNG converter (e.g., cloudconvert.com)
> 3. Save as `icons/icon-192.png` (192×192) and `icons/icon-512.png` (512×512)
> 4. Update `manifest.json` to reference the PNG files

---

## Part 3 — Enable GitHub Pages (Live URL for Any Device)

Do this once to get a permanent shareable URL:

1. Go to: https://github.com/4n7hcnyG/MJG-Batting-Improvement-App
2. Click **Settings** → **Pages** (left sidebar)
3. Under **Source** → select **"Deploy from a branch"**
4. Branch: `main` · Folder: `/ (root)` → **Save**
5. Wait ~2 minutes
6. Your app is live at: `https://4n7hcnyG.github.io/MJG-Batting-Improvement-App/`

> Any phone on any network can now install the PWA from this URL.

---

## Part 4 — Push Updates to GitHub

After making changes to any file:

```bash
cd "C:\TempDev\1ComputerUseDemo\MainVolume\src\!MJG-Batting-Improvement-App"
git add -A
git commit -m "describe what you changed"
git push origin main
```

GitHub Pages auto-deploys within ~2 minutes. **Refresh the installed PWA** on your phone after deploying.

> **Service worker cache:** The browser caches the app. To force the phone to see new changes immediately, increment the `CACHE_NAME` version in `sw.js` (e.g., `powerup-v1` → `powerup-v2`).

---

## Part 5 — Add a New Exercise (Two Ways)

### Way 1: In-App via Manage Screen (easiest — no code)
1. Open the app → tap **⚙️ Manage** in the bottom nav
2. Make sure **Exercises** tab is selected
3. Tap **＋ Add New Exercise**
4. Fill in:
   - **Name** — e.g., "Band Pull-Aparts"
   - **Category** — pick from dropdown (Warm-Up, Explosion, Speed Booster, Intent, Finale, Mechanics)
   - **Est. Minutes** — use the stepper
   - **Description** — what to do
   - **Sets / Reps** — e.g., "3 sets × 15 reps"
   - **YouTube URL** — paste the link from any YouTube drill video
5. Tap **Save Exercise**

The exercise now appears in:
- The exercise library (Manage screen)
- The exercise picker when customizing any workout

### Way 2: Edit defaults.js (permanent, survives app reinstall)

Open: `js/data/defaults.js`

Copy an existing exercise block and add it to the `DEFAULT_EXERCISES` array:

```js
{
  id: 'ex-your-unique-id',         // must be unique — use kebab-case
  name: 'Band Pull-Aparts',
  category: 'Mechanics',           // must match an existing category
  est_minutes: 3,
  description: 'Hold band at shoulder width, pull apart to T position.',
  sets_reps: '3 sets × 15 reps',
  youtube_url: 'https://youtube.com/watch?v=YOUR_VIDEO_ID',  // or ''
  isDefault: true,
},
```

Save the file, push to GitHub, and the exercise appears for all users.

---

## Part 6 — Add a New Workout Template (Two Ways)

### Way 1: In-App via Manage Screen
1. Open the app → ⚙️ Manage → **Workouts** tab
2. Tap **＋ Add New Workout**
3. Enter name and goal
4. Check the exercises you want (total time calculates automatically)
5. Tap **Save Workout**

### Way 2: Edit defaults.js
Open `js/data/defaults.js` and add to `DEFAULT_WORKOUTS`:

```js
{
  id: 'wkt-your-unique-id',
  name: 'Arm Strength Builder',
  goal: 'Focus on throwing and bat path power',
  exercise_ids: [
    'ex-warmup-dynamic',
    'ex-explosion-medball',
    'ex-mechanics-one-hand',
    'ex-finale-5pitch',
  ],
  isDefault: true,
},
```

The IDs in `exercise_ids` must match IDs in `DEFAULT_EXERCISES` (or your custom exercises).

---

## Part 7 — Link a YouTube Drill to an Exercise

**Scenario:** You found a great tee drill on YouTube and want it in the app.

1. Copy the YouTube video URL (e.g., `https://youtube.com/watch?v=abc123`)
2. Open app → ⚙️ Manage → Exercises tab
3. If it's a new drill: **＋ Add New Exercise** → paste the URL in the YouTube URL field
4. If it's an existing default exercise you want to add a video to: add a **new custom exercise** with the same name + the YouTube URL (the custom version will appear alongside the default)
5. During an active workout, the **▶ Watch Drill** button appears on any exercise with a YouTube URL

---

## Part 8 — Log Metrics After Practice

1. Open the app → tap **📊 Metrics** in bottom nav (or tap **Log Today's Metrics** from the Dashboard)
2. Use the **+/-** buttons to enter:
   - Max Exit Velocity (MPH)
   - Avg Exit Velocity (MPH)
   - Max Distance (FT)
   - Med Ball Throw (FT)
3. Type in Broad Jump distance (e.g., `4'2"`)
4. Drag the slider for Hard Contact %
5. Paste a Google Drive or YouTube slow-mo video link (optional)
6. Tap **SAVE METRICS 💾**

If any value is a new personal record → **confetti fires + PR overlay** shows the record broken.

---

## Part 9 — Understanding the Data

All data lives in your browser's **localStorage**. It does NOT sync to the cloud.

| Data | localStorage Key |
|------|-----------------|
| Profile | `powerup_profile` |
| Custom exercises | `powerup_custom_exercises` |
| Custom workouts | `powerup_custom_workouts` |
| Workout sessions | `powerup_workout_logs` |
| Performance metrics | `powerup_metrics` |
| PR records | `powerup_pr_cache` |

**To back up your data:**
1. Open Chrome DevTools → Application → Local Storage → `localhost:3000`
2. Copy the values for each key into a text file

**To move to a new device:**
- Currently manual (copy/paste localStorage). Future versions can add export/import.

---

## Part 10 — Troubleshooting

| Issue | Fix |
|-------|-----|
| App shows blank screen | Check browser console for errors (F12 → Console) |
| Old version showing after update | In sw.js change `powerup-v1` to `powerup-v2`, push, wait 2 min |
| Data disappeared | localStorage was cleared — this happens if you use incognito mode |
| PWA won't install on iPhone | Must use Safari (not Chrome) on iOS |
| Timer doesn't vibrate | Haptic feedback requires real device, not Chrome desktop |

---

## Quick Reference — File Map

```
index.html              ← App entry point
manifest.json           ← PWA config
sw.js                   ← Offline caching (update version string to bust cache)
css/app.css             ← All styles (dark/light themes, components)
js/app.js               ← Router + boot + theme + toast
js/storage.js           ← All localStorage read/write
js/prs.js               ← PR detection + confetti
js/data/defaults.js     ← ★ EDIT THIS to add exercises/workouts permanently
js/screens/
  dashboard.js          ← Home screen, PR badges, chart
  workout-selector.js   ← Template picker + customization
  active-workout.js     ← Step-through workout + timer
  log-metrics.js        ← Metric entry screen
  manage.js             ← Add/edit exercises and workouts
  history.js            ← Past session log
```

---

*Built by Claude Code · 2026-06-04 · PowerUp Baseball v1.0*

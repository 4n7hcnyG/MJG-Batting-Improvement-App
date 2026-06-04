import { DEFAULT_EXERCISES, DEFAULT_WORKOUTS } from './data/defaults.js';

const KEYS = {
  PROFILE: 'powerup_profile',
  CUSTOM_EXERCISES: 'powerup_custom_exercises',
  CUSTOM_WORKOUTS: 'powerup_custom_workouts',
  WORKOUT_LOGS: 'powerup_workout_logs',
  METRICS: 'powerup_metrics',
  PR_CACHE: 'powerup_pr_cache',
  THEME: 'powerup_theme',
};

function read(key) {
  try { return JSON.parse(localStorage.getItem(key)); } catch { return null; }
}

function write(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { console.warn('Storage write failed', e); }
}

// ── Profile ───────────────────────────────────────────────────
export function getProfile() { return read(KEYS.PROFILE); }
export function saveProfile(profile) { write(KEYS.PROFILE, profile); }

// ── Exercises (defaults merged with custom) ───────────────────
export function getCustomExercises() { return read(KEYS.CUSTOM_EXERCISES) || []; }

export function getExercises() {
  const custom = getCustomExercises();
  const customIds = new Set(custom.map(e => e.id));
  const defaults = DEFAULT_EXERCISES.filter(e => !customIds.has(e.id));
  return [...defaults, ...custom];
}

export function saveCustomExercise(ex) {
  const list = getCustomExercises();
  const idx = list.findIndex(e => e.id === ex.id);
  if (idx >= 0) list[idx] = ex; else list.push(ex);
  write(KEYS.CUSTOM_EXERCISES, list);
}

export function deleteCustomExercise(id) {
  const isDefault = DEFAULT_EXERCISES.some(e => e.id === id);
  if (isDefault) return false;
  write(KEYS.CUSTOM_EXERCISES, getCustomExercises().filter(e => e.id !== id));
  return true;
}

// ── Workouts (defaults merged with custom) ────────────────────
export function getCustomWorkouts() { return read(KEYS.CUSTOM_WORKOUTS) || []; }

export function getWorkouts() {
  const custom = getCustomWorkouts();
  const customIds = new Set(custom.map(w => w.id));
  const defaults = DEFAULT_WORKOUTS.filter(w => !customIds.has(w.id));
  return [...defaults, ...custom];
}

export function saveCustomWorkout(wkt) {
  const list = getCustomWorkouts();
  const idx = list.findIndex(w => w.id === wkt.id);
  if (idx >= 0) list[idx] = wkt; else list.push(wkt);
  write(KEYS.CUSTOM_WORKOUTS, list);
}

export function deleteCustomWorkout(id) {
  const isDefault = DEFAULT_WORKOUTS.some(w => w.id === id);
  if (isDefault) return false;
  write(KEYS.CUSTOM_WORKOUTS, getCustomWorkouts().filter(w => w.id !== id));
  return true;
}

// ── Workout Logs ──────────────────────────────────────────────
export function getWorkoutLogs() { return read(KEYS.WORKOUT_LOGS) || []; }

export function saveWorkoutLog(log) {
  const logs = getWorkoutLogs();
  logs.push(log);
  write(KEYS.WORKOUT_LOGS, logs);
}

// ── Performance Metrics ───────────────────────────────────────
export function getMetrics() { return read(KEYS.METRICS) || []; }

export function saveMetric(metric) {
  const metrics = getMetrics();
  metrics.push(metric);
  write(KEYS.METRICS, metrics);
}

// ── PR Cache ──────────────────────────────────────────────────
export function getPRCache() { return read(KEYS.PR_CACHE) || {}; }
export function setPRCache(cache) { write(KEYS.PR_CACHE, cache); }

// ── Theme ─────────────────────────────────────────────────────
export function getTheme() { return read(KEYS.THEME) || 'dark'; }
export function saveTheme(theme) { write(KEYS.THEME, theme); }

// ── Utilities ─────────────────────────────────────────────────
export function generateId() {
  return 'id-' + Math.random().toString(36).slice(2, 11) + '-' + Date.now().toString(36);
}

export function getTodayISO() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
}

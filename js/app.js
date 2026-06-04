import { getProfile, saveProfile, getTheme, saveTheme, generateId } from './storage.js';

// ─── Global State ─────────────────────────────────────────────
export const APP_STATE = {
  activeWorkout: null,   // { templateId, exerciseIds: [], startTime }
  activeExerciseIdx: 0,
};

// ─── Screen Registry ──────────────────────────────────────────
const SCREENS = {
  dashboard:        () => import('./screens/dashboard.js'),
  'workout-selector': () => import('./screens/workout-selector.js'),
  'active-workout': () => import('./screens/active-workout.js'),
  'log-metrics':    () => import('./screens/log-metrics.js'),
  manage:           () => import('./screens/manage.js'),
  history:          () => import('./screens/history.js'),
};

const NAV_SCREENS = ['dashboard', 'log-metrics', 'history', 'manage'];

// ─── Router ───────────────────────────────────────────────────
async function navigate(screen, params = {}) {
  const loader = SCREENS[screen];
  if (!loader) { navigate('dashboard'); return; }

  const container = document.getElementById('screen-container');
  container.innerHTML = '<div style="padding:40px;text-align:center;color:#aaa">Loading…</div>';

  updateNav(screen);

  try {
    const mod = await loader();
    container.innerHTML = '';
    mod.render(container, params);
  } catch (e) {
    console.error('Screen load error', e);
    container.innerHTML = `<div style="padding:24px;color:#ef4444">Error loading screen: ${e.message}</div>`;
  }
}

function updateNav(activeScreen) {
  document.querySelectorAll('.nav-item').forEach(el => {
    el.classList.toggle('active', el.dataset.screen === activeScreen);
  });
  const nav = document.getElementById('bottom-nav');
  nav.style.display = NAV_SCREENS.includes(activeScreen) ? 'flex' : 'none';
}

function handleHashChange() {
  const hash = location.hash.slice(1) || 'dashboard';
  const [screen, ...rest] = hash.split('?');
  const params = Object.fromEntries(new URLSearchParams(rest.join('?')));
  navigate(screen, params);
}

// ─── Theme ────────────────────────────────────────────────────
export function applyTheme(theme) {
  document.body.className = `theme-${theme}`;
  saveTheme(theme);
}

export function toggleTheme() {
  const current = document.body.classList.contains('theme-dark') ? 'dark' : 'light';
  applyTheme(current === 'dark' ? 'light' : 'dark');
}

// ─── Toast ────────────────────────────────────────────────────
export function showToast(message, type = '') {
  const container = document.getElementById('toast-container');
  const el = document.createElement('div');
  el.className = `toast${type ? ' ' + type : ''}`;
  el.textContent = message;
  container.appendChild(el);
  setTimeout(() => el.remove(), 3000);
}

// ─── Profile Setup ────────────────────────────────────────────
function showProfileSetup() {
  const container = document.getElementById('screen-container');
  container.innerHTML = `
    <div class="screen-content" style="padding-top:60px;text-align:center">
      <div style="font-size:56px;margin-bottom:16px">⚾</div>
      <h1 style="margin-bottom:8px">PowerUp Baseball</h1>
      <p style="margin-bottom:40px">Enter the player's info to get started.</p>
      <div class="field" style="text-align:left">
        <label class="field-label">Player Name</label>
        <input id="setup-name" class="field-input" type="text" placeholder="e.g. MJG" maxlength="30" />
      </div>
      <div class="field" style="text-align:left">
        <label class="field-label">Age</label>
        <input id="setup-age" class="field-input" type="number" placeholder="12" min="5" max="25" />
      </div>
      <button id="setup-save" class="btn btn-primary">Let's Go ⚡</button>
    </div>
  `;
  document.getElementById('setup-save').addEventListener('click', () => {
    const name = document.getElementById('setup-name').value.trim();
    const age  = parseInt(document.getElementById('setup-age').value, 10);
    if (!name) { alert('Enter a player name.'); return; }
    saveProfile({ id: generateId(), player_name: name, age: age || 0, created_at: new Date().toISOString() });
    location.hash = '#dashboard';
  });
}

// ─── Boot ─────────────────────────────────────────────────────
function boot() {
  applyTheme(getTheme());

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(e => console.warn('SW registration failed', e));
  }

  if (!getProfile()) {
    document.getElementById('bottom-nav').style.display = 'none';
    showProfileSetup();
    window.addEventListener('hashchange', handleHashChange, { once: true });
    return;
  }

  window.addEventListener('hashchange', handleHashChange);
  handleHashChange();
}

boot();

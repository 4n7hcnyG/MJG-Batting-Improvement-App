import { getMetrics, getPRCache, setPRCache } from './storage.js';

const PR_FIELDS = [
  { key: 'max_exit_velocity',      label: 'Max Exit Velocity',     unit: 'MPH', higher: true },
  { key: 'avg_exit_velocity',      label: 'Avg Exit Velocity',     unit: 'MPH', higher: true },
  { key: 'max_distance',           label: 'Longest Fly Ball',      unit: 'FT',  higher: true },
  { key: 'med_ball_throw_distance',label: 'Med Ball Throw',        unit: 'FT',  higher: true },
  { key: 'hard_contact_percentage',label: 'Hard Contact %',        unit: '%',   higher: true },
];

// Returns array of { key, label, unit, newValue } for each field that broke a PR.
export function detectPRs(newMetric) {
  const metrics = getMetrics();
  const broken = [];

  for (const field of PR_FIELDS) {
    const newVal = newMetric[field.key];
    if (newVal == null || isNaN(newVal)) continue;

    // Find best historical value (excluding the metric we just saved)
    const prevBest = metrics.reduce((best, m) => {
      if (m.id === newMetric.id) return best;
      const v = parseFloat(m[field.key]);
      if (isNaN(v)) return best;
      if (best == null) return v;
      return field.higher ? Math.max(best, v) : Math.min(best, v);
    }, null);

    // First-ever entry always counts as PR; otherwise compare
    const isNewPR = prevBest == null || (field.higher ? newVal > prevBest : newVal < prevBest);
    if (isNewPR) broken.push({ ...field, newValue: newVal });
  }

  if (broken.length > 0) {
    const cache = getPRCache();
    broken.forEach(b => { cache[b.key] = b.newValue; });
    setPRCache(cache);
  }

  return broken;
}

// Returns the current PR for a single field key, or null.
export function getPR(key) {
  const cache = getPRCache();
  if (cache[key] != null) return cache[key];

  // Rebuild from metrics if cache is empty
  const metrics = getMetrics();
  const field = PR_FIELDS.find(f => f.key === key);
  if (!field) return null;

  return metrics.reduce((best, m) => {
    const v = parseFloat(m[key]);
    if (isNaN(v)) return best;
    if (best == null) return v;
    return field.higher ? Math.max(best, v) : Math.min(best, v);
  }, null);
}

// CSS-only confetti — no external library.
export function triggerConfetti() {
  const container = document.getElementById('confetti-container');
  if (!container) return;

  const colors = ['#22c55e','#3b82f6','#f59e0b','#ef4444','#a855f7','#ec4899','#ffffff'];
  const pieces = 60;

  for (let i = 0; i < pieces; i++) {
    const el = document.createElement('div');
    el.className = 'confetti-piece';
    el.style.cssText = `
      left: ${Math.random() * 100}%;
      background: ${colors[Math.floor(Math.random() * colors.length)]};
      width: ${6 + Math.random() * 8}px;
      height: ${6 + Math.random() * 8}px;
      animation-duration: ${2 + Math.random() * 2}s;
      animation-delay: ${Math.random() * 0.6}s;
      transform: rotate(${Math.random() * 360}deg);
      border-radius: ${Math.random() > 0.5 ? '50%' : '2px'};
    `;
    container.appendChild(el);
  }

  setTimeout(() => { container.innerHTML = ''; }, 4000);
}

// Show the PR overlay listing each broken record.
export function showPROverlay(brokenPRs, onDismiss) {
  const overlay = document.createElement('div');
  overlay.className = 'pr-overlay';
  overlay.innerHTML = `
    <div class="pr-overlay-icon">🎉</div>
    <div class="pr-overlay-title">NEW PERSONAL RECORD!</div>
    <div class="pr-overlay-fields">${brokenPRs.map(b => `${b.label}: ${b.newValue} ${b.unit}`).join('<br>')}</div>
    <div class="pr-overlay-dismiss">Tap anywhere to continue</div>
  `;
  overlay.addEventListener('click', () => {
    overlay.remove();
    if (onDismiss) onDismiss();
  });
  document.body.appendChild(overlay);
}

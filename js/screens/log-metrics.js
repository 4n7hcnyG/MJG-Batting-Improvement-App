import { saveMetric, generateId, getTodayISO, getProfile } from '../storage.js';
import { detectPRs, triggerConfetti, showPROverlay } from '../prs.js';
import { showToast } from '../app.js';

const FIELDS = [
  { key: 'max_exit_velocity',       label: 'Max Exit Velocity',  unit: 'MPH', step: 0.5, min: 0, max: 120, default: 0 },
  { key: 'avg_exit_velocity',       label: 'Avg Exit Velocity',  unit: 'MPH', step: 0.5, min: 0, max: 120, default: 0 },
  { key: 'max_distance',            label: 'Max Distance',       unit: 'FT',  step: 1,   min: 0, max: 600, default: 0 },
  { key: 'med_ball_throw_distance', label: 'Med Ball Throw',     unit: 'FT',  step: 0.5, min: 0, max: 100, default: 0 },
];

const values = {};
let hardContactPct = 50;
let videoUrl = '';
let saveDebounce = false;

export function render(container) {
  const profile = getProfile();

  // Reset
  FIELDS.forEach(f => { values[f.key] = f.default; });
  hardContactPct = 50;
  videoUrl = '';

  container.innerHTML = `
    <div class="screen-header">
      <h1>📊 Log Metrics</h1>
    </div>
    <div class="screen-content">

      <p style="margin-bottom:20px;color:var(--text-muted)">
        ${profile?.player_name ? profile.player_name + ' — ' : ''}${formatDate(getTodayISO())}
      </p>

      <!-- Steppers -->
      ${FIELDS.map(f => `
        <div class="field">
          <label class="field-label">${f.label} <span style="color:var(--text-muted)">(${f.unit})</span></label>
          <div class="stepper" id="stepper-${f.key}">
            <button class="stepper-btn" data-action="dec" data-field="${f.key}">−</button>
            <div>
              <div class="stepper-value" id="val-${f.key}">${f.default.toFixed(f.step < 1 ? 1 : 0)}</div>
              <div class="stepper-unit">${f.unit}</div>
            </div>
            <button class="stepper-btn" data-action="inc" data-field="${f.key}">+</button>
          </div>
        </div>
      `).join('')}

      <!-- Broad Jump -->
      <div class="field">
        <label class="field-label">Broad Jump Distance</label>
        <input id="broad-jump" class="field-input" type="text" placeholder="e.g. 4'2&quot;" value="" />
      </div>

      <!-- Hard Contact Slider -->
      <div class="field">
        <label class="field-label">Hard Contact %</label>
        <div class="slider-value" id="hc-val">50%</div>
        <div class="slider-wrap">
          <input id="hc-slider" type="range" min="0" max="100" step="5" value="50" />
        </div>
      </div>

      <!-- Video URL -->
      <div class="field">
        <label class="field-label">Video Link (optional)</label>
        <input id="video-url" class="field-input" type="url" placeholder="Paste Google Drive / YouTube link" />
      </div>

      <!-- Save -->
      <button id="save-btn" class="btn btn-primary" style="margin-top:8px">SAVE METRICS 💾</button>

    </div>
  `;

  // Stepper events
  container.querySelectorAll('.stepper-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const field  = btn.dataset.field;
      const action = btn.dataset.action;
      const def    = FIELDS.find(f => f.key === field);
      const delta  = action === 'inc' ? def.step : -def.step;
      values[field] = Math.max(def.min, Math.min(def.max, +(values[field] + delta).toFixed(2)));
      const el = document.getElementById(`val-${field}`);
      el.textContent = values[field].toFixed(def.step < 1 ? 1 : 0);
    });
  });

  // Slider
  document.getElementById('hc-slider').addEventListener('input', e => {
    hardContactPct = parseInt(e.target.value, 10);
    document.getElementById('hc-val').textContent = hardContactPct + '%';
  });

  // Save
  document.getElementById('save-btn').addEventListener('click', () => {
    if (saveDebounce) return;
    saveDebounce = true;
    setTimeout(() => { saveDebounce = false; }, 1500);

    const metric = {
      id: generateId(),
      profile_id: 'default',
      date: getTodayISO(),
      ...Object.fromEntries(FIELDS.map(f => [f.key, values[f.key]])),
      broad_jump_distance: document.getElementById('broad-jump').value.trim(),
      hard_contact_percentage: hardContactPct,
      video_url: document.getElementById('video-url').value.trim(),
      created_at: new Date().toISOString(),
    };

    saveMetric(metric);

    const broken = detectPRs(metric);
    if (broken.length > 0) {
      triggerConfetti();
      showPROverlay(broken, () => {
        showToast('Metrics saved!', 'success');
        resetForm(container);
      });
    } else {
      showToast('Metrics saved!', 'success');
      resetForm(container);
    }
  });
}

function resetForm(container) {
  FIELDS.forEach(f => {
    values[f.key] = f.default;
    const el = document.getElementById(`val-${f.key}`);
    if (el) el.textContent = f.default.toFixed(f.step < 1 ? 1 : 0);
  });
  const broadJump = document.getElementById('broad-jump');
  if (broadJump) broadJump.value = '';
  const slider = document.getElementById('hc-slider');
  if (slider) { slider.value = 50; document.getElementById('hc-val').textContent = '50%'; }
  const vid = document.getElementById('video-url');
  if (vid) vid.value = '';
  hardContactPct = 50;
  videoUrl = '';
}

function formatDate(iso) {
  const d = new Date(iso + 'T00:00:00');
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
}

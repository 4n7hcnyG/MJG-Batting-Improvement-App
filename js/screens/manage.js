import {
  getExercises, saveCustomExercise, deleteCustomExercise,
  getWorkouts, saveCustomWorkout, deleteCustomWorkout,
  generateId,
} from '../storage.js';
import { showToast } from '../app.js';

const CATEGORIES = ['Warm-Up','Explosion','Speed Booster','Intent','Finale','Mechanics'];

export function render(container) {
  container.innerHTML = `
    <div class="screen-header">
      <h1>⚙️ Manage</h1>
    </div>
    <div class="screen-content">
      <div class="tab-row">
        <button class="tab-btn active" id="tab-exercises">Exercises</button>
        <button class="tab-btn" id="tab-workouts">Workouts</button>
      </div>
      <div id="tab-content"></div>
    </div>
  `;

  document.getElementById('tab-exercises').addEventListener('click', () => {
    document.getElementById('tab-exercises').classList.add('active');
    document.getElementById('tab-workouts').classList.remove('active');
    renderExercisesTab(document.getElementById('tab-content'));
  });

  document.getElementById('tab-workouts').addEventListener('click', () => {
    document.getElementById('tab-workouts').classList.add('active');
    document.getElementById('tab-exercises').classList.remove('active');
    renderWorkoutsTab(document.getElementById('tab-content'));
  });

  renderExercisesTab(document.getElementById('tab-content'));
}

// ── Exercises Tab ─────────────────────────────────────────────
function renderExercisesTab(contentEl) {
  const exercises = getExercises();

  contentEl.innerHTML = `
    <button id="add-ex-btn" class="btn btn-primary" style="margin-bottom:20px">＋ Add New Exercise</button>
    <div id="add-ex-form" style="display:none">
      ${renderExerciseForm()}
    </div>
    <div class="section-title">All Exercises (${exercises.length})</div>
    <div id="ex-list">
      ${renderExerciseList(exercises)}
    </div>
  `;

  document.getElementById('add-ex-btn').addEventListener('click', () => {
    const form = document.getElementById('add-ex-form');
    const isVisible = form.style.display !== 'none';
    form.style.display = isVisible ? 'none' : 'block';
    document.getElementById('add-ex-btn').textContent = isVisible ? '＋ Add New Exercise' : '✕ Cancel';
  });

  document.getElementById('ex-save-btn').addEventListener('click', () => {
    const name     = document.getElementById('ex-name').value.trim();
    const category = document.getElementById('ex-category').value;
    const minutes  = parseInt(document.getElementById('ex-minutes').value, 10);

    if (!name || !category || isNaN(minutes) || minutes < 1) {
      showToast('Name, category, and minutes are required.', '');
      return;
    }

    const ex = {
      id:          generateId(),
      name,
      category,
      est_minutes: minutes,
      description: document.getElementById('ex-desc').value.trim(),
      sets_reps:   document.getElementById('ex-sets').value.trim(),
      youtube_url: document.getElementById('ex-yt').value.trim(),
      isDefault:   false,
    };

    saveCustomExercise(ex);
    showToast('Exercise added!', 'success');
    renderExercisesTab(contentEl);
  });

  bindExerciseDeleteButtons(contentEl, contentEl);
}

function renderExerciseForm(ex = {}) {
  return `
    <div class="card" style="margin-bottom:20px">
      <div class="field">
        <label class="field-label">Name *</label>
        <input id="ex-name" class="field-input" type="text" placeholder="e.g. Band Pull-Aparts" value="${ex.name || ''}" />
      </div>
      <div class="field">
        <label class="field-label">Category *</label>
        <select id="ex-category" class="field-select">
          <option value="">Select category…</option>
          ${CATEGORIES.map(c => `<option value="${c}" ${ex.category === c ? 'selected' : ''}>${c}</option>`).join('')}
        </select>
      </div>
      <div class="field">
        <label class="field-label">Est. Minutes *</label>
        <div class="stepper" style="max-width:200px">
          <button class="stepper-btn" id="min-dec">−</button>
          <div>
            <div class="stepper-value" id="min-val">${ex.est_minutes || 3}</div>
            <div class="stepper-unit">min</div>
          </div>
          <button class="stepper-btn" id="min-inc">+</button>
        </div>
        <input type="hidden" id="ex-minutes" value="${ex.est_minutes || 3}" />
      </div>
      <div class="field">
        <label class="field-label">Description</label>
        <textarea id="ex-desc" class="field-input" rows="2" placeholder="Drill description…" style="resize:vertical">${ex.description || ''}</textarea>
      </div>
      <div class="field">
        <label class="field-label">Sets / Reps</label>
        <input id="ex-sets" class="field-input" type="text" placeholder="e.g. 3 sets × 10 reps" value="${ex.sets_reps || ''}" />
      </div>
      <div class="field">
        <label class="field-label">YouTube URL <span style="color:var(--text-muted)">(optional)</span></label>
        <input id="ex-yt" class="field-input" type="url" placeholder="https://youtube.com/watch?v=…" value="${ex.youtube_url || ''}" />
        <div id="yt-preview" style="margin-top:8px;display:${ex.youtube_url ? 'block' : 'none'}">
          <a href="${ex.youtube_url || ''}" target="_blank" rel="noopener" class="btn btn-yt btn-sm" style="display:inline-flex;text-decoration:none">▶ Preview Link</a>
        </div>
      </div>
      <button id="ex-save-btn" class="btn btn-primary">Save Exercise</button>
    </div>
  `;
}

function renderExerciseList(exercises) {
  return exercises.map(ex => `
    <div class="manage-item" id="ex-item-${ex.id}">
      <div class="manage-item-info">
        <div class="manage-item-name">${ex.name}</div>
        <div class="manage-item-sub">
          ${ex.category} · ${ex.est_minutes} min · ${ex.sets_reps || '—'}
          ${ex.youtube_url ? ` · <a href="${ex.youtube_url}" target="_blank" rel="noopener" style="color:var(--accent)">▶ Watch</a>` : ''}
        </div>
      </div>
      <span class="manage-item-badge ${ex.isDefault ? '' : 'custom'}">${ex.isDefault ? 'Default' : 'Custom'}</span>
      ${!ex.isDefault ? `<button class="btn btn-sm btn-danger" data-delete-ex="${ex.id}" style="min-width:48px;padding:0 10px">✕</button>` : ''}
    </div>
  `).join('');
}

function bindExerciseDeleteButtons(container, contentEl) {
  container.querySelectorAll('[data-delete-ex]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.deleteEx;
      if (!confirm('Delete this exercise?')) return;
      deleteCustomExercise(id);
      showToast('Exercise deleted.', '');
      renderExercisesTab(contentEl);
    });
  });
}

// ── Workouts Tab ──────────────────────────────────────────────
function renderWorkoutsTab(contentEl) {
  const workouts  = getWorkouts();
  const exercises = getExercises();
  const exMap     = Object.fromEntries(exercises.map(e => [e.id, e]));

  contentEl.innerHTML = `
    <button id="add-wkt-btn" class="btn btn-primary" style="margin-bottom:20px">＋ Add New Workout</button>
    <div id="add-wkt-form" style="display:none">
      ${renderWorkoutForm(exercises)}
    </div>
    <div class="section-title">All Workouts (${workouts.length})</div>
    <div id="wkt-list">
      ${renderWorkoutList(workouts, exMap)}
    </div>
  `;

  document.getElementById('add-wkt-btn').addEventListener('click', () => {
    const form = document.getElementById('add-wkt-form');
    const isVisible = form.style.display !== 'none';
    form.style.display = isVisible ? 'none' : 'block';
    document.getElementById('add-wkt-btn').textContent = isVisible ? '＋ Add New Workout' : '✕ Cancel';
  });

  // Watch exercise checkboxes to update total time
  contentEl.addEventListener('change', e => {
    if (e.target.classList.contains('wkt-ex-check')) {
      const checkedIds = [...contentEl.querySelectorAll('.wkt-ex-check:checked')].map(c => c.value);
      const total = checkedIds.reduce((s, id) => s + (exMap[id]?.est_minutes || 0), 0);
      const el = document.getElementById('wkt-total-time');
      if (el) el.textContent = total + ' min';
    }
  });

  document.getElementById('wkt-save-btn')?.addEventListener('click', () => {
    const name = document.getElementById('wkt-name').value.trim();
    const goal = document.getElementById('wkt-goal').value.trim();
    const selectedIds = [...contentEl.querySelectorAll('.wkt-ex-check:checked')].map(c => c.value);

    if (!name) { showToast('Workout name is required.', ''); return; }
    if (selectedIds.length === 0) { showToast('Select at least one exercise.', ''); return; }

    saveCustomWorkout({
      id: generateId(),
      name,
      goal,
      exercise_ids: selectedIds,
      isDefault: false,
    });
    showToast('Workout added!', 'success');
    renderWorkoutsTab(contentEl);
  });

  contentEl.querySelectorAll('[data-delete-wkt]').forEach(btn => {
    btn.addEventListener('click', () => {
      if (!confirm('Delete this workout?')) return;
      deleteCustomWorkout(btn.dataset.deleteWkt);
      showToast('Workout deleted.', '');
      renderWorkoutsTab(contentEl);
    });
  });
}

function renderWorkoutForm(exercises) {
  const byCategory = {};
  exercises.forEach(ex => {
    if (!byCategory[ex.category]) byCategory[ex.category] = [];
    byCategory[ex.category].push(ex);
  });

  return `
    <div class="card" style="margin-bottom:20px">
      <div class="field">
        <label class="field-label">Workout Name *</label>
        <input id="wkt-name" class="field-input" type="text" placeholder="e.g. Arm Strength Focus" />
      </div>
      <div class="field">
        <label class="field-label">Goal / Description</label>
        <input id="wkt-goal" class="field-input" type="text" placeholder="e.g. Build arm strength and extension" />
      </div>
      <div class="field">
        <label class="field-label">Select Exercises</label>
        <div class="time-counter-bar" style="margin-bottom:12px">
          <span class="time-counter-label">⏱ Total Time</span>
          <span class="time-counter-value" id="wkt-total-time">0 min</span>
        </div>
        ${Object.entries(byCategory).map(([cat, exs]) => `
          <div class="section-title" style="margin-top:12px">${cat}</div>
          ${exs.map(ex => `
            <label class="check-row" style="cursor:pointer">
              <input type="checkbox" class="wkt-ex-check" value="${ex.id}" style="display:none" />
              <div class="check-box" id="cb-${ex.id}"></div>
              <div class="check-text">
                <div class="check-name">${ex.name}</div>
                <div class="check-sub">${ex.sets_reps || ''} · ${ex.est_minutes} min</div>
              </div>
            </label>
          `).join('')}
        `).join('')}
      </div>
      <button id="wkt-save-btn" class="btn btn-primary">Save Workout</button>
    </div>
  `;
}

function renderWorkoutList(workouts, exMap) {
  return workouts.map(wkt => {
    const totalMin = wkt.exercise_ids.reduce((s, id) => s + (exMap[id]?.est_minutes || 0), 0);
    return `
      <div class="manage-item" style="flex-direction:column;align-items:flex-start;gap:8px" id="wkt-item-${wkt.id}">
        <div class="row" style="width:100%;align-items:center">
          <div class="manage-item-info">
            <div class="manage-item-name">${wkt.name}</div>
            <div class="manage-item-sub">${wkt.goal || ''} · ~${totalMin} min · ${wkt.exercise_ids.length} exercises</div>
          </div>
          <span class="manage-item-badge ${wkt.isDefault ? '' : 'custom'}">${wkt.isDefault ? 'Default' : 'Custom'}</span>
          ${!wkt.isDefault ? `<button class="btn btn-sm btn-danger" data-delete-wkt="${wkt.id}" style="min-width:48px;padding:0 10px">✕</button>` : ''}
        </div>
        <div style="padding-left:0;width:100%;font-size:13px;color:var(--text-muted)">
          ${wkt.exercise_ids.map(id => exMap[id]?.name || id).join(' · ')}
        </div>
      </div>
    `;
  }).join('');
}

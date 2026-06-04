import { getWorkouts, getExercises } from '../storage.js';
import { APP_STATE } from '../app.js';

let selectedTemplateId = null;
let selectedExerciseIds = [];

export function render(container) {
  const workouts   = getWorkouts();
  const exercises  = getExercises();
  const exerciseMap = Object.fromEntries(exercises.map(e => [e.id, e]));

  container.innerHTML = `
    <div class="screen-header">
      <a href="#dashboard" class="btn btn-ghost btn-sm" style="min-width:48px">‹</a>
      <h1>Choose Workout</h1>
    </div>
    <div class="screen-content">

      <!-- Live time counter -->
      <div class="time-counter-bar" id="time-bar" style="display:none">
        <span class="time-counter-label">⏱ Estimated Total Time</span>
        <span class="time-counter-value" id="time-total">0 min</span>
      </div>

      <!-- Template cards -->
      <div id="template-list">
        ${workouts.map(wkt => renderTemplateCard(wkt, exercises, exerciseMap)).join('')}
      </div>

      <!-- Begin button -->
      <div style="margin-top:8px">
        <button id="begin-btn" class="btn btn-primary" disabled>BEGIN WORKOUT ▶</button>
      </div>
    </div>

    <!-- Exercise picker modal (hidden) -->
    <div id="ex-modal" class="modal-overlay" style="display:none">
      <div class="modal-sheet">
        <div class="modal-handle"></div>
        <div class="modal-title">Add Exercise</div>
        <div class="row" style="margin-bottom:16px">
          <input id="ex-search" class="field-input" type="text" placeholder="Search exercises…" style="flex:1" />
          <button id="ex-modal-close" class="btn btn-ghost btn-sm">✕</button>
        </div>
        <div id="ex-category-filter" class="row" style="flex-wrap:wrap;gap:8px;margin-bottom:16px"></div>
        <div id="ex-modal-list"></div>
      </div>
    </div>
  `;

  bindEvents(container, workouts, exercises, exerciseMap);
}

function renderTemplateCard(wkt, exercises, exerciseMap) {
  const totalMin = calcTime(wkt.exercise_ids, exerciseMap);
  return `
    <div class="template-card" id="card-${wkt.id}" data-id="${wkt.id}">
      <div class="template-card-header" data-id="${wkt.id}">
        <div class="template-card-info">
          <div class="template-card-name">${wkt.name}</div>
          <div class="template-card-goal">${wkt.goal}</div>
        </div>
        <div class="template-card-time">~${totalMin}m</div>
      </div>
      <div class="template-card-body" id="body-${wkt.id}">
        <div class="time-counter-bar" style="margin-top:16px">
          <span class="time-counter-label">⏱ Total Time</span>
          <span class="time-counter-value" id="inner-time-${wkt.id}">${totalMin} min</span>
        </div>
        <div id="ex-list-${wkt.id}">
          ${wkt.exercise_ids.map(id => renderExRow(id, exerciseMap[id], true)).join('')}
        </div>
        <button class="btn btn-ghost btn-sm mt-12" id="add-ex-${wkt.id}" data-wkt="${wkt.id}">
          ＋ Add Exercise
        </button>
      </div>
    </div>
  `;
}

function renderExRow(id, ex, checked) {
  if (!ex) return '';
  return `
    <div class="check-row ex-row" data-id="${id}" data-wkt="">
      <div class="check-box ${checked ? 'checked' : ''}" data-id="${id}">${checked ? '✓' : ''}</div>
      <div class="check-text">
        <div class="check-name">${ex.name}</div>
        <div class="check-sub">${ex.sets_reps}${ex.youtube_url ? ' · <a href="' + ex.youtube_url + '" target="_blank" rel="noopener" style="color:var(--accent)">▶ Watch</a>' : ''}</div>
      </div>
      <div class="check-time">${ex.est_minutes}m</div>
    </div>
  `;
}

function calcTime(ids, exerciseMap) {
  return ids.reduce((sum, id) => sum + (exerciseMap[id]?.est_minutes || 0), 0);
}

function bindEvents(container, workouts, exercises, exerciseMap) {
  let activeWktId = null;

  // Template card tap → select
  container.querySelectorAll('.template-card-header').forEach(header => {
    header.addEventListener('click', () => {
      const id = header.dataset.id;
      if (activeWktId === id) {
        // Deselect
        document.getElementById(`card-${id}`).classList.remove('selected');
        activeWktId = null;
        selectedTemplateId = null;
        selectedExerciseIds = [];
        updateBeginBtn();
        updateTimeBar(container);
        return;
      }

      // Deselect previous
      if (activeWktId) document.getElementById(`card-${activeWktId}`)?.classList.remove('selected');

      activeWktId = id;
      selectedTemplateId = id;
      const wkt = workouts.find(w => w.id === id);
      selectedExerciseIds = [...wkt.exercise_ids];

      document.getElementById(`card-${id}`).classList.add('selected');
      updateBeginBtn();
      updateTimeBar(container);
    });
  });

  // Exercise checkbox toggle
  container.addEventListener('click', e => {
    const row = e.target.closest('.ex-row');
    if (!row) return;
    const exId = row.dataset.id;
    const box  = row.querySelector('.check-box');

    const idx = selectedExerciseIds.indexOf(exId);
    if (idx >= 0) {
      selectedExerciseIds.splice(idx, 1);
      box.classList.remove('checked');
      box.textContent = '';
    } else {
      selectedExerciseIds.push(exId);
      box.classList.add('checked');
      box.textContent = '✓';
    }

    updateTimeOnCard(activeWktId, exerciseMap);
    updateBeginBtn();
  });

  // Add exercise buttons
  container.querySelectorAll('[id^="add-ex-"]').forEach(btn => {
    btn.addEventListener('click', () => {
      openExModal(container, exercises, exerciseMap, btn.dataset.wkt || activeWktId);
    });
  });

  // Begin button
  document.getElementById('begin-btn').addEventListener('click', () => {
    if (selectedExerciseIds.length === 0) return;
    APP_STATE.activeWorkout = {
      templateId: selectedTemplateId,
      exerciseIds: [...selectedExerciseIds],
      startTime: Date.now(),
    };
    APP_STATE.activeExerciseIdx = 0;
    location.hash = '#active-workout';
  });
}

function updateTimeBar(container) {
  const bar = document.getElementById('time-bar');
  if (!bar) return;
  bar.style.display = selectedExerciseIds.length > 0 ? 'flex' : 'none';
}

function updateTimeOnCard(wktId, exerciseMap) {
  if (!wktId) return;
  const total = calcTime(selectedExerciseIds, exerciseMap);
  const el = document.getElementById(`inner-time-${wktId}`);
  if (el) el.textContent = total + ' min';
}

function updateBeginBtn() {
  const btn = document.getElementById('begin-btn');
  if (!btn) return;
  btn.disabled = selectedExerciseIds.length === 0;
  btn.textContent = selectedExerciseIds.length > 0
    ? `BEGIN WORKOUT (${selectedExerciseIds.length} exercises) ▶`
    : 'BEGIN WORKOUT ▶';
}

// ── Exercise Picker Modal ─────────────────────────────────────
const CATEGORIES = ['All','Warm-Up','Explosion','Speed Booster','Intent','Finale','Mechanics'];

function openExModal(container, exercises, exerciseMap, wktId) {
  const modal   = document.getElementById('ex-modal');
  const list    = document.getElementById('ex-modal-list');
  const search  = document.getElementById('ex-search');
  const catRow  = document.getElementById('ex-category-filter');
  let activeCat = 'All';

  modal.style.display = 'flex';

  // Category filter pills
  catRow.innerHTML = CATEGORIES.map(c => `
    <button class="btn btn-sm ${c === activeCat ? 'btn-primary' : 'btn-ghost'}" data-cat="${c}" style="padding:0 14px;min-height:40px">${c}</button>
  `).join('');

  catRow.querySelectorAll('button').forEach(btn => {
    btn.addEventListener('click', () => {
      activeCat = btn.dataset.cat;
      catRow.querySelectorAll('button').forEach(b => b.className = `btn btn-sm btn-ghost`);
      btn.className = 'btn btn-sm btn-primary';
      renderModalList(exercises, list, search.value, activeCat, wktId, exerciseMap);
    });
  });

  search.addEventListener('input', () => renderModalList(exercises, list, search.value, activeCat, wktId, exerciseMap));
  search.value = '';
  renderModalList(exercises, list, '', activeCat, wktId, exerciseMap);

  document.getElementById('ex-modal-close').addEventListener('click', () => { modal.style.display = 'none'; });
  modal.addEventListener('click', e => { if (e.target === modal) modal.style.display = 'none'; });
}

function renderModalList(exercises, listEl, query, category, wktId, exerciseMap) {
  const q = query.toLowerCase().trim();
  const filtered = exercises.filter(ex => {
    const matchCat = category === 'All' || ex.category === category;
    const matchQ   = !q || ex.name.toLowerCase().includes(q) || ex.category.toLowerCase().includes(q);
    return matchCat && matchQ;
  });

  listEl.innerHTML = filtered.length === 0
    ? '<p style="text-align:center;padding:24px;color:var(--text-muted)">No exercises found.</p>'
    : filtered.map(ex => {
        const alreadyAdded = selectedExerciseIds.includes(ex.id);
        return `
          <div class="manage-item" style="cursor:pointer" data-ex-id="${ex.id}">
            <div class="manage-item-info">
              <div class="manage-item-name">${ex.name}</div>
              <div class="manage-item-sub">${ex.category} · ${ex.est_minutes} min · ${ex.sets_reps}</div>
            </div>
            ${alreadyAdded
              ? '<span class="manage-item-badge">Added ✓</span>'
              : '<span class="manage-item-badge custom">＋ Add</span>'
            }
          </div>
        `;
      }).join('');

  listEl.querySelectorAll('[data-ex-id]').forEach(row => {
    row.addEventListener('click', () => {
      const exId = row.dataset.exId;
      if (selectedExerciseIds.includes(exId)) return;

      selectedExerciseIds.push(exId);
      const ex = exerciseMap[exId];

      // Append to the active workout card's exercise list
      const exList = document.getElementById(`ex-list-${wktId}`);
      if (exList) {
        exList.insertAdjacentHTML('beforeend', renderExRow(exId, ex, true));
      }

      updateTimeOnCard(wktId, exerciseMap);
      updateBeginBtn();

      // Re-render modal list to show "Added ✓"
      renderModalList(exercises, listEl, document.getElementById('ex-search').value,
        document.querySelector('#ex-category-filter .btn-primary')?.dataset.cat || 'All',
        wktId, exerciseMap);
    });
  });
}

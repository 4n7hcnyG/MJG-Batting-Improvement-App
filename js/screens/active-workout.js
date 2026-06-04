import { getExercises, saveWorkoutLog, generateId, getTodayISO, getWorkouts } from '../storage.js';
import { APP_STATE, showToast } from '../app.js';

let timerInterval = null;
let timerRemaining = 0;
let timerRunning = false;

export function render(container) {
  const state = APP_STATE.activeWorkout;
  if (!state || !state.exerciseIds || state.exerciseIds.length === 0) {
    container.innerHTML = `
      <div class="screen-content empty-state">
        <div class="empty-state-icon">🏋️</div>
        <div class="empty-state-title">No workout selected</div>
        <div class="empty-state-text">Go back and choose a workout template.</div>
        <a href="#workout-selector" class="btn btn-primary mt-24" style="display:flex;text-decoration:none">Choose Workout</a>
      </div>`;
    return;
  }

  const exercises  = getExercises();
  const exerciseMap = Object.fromEntries(exercises.map(e => [e.id, e]));
  const list        = state.exerciseIds.map(id => exerciseMap[id]).filter(Boolean);
  const idx         = APP_STATE.activeExerciseIdx;

  clearInterval(timerInterval);
  timerRunning = false;

  renderExercise(container, list, idx, exerciseMap);
}

function renderExercise(container, list, idx, exerciseMap) {
  APP_STATE.activeExerciseIdx = idx;
  const ex      = list[idx];
  const total   = list.length;
  const isLast  = idx === total - 1;
  const pct     = Math.round((idx / total) * 100);
  const minsLeft = list.slice(idx).reduce((s, e) => s + (e?.est_minutes || 0), 0);

  const hasTimer = ex?.est_minutes > 0;
  timerRemaining = (ex?.est_minutes || 0) * 60;
  timerRunning   = false;

  container.innerHTML = `
    <div class="screen-header">
      <button id="back-btn" class="btn btn-ghost btn-sm" style="min-width:48px">✕</button>
      <h1 style="font-size:17px">Active Workout</h1>
    </div>
    <div class="screen-content">

      <!-- Progress -->
      <div class="progress-label">Exercise ${idx + 1} of ${total} · ~${minsLeft} min remaining</div>
      <div class="progress-bar-wrap">
        <div class="progress-bar-fill" style="width:${pct}%"></div>
      </div>

      <!-- Exercise card -->
      <div class="exercise-card-active">
        <div class="tag ${(ex?.category || '').toLowerCase().replace(/ /g,'-')}">${ex?.category || ''}</div>
        <div class="exercise-name-active mt-12">${ex?.name || 'Unknown'}</div>
        <div class="exercise-sets mt-12">${ex?.sets_reps || ''}</div>
        <div class="exercise-desc mt-12">${ex?.description || ''}</div>
        ${ex?.youtube_url
          ? `<a href="${ex.youtube_url}" target="_blank" rel="noopener" class="btn btn-yt mt-16" style="display:inline-flex;text-decoration:none">▶ Watch Drill</a>`
          : ''}
      </div>

      <!-- Timer -->
      ${hasTimer ? `
        <div id="timer-display" class="timer-display">${formatTime(timerRemaining)}</div>
        <div class="timer-controls">
          <button id="timer-toggle" class="btn btn-secondary" style="flex:1">▶ Start Timer</button>
          <button id="timer-reset" class="btn btn-ghost btn-sm" style="min-width:80px">Reset</button>
        </div>
      ` : ''}

      <!-- Done / Complete -->
      ${isLast
        ? `<button id="complete-btn" class="btn btn-primary" style="background:var(--accent-blue)">✓ COMPLETE SESSION</button>`
        : `<button id="done-btn" class="btn btn-primary">✓ DONE — NEXT EXERCISE</button>`
      }

      <!-- Exercise list preview -->
      <div style="margin-top:24px">
        <div class="section-title">Remaining</div>
        ${list.map((e, i) => `
          <div class="row" style="padding:10px 0;border-bottom:1px solid var(--border);opacity:${i < idx ? '0.4' : i === idx ? '1' : '0.65'}">
            <span style="font-size:16px;margin-right:8px">${i < idx ? '✓' : i === idx ? '▶' : '○'}</span>
            <span style="flex:1;font-size:15px;font-weight:${i === idx ? '800' : '500'}">${e?.name}</span>
            <span style="font-size:13px;color:var(--text-muted)">${e?.est_minutes}m</span>
          </div>
        `).join('')}
      </div>
    </div>
  `;

  // Back / exit
  document.getElementById('back-btn').addEventListener('click', () => {
    if (confirm('Exit this workout? Progress will be lost.')) {
      clearInterval(timerInterval);
      APP_STATE.activeWorkout = null;
      APP_STATE.activeExerciseIdx = 0;
      location.hash = '#dashboard';
    }
  });

  // Timer
  if (hasTimer) {
    const display = document.getElementById('timer-display');
    const toggle  = document.getElementById('timer-toggle');
    const reset   = document.getElementById('timer-reset');

    toggle.addEventListener('click', () => {
      if (timerRunning) {
        clearInterval(timerInterval);
        timerRunning = false;
        toggle.textContent = '▶ Resume Timer';
      } else {
        timerRunning = true;
        toggle.textContent = '⏸ Pause Timer';
        timerInterval = setInterval(() => {
          timerRemaining--;
          display.textContent = formatTime(timerRemaining);
          if (timerRemaining <= 10) display.className = 'timer-display danger';
          else if (timerRemaining <= 30) display.className = 'timer-display warning';

          if (timerRemaining <= 0) {
            clearInterval(timerInterval);
            timerRunning = false;
            toggle.textContent = '▶ Start Timer';
            display.textContent = 'DONE!';
            display.className = 'timer-display';
            if ('vibrate' in navigator) navigator.vibrate([200, 100, 200]);
          }
        }, 1000);
      }
    });

    reset.addEventListener('click', () => {
      clearInterval(timerInterval);
      timerRunning = false;
      timerRemaining = (ex?.est_minutes || 0) * 60;
      display.textContent = formatTime(timerRemaining);
      display.className = 'timer-display';
      toggle.textContent = '▶ Start Timer';
    });
  }

  // Next exercise
  const doneBtn = document.getElementById('done-btn');
  if (doneBtn) {
    doneBtn.addEventListener('click', () => {
      clearInterval(timerInterval);
      renderExercise(container, list, idx + 1, exerciseMap);
    });
  }

  // Complete session
  const completeBtn = document.getElementById('complete-btn');
  if (completeBtn) {
    completeBtn.addEventListener('click', () => {
      clearInterval(timerInterval);
      completeSession(list);
    });
  }
}

function completeSession(list) {
  const state    = APP_STATE.activeWorkout;
  const duration = Math.round((Date.now() - state.startTime) / 60000);

  saveWorkoutLog({
    id: generateId(),
    profile_id: 'default',
    date: getTodayISO(),
    template_id: state.templateId,
    exercise_ids_completed: list.map(e => e.id),
    session_notes: '',
    duration_actual_minutes: duration,
    created_at: new Date().toISOString(),
  });

  APP_STATE.activeWorkout = null;
  APP_STATE.activeExerciseIdx = 0;

  showToast('🎉 Session complete! Great work!', 'success');
  location.hash = '#dashboard';
}

function formatTime(secs) {
  const m = Math.floor(secs / 60);
  const s = Math.max(0, secs % 60);
  return `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
}

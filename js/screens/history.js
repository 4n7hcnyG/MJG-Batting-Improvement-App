import { getWorkoutLogs, getWorkouts, getExercises, getMetrics } from '../storage.js';

export function render(container) {
  const logs      = getWorkoutLogs().sort((a, b) => b.date.localeCompare(a.date));
  const workouts  = getWorkouts();
  const exercises = getExercises();
  const metrics   = getMetrics();

  const wktMap = Object.fromEntries(workouts.map(w => [w.id, w]));
  const exMap  = Object.fromEntries(exercises.map(e => [e.id, e]));

  container.innerHTML = `
    <div class="screen-header">
      <h1>📋 History</h1>
    </div>
    <div class="screen-content">
      ${logs.length === 0 ? emptyState() : logs.map(log => renderLog(log, wktMap, exMap, metrics)).join('')}
    </div>
  `;

  container.querySelectorAll('.history-header').forEach(header => {
    header.addEventListener('click', () => {
      const item = header.closest('.history-item');
      item.classList.toggle('open');
    });
  });
}

function renderLog(log, wktMap, exMap, metrics) {
  const wkt    = wktMap[log.template_id];
  const exList = (log.exercise_ids_completed || []).map(id => exMap[id]).filter(Boolean);
  const sameMetric = metrics.find(m => m.date === log.date);
  const dateStr = formatDate(log.date);
  const total   = exList.length;

  return `
    <div class="history-item">
      <div class="history-header">
        <div class="history-date">${dateStr}</div>
        <div class="history-info">
          <div class="history-name">${wkt?.name || 'Custom Session'}</div>
          <div class="history-sub">${total} exercise${total !== 1 ? 's' : ''}</div>
        </div>
        <div class="history-duration">${log.duration_actual_minutes || '?'} min</div>
      </div>
      <div class="history-body">
        ${exList.map(ex => `
          <div class="check-row" style="cursor:default">
            <div class="check-box checked">✓</div>
            <div class="check-text">
              <div class="check-name">${ex.name}</div>
              <div class="check-sub">${ex.sets_reps || ''}</div>
            </div>
            <div class="check-time">${ex.est_minutes}m</div>
          </div>
        `).join('')}
        ${log.session_notes ? `<p style="margin-top:12px;font-size:14px">${log.session_notes}</p>` : ''}
        ${sameMetric ? `
          <div class="divider"></div>
          <div class="section-title">Metrics logged same day</div>
          <div class="row" style="flex-wrap:wrap;gap:8px">
            ${sameMetric.max_exit_velocity ? `<span class="tag">⚡ ${sameMetric.max_exit_velocity} MPH</span>` : ''}
            ${sameMetric.max_distance ? `<span class="tag">🚀 ${sameMetric.max_distance} FT</span>` : ''}
            ${sameMetric.hard_contact_percentage ? `<span class="tag">🎯 ${sameMetric.hard_contact_percentage}% HC</span>` : ''}
          </div>
        ` : ''}
      </div>
    </div>
  `;
}

function emptyState() {
  return `
    <div class="empty-state">
      <div class="empty-state-icon">📋</div>
      <div class="empty-state-title">No sessions yet</div>
      <div class="empty-state-text">Complete your first workout to start building your history.</div>
      <a href="#workout-selector" class="btn btn-primary mt-24" style="display:flex;text-decoration:none">Start First Workout</a>
    </div>
  `;
}

function formatDate(iso) {
  const d = new Date(iso + 'T00:00:00');
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}

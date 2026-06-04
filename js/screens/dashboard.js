import { getProfile, getMetrics, getWorkoutLogs } from '../storage.js';
import { getPR } from '../prs.js';
import { toggleTheme } from '../app.js';

export function render(container) {
  const profile = getProfile();
  const metrics = getMetrics();
  const logs    = getWorkoutLogs();

  const maxVelo = getPR('max_exit_velocity');
  const maxDist = getPR('max_distance');

  container.innerHTML = `
    <div class="screen-header">
      <h1>⚾ ${profile?.player_name || 'PowerUp'}</h1>
      <button class="theme-toggle" id="theme-btn">🌓</button>
    </div>
    <div class="screen-content">

      <!-- PR Badges -->
      <div class="pr-row">
        <div class="pr-badge">
          <div class="pr-badge-icon">⚡</div>
          <div class="pr-badge-label">Max Exit Velo</div>
          <div class="pr-badge-value">${maxVelo != null ? maxVelo : '--'}</div>
          <div class="pr-badge-unit">MPH</div>
        </div>
        <div class="pr-badge">
          <div class="pr-badge-icon">🚀</div>
          <div class="pr-badge-label">Longest Fly Ball</div>
          <div class="pr-badge-value">${maxDist != null ? maxDist : '--'}</div>
          <div class="pr-badge-unit">FT</div>
        </div>
      </div>

      <!-- CTA -->
      <a href="#workout-selector" class="btn btn-primary" style="display:flex;text-decoration:none;margin-bottom:20px">
        START TODAY'S WORKOUT ▶
      </a>

      <!-- Stats Row -->
      <div class="row" style="margin-bottom:20px;gap:12px">
        <div class="card" style="flex:1;margin:0;text-align:center">
          <div style="font-size:28px;font-weight:900;color:var(--accent)">${logs.length}</div>
          <div style="font-size:13px;color:var(--text-muted);font-weight:600">Sessions</div>
        </div>
        <div class="card" style="flex:1;margin:0;text-align:center">
          <div style="font-size:28px;font-weight:900;color:var(--accent)">${metrics.length}</div>
          <div style="font-size:13px;color:var(--text-muted);font-weight:600">Metric Logs</div>
        </div>
        <div class="card" style="flex:1;margin:0;text-align:center">
          <div style="font-size:28px;font-weight:900;color:var(--accent)">${profile?.age || '--'}</div>
          <div style="font-size:13px;color:var(--text-muted);font-weight:600">Age</div>
        </div>
      </div>

      <!-- Exit Velo Chart -->
      <div class="chart-wrap">
        <div class="chart-title">Exit Velocity Trend</div>
        <canvas id="velo-chart" height="140"></canvas>
        ${metrics.length === 0 ? '<p style="text-align:center;padding:20px 0">Log your first metrics to see the trend.</p>' : ''}
      </div>

      <!-- Log Metrics shortcut -->
      <a href="#log-metrics" class="btn btn-ghost" style="display:flex;text-decoration:none">
        📊 Log Today's Metrics
      </a>

    </div>
  `;

  document.getElementById('theme-btn').addEventListener('click', () => {
    toggleTheme();
  });

  if (metrics.length > 0) renderChart(metrics);
}

function renderChart(metrics) {
  const canvas = document.getElementById('velo-chart');
  if (!canvas) return;

  const recent = [...metrics].sort((a, b) => a.date.localeCompare(b.date)).slice(-8);
  const maxValues = recent.map(m => parseFloat(m.max_exit_velocity) || 0);
  const avgValues = recent.map(m => parseFloat(m.avg_exit_velocity) || 0);
  const labels    = recent.map(m => {
    const d = new Date(m.date + 'T00:00:00');
    return `${d.getMonth()+1}/${d.getDate()}`;
  });

  const dpr = window.devicePixelRatio || 1;
  const W = canvas.offsetWidth || canvas.parentElement.offsetWidth - 32;
  const H = 140;
  canvas.width  = W * dpr;
  canvas.height = H * dpr;
  canvas.style.width  = W + 'px';
  canvas.style.height = H + 'px';

  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);

  const PAD = { top: 12, right: 12, bottom: 28, left: 36 };
  const cw = W - PAD.left - PAD.right;
  const ch = H - PAD.top  - PAD.bottom;

  const allVals = [...maxValues, ...avgValues].filter(v => v > 0);
  const minY = Math.max(0, Math.min(...allVals) - 5);
  const maxY = Math.max(...allVals) + 5;
  const rangeY = maxY - minY || 1;

  const xPos = (i) => PAD.left + (i / (recent.length - 1 || 1)) * cw;
  const yPos = (v) => PAD.top + (1 - (v - minY) / rangeY) * ch;

  const isDark = document.body.classList.contains('theme-dark');
  const gridColor  = isDark ? '#2a2a2a' : '#e5e5e5';
  const textColor  = isDark ? '#666'    : '#999';

  // Grid lines
  ctx.strokeStyle = gridColor;
  ctx.lineWidth = 1;
  for (let i = 0; i <= 4; i++) {
    const y = PAD.top + (i / 4) * ch;
    ctx.beginPath(); ctx.moveTo(PAD.left, y); ctx.lineTo(PAD.left + cw, y); ctx.stroke();
    const label = (maxY - (i / 4) * rangeY).toFixed(0);
    ctx.fillStyle = textColor;
    ctx.font = '10px -apple-system, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(label, PAD.left - 4, y + 4);
  }

  // X labels
  ctx.fillStyle = textColor;
  ctx.textAlign = 'center';
  ctx.font = '10px -apple-system, sans-serif';
  labels.forEach((lbl, i) => ctx.fillText(lbl, xPos(i), H - 6));

  function drawLine(values, color, dashed) {
    if (values.every(v => v === 0)) return;
    ctx.beginPath();
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.5;
    if (dashed) ctx.setLineDash([4, 4]);
    else ctx.setLineDash([]);
    values.forEach((v, i) => {
      if (v === 0) return;
      i === 0 ? ctx.moveTo(xPos(i), yPos(v)) : ctx.lineTo(xPos(i), yPos(v));
    });
    ctx.stroke();
    ctx.setLineDash([]);

    // Dots
    values.forEach((v, i) => {
      if (v === 0) return;
      ctx.beginPath();
      ctx.arc(xPos(i), yPos(v), 4, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
    });
  }

  drawLine(maxValues, '#22c55e', false);
  drawLine(avgValues, '#3b82f6', true);
}

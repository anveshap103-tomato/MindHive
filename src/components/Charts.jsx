import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale, LinearScale, PointElement, LineElement,
  ArcElement, Title, Tooltip, Legend, Filler,
} from 'chart.js';
import { Line, Doughnut } from 'react-chartjs-2';
import { TrendingUp, PieChart } from 'lucide-react';
import './Charts.css';

ChartJS.register(
  CategoryScale, LinearScale, PointElement, LineElement,
  ArcElement, Title, Tooltip, Legend, Filler
);

const COLORS = [
  '#60a5fa','#34d399','#fbbf24','#f87171','#a78bfa','#fb923c',
];

export default function Charts({ speedHistory, newsData }) {
  const root = getComputedStyle(document.documentElement);
  const textMuted = root.getPropertyValue('--text-secondary').trim() || '#94a3b8';
  const gridColor = root.getPropertyValue('--border-color').trim() || '#334155';

  /* ── ISS Speed Line Chart ── */
  const speedData = {
    labels: speedHistory.map(p => p.time),
    datasets: [{
      label: 'Speed (km/h)',
      data: speedHistory.map(p => p.speed),
      borderColor: '#60a5fa',
      backgroundColor: 'rgba(96,165,250,0.12)',
      pointBackgroundColor: '#60a5fa',
      pointRadius: 3,
      fill: true,
      tension: 0.4,
    }],
  };
  const speedOpts = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: { callbacks: { label: ctx => ` ${ctx.parsed.y.toFixed(0)} km/h` } },
    },
    scales: {
      x: { ticks: { color: textMuted, maxTicksLimit: 8 }, grid: { color: gridColor + '33' } },
      y: { ticks: { color: textMuted }, grid: { color: gridColor + '33' } },
    },
  };

  /* ── News Doughnut Chart ── */
  const catMap = {};
  newsData.forEach(a => {
    const c = a.category || 'general';
    catMap[c] = (catMap[c] || 0) + 1;
  });
  const catLabels = Object.keys(catMap);
  const catCounts = Object.values(catMap);

  const newsChartData = {
    labels: catLabels.map(c => c.charAt(0).toUpperCase() + c.slice(1)),
    datasets: [{
      data: catCounts,
      backgroundColor: COLORS.slice(0, catLabels.length),
      borderWidth: 2,
      borderColor: 'var(--bg-secondary)',
      hoverOffset: 10,
    }],
  };
  const newsChartOpts = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: { color: textMuted, padding: 14, font: { family: 'Inter, sans-serif' } },
      },
      tooltip: { callbacks: { label: ctx => ` ${ctx.label}: ${ctx.parsed} articles` } },
    },
  };

  const avgSpeed = speedHistory.length
    ? Math.round(speedHistory.reduce((s, p) => s + p.speed, 0) / speedHistory.length)
    : null;

  return (
    <div className="charts-root">
      <h2 className="charts-heading">
        <TrendingUp size={22} className="icon-emerald" /> Analytics &amp; Charts
      </h2>

      <div className="charts-grid">
        {/* Speed chart */}
        <div className="glass-card chart-card">
          <h3 className="chart-title">
            <TrendingUp size={16} className="icon-blue" /> ISS Speed Over Time
          </h3>
          <p className="chart-subtitle">Last {speedHistory.length} measurements (every 15 s)</p>
          <div className="chart-area">
            {speedHistory.length > 1 ? (
              <Line data={speedData} options={speedOpts} />
            ) : (
              <div className="chart-placeholder">
                <div className="spinner spinner-blue"></div>
                <p>Collecting ISS speed data…</p>
              </div>
            )}
          </div>
        </div>

        {/* News distribution */}
        <div className="glass-card chart-card">
          <h3 className="chart-title">
            <PieChart size={16} className="icon-rose" /> News by Category
          </h3>
          <p className="chart-subtitle">{newsData.length} articles loaded</p>
          <div className="chart-area">
            {newsData.length > 0 ? (
              <Doughnut data={newsChartData} options={newsChartOpts} />
            ) : (
              <div className="chart-placeholder">
                <div className="spinner spinner-rose"></div>
                <p>Waiting for news data…</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Stats row */}
      <div className="summary-grid">
        {[
          { label: 'Articles Loaded',  value: newsData.length },
          { label: 'Categories',       value: catLabels.length },
          { label: 'Speed Readings',   value: speedHistory.length },
          { label: 'Avg ISS Speed',    value: avgSpeed ? avgSpeed.toLocaleString() + ' km/h' : '—' },
        ].map(s => (
          <div key={s.label} className="glass-card summary-card">
            <p className="summary-label">{s.label}</p>
            <p className="summary-value">{s.value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

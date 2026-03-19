/* ============================================================
   SmartDash — charts.js
   Chart.js 4 builder utilities and chart registry
   ============================================================ */

'use strict';

/* ============================================================
   CHART REGISTRY — Lifecycle management
   ============================================================ */
const ChartRegistry = (() => {
  const charts = new Map();

  function register(id, chart) {
    /* Destroy existing instance if any */
    if (charts.has(id)) {
      charts.get(id).destroy();
    }
    charts.set(id, chart);
  }

  function destroy(id) {
    if (charts.has(id)) {
      charts.get(id).destroy();
      charts.delete(id);
    }
  }

  function destroyAll() {
    charts.forEach(chart => chart.destroy());
    charts.clear();
  }

  function destroyByPrefix(prefix) {
    charts.forEach((chart, id) => {
      if (id.startsWith(prefix)) {
        chart.destroy();
        charts.delete(id);
      }
    });
  }

  function update(id, data) {
    const chart = charts.get(id);
    if (!chart) return;
    chart.data = data;
    chart.update('active');
  }

  function getChart(id) { return charts.get(id) || null; }
  function getCount()   { return charts.size; }

  return { register, destroy, destroyAll, destroyByPrefix, update, getChart, getCount };
})();

/* ============================================================
   GLOBAL CHART.JS DEFAULTS
   ============================================================ */
function applyChartDefaults() {
  Chart.defaults.color                          = '#4a6080';
  Chart.defaults.font.family                    = "'Exo 2', sans-serif";
  Chart.defaults.font.size                      = 11;
  Chart.defaults.animation.duration             = 800;
  Chart.defaults.animation.easing               = 'easeInOutQuart';
  Chart.defaults.plugins.legend.display         = false;
  Chart.defaults.plugins.tooltip.backgroundColor= '#141d2e';
  Chart.defaults.plugins.tooltip.borderColor    = '#253650';
  Chart.defaults.plugins.tooltip.borderWidth    = 1;
  Chart.defaults.plugins.tooltip.titleColor     = '#e8f0ff';
  Chart.defaults.plugins.tooltip.bodyColor      = '#8fa4c8';
  Chart.defaults.plugins.tooltip.padding        = 10;
  Chart.defaults.plugins.tooltip.cornerRadius   = 8;
  Chart.defaults.plugins.tooltip.titleFont      = { family: "'Share Tech Mono', monospace", size: 11 };
}

/* ============================================================
   THEME-AWARE GRID OPTIONS
   ============================================================ */
function gridConfig(isDark = true) {
  return {
    color:       isDark ? 'rgba(28,42,64,0.7)' : 'rgba(180,200,230,0.5)',
    drawBorder:  false,
    drawTicks:   false,
  };
}

function tickConfig() {
  return {
    color:     '#4a6080',
    font:      { size: 10 },
    padding:   4,
    maxTicksLimit: 6,
  };
}

/* ============================================================
   PALETTE
   ============================================================ */
const PALETTE = {
  blue:   '#00c8ff',
  green:  '#00e5a0',
  amber:  '#ffb020',
  red:    '#ff4560',
  purple: '#a855f7',
  cyan:   '#22d3ee',
  pink:   '#f472b6',
  teal:   '#14b8a6',
};

const PALETTE_ARRAY = Object.values(PALETTE);

function paletteColor(index) {
  return PALETTE_ARRAY[index % PALETTE_ARRAY.length];
}

/* ============================================================
   SPARKLINE — Minimal stat card chart
   ============================================================ */
function buildSparkline(id, data = null, color = '#00c8ff') {
  const ctx = document.getElementById(id);
  if (!ctx) return;

  const pts = data || DataGen.timeSeries(20, 50, 15);

  const chart = new Chart(ctx, {
    type: 'line',
    data: {
      labels: pts.map(() => ''),
      datasets: [{
        data:            pts.map(p => typeof p === 'number' ? p : p.y),
        borderColor:     color,
        borderWidth:     1.5,
        fill:            true,
        backgroundColor: color + '18',
        tension:         0.4,
        pointRadius:     0,
      }],
    },
    options: {
      responsive:          true,
      maintainAspectRatio: false,
      animation:           { duration: 600 },
      plugins:             { legend: { display: false }, tooltip: { enabled: false } },
      scales:              { x: { display: false }, y: { display: false } },
    },
  });

  ChartRegistry.register(id, chart);
  return chart;
}

/* ============================================================
   LINE / AREA CHART
   ============================================================ */
function buildLineChart(id, labels, datasets, options = {}) {
  const ctx = document.getElementById(id);
  if (!ctx) return;

  const ds = datasets.map((d, i) => {
    const color = d.color || paletteColor(i);
    return {
      label:           d.label || `Series ${i + 1}`,
      data:            d.data,
      borderColor:     color,
      borderWidth:     d.lineWidth || 2,
      tension:         d.tension ?? 0.4,
      pointRadius:     0,
      pointHoverRadius:4,
      fill:            d.fill ? { target: 'origin', above: color + '14' } : false,
      backgroundColor: color + '14',
      yAxisID:         d.yAxisID || 'y',
    };
  });

  const chart = new Chart(ctx, {
    type: 'line',
    data: { labels, datasets: ds },
    options: {
      responsive:          true,
      maintainAspectRatio: false,
      interaction:         { mode: 'index', intersect: false },
      plugins: {
        legend: {
          display: datasets.length > 1,
          position: 'top',
          labels: { color: '#8fa4c8', boxWidth: 10, boxHeight: 10, padding: 12, font: { size: 11 } },
        },
        tooltip: {},
      },
      scales: {
        x: {
          grid:   gridConfig(),
          ticks:  tickConfig(),
          border: { display: false },
        },
        y: {
          grid:   gridConfig(),
          ticks:  { ...tickConfig(), ...(options.yTicks || {}) },
          border: { display: false },
          min:    options.yMin,
          max:    options.yMax,
          title:  options.yLabel ? { display: true, text: options.yLabel, color: '#4a6080', font: { size: 10 } } : undefined,
        },
        ...(options.y2 ? {
          y2: {
            position: 'right',
            grid:     { display: false },
            ticks:    tickConfig(),
          }
        } : {}),
      },
    },
  });

  ChartRegistry.register(id, chart);
  return chart;
}

/* ============================================================
   BAR CHART
   ============================================================ */
function buildBarChart(id, labels, datasets, options = {}) {
  const ctx = document.getElementById(id);
  if (!ctx) return;

  const ds = datasets.map((d, i) => {
    const color = d.color || paletteColor(i);
    return {
      label:           d.label || `Series ${i + 1}`,
      data:            d.data,
      backgroundColor: color + '99',
      borderColor:     color,
      borderWidth:     1,
      borderRadius:    options.horizontal ? 3 : 4,
      borderSkipped:   options.horizontal ? 'left' : 'bottom',
    };
  });

  const chart = new Chart(ctx, {
    type: 'bar',
    data: { labels, datasets: ds },
    options: {
      responsive:          true,
      maintainAspectRatio: false,
      indexAxis:           options.horizontal ? 'y' : 'x',
      plugins: {
        legend: {
          display: datasets.length > 1,
          position: 'top',
          labels: { color: '#8fa4c8', boxWidth: 10, boxHeight: 10, padding: 12, font: { size: 11 } },
        },
      },
      scales: {
        x: { grid: gridConfig(), ticks: tickConfig(), border: { display: false }, stacked: options.stacked },
        y: { grid: gridConfig(), ticks: tickConfig(), border: { display: false }, stacked: options.stacked },
      },
    },
  });

  ChartRegistry.register(id, chart);
  return chart;
}

/* ============================================================
   DONUT / PIE CHART
   ============================================================ */
function buildDonutChart(id, labels, data, colors = null, options = {}) {
  const ctx = document.getElementById(id);
  if (!ctx) return;

  const bgColors = (colors || PALETTE_ARRAY)
    .slice(0, data.length)
    .map(c => c + 'cc');

  const chart = new Chart(ctx, {
    type: options.pie ? 'pie' : 'doughnut',
    data: {
      labels,
      datasets: [{
        data,
        backgroundColor: bgColors,
        borderColor:     '#0f1624',
        borderWidth:     3,
        hoverOffset:     6,
      }],
    },
    options: {
      responsive:          true,
      maintainAspectRatio: false,
      cutout:              options.pie ? '0%' : (options.cutout || '68%'),
      plugins: {
        legend: {
          display:  options.legend !== false,
          position: options.legendPosition || 'bottom',
          labels: {
            color:     '#8fa4c8',
            boxWidth:  10,
            boxHeight: 10,
            padding:   10,
            font:      { size: 11 },
          },
        },
      },
    },
  });

  ChartRegistry.register(id, chart);
  return chart;
}

/* ============================================================
   GAUGE (doughnut-based half-donut)
   ============================================================ */
function buildGauge(id, value, max = 100, color = '#00c8ff', options = {}) {
  const ctx = document.getElementById(id);
  if (!ctx) return;

  const pct       = Math.max(0, Math.min(value / max, 1));
  const remaining = 1 - pct;

  /* Threshold colors */
  let gaugeColor = color;
  if (options.thresholds) {
    for (const t of options.thresholds) {
      if (value >= t.value) gaugeColor = t.color;
    }
  }

  const chart = new Chart(ctx, {
    type: 'doughnut',
    data: {
      datasets: [{
        data:            [pct, remaining, 1],
        backgroundColor: [gaugeColor + 'cc', '#1c2a4055', gaugeColor + '00'],
        borderWidth:     0,
        circumference:   220,
        rotation:        -110,
      }],
    },
    options: {
      responsive:          true,
      maintainAspectRatio: false,
      cutout:              '76%',
      animation:           { duration: 1200, easing: 'easeOutQuart' },
      plugins: {
        legend:  { display: false },
        tooltip: { enabled: false },
      },
    },
  });

  ChartRegistry.register(id, chart);
  return chart;
}

/* ============================================================
   AREA CHART (filled line)
   ============================================================ */
function buildAreaChart(id, labels, datasets, options = {}) {
  const filled = datasets.map(d => ({ ...d, fill: true }));
  return buildLineChart(id, labels, filled, options);
}

/* ============================================================
   HEATMAP — Calendar-style heatmap using canvas
   ============================================================ */
function buildHeatmap(containerId, data, options = {}) {
  const container = document.getElementById(containerId);
  if (!container) return;

  const days   = options.days   || 30;
  const cols   = options.cols   || 10;
  const rows   = Math.ceil(days / cols);
  const size   = options.cellSize || 20;
  const gap    = 3;
  const maxVal = Math.max(...data.map(d => d.value || 0), 1);

  container.style.cssText = `
    display: grid;
    grid-template-columns: repeat(${cols}, ${size}px);
    gap: ${gap}px;
    padding: 10px 12px;
  `;

  container.innerHTML = data.slice(0, days).map((d, i) => {
    const intensity = (d.value || 0) / maxVal;
    const color     = options.color || '#00c8ff';
    const bg        = intensity < 0.1
      ? 'var(--bg-elevated)'
      : `${color}${Math.round(intensity * 255).toString(16).padStart(2, '0')}`;

    return `<div title="${d.label || ''}: ${d.value || 0}" 
                 style="width:${size}px;height:${size}px;background:${bg};border-radius:3px;cursor:pointer"
                 onclick=""></div>`;
  }).join('');
}

/* ============================================================
   LIVE CHART UPDATER — Push new point, drop oldest
   ============================================================ */
function pushChartData(id, newLabels, newDatasets) {
  const chart = ChartRegistry.getChart(id);
  if (!chart) return;

  /* Append new labels */
  if (newLabels) {
    chart.data.labels.push(...(Array.isArray(newLabels) ? newLabels : [newLabels]));
    /* Keep last 100 points */
    if (chart.data.labels.length > 100) {
      chart.data.labels.splice(0, chart.data.labels.length - 100);
    }
  }

  /* Append new data to each dataset */
  newDatasets.forEach((points, i) => {
    if (!chart.data.datasets[i]) return;
    const pts = Array.isArray(points) ? points : [points];
    chart.data.datasets[i].data.push(...pts);
    if (chart.data.datasets[i].data.length > 100) {
      chart.data.datasets[i].data.splice(0, chart.data.datasets[i].data.length - 100);
    }
  });

  chart.update('active'); /* Animate the new point */
}

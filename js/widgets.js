/* ============================================================
   SmartDash — widgets.js
   Widget HTML renderer and chart initializer
   ============================================================ */

'use strict';

const Widgets = (() => {

  /* ---- Unique ID generator ---- */
  let _seq = 0;
  function uid(prefix = 'w') { return `${prefix}-${++_seq}-${Math.random().toString(36).slice(2, 6)}`; }

  /* ============================================================
     STAT CARD
     ============================================================ */
  function statCard({ label, value, unit = '', delta, deltaLabel = 'vs prev', color = 'var(--blue)', sparkData = null, wide = false }) {
    const isUp   = delta > 0;
    const isFlat = delta === 0;
    const dClass = isFlat ? 'delta-flat' : isUp ? 'delta-up' : 'delta-down';
    const arrow  = isFlat ? '→' : isUp ? '▲' : '▼';
    const sparkId = uid('spark');

    const html = `
      <div class="widget ${wide ? 'widget-full' : 'widget-half'}">
        <div class="stat-card">
          <div class="stat-card__label">${label}</div>
          <div class="stat-card__value">${value}<span class="stat-card__unit">${unit}</span></div>
          ${delta !== undefined ? `
            <div class="stat-card__delta ${dClass}">
              <span>${arrow} ${Math.abs(delta).toFixed(1)}%</span>
              <span style="color:var(--txt-dim);font-weight:400;font-size:11px">${deltaLabel}</span>
            </div>` : ''}
          <div class="stat-card__sparkline">
            <canvas id="${sparkId}" class="sparkline-canvas"></canvas>
          </div>
        </div>
      </div>`;

    return { html, init() { buildSparkline(sparkId, sparkData, color); } };
  }

  /* ============================================================
     LINE / AREA CHART WIDGET (full width)
     ============================================================ */
  function lineChart({ title, labels, datasets, height = 160, badge = '', id = null, fill = false, options = {} }) {
    const chartId = id || uid('line');

    const html = `
      <div class="widget widget-full">
        <div class="widget-hd">
          <span class="widget-title">${title}</span>
          ${badge ? `<span class="chip chip-blue" style="padding:1px 8px;font-size:9px">${badge}</span>` : ''}
          <button class="icon-btn widget-menu-btn btn-sm" style="margin-left:auto;width:24px;height:24px;font-size:14px">⋯</button>
        </div>
        <div class="chart-widget">
          <div class="chart-container" style="height:${height}px">
            <canvas id="${chartId}"></canvas>
          </div>
        </div>
      </div>`;

    const ds = fill ? datasets.map(d => ({ ...d, fill: true })) : datasets;
    return {
      html,
      init() { buildLineChart(chartId, labels, ds, options); }
    };
  }

  /* ============================================================
     HALF-WIDTH CHART
     ============================================================ */
  function halfChart({ title, labels, datasets, height = 140, type = 'line', id = null, options = {} }) {
    const chartId = id || uid('hchart');

    const html = `
      <div class="widget widget-half">
        <div class="widget-hd"><span class="widget-title">${title}</span></div>
        <div class="chart-widget">
          <div class="chart-container" style="height:${height}px">
            <canvas id="${chartId}"></canvas>
          </div>
        </div>
      </div>`;

    return {
      html,
      init() {
        if (type === 'bar') {
          buildBarChart(chartId, labels, datasets, options);
        } else {
          buildLineChart(chartId, labels, datasets, options);
        }
      }
    };
  }

  /* ============================================================
     BAR CHART WIDGET
     ============================================================ */
  function barChart({ title, labels, datasets, height = 160, horizontal = false, id = null, options = {} }) {
    const chartId = id || uid('bar');

    const html = `
      <div class="widget widget-full">
        <div class="widget-hd"><span class="widget-title">${title}</span></div>
        <div class="chart-widget">
          <div class="chart-container" style="height:${height}px">
            <canvas id="${chartId}"></canvas>
          </div>
        </div>
      </div>`;

    return {
      html,
      init() { buildBarChart(chartId, labels, datasets, { ...options, horizontal }); }
    };
  }

  /* ============================================================
     DONUT / PIE CHART WIDGET
     ============================================================ */
  function donutChart({ title, labels, data, colors = null, height = 180, id = null, options = {}, wide = false }) {
    const chartId = id || uid('donut');

    const html = `
      <div class="widget ${wide ? 'widget-full' : 'widget-half'}">
        <div class="widget-hd"><span class="widget-title">${title}</span></div>
        <div class="chart-widget">
          <div class="chart-container" style="height:${height}px">
            <canvas id="${chartId}"></canvas>
          </div>
        </div>
      </div>`;

    return {
      html,
      init() { buildDonutChart(chartId, labels, data, colors, options); }
    };
  }

  /* ============================================================
     GAUGE WIDGET
     ============================================================ */
  function gauge({ title, value, max = 100, unit = '%', color = '#00c8ff', id = null, thresholds = null }) {
    const chartId = id || uid('gauge');

    const html = `
      <div class="widget widget-half">
        <div class="gauge-widget">
          <div class="gauge-label">${title}</div>
          <div class="gauge-container">
            <canvas id="${chartId}"></canvas>
            <div class="gauge-value-overlay">
              <span class="gauge-val">${value}</span><span class="gauge-unit">${unit}</span>
            </div>
          </div>
        </div>
      </div>`;

    return {
      html,
      init() { buildGauge(chartId, value, max, color, { thresholds }); }
    };
  }

  /* ============================================================
     TABLE WIDGET
     ============================================================ */
  function table({ title, columns, rows, wide = true }) {
    const cols = columns.map(c =>
      `<th>${typeof c === 'string' ? c : c.label}</th>`
    ).join('');

    const tbody = rows.map(row => {
      const cells = row.map((cell, ci) => {
        const col    = columns[ci];
        const align  = col?.align || 'left';
        const isStatus = typeof cell === 'string' && (cell.includes('✓') || cell.includes('⚠') || cell.includes('OK') || cell.includes('Warn') || cell.includes('Err'));
        let cls = ci > 0 ? 'mono' : '';
        let style = `text-align:${align}`;

        if (isStatus) {
          if (cell.includes('✓') || cell.includes('OK') || cell.includes('Active')) cls += ' status-ok';
          else if (cell.includes('⚠') || cell.includes('Warn') || cell.includes('Slow')) cls += ' status-warn';
          else if (cell.includes('Err') || cell.includes('Offline')) cls += ' status-err';
        }

        return `<td class="${cls}" style="${style}">${cell}</td>`;
      }).join('');
      return `<tr>${cells}</tr>`;
    }).join('');

    const html = `
      <div class="widget ${wide ? 'widget-full' : 'widget-half'}">
        <div class="widget-hd"><span class="widget-title">${title}</span></div>
        <div style="overflow-x:auto">
          <table class="data-table">
            <thead><tr>${cols}</tr></thead>
            <tbody>${tbody}</tbody>
          </table>
        </div>
      </div>`;

    return { html, init() {} };
  }

  /* ============================================================
     STATUS GRID WIDGET
     ============================================================ */
  function statusGrid({ title, items }) {
    const cells = items.map(it => `
      <div class="status-item">
        <div class="status-dot ${it.status}"></div>
        <div class="status-name">${it.name}</div>
      </div>`).join('');

    const html = `
      <div class="widget widget-full">
        <div class="widget-hd"><span class="widget-title">${title}</span></div>
        <div class="status-grid">${cells}</div>
      </div>`;

    return { html, init() {} };
  }

  /* ============================================================
     ALERT LIST WIDGET
     ============================================================ */
  function alertList({ title, alerts, maxItems = 5 }) {
    const items = alerts.slice(0, maxItems).map(a => {
      const sevColor = a.sev === 'critical' ? 'var(--red)' : a.sev === 'warning' ? 'var(--amber)' : 'var(--blue)';
      return `
        <li class="alert-item">
          <svg class="alert-icon" width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path d="M7 2L13 12H1L7 2z" stroke="${sevColor}" stroke-width="1.2" fill="${sevColor}22"/>
            <path d="M7 6v2.5M7 10.2v.5" stroke="${sevColor}" stroke-width="1.3" stroke-linecap="round"/>
          </svg>
          <div class="alert-text">
            <div class="alert-name">${a.title}</div>
            <div class="alert-msg">${a.msg}</div>
          </div>
          <div class="alert-time">${a.time}</div>
        </li>`;
    }).join('');

    const html = `
      <div class="widget widget-full">
        <div class="widget-hd">
          <span class="widget-title">${title}</span>
          <span class="chip chip-red" style="padding:1px 7px;font-size:9px">
            ${alerts.filter(a => a.sev === 'critical').length} critical
          </span>
        </div>
        <ul class="alert-list">${items || '<li style="padding:14px 12px;color:var(--txt-dim);font-size:12px">No active alerts</li>'}</ul>
      </div>`;

    return { html, init() {} };
  }

  /* ============================================================
     PROGRESS / PERCENTAGE WIDGET
     ============================================================ */
  function progress({ label, value, max = 100, color = 'var(--blue)', unit = '%' }) {
    const pct = Math.round((value / max) * 100);

    const html = `
      <div class="widget widget-half">
        <div class="progress-widget">
          <div class="progress-widget__label">${label}</div>
          <div class="progress-widget__row">
            <span class="progress-widget__value" style="color:var(--txt-hi)">${pct}<span class="progress-widget__unit">${unit}</span></span>
            <span style="font-size:11px;color:var(--txt-dim);font-family:var(--font-data)">${value}/${max}</span>
          </div>
          <div class="progress-wrap" style="margin-top:8px">
            <div class="progress-fill" style="width:${pct}%;background:${color}"></div>
          </div>
        </div>
      </div>`;

    return { html, init() {} };
  }

  /* ============================================================
     TEXT / MARKDOWN WIDGET
     ============================================================ */
  function textWidget({ title, content, wide = false }) {
    const html = `
      <div class="widget ${wide ? 'widget-full' : 'widget-half'}">
        ${title ? `<div class="widget-hd"><span class="widget-title">${title}</span></div>` : ''}
        <div class="text-widget">${content}</div>
      </div>`;

    return { html, init() {} };
  }

  /* ============================================================
     MULTI-VALUE SUMMARY CARD
     ============================================================ */
  function summaryCard({ title, metrics }) {
    const rows = metrics.map(m => `
      <div style="display:flex;align-items:center;justify-content:space-between;padding:6px 0;border-bottom:1px solid var(--border)">
        <span style="font-size:12px;color:var(--txt-dim)">${m.label}</span>
        <span style="font-family:var(--font-data);font-size:13px;color:${m.color || 'var(--txt-hi)'}">${m.value}${m.unit ? '<span style="font-size:10px;color:var(--txt-dim);margin-left:2px">' + m.unit + '</span>' : ''}</span>
      </div>`).join('');

    const html = `
      <div class="widget widget-half">
        <div class="widget-hd"><span class="widget-title">${title}</span></div>
        <div style="padding:8px 12px 12px">${rows}</div>
      </div>`;

    return { html, init() {} };
  }

  /* ============================================================
     RENDERER — Compose widget list into grid
     ============================================================ */
  function render(containerEl, widgetDefs) {
    /* Collect HTML and init functions */
    const inits = [];

    const html = widgetDefs.map(w => {
      inits.push(w.init.bind(w));
      return w.html;
    }).join('');

    containerEl.innerHTML = html;

    /* Initialize charts after DOM update */
    requestAnimationFrame(() => {
      inits.forEach(fn => {
        try { fn(); } catch (err) { console.warn('[Widgets] Init error:', err); }
      });
    });
  }

  /* ============================================================
     PUBLIC API
     ============================================================ */
  return {
    statCard,
    lineChart,
    halfChart,
    barChart,
    donutChart,
    gauge,
    table,
    statusGrid,
    alertList,
    progress,
    textWidget,
    summaryCard,
    render,
  };

})();

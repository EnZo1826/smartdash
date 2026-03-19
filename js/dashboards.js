/* ============================================================
   SmartDash — dashboards.js
   Dashboard definitions for all 5 sample workspaces
   ============================================================ */

'use strict';

const DashboardDefs = {

  /* ============================================================
     OPERATIONS OVERVIEW
     ============================================================ */
  ops() {
    const hours = DataGen.hourLabels(24);
    const prodData   = DataGen.timeSeries(24, 284, 35, 10);
    const availData  = DataGen.timeSeries(24, 92, 4, 0, 2);
    const perfData   = DataGen.timeSeries(24, 88, 6, 0, 3);
    const qualData   = DataGen.timeSeries(24, 95, 3, 0, 4);

    const widgets = [
      Widgets.statCard({ label: 'Production Rate', value: '284', unit: '/hr', delta: 3.2,  deltaLabel: 'vs target',    color: '#00c8ff' }),
      Widgets.statCard({ label: 'OEE Score',        value: '87.4',unit: '%',  delta: 1.8,  deltaLabel: 'vs yesterday', color: '#00e5a0' }),
      Widgets.statCard({ label: 'Active Lines',     value: '12',  unit: '/14',delta: 0,    deltaLabel: 'no change',    color: '#ffb020' }),
      Widgets.statCard({ label: 'Downtime Today',   value: '4.2', unit: 'hr', delta: -12,  deltaLabel: 'improved',     color: '#ff4560' }),

      Widgets.lineChart({
        title:    'Production Rate (24h)',
        labels:   hours,
        datasets: [
          { label: 'Rate',   data: prodData.map(p => p.y) },
          { label: 'Target', data: Array(24).fill(280), color: '#ffb02044' },
        ],
        height: 160,
        badge: 'LIVE',
      }),

      Widgets.lineChart({
        title:  'OEE Components (24h)',
        labels: hours,
        datasets: [
          { label: 'Availability', data: availData.map(p => p.y) },
          { label: 'Performance',  data: perfData.map(p => p.y), color: '#00e5a0' },
          { label: 'Quality',      data: qualData.map(p => p.y), color: '#ffb020' },
        ],
        height: 140,
      }),

      Widgets.gauge({ title: 'Line Utilization', value: 87, unit: '%', color: '#00c8ff' }),
      Widgets.gauge({ title: 'Quality Rate',     value: 96, unit: '%', color: '#00e5a0',
        thresholds: [
          { value: 0,  color: '#ff4560' },
          { value: 80, color: '#ffb020' },
          { value: 93, color: '#00e5a0' },
        ]
      }),

      Widgets.alertList({
        title:  'Recent Alerts',
        alerts: ALERTS.filter(a => !a.acked),
      }),

      Widgets.table({
        title:   'Line Status',
        columns: ['Line', 'Output', 'Status', 'OEE'],
        rows: [
          ['Line A-1', '142 /hr', 'Active ✓', '91%'],
          ['Line A-2', '138 /hr', 'Active ✓', '88%'],
          ['Line B-1', '0 /hr',   'Maint. ⚠', '—'],
          ['Line B-2', '127 /hr', 'Active ✓', '82%'],
          ['Line C-1', '96 /hr',  'Slowed ⚠', '64%'],
          ['Line C-2', '143 /hr', 'Active ✓', '89%'],
        ],
      }),
    ];

    return { title: 'Operations Overview', widgets };
  },

  /* ============================================================
     INDUSTRIAL IoT
     ============================================================ */
  iot() {
    const hours   = DataGen.hourLabels(24);
    const tempA   = DataGen.timeSeries(24, 340, 25, 5, 1);
    const tempB   = DataGen.timeSeries(24, 380, 30, 3, 2);
    const humData = DataGen.timeSeries(24, 45, 8, 0, 5);

    const widgets = [
      Widgets.statCard({ label: 'Active Sensors', value: '48', unit: '',  delta: 0,   deltaLabel: 'stable',  color: '#00e5a0' }),
      Widgets.statCard({ label: 'Avg Temp Zone A', value: '342', unit: '°C', delta: 2.1, deltaLabel: 'rising',  color: '#ffb020' }),
      Widgets.statCard({ label: 'Pressure',        value: '74',  unit: 'bar', delta: -0.4, deltaLabel: 'dropping', color: '#00c8ff' }),
      Widgets.statCard({ label: 'Offline Nodes',   value: '2',   unit: '',  delta: 100, deltaLabel: 'vs 1h',   color: '#ff4560' }),

      Widgets.lineChart({
        title:  'Zone Temperature Trend (24h)',
        labels: hours,
        datasets: [
          { label: 'Zone A', data: tempA.map(p => p.y), fill: true },
          { label: 'Zone B', data: tempB.map(p => p.y) },
        ],
        height: 150,
        badge: 'MQTT',
      }),

      Widgets.gauge({ title: 'Furnace Pressure', value: 74, max: 100, unit: 'bar', color: '#00c8ff',
        thresholds: [{ value: 0, color: '#00e5a0' }, { value: 70, color: '#ffb020' }, { value: 85, color: '#ff4560' }]
      }),
      Widgets.gauge({ title: 'Zone 4 Temp %',   value: 82, max: 100, unit: '%max', color: '#ff4560',
        thresholds: [{ value: 0, color: '#00e5a0' }, { value: 75, color: '#ffb020' }, { value: 80, color: '#ff4560' }]
      }),

      Widgets.halfChart({
        title:  'Vibration — Zones',
        labels: ['Z1', 'Z2', 'Z3', 'Z4', 'Z5', 'Z6'],
        datasets: [{ label: 'mm/s', data: [1.2, 3.4, 0.8, 2.1, 1.6, 4.2], color: '#a855f7' }],
        type: 'bar',
        height: 130,
      }),

      Widgets.halfChart({
        title:  'Humidity (%)',
        labels: hours,
        datasets: [{ label: 'Humidity', data: humData.map(p => p.y), color: '#22d3ee', fill: true }],
        height: 130,
      }),

      Widgets.statusGrid({
        title: 'Sensor Node Status',
        items: [
          { name: 'NODE-01', status: 'ok' },
          { name: 'NODE-02', status: 'ok' },
          { name: 'NODE-03', status: 'warn' },
          { name: 'NODE-04', status: 'ok' },
          { name: 'NODE-05', status: 'err' },
          { name: 'NODE-06', status: 'ok' },
          { name: 'NODE-07', status: 'ok' },
          { name: 'NODE-08', status: 'ok' },
          { name: 'NODE-09', status: 'offline' },
          { name: 'NODE-10', status: 'ok' },
          { name: 'NODE-11', status: 'ok' },
          { name: 'NODE-12', status: 'warn' },
        ],
      }),
    ];

    return { title: 'Industrial IoT', widgets };
  },

  /* ============================================================
     ENERGY DASHBOARD
     ============================================================ */
  energy() {
    const hours12 = DataGen.hourLabels(12);
    const hours24 = DataGen.hourLabels(24);
    const consData = DataGen.timeSeries(12, 1800, 300, -100, 3);
    const gridData = DataGen.timeSeries(24, 1400, 200, 0, 1);
    const solarData = DataGen.timeSeries(24, 400, 150, 0, 2);

    const widgets = [
      Widgets.statCard({ label: 'Consumption',  value: '1.84',  unit: 'MW',  delta: -4.2, deltaLabel: 'vs last week', color: '#ffb020' }),
      Widgets.statCard({ label: 'Peak Demand',  value: '2.31',  unit: 'MW',  delta: 1.1,  deltaLabel: 'today',        color: '#ff4560' }),
      Widgets.statCard({ label: 'Power Factor', value: '0.94',  unit: '',    delta: 0.5,  deltaLabel: 'improved',      color: '#00e5a0' }),
      Widgets.statCard({ label: 'CO₂ Avoided',  value: '2.4',   unit: 'ton', delta: 18,   deltaLabel: 'this month',    color: '#22d3ee' }),

      Widgets.lineChart({
        title:  'Energy Consumption (12h)',
        labels: hours12,
        datasets: [{ label: 'Consumption kWh', data: consData.map(p => p.y), fill: true, color: '#ffb020' }],
        height: 160,
        badge: 'kWh',
      }),

      Widgets.lineChart({
        title:  'Grid vs Solar (24h)',
        labels: hours24,
        datasets: [
          { label: 'Grid',  data: gridData.map(p => p.y)  },
          { label: 'Solar', data: solarData.map(p => p.y), color: '#ffb020', fill: true },
        ],
        height: 150,
      }),

      Widgets.halfChart({
        title:  'Load by Zone (kW)',
        labels: ['Zone A', 'Zone B', 'Zone C', 'Zone D', 'Zone E'],
        datasets: [{ label: 'kW', data: [420, 380, 290, 510, 180], color: '#00c8ff' }],
        type: 'bar',
        height: 160,
      }),

      Widgets.donutChart({
        title:  'Energy Mix',
        labels: ['Grid', 'Solar', 'Battery', 'Generator'],
        data:   [58, 24, 12, 6],
        colors: ['#00c8ff', '#00e5a0', '#ffb020', '#a855f7'],
        height: 180,
      }),

      Widgets.gauge({
        title: 'Grid Efficiency',
        value: 89,
        unit:  '%',
        color: '#00e5a0',
        thresholds: [
          { value: 0,  color: '#ff4560' },
          { value: 70, color: '#ffb020' },
          { value: 85, color: '#00e5a0' },
        ]
      }),

      Widgets.progress({ label: 'Monthly Budget Used', value: 68, max: 100, color: 'var(--amber)' }),

      Widgets.table({
        title:   'Top Consumers',
        columns: ['Asset', 'Avg kW', 'Peak kW', 'Cost/h'],
        rows: [
          ['Compressor A',  '420', '580', '$42'],
          ['Furnace 1',     '380', '520', '$38'],
          ['Chiller Unit',  '290', '410', '$29'],
          ['Conveyor Belt', '180', '220', '$18'],
          ['HVAC System',   '160', '200', '$16'],
        ],
      }),
    ];

    return { title: 'Energy Dashboard', widgets };
  },

  /* ============================================================
     SALES KPI
     ============================================================ */
  sales() {
    const curMonth = new Date().getMonth();
    const monthNames = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    const mLabels  = monthNames.slice(0, curMonth + 1);
    const revData  = mLabels.map(() => DataGen.randInt(180000, 320000));
    const hours24  = DataGen.hourLabels(24);
    const convData = DataGen.timeSeries(24, 34, 5, 2, 7);

    const widgets = [
      Widgets.statCard({ label: 'Revenue MTD',   value: '$284K', unit: '',  delta: 12.4, deltaLabel: 'vs last month', color: '#00e5a0' }),
      Widgets.statCard({ label: 'New Deals',      value: '47',    unit: '',  delta: 8.2,  deltaLabel: 'vs last month', color: '#00c8ff' }),
      Widgets.statCard({ label: 'Win Rate',       value: '34.2',  unit: '%', delta: -2.1, deltaLabel: 'vs last month', color: '#ffb020' }),
      Widgets.statCard({ label: 'Pipeline Value', value: '$1.2M', unit: '',  delta: 6.8,  deltaLabel: 'vs last month', color: '#a855f7' }),

      Widgets.barChart({
        title:    'Monthly Revenue (YTD)',
        labels:   mLabels,
        datasets: [{ label: 'Revenue', data: revData, color: '#00e5a0' }],
        height:   160,
      }),

      Widgets.lineChart({
        title:    'Conversion Rate Trend (24h)',
        labels:   hours24,
        datasets: [{ label: 'Win Rate %', data: convData.map(p => p.y), fill: true, color: '#a855f7' }],
        height:   140,
      }),

      Widgets.halfChart({
        title:  'Conversion Funnel',
        labels: ['Leads', 'Qualified', 'Proposal', 'Negotiation', 'Won'],
        datasets: [{ label: 'Deals', data: [184, 92, 47, 22, 16], color: '#00c8ff' }],
        type:   'bar',
        height: 160,
        options: { horizontal: true },
      }),

      Widgets.donutChart({
        title:  'Revenue by Product',
        labels: ['Software', 'Services', 'Hardware', 'Support'],
        data:   [42, 28, 18, 12],
        height: 180,
      }),

      Widgets.summaryCard({
        title: 'Pipeline by Stage',
        metrics: [
          { label: 'Discovery',     value: '$280K',  color: 'var(--txt-hi)' },
          { label: 'Qualification', value: '$340K',  color: 'var(--blue)' },
          { label: 'Proposal',      value: '$220K',  color: 'var(--amber)' },
          { label: 'Negotiation',   value: '$180K',  color: 'var(--purple)' },
          { label: 'Total Pipeline',value: '$1.02M', color: 'var(--green)' },
        ],
      }),

      Widgets.table({
        title:   'Top Deals',
        columns: ['Account', 'Value', 'Stage', 'Owner'],
        rows: [
          ['Namibia Mining Co',  '$48,000',  'Proposal',    'Sarah E.'],
          ['Angola Energy Ltd',  '$36,500',  'Negotiation', 'Mike A.'],
          ['SA Telecoms',        '$29,000',  'Discovery',   'Tom O.'],
          ['Zambia Water Works', '$22,000',  'Active ✓',    'Lisa V.'],
          ['Botswana Rail',      '$18,500',  'Active ✓',    'Sarah E.'],
        ],
      }),
    ];

    return { title: 'Sales KPI', widgets };
  },

  /* ============================================================
     SERVER HEALTH
     ============================================================ */
  server() {
    const hours = DataGen.hourLabels(24);
    const cpuData  = DataGen.timeSeries(24, 42, 20, 5, 1);
    const memData  = DataGen.timeSeries(24, 68, 8, 2, 2);
    const netData  = DataGen.timeSeries(24, 28, 15, 0, 3);
    const diskData = DataGen.timeSeries(24, 35, 10, 1, 4);

    const widgets = [
      Widgets.statCard({ label: 'Avg CPU',     value: '42',  unit: '%',    delta: 5.4, deltaLabel: 'vs 1h ago', color: '#00c8ff' }),
      Widgets.statCard({ label: 'Memory Used', value: '68',  unit: '%',    delta: 2.1, deltaLabel: 'vs 1h ago', color: '#ffb020' }),
      Widgets.statCard({ label: 'Disk I/O',    value: '128', unit: 'MB/s', delta: 8.7, deltaLabel: 'vs 1h ago', color: '#a855f7' }),
      Widgets.statCard({ label: 'Network',     value: '2.4', unit: 'Gbps', delta: -3.2,deltaLabel: 'vs 1h ago', color: '#00e5a0' }),

      Widgets.lineChart({
        title:  'System Resource Trend (24h)',
        labels: hours,
        datasets: [
          { label: 'CPU %',     data: cpuData.map(p => p.y) },
          { label: 'Memory %',  data: memData.map(p => p.y), color: '#ffb020' },
          { label: 'Disk I/O',  data: diskData.map(p => p.y), color: '#a855f7' },
        ],
        height: 160,
        badge: 'InfluxDB',
      }),

      Widgets.gauge({ title: 'NODE-03 CPU', value: 94, unit: '%', color: '#ff4560',
        thresholds: [{ value: 0, color: '#00e5a0' }, { value: 70, color: '#ffb020' }, { value: 85, color: '#ff4560' }]
      }),
      Widgets.gauge({ title: 'FS-01 Disk',  value: 78, unit: '%', color: '#ffb020',
        thresholds: [{ value: 0, color: '#00e5a0' }, { value: 60, color: '#ffb020' }, { value: 80, color: '#ff4560' }]
      }),

      Widgets.halfChart({
        title:  'Network Traffic (24h)',
        labels: hours,
        datasets: [{ label: 'Gbps', data: netData.map(p => p.y), fill: true, color: '#22d3ee' }],
        height: 130,
      }),

      Widgets.halfChart({
        title:  'Request Rate (rps)',
        labels: hours,
        datasets: [{ label: 'req/s', data: DataGen.timeSeries(24, 1200, 300, 0, 5).map(p => p.y), fill: true, color: '#a855f7' }],
        height: 130,
      }),

      Widgets.statusGrid({
        title: 'Service Status',
        items: [
          { name: 'nginx',    status: 'ok' },
          { name: 'postgres', status: 'ok' },
          { name: 'redis',    status: 'ok' },
          { name: 'API',      status: 'ok' },
          { name: 'worker',   status: 'warn' },
          { name: 'influx',   status: 'ok' },
          { name: 'grafana',  status: 'ok' },
          { name: 'mqtt',     status: 'ok' },
          { name: 'node-red', status: 'warn' },
          { name: 'rabbitmq', status: 'ok' },
          { name: 'elastic',  status: 'ok' },
          { name: 'kibana',   status: 'offline' },
        ],
      }),

      Widgets.table({
        title:   'Node Overview',
        columns: ['Node', 'CPU %', 'Mem %', 'Disk %', 'Status'],
        rows: [
          ['NODE-01', '28%', '54%', '41%', 'OK ✓'],
          ['NODE-02', '35%', '61%', '38%', 'OK ✓'],
          ['NODE-03', '94%', '89%', '52%', 'Warn ⚠'],
          ['NODE-04', '41%', '67%', '44%', 'OK ✓'],
          ['FS-01',   '12%', '45%', '78%', 'Warn ⚠'],
          ['FS-02',   '8%',  '32%', '29%', 'OK ✓'],
        ],
      }),
    ];

    return { title: 'Server Health', widgets };
  },
};

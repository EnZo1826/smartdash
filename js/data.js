/* ============================================================
   SmartDash — data.js
   Mock data, data adapter pattern, query execution layer
   ============================================================ */

'use strict';

/* ============================================================
   DATA GENERATOR — Realistic time-series simulation
   ============================================================ */
const DataGen = {

  /* Generate time-series points with realistic noise and trends */
  timeSeries(count = 24, base = 50, variance = 20, trend = 0, seed = 1) {
    const now  = Date.now();
    const step = 3600000; /* 1 hour */
    let   prev = base;

    return Array.from({ length: count }, (_, i) => {
      const noise   = (Math.sin(i * seed * 0.7) + Math.random() - 0.5) * variance;
      const trendV  = trend * (i / count);
      const value   = Math.max(0, prev * 0.85 + (base + noise + trendV) * 0.15);
      prev = value;
      return {
        x: new Date(now - (count - i) * step),
        y: parseFloat(value.toFixed(2)),
      };
    });
  },

  /* Hour labels for the last N hours */
  hourLabels(count = 24) {
    const now = Date.now();
    return Array.from({ length: count }, (_, i) =>
      new Date(now - (count - i) * 3600000)
        .toLocaleTimeString('en', { hour: '2-digit', minute: '2-digit' })
    );
  },

  /* Random float in range */
  rand(min, max) { return +(Math.random() * (max - min) + min).toFixed(2); },

  /* Random integer */
  randInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; },

  /* Pick random element */
  pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; },
};

/* ============================================================
   DASHBOARD CATALOG
   ============================================================ */
const DASHBOARDS = [
  {
    id:          'ops',
    name:        'Operations Overview',
    description: 'Real-time production monitoring and OEE',
    icon:        '⚙️',
    color:       '#00c8ff',
    folder:      'Industrial',
    tags:        ['industrial', 'ops', 'production'],
    favorite:    true,
    widgetCount: 10,
    updatedAt:   '2m ago',
    permissions: ['superadmin', 'admin', 'editor', 'viewer'],
  },
  {
    id:          'iot',
    name:        'Industrial IoT',
    description: 'Sensor telemetry and equipment health',
    icon:        '📡',
    color:       '#00e5a0',
    folder:      'Industrial',
    tags:        ['industrial', 'iot', 'sensors'],
    favorite:    false,
    widgetCount: 9,
    updatedAt:   '30s ago',
    permissions: ['superadmin', 'admin', 'editor'],
  },
  {
    id:          'energy',
    name:        'Energy Dashboard',
    description: 'Power consumption, efficiency and cost tracking',
    icon:        '⚡',
    color:       '#ffb020',
    folder:      'Industrial',
    tags:        ['energy', 'power', 'sustainability'],
    favorite:    true,
    widgetCount: 8,
    updatedAt:   '1m ago',
    permissions: ['superadmin', 'admin', 'editor', 'viewer'],
  },
  {
    id:          'sales',
    name:        'Sales KPI',
    description: 'Revenue, pipeline, win rates and conversions',
    icon:        '📈',
    color:       '#00e5a0',
    folder:      'Business',
    tags:        ['business', 'sales', 'kpi'],
    favorite:    false,
    widgetCount: 8,
    updatedAt:   '5m ago',
    permissions: ['superadmin', 'admin'],
  },
  {
    id:          'server',
    name:        'Server Health',
    description: 'CPU, memory, disk and network monitoring',
    icon:        '🖥️',
    color:       '#a855f7',
    folder:      'IT/Infra',
    tags:        ['it', 'devops', 'infrastructure'],
    favorite:    false,
    widgetCount: 9,
    updatedAt:   '10s ago',
    permissions: ['superadmin', 'admin'],
  },
];

/* ============================================================
   DATA SOURCES
   ============================================================ */
const DATA_SOURCES = [
  {
    id:       'ds-rest',
    name:     'Production API',
    type:     'REST API',
    url:      'https://api.company.com/v2',
    status:   'ok',
    icon:     '🌐',
    lastSync: '2s ago',
    polling:  '10s',
    auth:     'bearer',
  },
  {
    id:       'ds-influx',
    name:     'InfluxDB Metrics',
    type:     'InfluxDB',
    url:      'influxdb://metrics.company.com:8086',
    status:   'ok',
    icon:     '📊',
    lastSync: '5s ago',
    polling:  '5s',
    auth:     'token',
  },
  {
    id:       'ds-mqtt',
    name:     'Factory MQTT Broker',
    type:     'MQTT',
    url:      'mqtt://iot.factory.local:1883',
    status:   'ok',
    icon:     '📡',
    lastSync: '1s ago',
    polling:  'realtime',
    auth:     'none',
  },
  {
    id:       'ds-nodered',
    name:     'Node-RED Flows',
    type:     'Node-RED',
    url:      'http://pi.local:1880/api',
    status:   'warn',
    icon:     '🔴',
    lastSync: '32s ago',
    polling:  '30s',
    auth:     'basic',
  },
  {
    id:       'ds-erp',
    name:     'ERPNext / Frappe',
    type:     'Frappe API',
    url:      'https://erp.company.com',
    status:   'ok',
    icon:     '📋',
    lastSync: '1m ago',
    polling:  '60s',
    auth:     'api_key',
  },
  {
    id:       'ds-ws',
    name:     'Live WebSocket Stream',
    type:     'WebSocket',
    url:      'wss://stream.company.com/live',
    status:   'err',
    icon:     '⚡',
    lastSync: 'Offline',
    polling:  'realtime',
    auth:     'token',
  },
  {
    id:       'ds-pg',
    name:     'PostgreSQL Analytics',
    type:     'PostgreSQL',
    url:      'postgresql://analytics.company.com:5432/metrics',
    status:   'ok',
    icon:     '🐘',
    lastSync: '2m ago',
    polling:  '120s',
    auth:     'password',
  },
  {
    id:       'ds-demo',
    name:     'Demo / Mock Data',
    type:     'Built-in Demo',
    url:      'internal://demo',
    status:   'ok',
    icon:     '🧪',
    lastSync: 'Always',
    polling:  '5s',
    auth:     'none',
  },
];

/* ============================================================
   ALERTS
   ============================================================ */
const ALERTS = [
  {
    id:     'a1',
    title:  'CPU Usage Critical',
    msg:    'Server NODE-03 CPU at 94% for 10 minutes continuously',
    sev:    'critical',
    source: 'Server Health',
    time:   '2m ago',
    ds:     'InfluxDB',
    rule:   'CPU > 90% for 5m',
    acked:  false,
  },
  {
    id:     'a2',
    title:  'Temperature Threshold Exceeded',
    msg:    'Furnace Zone 4 temperature: 847°C (limit: 820°C)',
    sev:    'critical',
    source: 'Industrial IoT',
    time:   '5m ago',
    ds:     'MQTT',
    rule:   'temp_zone4 > 820',
    acked:  false,
  },
  {
    id:     'a3',
    title:  'Data Source Offline',
    msg:    'WebSocket stream disconnected unexpectedly — no data for 8 minutes',
    sev:    'critical',
    source: 'System',
    time:   '8m ago',
    ds:     'System',
    rule:   'datasource_offline',
    acked:  false,
  },
  {
    id:     'a4',
    title:  'Disk Space Warning',
    msg:    'Server FS-01 disk utilization at 78% — threshold: 75%',
    sev:    'warning',
    source: 'Server Health',
    time:   '12m ago',
    ds:     'InfluxDB',
    rule:   'disk_pct > 75',
    acked:  false,
  },
  {
    id:     'a5',
    title:  'API Response Time Degraded',
    msg:    'Average API response time: 2.4s — threshold: 2.0s',
    sev:    'warning',
    source: 'Production API',
    time:   '18m ago',
    ds:     'REST API',
    rule:   'api_latency_avg > 2000ms',
    acked:  false,
  },
  {
    id:     'a6',
    title:  'Node-RED Sync Delay',
    msg:    'Automation flow execution running 32 seconds behind schedule',
    sev:    'warning',
    source: 'Automation',
    time:   '32m ago',
    ds:     'Node-RED',
    rule:   'flow_lag > 30s',
    acked:  false,
  },
  {
    id:     'a7',
    title:  'Production Rate Below Target',
    msg:    'Line B-2 running at 72% of target rate for the last 30 minutes',
    sev:    'warning',
    source: 'Operations',
    time:   '45m ago',
    ds:     'REST API',
    rule:   'line_rate_pct < 75',
    acked:  false,
  },
  {
    id:     'a8',
    title:  'New User Authentication',
    msg:    'User "jsmith" authenticated from 196.x.x.x (Walvis Bay, NA)',
    sev:    'info',
    source: 'Security',
    time:   '1h ago',
    ds:     'System',
    rule:   'user_login',
    acked:  true,
  },
  {
    id:     'a9',
    title:  'Dashboard Published',
    msg:    'Energy Dashboard updated and published by admin@company.com',
    sev:    'info',
    source: 'Platform',
    time:   '2h ago',
    ds:     'System',
    rule:   'dashboard_change',
    acked:  true,
  },
  {
    id:     'a10',
    title:  'Certificate Expiring Soon',
    msg:    'TLS certificate for api.company.com expires in 14 days',
    sev:    'info',
    source: 'Security',
    time:   '3h ago',
    ds:     'System',
    rule:   'cert_expiry_14d',
    acked:  true,
  },
];

/* ============================================================
   USERS
   ============================================================ */
const USERS = [
  {
    id:      'u1',
    name:    'Jakes Admin',
    email:   'admin@company.com',
    role:    'superadmin',
    avatar:  'J',
    color:   '#00c8ff',
    lastLogin: '2m ago',
    status:  'online',
  },
  {
    id:      'u2',
    name:    'Sarah Engineer',
    email:   'sarah.e@company.com',
    role:    'editor',
    avatar:  'S',
    color:   '#00e5a0',
    lastLogin: '1h ago',
    status:  'online',
  },
  {
    id:      'u3',
    name:    'Mike Analyst',
    email:   'mike.a@company.com',
    role:    'editor',
    avatar:  'M',
    color:   '#f59e0b',
    lastLogin: '3h ago',
    status:  'away',
  },
  {
    id:      'u4',
    name:    'Lisa Viewer',
    email:   'lisa.v@company.com',
    role:    'viewer',
    avatar:  'L',
    color:   '#a855f7',
    lastLogin: 'Yesterday',
    status:  'offline',
  },
  {
    id:      'u5',
    name:    'Tom Operator',
    email:   'tom.o@company.com',
    role:    'viewer',
    avatar:  'T',
    color:   '#22d3ee',
    lastLogin: '30m ago',
    status:  'online',
  },
];

/* ============================================================
   DATA ADAPTER — Pluggable data source query interface
   ============================================================ */
class DataAdapter {
  constructor(source) {
    this.source  = source;
    this.cache   = new Map();
    this.polling = null;
  }

  /* Execute a query against this data source */
  async query(queryDef) {
    const cacheKey = JSON.stringify(queryDef);
    const cached   = this.cache.get(cacheKey);

    if (cached && (Date.now() - cached.ts) < 5000) {
      return cached.data;
    }

    const data = await this._fetchData(queryDef);
    this.cache.set(cacheKey, { data, ts: Date.now() });
    return data;
  }

  async _fetchData(queryDef) {
    /* In production: dispatch to the correct adapter based on source type */
    switch (this.source.type) {
      case 'REST API':    return this._restQuery(queryDef);
      case 'InfluxDB':    return this._influxQuery(queryDef);
      case 'MQTT':        return this._mqttQuery(queryDef);
      case 'PostgreSQL':
      case 'MySQL':       return this._sqlQuery(queryDef);
      case 'Built-in Demo':
      default:            return this._demoQuery(queryDef);
    }
  }

  async _demoQuery(queryDef) {
    /* Return mock data matching the query shape */
    await new Promise(r => setTimeout(r, 50 + Math.random() * 100));
    return DataGen.timeSeries(
      queryDef.points || 24,
      queryDef.base   || 50,
      queryDef.variance || 15,
    );
  }

  async _restQuery(queryDef) {
    try {
      const url = new URL(queryDef.path || '/', this.source.url);
      if (queryDef.params) {
        Object.entries(queryDef.params).forEach(([k, v]) => url.searchParams.set(k, v));
      }
      const resp = await fetch(url.toString(), {
        headers: { 'Content-Type': 'application/json' },
        signal:  AbortSignal.timeout(8000),
      });
      return await resp.json();
    } catch {
      return this._demoQuery(queryDef);
    }
  }

  async _influxQuery(queryDef) {
    /* Placeholder — would use InfluxDB line protocol or Flux queries */
    return this._demoQuery(queryDef);
  }

  async _mqttQuery(queryDef) {
    /* Placeholder — WebSocket/MQTT bridge */
    return this._demoQuery(queryDef);
  }

  async _sqlQuery(queryDef) {
    /* Placeholder — would POST to a backend SQL proxy */
    return this._demoQuery(queryDef);
  }

  startPolling(queryDef, callback, intervalMs = 10000) {
    this.stopPolling();
    callback(this.query(queryDef)); /* Immediate first call */
    this.polling = setInterval(() => callback(this.query(queryDef)), intervalMs);
  }

  stopPolling() {
    if (this.polling) { clearInterval(this.polling); this.polling = null; }
  }
}

/* ============================================================
   DATA SOURCE REGISTRY
   ============================================================ */
const DataRegistry = {
  adapters: new Map(),

  register(source) {
    const adapter = new DataAdapter(source);
    this.adapters.set(source.id, adapter);
    return adapter;
  },

  get(id) { return this.adapters.get(id) || null; },

  init() {
    DATA_SOURCES.forEach(ds => this.register(ds));
    console.log(`[Data] Registered ${this.adapters.size} data source adapters`);
  },
};

/* ============================================================
   TRANSFORMATION PIPELINE
   ============================================================ */
const Transform = {

  /* Rename fields in dataset */
  renameFields(data, fieldMap) {
    return data.map(row => {
      const out = {};
      Object.entries(row).forEach(([k, v]) => {
        out[fieldMap[k] ?? k] = v;
      });
      return out;
    });
  },

  /* Filter rows by condition */
  filterRows(data, fieldName, operator, value) {
    const ops = {
      '>':  (a, b) => a > b,
      '<':  (a, b) => a < b,
      '>=': (a, b) => a >= b,
      '<=': (a, b) => a <= b,
      '==': (a, b) => a === b,
      '!=': (a, b) => a !== b,
    };
    const fn = ops[operator];
    return fn ? data.filter(row => fn(row[fieldName], value)) : data;
  },

  /* Aggregate to a single value */
  aggregate(data, field, fn = 'avg') {
    const vals = data.map(r => r[field]).filter(v => typeof v === 'number');
    if (!vals.length) return 0;
    switch (fn) {
      case 'sum':   return vals.reduce((a, b) => a + b, 0);
      case 'min':   return Math.min(...vals);
      case 'max':   return Math.max(...vals);
      case 'count': return vals.length;
      case 'last':  return vals[vals.length - 1];
      case 'avg':
      default:      return vals.reduce((a, b) => a + b, 0) / vals.length;
    }
  },

  /* Unit conversion */
  convertUnit(value, from, to) {
    const table = {
      'C_to_F':   v => v * 9/5 + 32,
      'F_to_C':   v => (v - 32) * 5/9,
      'kW_to_MW': v => v / 1000,
      'MW_to_kW': v => v * 1000,
      'kPa_to_bar': v => v / 100,
      'bar_to_kPa': v => v * 100,
    };
    const key = `${from}_to_${to}`;
    return table[key] ? table[key](value) : value;
  },

  /* Format a numeric value with unit and decimal places */
  formatValue(value, format = {}) {
    const { decimals = 2, unit = '', prefix = '', multiplier = 1 } = format;
    const v = (value * multiplier).toFixed(decimals);
    return `${prefix}${v}${unit ? ' ' + unit : ''}`;
  },

  /* Map thresholds to a status/color */
  mapThreshold(value, thresholds) {
    /* thresholds: [{ value, color, label }] sorted ascending */
    let result = thresholds[0];
    for (const t of thresholds) {
      if (value >= t.value) result = t;
    }
    return result;
  },
};

/* ============================================================
   DASHBOARD JSON SCHEMA (reference)
   ============================================================ */
const DASHBOARD_SCHEMA = {
  "$schema":   "https://smart-dash.schema/dashboard/v1",
  "id":        "string — unique identifier",
  "name":      "string",
  "description":"string",
  "folder":    "string — workspace folder",
  "tags":      ["array of strings"],
  "timeRange": {
    "default": "1h | 3h | 6h | 24h | 7d | 30d | custom",
    "refresh": "number in seconds | 0 for none",
    "timezone": "UTC | local | IANA zone name",
  },
  "variables": [
    {
      "name":   "string",
      "type":   "query | custom | constant",
      "query":  "optional query string",
      "values": ["array for custom type"],
    }
  ],
  "rows": [
    {
      "id":      "string",
      "title":   "string",
      "widgets": [
        {
          "id":         "string",
          "type":       "stat | line | bar | area | donut | gauge | table | status | text | alert-list | progress",
          "title":      "string",
          "gridPos":    { "x": 0, "y": 0, "w": 6, "h": 4 },
          "dataSource": "data source id",
          "query":      "object — datasource-specific query config",
          "transform":  ["array of transformation steps"],
          "options":    "object — widget-specific display options",
          "thresholds": [{ "value": 0, "color": "green" }],
          "links":      [{ "title": "string", "url": "string" }],
        }
      ]
    }
  ],
  "permissions": ["role names"],
  "createdBy":  "string",
  "createdAt":  "ISO timestamp",
  "updatedAt":  "ISO timestamp",
  "version":    1,
};

/* Export computed alert counts */
const ALERT_COUNTS = {
  critical: ALERTS.filter(a => a.sev === 'critical' && !a.acked).length,
  warning:  ALERTS.filter(a => a.sev === 'warning'  && !a.acked).length,
  info:     ALERTS.filter(a => a.sev === 'info'     && !a.acked).length,
  total:    ALERTS.filter(a => !a.acked).length,
};

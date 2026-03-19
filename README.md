# SmartDash

**Mobile-first enterprise analytics and monitoring platform.**  
A Grafana-inspired dashboard PWA built with vanilla JS, Chart.js 4, and Dexie/IndexedDB — zero backend dependency, offline-capable, and deployable on edge hardware.

---

## Overview

SmartDash is a production-ready Progressive Web App designed for industrial, IoT, and business monitoring use cases. It runs entirely in the browser with no server-side runtime required, making it suitable for deployment on Raspberry Pi, local Nginx instances, or any static file host.

The platform ships with five pre-built dashboards covering operations, IoT telemetry, energy, sales KPIs, and server infrastructure — each composable from a library of nine widget types.

---

## Features

- **Offline-first PWA** — Full service worker with cache-first strategy. Installable on iOS and Android home screens.
- **5 sample dashboards** — Operations, Industrial IoT, Energy, Sales KPI, Server Health.
- **9 widget types** — Stat card with sparkline, line/area chart, bar chart, donut/pie, gauge, data table, status grid, alert list, progress bar.
- **Pluggable data sources** — Adapter pattern supports REST API, InfluxDB, MQTT, PostgreSQL, MySQL, Node-RED, Frappe/ERPNext, and built-in demo mode.
- **Dark / light theme** — CSS variable-based theming, persisted via IndexedDB.
- **Mobile-first layout** — Bottom nav on mobile, persistent sidebar on desktop (1024px+). Responsive widget grid: 2 → 4 columns.
- **IndexedDB persistence** — Dashboard cache (15-min TTL), alert history, offline sync queue via Dexie.js.
- **Role-based access model** — `superadmin`, `admin`, `editor`, `viewer` roles baked into data and UI.
- **Live update ticker** — Configurable auto-refresh with animated pulse indicator.
- **Zero framework dependencies** — Vanilla JS ES5/ES6, no build step required.

---

## Project Structure

```
smart-dash/
├── index.html              App shell — all pages, modals, navigation
├── manifest.json           PWA manifest (icons, shortcuts, display)
├── sw.js                   Service worker (cache-first static, network-first data)
│
├── css/
│   ├── main.css            CSS custom properties, reset, layout, topbar, sidebar,
│   │                       bottom nav, responsive breakpoints, utilities
│   ├── components.css      Buttons, forms, toggles, cards, chips, modals,
│   │                       toasts, tables, user cards, role badges, login screen
│   └── widgets.css         Dashboard toolbar, widget grid, all widget type styles
│
├── js/
│   ├── db.js               IndexedDB layer (Dexie) — settings KV, dashboard cache,
│   │                       alert history, offline sync queue
│   ├── data.js             DataGen, DASHBOARDS catalog, DATA_SOURCES, ALERTS,
│   │                       USERS, DataAdapter class, DataRegistry, Transform pipeline
│   ├── charts.js           ChartRegistry, Chart.js defaults, PALETTE,
│   │                       buildSparkline / buildLineChart / buildBarChart /
│   │                       buildDonutChart / buildGauge / buildAreaChart / buildHeatmap,
│   │                       pushChartData (live updates)
│   ├── widgets.js          Widget HTML renderers — statCard, lineChart, halfChart,
│   │                       barChart, donutChart, gauge, table, statusGrid, alertList,
│   │                       progress, textWidget, summaryCard, render()
│   ├── dashboards.js       DashboardDefs — 5 full dashboard definitions using
│   │                       Widgets API: ops, iot, energy, sales, server
│   ├── router.js           Hash-based SPA router, ROUTES table, navigate(),
│   │                       event emitter on()
│   └── app.js              App controller — init, login/logout, _bootApp,
│                           _loadDashboard, page renderers, Toast system,
│                           offline detection, PWA install, service worker registration
│
└── icons/
    ├── icon-192.svg        PWA app icon 192×192
    └── icon-512.svg        PWA app icon 512×512
```

---

## Quick Start

No build step or package manager required.

**Option 1 — Node.js (recommended for development)**

```bash
npx serve smart-dash/
```

Open `http://localhost:3000`

**Option 2 — Python**

```bash
cd smart-dash
python3 -m http.server 8080
```

Open `http://localhost:8080`

**Option 3 — Nginx (production / Raspberry Pi)**

```nginx
server {
    listen 80;
    server_name smartdash.local;
    root /var/www/smart-dash;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    # Cache static assets
    location ~* \.(css|js|svg|png|woff2)$ {
        expires 7d;
        add_header Cache-Control "public, immutable";
    }
}
```

Copy the `smart-dash/` directory to `/var/www/smart-dash`, reload Nginx, and access via hostname or IP.

---

## Demo Credentials

The login screen accepts any email/password combination in demo mode. Use the **"skip authentication"** link to bypass the form entirely. No server-side session validation is performed.

| Field    | Value                |
|----------|----------------------|
| Email    | `admin@company.com`  |
| Password | `password`           |

---

## Dashboards

| ID       | Name                | Folder     | Widgets | Data Source |
|----------|---------------------|------------|---------|-------------|
| `ops`    | Operations Overview | Industrial | 10      | Demo / REST |
| `iot`    | Industrial IoT      | Industrial | 9       | Demo / MQTT |
| `energy` | Energy Dashboard    | Industrial | 9       | Demo        |
| `sales`  | Sales KPI           | Business   | 8       | Demo / REST |
| `server` | Server Health       | IT / Infra | 9       | Demo / InfluxDB |

Navigate to any dashboard by clicking its card on the home screen, via the sidebar quick-access links, or directly via hash URL:

```
/index.html#/dashboard/ops
/index.html#/dashboard/iot
/index.html#/dashboard/energy
/index.html#/dashboard/sales
/index.html#/dashboard/server
```

---

## Widget Reference

| Widget        | Function           | Width   | Chart.js |
|---------------|--------------------|---------|----------|
| `statCard`    | KPI with sparkline | Half    | Yes      |
| `lineChart`   | Time-series line   | Full    | Yes      |
| `halfChart`   | Line or bar        | Half    | Yes      |
| `barChart`    | Vertical/horizontal| Full    | Yes      |
| `donutChart`  | Donut or pie       | Half    | Yes      |
| `gauge`       | Half-donut gauge   | Half    | Yes      |
| `table`       | Data table         | Full    | No       |
| `statusGrid`  | Node status dots   | Full    | No       |
| `alertList`   | Active alerts      | Full    | No       |
| `progress`    | Progress bar       | Half    | No       |
| `textWidget`  | Markdown/text      | Any     | No       |
| `summaryCard` | Multi-metric list  | Half    | No       |

### Adding a Widget to a Dashboard

Open `js/dashboards.js` and add a widget call inside the relevant dashboard function:

```js
Widgets.statCard({
    label:     'Tank Level',
    value:     '74',
    unit:      '%',
    delta:     -2.4,
    deltaLabel:'vs 1h ago',
    color:     '#00e5a0',
}),
```

---

## Data Sources

The `DataAdapter` class in `js/data.js` provides a unified query interface over multiple source types. In demo mode all queries return generated time-series data. To wire a real source, implement the corresponding private method:

| Source Type    | Method to implement    | Notes                            |
|----------------|------------------------|----------------------------------|
| `REST API`     | `_restQuery()`         | Fetch with AbortSignal timeout   |
| `InfluxDB`     | `_influxQuery()`       | Flux or line-protocol queries    |
| `MQTT`         | `_mqttQuery()`         | Via WebSocket bridge             |
| `PostgreSQL`   | `_sqlQuery()`          | Via backend proxy endpoint       |
| `MySQL`        | `_sqlQuery()`          | Via backend proxy endpoint       |
| `Node-RED`     | `_restQuery()`         | HTTP-in nodes as REST endpoints  |
| `Frappe`       | `_restQuery()`         | ERPNext REST API with API key    |
| `Built-in Demo`| `_demoQuery()` (done)  | Synthetic time-series data       |

Register a new source at runtime:

```js
DataRegistry.register({
    id:     'my-influx',
    name:   'Production InfluxDB',
    type:   'InfluxDB',
    url:    'http://influx.local:8086',
    status: 'ok',
    auth:   'token',
});
```

---

## Adding a New Dashboard

1. Open `js/dashboards.js`.
2. Add a new method to `DashboardDefs`:

```js
myDashboard() {
    const hours = DataGen.hourLabels(24);

    const widgets = [
        Widgets.statCard({ label: 'Flow Rate', value: '42.1', unit: 'L/min', delta: 1.4 }),
        Widgets.lineChart({
            title:    'Flow Over Time',
            labels:   hours,
            datasets: [{ label: 'L/min', data: DataGen.timeSeries(24, 42, 5).map(p => p.y) }],
        }),
        Widgets.gauge({ title: 'Tank Level', value: 74, unit: '%' }),
    ];

    return { title: 'My Dashboard', widgets };
},
```

3. Register it in `js/data.js` under the `DASHBOARDS` array:

```js
{
    id:          'my-dashboard',
    name:        'My Dashboard',
    description: 'Custom monitoring view',
    icon:        '🏭',
    color:       '#00c8ff',
    folder:      'Custom',
    tags:        ['custom'],
    favorite:    false,
    widgetCount: 3,
    updatedAt:   'just now',
    permissions: ['superadmin', 'admin'],
},
```

The dashboard will automatically appear on the home grid and in the sidebar.

---

## PWA Installation

When served over HTTPS (or localhost), the browser will trigger the `beforeinstallprompt` event and SmartDash will display an install banner. Tap **Install** to add it to the device home screen.

Alternatively, use the browser's native **Add to Home Screen** option.

Once installed, the app launches in `standalone` mode with no browser chrome, using cached assets from the service worker.

---

## Browser Support

| Browser              | Minimum Version |
|----------------------|-----------------|
| Chrome / Edge        | 88+             |
| Firefox              | 90+             |
| Safari (iOS/macOS)   | 15.4+           |
| Samsung Internet     | 14+             |

PWA install is supported on Chrome (Android/Desktop) and Safari (iOS 16.4+ for full PWA).

---

## Technology Stack

| Layer           | Library / Technology                  | Version  |
|-----------------|---------------------------------------|----------|
| Charts          | Chart.js                              | 4.4.0    |
| Persistence     | Dexie.js (IndexedDB wrapper)          | 3.2.4    |
| Font — UI       | Exo 2 (Google Fonts)                  | —        |
| Font — Data     | Share Tech Mono (Google Fonts)        | —        |
| Font — Brand    | Orbitron (Google Fonts)               | —        |
| Service Worker  | Workbox-compatible vanilla SW         | Custom   |
| Framework       | None — vanilla JS ES6                 | —        |
| Build tool      | None — zero build step                | —        |
| CSS             | Custom properties + BEM-ish classes   | —        |

---

## Configuration Reference

Key constants in `js/data.js`:

```js
/* Dashboard cache TTL in milliseconds */
const CACHE_TTL = 15 * 60 * 1000; // 15 minutes — set in db.js

/* Live ticker interval */
liveUpdateTimer = setInterval(_onLiveTick, 1000); // app.js

/* Auto-refresh interval */
refreshTimer = setInterval(_refreshCurrentDashboard, 30000); // app.js
```

---

## Deployment — Raspberry Pi

```bash
# Copy files to Pi
scp -r smart-dash/ pi@raspberrypi.local:/var/www/

# Install Nginx
sudo apt install nginx -y

# Create site config
sudo nano /etc/nginx/sites-available/smart-dash
# (paste Nginx config from Quick Start section above)

sudo ln -s /etc/nginx/sites-available/smart-dash /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
```

Access at `http://raspberrypi.local` or the device IP address.

---

## License

Internal use. All rights reserved.

---

*SmartDash — Precision. Loyalty. Intelligence.*

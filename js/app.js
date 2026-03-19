/* ============================================================
   SmartDash — app.js
   Main application controller — boot, auth, pages, events
   ============================================================ */

'use strict';

const App = (() => {

  /* ============================================================
     STATE
     ============================================================ */
  let user            = null;
  let refreshTimer    = null;
  let deferredPrompt  = null;
  let liveUpdateTimer = null;

  const DEFAULT_USER = {
    name:  'Admin User',
    email: 'admin@company.com',
    role:  'superadmin',
  };

  /* ============================================================
     BOOT
     ============================================================ */
  async function init() {
    console.log('[App] Booting SmartDash...');

    /* Init IndexedDB */
    DB.init();
    await DB.getSetting('version'); /* Warm up */

    /* Apply Chart.js defaults */
    applyChartDefaults();

    /* Check stored session */
    const stored = localStorage.getItem('smart_session');
    if (stored) {
      try {
        user = JSON.parse(stored);
        _hideLogin();
        _bootApp();
      } catch {
        _showLogin();
      }
    } else {
      _showLogin();
    }

    /* Bind global events */
    _bindEvents();

    /* Offline detection */
    _initOfflineDetection();

    /* PWA install */
    _initPWA();
  }

  /* ============================================================
     AUTH
     ============================================================ */
  function login() {
    const email    = document.getElementById('login-email')?.value || DEFAULT_USER.email;
    const password = document.getElementById('login-pass')?.value  || '';

    /* Demo: accept any credentials */
    const name = email.split('@')[0]
      .replace(/[._-]/g, ' ')
      .replace(/\b\w/g, c => c.toUpperCase());

    user = { name, email, role: 'superadmin' };
    localStorage.setItem('smart_session', JSON.stringify(user));

    /* Animate out login screen */
    const loginPage = document.getElementById('page-login');
    if (loginPage) {
      loginPage.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
      loginPage.style.opacity    = '0';
      loginPage.style.transform  = 'scale(1.02)';
      setTimeout(() => {
        loginPage.style.display = 'none';
        loginPage.style.opacity = '';
        loginPage.style.transform = '';
      }, 400);
    }

    _bootApp();
    Toast.show(`Welcome back, ${name.split(' ')[0]}`, 'green');
  }

  function logout() {
    localStorage.removeItem('smart_session');
    clearInterval(refreshTimer);
    clearInterval(liveUpdateTimer);
    ChartRegistry.destroyAll();
    user = null;

    const loginPage = document.getElementById('page-login');
    if (loginPage) loginPage.style.display = 'flex';
    location.hash = '#/';
  }

  function _showLogin() {
    const pg = document.getElementById('page-login');
    if (pg) pg.style.display = 'flex';
  }

  function _hideLogin() {
    const pg = document.getElementById('page-login');
    if (pg) pg.style.display = 'none';
  }

  /* ============================================================
     BOOT APP
     ============================================================ */
  function _bootApp() {
    /* Update user elements */
    _updateUserUI();

    /* Init data registry */
    DataRegistry.init();

    /* Init router and subscribe to route changes */
    Router.init();
    Router.on(_onRouteChange);

    /* Render static pages */
    _renderDashboardGrid();
    _renderDataSources();
    _renderAlerts();
    _renderUsers();
    _updateAlertBadges();

    /* Live update ticker */
    liveUpdateTimer = setInterval(_onLiveTick, 1000);

    /* Auto-refresh dashboards every 30s */
    refreshTimer = setInterval(() => {
      if (Router.getCurrent() === 'dashboard') {
        _refreshCurrentDashboard();
      }
    }, 30000);
  }

  /* ============================================================
     ROUTING
     ============================================================ */
  function _onRouteChange({ page, dashboardId }) {
    if (page === 'dashboard' && dashboardId) {
      _loadDashboard(dashboardId);
    }
  }

  /* ============================================================
     DASHBOARD LOADER
     ============================================================ */
  function _loadDashboard(id) {
    const grid = document.getElementById('widget-grid');
    if (!grid) return;

    /* Destroy existing charts */
    ChartRegistry.destroyAll();

    /* Loading state */
    grid.innerHTML = `
      <div class="widget widget-full" style="padding:40px;text-align:center">
        <div class="loading-spinner" style="margin:0 auto 12px"></div>
        <div style="font-size:12px;color:var(--txt-dim)">Loading dashboard...</div>
      </div>`;

    /* Fetch definition */
    const defFn = DashboardDefs[id];
    if (!defFn) {
      grid.innerHTML = `
        <div class="empty-state">
          <h3>Dashboard not found</h3>
          <p>The dashboard "${id}" does not exist.</p>
        </div>`;
      return;
    }

    /* Slight delay simulates async data fetch */
    setTimeout(() => {
      const { title, widgets } = defFn();

      /* Update topbar workspace name */
      const ws = document.getElementById('workspace-name');
      if (ws) ws.textContent = title;

      /* Render widgets */
      Widgets.render(grid, widgets);

      /* Update last-update timestamp */
      _updateLastUpdate();
    }, 80);
  }

  function _refreshCurrentDashboard() {
    const id = Router.getDashboard();
    if (id) {
      _loadDashboard(id);
      Toast.show('Dashboard refreshed', 'blue');
    }
  }

  /* ============================================================
     LIVE UPDATE TICKER (updates timestamp display)
     ============================================================ */
  let _tickSecond = 0;

  function _onLiveTick() {
    _tickSecond++;
    if (_tickSecond % 5 === 0 && Router.getCurrent() === 'dashboard') {
      _updateLastUpdate();
    }
  }

  function _updateLastUpdate() {
    const el = document.getElementById('last-update-time');
    if (el) {
      el.textContent = new Date().toLocaleTimeString('en', {
        hour: '2-digit', minute: '2-digit', second: '2-digit'
      });
    }
  }

  /* ============================================================
     USER UI
     ============================================================ */
  function _updateUserUI() {
    if (!user) return;

    const els = {
      'sidebar-username':  user.name,
      'settings-username': user.name,
      'settings-email':    user.email,
    };

    Object.entries(els).forEach(([id, val]) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    });
  }

  /* ============================================================
     ALERT BADGES
     ============================================================ */
  function _updateAlertBadges() {
    const count = ALERT_COUNTS.critical;

    const badge = document.getElementById('alert-badge');
    if (badge) {
      badge.textContent = count;
      badge.style.display = count > 0 ? '' : 'none';
    }

    const critEl = document.getElementById('alerts-critical-count');
    if (critEl) critEl.textContent = ALERT_COUNTS.critical;

    const warnEl = document.getElementById('alerts-warning-count');
    if (warnEl) warnEl.textContent = ALERT_COUNTS.warning;

    const infoEl = document.getElementById('alerts-info-count');
    if (infoEl) infoEl.textContent = ALERT_COUNTS.info;
  }

  /* ============================================================
     PAGE RENDERERS
     ============================================================ */
  function _renderDashboardGrid() {
    const grid = document.getElementById('dashboard-grid');
    if (!grid) return;

    grid.innerHTML = DASHBOARDS.map(db => `
      <div class="db-card" data-id="${db.id}" style="--card-accent:${db.color}">
        <div class="db-card__header">
          <div class="db-card__icon" style="background:${db.color}18">
            <span style="font-size:20px">${db.icon}</span>
          </div>
          <div class="db-card__info">
            <div class="db-card__name">${db.name}</div>
            <div class="db-card__desc">${db.description}</div>
          </div>
        </div>
        <div class="db-card__meta">
          <span>${db.widgetCount} widgets</span>
          <span>·</span>
          <span>${db.folder}</span>
          <span>·</span>
          <span>Updated ${db.updatedAt}</span>
        </div>
        <div class="db-card__tags">
          ${db.tags.slice(0, 3).map(t => `<span class="chip chip-dim">${t}</span>`).join('')}
        </div>
        <div class="db-fav ${db.favorite ? 'active' : ''}" data-db-fav="${db.id}" title="Favorite">★</div>
      </div>`).join('');

    /* Click handlers */
    grid.querySelectorAll('.db-card').forEach(card => {
      card.addEventListener('click', () => {
        Router.navigate('dashboard', { id: card.dataset.id });
      });
    });

    grid.querySelectorAll('.db-fav').forEach(btn => {
      btn.addEventListener('click', e => {
        e.stopPropagation();
        btn.classList.toggle('active');
      });
    });
  }

  function _renderDataSources() {
    const list = document.getElementById('ds-list');
    if (!list) return;

    const statusMeta = {
      ok:   { label: 'Connected',  color: 'var(--green)' },
      warn: { label: 'Degraded',   color: 'var(--amber)' },
      err:  { label: 'Offline',    color: 'var(--red)' },
    };

    list.innerHTML = DATA_SOURCES.map(ds => {
      const s = statusMeta[ds.status] || statusMeta.err;
      return `
        <div class="ds-card">
          <div class="ds-icon" style="background:${s.color}15">${ds.icon}</div>
          <div class="ds-info">
            <div class="ds-name">${ds.name}</div>
            <div class="ds-type">${ds.url}</div>
            <div class="ds-status">
              <div class="status-dot ${ds.status}" style="width:7px;height:7px"></div>
              <span style="color:${s.color};font-weight:600">${s.label}</span>
              <span class="text-dim">· Synced ${ds.lastSync}</span>
              <span class="chip chip-dim" style="margin-left:auto;padding:1px 6px;font-size:9px">${ds.polling}</span>
            </div>
          </div>
          <button class="btn btn-ghost btn-sm">Edit</button>
        </div>`;
    }).join('');
  }

  function _renderAlerts() {
    const list = document.getElementById('alerts-list-page');
    if (!list) return;

    const sevClass = { critical: 'sev-critical', warning: 'sev-warning', info: 'sev-info' };
    const chipClass = { critical: 'chip-red', warning: 'chip-amber', info: 'chip-blue' };

    list.innerHTML = ALERTS.map(a => `
      <div class="alert-page-item ${a.acked ? 'opacity:0.6' : ''}">
        <div class="alert-severity ${sevClass[a.sev]}"></div>
        <div class="alert-page-body">
          <div class="alert-page-title">${a.title}</div>
          <div class="alert-page-detail">${a.msg}</div>
          <div class="alert-page-meta">
            <span class="chip ${chipClass[a.sev]}" style="padding:1px 7px;font-size:9px">${a.sev.toUpperCase()}</span>
            <span>${a.source}</span>
            <span>·</span>
            <span>${a.ds}</span>
            <span>·</span>
            <span>${a.time}</span>
            ${a.acked ? '<span class="chip chip-dim" style="padding:1px 6px;font-size:9px;margin-left:auto">ACKED</span>' : ''}
          </div>
        </div>
      </div>`).join('');
  }

  function _renderUsers() {
    const list = document.getElementById('users-list');
    if (!list) return;

    list.innerHTML = USERS.map(u => {
      const statusColor = { online: 'var(--green)', away: 'var(--amber)', offline: 'var(--txt-dim)' }[u.status] || 'var(--txt-dim)';
      return `
        <div class="user-card">
          <div class="user-avatar" style="background:${u.color}22;color:${u.color};border:1px solid ${u.color}44">
            ${u.avatar}
          </div>
          <div class="user-info">
            <div class="user-name" style="display:flex;align-items:center;gap:6px">
              ${u.name}
              <span style="width:6px;height:6px;border-radius:50%;background:${statusColor};flex-shrink:0"></span>
            </div>
            <div class="user-email">${u.email}</div>
          </div>
          <div style="display:flex;flex-direction:column;align-items:flex-end;gap:6px">
            <span class="role-badge role-${u.role}">${u.role === 'superadmin' ? 'Super Admin' : u.role.charAt(0).toUpperCase() + u.role.slice(1)}</span>
            <span style="font-size:10px;color:var(--txt-dim);font-family:var(--font-data)">${u.lastLogin}</span>
          </div>
        </div>`;
    }).join('');
  }

  /* ============================================================
     MODAL
     ============================================================ */
  function showAddDSModal() {
    document.getElementById('ds-modal')?.classList.add('open');
  }

  function closeDSModal() {
    document.getElementById('ds-modal')?.classList.remove('open');
  }

  /* ============================================================
     THEME
     ============================================================ */
  function toggleTheme(el) {
    el.classList.toggle('on');
    const isDark = el.classList.contains('on');
    document.documentElement.dataset.theme = isDark ? 'dark' : 'light';
    DB.setSetting('theme', isDark ? 'dark' : 'light');
  }

  /* ============================================================
     OFFLINE DETECTION
     ============================================================ */
  function _initOfflineDetection() {
    const banner = document.getElementById('offline-banner');
    const update = () => {
      if (banner) banner.classList.toggle('show', !navigator.onLine);
      if (!navigator.onLine) {
        Toast.show('Connection lost — offline mode active', 'amber');
      }
    };

    window.addEventListener('online',  update);
    window.addEventListener('offline', update);
    update();
  }

  /* ============================================================
     PWA INSTALL
     ============================================================ */
  function _initPWA() {
    window.addEventListener('beforeinstallprompt', e => {
      e.preventDefault();
      deferredPrompt = e;
      const banner = document.getElementById('install-banner');
      if (banner) banner.classList.add('show');
    });

    document.getElementById('install-btn')?.addEventListener('click', async () => {
      if (!deferredPrompt) return;
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      deferredPrompt = null;
      document.getElementById('install-banner')?.classList.remove('show');
      if (outcome === 'accepted') Toast.show('SmartDash installed successfully!', 'green');
    });

    document.getElementById('install-dismiss')?.addEventListener('click', () => {
      document.getElementById('install-banner')?.classList.remove('show');
    });

    window.addEventListener('appinstalled', () => {
      document.getElementById('install-banner')?.classList.remove('show');
    });
  }

  /* ============================================================
     EVENT BINDINGS
     ============================================================ */
  function _bindEvents() {

    /* Login */
    document.getElementById('login-btn')?.addEventListener('click', login);
    document.getElementById('login-pass')?.addEventListener('keydown', e => {
      if (e.key === 'Enter') login();
    });

    /* Navigation tabs */
    document.querySelectorAll('[data-nav]').forEach(el => {
      el.addEventListener('click', () => Router.navigate(el.dataset.nav));
    });

    /* Logo click → home */
    document.querySelector('.topbar__logo')?.addEventListener('click', () => Router.navigate('home'));

    /* Sidebar mobile menu toggle */
    const menuBtn = document.getElementById('menu-btn');
    const sidebar = document.getElementById('sidebar');
    const sidebarOverlay = document.getElementById('sidebar-overlay');

    menuBtn?.addEventListener('click', () => {
      sidebar?.classList.toggle('open');
      sidebarOverlay?.classList.toggle('show');
    });

    sidebarOverlay?.addEventListener('click', () => {
      sidebar?.classList.remove('open');
      sidebarOverlay.classList.remove('show');
    });

    /* Dashboard toolbar time presets */
    document.getElementById('dashboard-toolbar')?.addEventListener('click', e => {
      const preset = e.target.closest('.time-preset');
      if (preset) {
        document.querySelectorAll('.time-preset').forEach(p => p.classList.remove('active'));
        preset.classList.add('active');
        Toast.show(`Time range: ${preset.textContent}`, 'blue');
      }
    });

    /* Refresh button */
    document.getElementById('refresh-btn')?.addEventListener('click', () => {
      const btn = document.getElementById('refresh-btn');
      if (btn) {
        btn.style.animation = 'spinOnce 0.6s ease';
        btn.addEventListener('animationend', () => { btn.style.animation = ''; }, { once: true });
      }
      _refreshCurrentDashboard();
    });

    /* Dashboard search */
    document.getElementById('db-search')?.addEventListener('input', e => {
      const q = e.target.value.toLowerCase();
      document.querySelectorAll('.db-card').forEach(card => {
        const name = card.querySelector('.db-card__name')?.textContent.toLowerCase() || '';
        const desc = card.querySelector('.db-card__desc')?.textContent.toLowerCase() || '';
        card.style.display = (name + desc).includes(q) ? '' : 'none';
      });
    });

    /* DS modal */
    document.getElementById('ds-modal')?.addEventListener('click', e => {
      if (e.target === e.currentTarget) closeDSModal();
    });

    /* Settings toggles */
    document.querySelectorAll('.settings-toggle').forEach(toggle => {
      toggle.addEventListener('click', () => toggle.classList.toggle('on'));
    });
  }

  /* ============================================================
     PUBLIC API
     ============================================================ */
  return {
    init,
    login,
    logout,
    toggleTheme,
    showAddDSModal,
    closeDSModal,
    navigate: (page, params) => Router.navigate(page, params),
    get user() { return user; },
  };

})();

/* ============================================================
   TOAST NOTIFICATION SYSTEM
   ============================================================ */
const Toast = (() => {

  function show(message, type = 'blue', duration = 3000) {
    let container = document.getElementById('toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      container.className = 'toast-container';
      document.body.appendChild(container);
    }

    const colorMap = {
      green: 'var(--green)',
      blue:  'var(--blue)',
      amber: 'var(--amber)',
      red:   'var(--red)',
    };

    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `
      <div class="toast-dot" style="background:${colorMap[type] || colorMap.blue}"></div>
      <span>${message}</span>`;

    container.appendChild(toast);

    setTimeout(() => {
      toast.classList.add('toast-out');
      toast.addEventListener('animationend', () => toast.remove(), { once: true });
    }, duration);
  }

  return { show };

})();

/* ============================================================
   INLINE STYLES — Animations and overrides
   ============================================================ */
const inlineStyle = document.createElement('style');
inlineStyle.textContent = `
  @keyframes spinOnce {
    from { transform: rotate(0deg); }
    to   { transform: rotate(360deg); }
  }
  @keyframes fadeOut {
    from { opacity: 1; }
    to   { opacity: 0; }
  }
  .opacity-60 { opacity: 0.6; }
`;
document.head.appendChild(inlineStyle);

/* ============================================================
   DOM READY → BOOT
   ============================================================ */
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => App.init());
} else {
  App.init();
}

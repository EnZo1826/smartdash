/* ============================================================
   SmartDash — router.js
   Lightweight hash-based SPA router
   ============================================================ */

'use strict';

const Router = (() => {

  let currentPage      = 'home';
  let currentDashboard = null;
  const listeners      = [];

  /* ---- Route table ---- */
  const ROUTES = {
    '/':            { page: 'home' },
    '/alerts':      { page: 'alerts' },
    '/datasources': { page: 'datasources' },
    '/users':       { page: 'users' },
    '/settings':    { page: 'settings' },
  };

  const PAGE_LABELS = {
    home:        'All Dashboards',
    alerts:      'Alerts',
    datasources: 'Data Sources',
    users:       'Users & Roles',
    settings:    'Settings',
    dashboard:   'Dashboard',
  };

  /* ---- Init ---- */
  function init() {
    window.addEventListener('hashchange', () => _resolve());
    _resolve(); /* Resolve current hash on load */
  }

  /* ---- Navigate programmatically ---- */
  function navigate(page, params = {}) {
    if (page === 'dashboard' && params.id) {
      location.hash = `#/dashboard/${params.id}`;
    } else if (page === 'home') {
      location.hash = '#/';
    } else {
      location.hash = `#/${page}`;
    }
  }

  /* ---- Resolve current hash ---- */
  function _resolve() {
    const hash = location.hash || '#/';
    const path = hash.replace(/^#/, '') || '/';

    /* Dynamic dashboard route */
    const dashMatch = path.match(/^\/dashboard\/(.+)$/);
    if (dashMatch) {
      const id = dashMatch[1];
      currentPage      = 'dashboard';
      currentDashboard = id;
      _showPage('dashboard');
      _emit({ page: 'dashboard', dashboardId: id });
      return;
    }

    /* Static routes */
    const route = ROUTES[path];
    const page  = route ? route.page : 'home';

    currentPage      = page;
    currentDashboard = null;
    _showPage(page);
    _emit({ page });
  }

  /* ---- Show the correct page element ---- */
  function _showPage(name) {
    /* Pages */
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    const pg = document.getElementById(`page-${name}`);
    if (pg) pg.classList.add('active');

    /* Bottom nav tabs */
    document.querySelectorAll('.nav-tab').forEach(el => {
      const navTarget = el.dataset.nav;
      const isActive  = navTarget === name || (name === 'dashboard' && navTarget === 'home');
      el.classList.toggle('active', isActive);
    });

    /* Sidebar links */
    document.querySelectorAll('.sidebar-link').forEach(el => {
      const navTarget = el.dataset.nav;
      const isActive  = navTarget === name || (name === 'dashboard' && navTarget === 'home');
      el.classList.toggle('active', isActive);
    });

    /* Workspace name in topbar */
    const ws = document.getElementById('workspace-name');
    if (ws) ws.textContent = PAGE_LABELS[name] || name;
  }

  /* ---- Event emitter ---- */
  function _emit(event) {
    listeners.forEach(fn => {
      try { fn(event); } catch (err) { console.error('[Router] Listener error:', err); }
    });
  }

  function on(fn) {
    listeners.push(fn);
    return () => {
      const idx = listeners.indexOf(fn);
      if (idx > -1) listeners.splice(idx, 1);
    };
  }

  /* ---- Getters ---- */
  function getCurrent()   { return currentPage; }
  function getDashboard() { return currentDashboard; }

  return { init, navigate, on, getCurrent, getDashboard };

})();

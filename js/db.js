/* ============================================================
   SmartDash — db.js
   IndexedDB persistence layer (Dexie.js)
   ============================================================ */

'use strict';

const DB = (() => {
  let db = null;

  /* ---- Schema ---- */
  function init() {
    db = new Dexie('SmartDashDash');

    db.version(1).stores({
      /* Key-value store for user preferences and settings */
      settings:   'key, value, updatedAt',
      /* Cached dashboard data snapshots */
      dashCache:  'id, dashboardId, data, ts, range',
      /* Alert history */
      alertHistory: '++id, alertId, title, severity, ts, acked',
      /* Sync queue (offline actions to replay) */
      syncQueue:  '++id, action, payload, ts, retries',
      /* Recent navigation */
      recentNav:  'id, page, params, ts',
    });

    return db;
  }

  /* ---- Settings ---- */
  async function getSetting(key, defaultValue = null) {
    try {
      const record = await db.settings.get(key);
      return record ? record.value : defaultValue;
    } catch {
      return defaultValue;
    }
  }

  async function setSetting(key, value) {
    try {
      await db.settings.put({ key, value, updatedAt: Date.now() });
      return true;
    } catch (err) {
      console.error('[DB] setSetting error:', err);
      return false;
    }
  }

  async function getAllSettings() {
    try {
      const rows = await db.settings.toArray();
      return Object.fromEntries(rows.map(r => [r.key, r.value]));
    } catch {
      return {};
    }
  }

  /* ---- Dashboard Cache ---- */
  async function cacheDashboard(dashboardId, range, data) {
    try {
      const id = `${dashboardId}:${range}`;
      await db.dashCache.put({ id, dashboardId, data, ts: Date.now(), range });
    } catch (err) {
      console.warn('[DB] cacheDashboard error:', err);
    }
  }

  async function getCachedDashboard(dashboardId, range) {
    try {
      const id = `${dashboardId}:${range}`;
      const record = await db.dashCache.get(id);
      if (!record) return null;

      /* Expire cache after 15 minutes */
      const age = Date.now() - record.ts;
      if (age > 15 * 60 * 1000) {
        await db.dashCache.delete(id);
        return null;
      }

      return record.data;
    } catch {
      return null;
    }
  }

  async function clearDashboardCache() {
    try {
      await db.dashCache.clear();
      console.log('[DB] Dashboard cache cleared');
      return true;
    } catch {
      return false;
    }
  }

  /* ---- Alert History ---- */
  async function logAlert(alert) {
    try {
      await db.alertHistory.add({
        alertId:  alert.id,
        title:    alert.title,
        severity: alert.sev,
        ts:       Date.now(),
        acked:    false,
      });
    } catch (err) {
      console.warn('[DB] logAlert error:', err);
    }
  }

  async function getAlertHistory(limit = 100) {
    try {
      return await db.alertHistory
        .orderBy('ts')
        .reverse()
        .limit(limit)
        .toArray();
    } catch {
      return [];
    }
  }

  async function ackAlert(id) {
    try {
      await db.alertHistory.update(id, { acked: true });
    } catch {}
  }

  /* ---- Sync Queue ---- */
  async function queueAction(action, payload) {
    try {
      await db.syncQueue.add({
        action,
        payload,
        ts:      Date.now(),
        retries: 0,
      });
    } catch (err) {
      console.warn('[DB] queueAction error:', err);
    }
  }

  async function getQueuedActions() {
    try {
      return await db.syncQueue.toArray();
    } catch {
      return [];
    }
  }

  async function removeQueuedAction(id) {
    try {
      await db.syncQueue.delete(id);
    } catch {}
  }

  /* ---- Cache size ---- */
  async function getCacheStats() {
    try {
      const [settingsCount, cacheCount, alertCount, queueCount] = await Promise.all([
        db.settings.count(),
        db.dashCache.count(),
        db.alertHistory.count(),
        db.syncQueue.count(),
      ]);

      return { settingsCount, cacheCount, alertCount, queueCount };
    } catch {
      return {};
    }
  }

  async function clearAll() {
    try {
      await Promise.all([
        db.dashCache.clear(),
        db.alertHistory.clear(),
        db.syncQueue.clear(),
      ]);
      return true;
    } catch {
      return false;
    }
  }

  return {
    init,
    getSetting,
    setSetting,
    getAllSettings,
    cacheDashboard,
    getCachedDashboard,
    clearDashboardCache,
    logAlert,
    getAlertHistory,
    ackAlert,
    queueAction,
    getQueuedActions,
    removeQueuedAction,
    getCacheStats,
    clearAll,
    get instance() { return db; }
  };
})();

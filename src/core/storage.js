// Persistent storage: IndexedDB with a localStorage fallback.
// One record per save slot + a small "active" record. Single write point for all saves.
const DB_NAME = 'tsto-revival';
const DB_VERSION = 1;
const STORE = 'saves';
const LS_PREFIX = 'tsto-revival:';

let db = null;
let useFallback = false;

function openDB() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') { reject(new Error('no indexedDB')); return; }
    let req;
    try { req = indexedDB.open(DB_NAME, DB_VERSION); } catch (e) { reject(e); return; }
    req.onupgradeneeded = () => {
      const d = req.result;
      if (!d.objectStoreNames.contains(STORE)) d.createObjectStore(STORE);
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('idb open failed'));
    req.onblocked = () => reject(new Error('idb blocked'));
  });
}

function lsGet(key) {
  try { const raw = localStorage.getItem(LS_PREFIX + key); return raw ? JSON.parse(raw) : null; } catch { return null; }
}
function lsSet(key, val) { try { localStorage.setItem(LS_PREFIX + key, JSON.stringify(val)); } catch { /* quota */ } }
function lsDel(key) { try { localStorage.removeItem(LS_PREFIX + key); } catch { /* ignore */ } }

async function idbGet(key) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readonly');
    const req = tx.objectStore(STORE).get(key);
    req.onsuccess = () => resolve(req.result ?? null);
    req.onerror = () => reject(req.error);
  });
}
async function idbSet(key, val) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite');
    tx.objectStore(STORE).put(val, key);
    tx.oncomplete = () => resolve(true);
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error || new Error('tx aborted'));
  });
}
async function idbDel(key) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite');
    tx.objectStore(STORE).delete(key);
    tx.oncomplete = () => resolve(true);
    tx.onerror = () => reject(tx.error);
  });
}

export const Storage = {
  usingFallback: false,

  async init() {
    try {
      db = await openDB();
      useFallback = false;
    } catch (e) {
      console.warn('[storage] IndexedDB unavailable, using localStorage:', e && e.message);
      useFallback = true;
    }
    this.usingFallback = useFallback;
    return !useFallback;
  },

  async get(key) {
    if (useFallback) return lsGet(key);
    try { return await idbGet(key); } catch (e) { console.warn('[storage] get failed', e); return lsGet(key); }
  },

  async set(key, val) {
    if (useFallback) { lsSet(key, val); return true; }
    try { await idbSet(key, val); return true; } catch (e) {
      console.warn('[storage] set failed, falling back', e);
      useFallback = true; this.usingFallback = true; lsSet(key, val); return true;
    }
  },

  async del(key) {
    if (useFallback) { lsDel(key); return true; }
    try { await idbDel(key); return true; } catch { lsDel(key); return false; }
  },

  // ---- high level slot API ----
  async saveSlot(slot, state) {
    const record = {
      slot,
      updatedAt: Date.now(),
      meta: {
        name: state.name || 'My Springfield',
        level: state.level, cash: Math.floor(state.cash), donuts: state.donuts,
        buildings: state.objects.filter((o) => o.kind === 'building').length,
        chars: Object.values(state.chars || {}).filter((c) => c.unlocked).length,
        playTime: Math.floor(state.playTime || 0),
      },
      state,
    };
    await this.set('slot:' + slot, record);
    return record;
  },

  async loadSlot(slot) {
    const rec = await this.get('slot:' + slot);
    return rec && rec.state ? rec : null;
  },

  async listSlots() {
    const out = [];
    for (const slot of ['slot1', 'slot2', 'slot3']) {
      const rec = await this.get('slot:' + slot);
      if (rec && rec.meta) out.push({ slot, updatedAt: rec.updatedAt, meta: rec.meta });
    }
    return out;
  },

  async deleteSlot(slot) { await this.del('slot:' + slot); },

  async getActiveSlot() { const v = await this.get('active'); return v && v.slot ? v.slot : 'slot1'; },
  async setActiveSlot(slot) { await this.set('active', { slot }); },
};

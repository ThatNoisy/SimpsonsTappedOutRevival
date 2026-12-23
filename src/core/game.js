// Central game state + rules. No DOM and no rendering in this file.
import { BUILDINGS, BUILDING_LIST, footprint, BASE_GRID, LAND_EXPANSIONS } from '../data/buildings.js';
import { CHARACTERS, CHARACTER_LIST, findTask } from '../data/characters.js';
import { xpToNext, donutsForLevel, LEVEL_QUOTES, MAX_LEVEL } from '../data/levels.js';
import { boosted, rushCost, snapshotStats } from './economy.js';
import { activateQuests, evaluateQuests } from './quests.js';
import { ensureDaily, checkAchievements } from './progress.js';

export function createNewState() {
  const now = Date.now();
  const g = BASE_GRID;
  const state = {
    version: 1,
    name: 'My Springfield',
    createdAt: now, updatedAt: now, playTime: 0,
    cash: 400, donuts: 10, xp: 0, level: 1,
    grid: { w: g, h: g }, landLevel: 0,
    objects: [], nextUid: 1, inventory: [],
    chars: {},
    quests: { active: {}, done: [], base: {}, stepBase: {} },
    achievements: {}, daily: null,
    stats: newStats(),
    settings: { sound: true, grid: true, autosave: true },
    flags: {},
    cam: null,
  };
  state.quests.base = {};
  state.chars.homer = {
    unlocked: true, x: g / 2 + 0.5, y: g / 2 + 3.5, state: 'idle', taskId: null,
    since: 0, endsAt: 0, pending: null, path: [], face: 1,
  };
  return state;
}

export function newStats() {
  return {
    buildingsBuilt: 0, decorPlaced: 0, roadsPlaced: 0, tasksDone: 0, tasksAssigned: 0,
    incomeCollected: 0, cashEarned: 0, xpEarned: 0, questsDone: 0, questSteps: 0,
    donutsEarned: 0, spent: 0, collectedById: {}, taskKey: {},
  };
}

/** Fill in missing fields of an older or partial save. */
export function normalizeState(state) {
  const base = createNewState();
  const s = { ...base, ...state };
  s.settings = { ...base.settings, ...(state.settings || {}) };
  s.stats = { ...newStats(), ...(state.stats || {}) };
  s.stats.collectedById = { ...((state.stats && state.stats.collectedById) || {}) };
  s.stats.taskKey = { ...((state.stats && state.stats.taskKey) || {}) };
  s.quests = { active: {}, done: [], base: {}, stepBase: {}, ...(state.quests || {}) };
  s.quests.stepBase = s.quests.stepBase || {};
  s.chars = state.chars || {};
  s.chars.homer = s.chars.homer || base.chars.homer;
  s.objects = state.objects || [];
  s.inventory = state.inventory || [];
  s.achievements = state.achievements || {};
  s.flags = state.flags || {};
  s.grid = state.grid || base.grid;
  s.nextUid = state.nextUid || (s.objects.reduce((m, o) => Math.max(m, o.uid || 0), 0) + 1);
  s.landLevel = state.landLevel || 0;
  // fix characters that are stuck walking with no path
  for (const id of Object.keys(s.chars)) {
    const ch = s.chars[id];
    if (!ch || !ch.unlocked) continue;
    ch.path = ch.path || []; ch.pending = ch.pending || null; ch.face = ch.face || 1;
    if (ch.state === 'walking' && ch.path.length === 0) {
      if (ch.pending) { ch.state = 'working'; ch.since = Date.now(); ch.endsAt = Date.now() + (findTask(id, ch.pending.taskId)?.seconds || 60) * 1000; ch.pending = null; }
      else ch.state = 'idle';
    }
    if (ch.state === 'working' && !ch.endsAt) { ch.state = 'idle'; }
  }
  return s;
}

const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];

export class Game {
  constructor(state, hooks = {}) {
    this.state = normalizeState(state || createNewState());
    this.hooks = hooks;
    this.occUid = new Int32Array(1);
    this.blocked = new Uint8Array(1);
    this.uidToObj = new Map();
    this.floaters = [];
    this.layoutVersion = 1;
    this.dirty = false;      // needs saving
    this.dirtyUI = true;     // HUD needs refresh
    this._lastQuestCheck = 0;
    this._lastSlowCheck = 0;
    this._pendingLevels = [];
    this.rebuildOccupancy();
    this.fixStuckCharacters();
    ensureDaily(this);
    activateQuests(this);
    // Homer should be unlocked in any state
    if (!this.state.chars.homer) this.state.chars.homer = createNewState().chars.homer;
  }

  // ---------- hooks ----------
  toast(msg, type = '') { if (this.hooks.onToast) this.hooks.onToast(msg, type); }
  sfx(name) { if (this.hooks.onSfx) this.hooks.onSfx(name); }
  queueDialog(lines, opts = {}) { if (this.hooks.onDialog) this.hooks.onDialog(lines, opts); }
  markDirty() { this.dirty = true; this.dirtyUI = true; }

  // ---------- occupancy / grid ----------
  _isBlocking(def) {
    if (def.kind === 'road') return false;
    return def.blocking !== false;
  }

  rebuildOccupancy() {
    const { w, h } = this.state.grid;
    this.occUid = new Int32Array(w * h);
    this.blocked = new Uint8Array(w * h);
    this.uidToObj = new Map();
    for (const o of this.state.objects) {
      this.uidToObj.set(o.uid, o);
      const def = BUILDINGS[o.id];
      if (!def) continue;
      const [fw, fd] = footprint(def, o.rot || 0);
      const blk = this._isBlocking(def) ? 1 : 0;
      for (let i = 0; i < fw; i++) {
        for (let j = 0; j < fd; j++) {
          const tx = o.x + i, ty = o.y + j;
          if (tx < 0 || ty < 0 || tx >= w || ty >= h) continue;
          const k = ty * w + tx;
          this.occUid[k] = o.uid;
          this.blocked[k] = blk;
        }
      }
    }
    this.layoutVersion++;
    this.markDirty();
  }

  objectAtTile(tx, ty) {
    const { w, h } = this.state.grid;
    if (tx < 0 || ty < 0 || tx >= w || ty >= h) return null;
    const uid = this.occUid[ty * w + tx];
    return uid ? this.uidToObj.get(uid) || null : null;
  }

  isTileBlocked(tx, ty) {
    const { w, h } = this.state.grid;
    if (tx < 0 || ty < 0 || tx >= w || ty >= h) return true;
    return this.blocked[ty * w + tx] === 1;
  }

  isTileFree(tx, ty) {
    const { w, h } = this.state.grid;
    if (tx < 0 || ty < 0 || tx >= w || ty >= h) return false;
    const k = ty * w + tx;
    return this.occUid[k] === 0;
  }

  // ---------- placement rules ----------
  canPlace(def, x, y, rot, ignoreUid = 0) {
    const { w, h } = this.state.grid;
    const [fw, fd] = footprint(def, rot || 0);
    if (x < 0 || y < 0 || x + fw > w || y + fd > h) return { ok: false, reason: 'Outside the town' };
    for (let i = 0; i < fw; i++) {
      for (let j = 0; j < fd; j++) {
        const uid = this.occUid[(y + j) * w + (x + i)];
        if (uid && uid !== ignoreUid) return { ok: false, reason: 'Something is in the way' };
      }
    }
    return { ok: true };
  }

  ownsUnique(id) {
    return this.state.objects.some((o) => o.id === id) || this.state.inventory.some((i) => i.id === id);
  }

  /** Why the player cannot buy this item yet (null if allowed). */
  lockReason(def) {
    if (this.state.level < def.level) return `Level ${def.level}`;
    if (def.unique && this.ownsUnique(def.id)) return 'Built';
    return null;
  }

  canAfford(cost, currency = 'cash') {
    return currency === 'donut' ? this.state.donuts >= cost : this.state.cash >= cost;
  }

  charge(cost, currency = 'cash') {
    if (currency === 'donut') { this.state.donuts -= cost; }
    else { this.state.cash -= cost; this.state.stats.spent += cost; }
  }

  /** Buy + place a new building/decoration from the shop. */
  placeNew(defId, x, y, rot = 0) {
    const def = BUILDINGS[defId];
    const st = this.state;
    if (!def) return { ok: false, reason: 'Unknown item' };
    x = Math.round(x); y = Math.round(y);
    const lock = this.lockReason(def);
    if (lock) return { ok: false, reason: lock === 'Built' ? 'Only one can be built' : `Unlocks at ${lock}` };
    if (!this.canAfford(def.cost, def.currency)) return { ok: false, reason: def.currency === 'donut' ? 'Not enough donuts' : 'Not enough cash' };
    const fit = this.canPlace(def, x, y, rot);
    if (!fit.ok) return fit;
    const now = Date.now();
    this.charge(def.cost, def.currency);
    const obj = { uid: st.nextUid++, kind: def.kind, id: defId, x, y, rot: rot % 2, state: 'building', since: now, builtAt: 0, lastCollect: 0 };
    st.objects.push(obj);
    this.rebuildOccupancy();
    if (def.kind === 'building' && def.buildTime > 0) {
      // under construction
      this.sfx('place');
      this.dirtyUI = true; this.checkSoon();
      return { ok: true, obj, construction: true };
    }
    this.finishObject(obj, now, def.kind === 'building' ? 'build' : def.kind === 'road' ? 'road' : 'decor');
    this.sfx('place');
    return { ok: true, obj, construction: false };
  }

  /** Complete a building / place an instant object. counter = 'build' | 'decor' | 'road' | null */
  finishObject(obj, now, counter = null) {
    const def = BUILDINGS[obj.id];
    if (!def || obj.state === 'ready') return;
    obj.state = 'ready';
    obj.builtAt = now;
    obj.since = obj.since || now;
    obj.lastCollect = now;
    if (counter === 'build') {
      this.state.stats.buildingsBuilt += 1;
      const xp = def.currency === 'donut' ? 50 : Math.max(1, Math.round(def.cost * 0.1));
      this.toast(`${def.name} is ready!`, 'good');
      this.pushFloat(obj.x + 0.5, obj.y + 0.5, `+${xp} XP`, '#a5ec8a');
      this.addXP(xp);
      this.sfx('build');
    } else if (counter === 'decor') {
      this.state.stats.decorPlaced += 1;
    } else if (counter === 'road') {
      this.state.stats.roadsPlaced += 1;
    }
    if (def.unlocks && def.unlocks.length) this.checkUnlocks();
    this.dirty = true; this.dirtyUI = true;
    this.checkSoon();
  }

  moveObject(uid, x, y, rot) {
    const o = this.uidToObj.get(uid);
    if (!o) return { ok: false, reason: 'Missing item' };
    const def = BUILDINGS[o.id];
    const fit = this.canPlace(def, x, y, rot, uid);
    if (!fit.ok) return fit;
    o.x = x; o.y = y; o.rot = rot % 2;
    this.rebuildOccupancy();
    return { ok: true };
  }

  storeObject(uid) {
    const o = this.uidToObj.get(uid);
    if (!o) return { ok: false, reason: 'Missing item' };
    const def = BUILDINGS[o.id];
    if (def.kind === 'road') return { ok: false, reason: 'Roads cannot be stored' };
    const idx = this.state.objects.indexOf(o);
    if (idx >= 0) this.state.objects.splice(idx, 1);
    this.state.inventory.push({ id: o.id, kind: o.kind });
    this.rebuildOccupancy();
    this.toast(`${def.name} moved to your inventory`);
    this.sfx('tap');
    this.checkSoon();
    return { ok: true };
  }

  sellObject(uid) {
    const o = this.uidToObj.get(uid);
    if (!o) return { ok: false, reason: 'Missing item' };
    const def = BUILDINGS[o.id];
    if (def.kind === 'road') return { ok: false, reason: 'Roads cannot be sold' };
    const idx = this.state.objects.indexOf(o);
    if (idx >= 0) this.state.objects.splice(idx, 1);
    if (def.sell > 0) { this.addCash(def.sell, true); this.toast(`Sold ${def.name} for $${def.sell}`); }
    else this.toast(`${def.name} removed`);
    this.rebuildOccupancy();
    this.sfx('cash');
    this.checkSoon();
    return { ok: true };
  }

  placeFromInventory(index, x, y, rot = 0) {
    const st = this.state;
    const item = st.inventory[index];
    if (!item) return { ok: false, reason: 'Not in inventory' };
    const def = BUILDINGS[item.id];
    x = Math.round(x); y = Math.round(y);
    const fit = this.canPlace(def, x, y, rot);
    if (!fit.ok) return fit;
    st.inventory.splice(index, 1);
    const now = Date.now();
    const obj = { uid: st.nextUid++, kind: def.kind, id: item.id, x, y, rot: rot % 2, state: 'building', since: now, builtAt: 0, lastCollect: 0 };
    st.objects.push(obj);
    this.rebuildOccupancy();
    if (def.kind === 'building' && def.buildTime > 0) {
      this.toast(`${def.name} is under construction again`, '');
    } else {
      this.finishObject(obj, now, null);
    }
    this.sfx('place');
    return { ok: true, obj };
  }

  nextLandInfo() {
    const i = this.state.landLevel;
    if (i >= LAND_EXPANSIONS.length) return null;
    return { ...LAND_EXPANSIONS[i], index: i, w: this.state.grid.w + 2, h: this.state.grid.h + 2 };
  }

  buyLand() {
    const info = this.nextLandInfo();
    if (!info) return { ok: false, reason: 'All land is yours' };
    if (this.state.level < info.level) return { ok: false, reason: `Unlocks at level ${info.level}` };
    if (this.state.cash < info.cost) return { ok: false, reason: 'Not enough cash' };
    const st = this.state;
    st.cash -= info.cost; st.stats.spent += info.cost; st.landLevel += 1;
    st.grid = { w: st.grid.w + 2, h: st.grid.h + 2 };
    this.rebuildOccupancy();
    this.toast('Land expansion bought! The town is bigger.', 'good');
    this.sfx('build');
    return { ok: true };
  }

  // ---------- economy ----------
  addCash(n, silent = false) {
    if (!n) return;
    this.state.cash += n;
    if (n > 0) this.state.stats.cashEarned += n;
    if (!silent) this.dirtyUI = true;
    this.dirty = true;
  }

  addDonuts(n, silent = false) {
    if (!n) return;
    this.state.donuts += n;
    if (n > 0) this.state.stats.donutsEarned += n;
    if (!silent) this.sfx('donut');
    this.dirty = true; this.dirtyUI = true;
  }

  addXP(n) {
    if (n <= 0) return;
    const st = this.state;
    st.stats.xpEarned += n;
    st.xp += n;
    let leveled = 0;
    while (st.level < MAX_LEVEL) {
      const need = xpToNext(st.level);
      if (st.xp < need) break;
      st.xp -= need; st.level += 1; leveled += 1;
      const d = donutsForLevel(st.level);
      if (d) { st.donuts += d; st.stats.donutsEarned += d; }
      this._queueLevelUp(st.level, d);
    }
    if (leveled) { this.sfx('level'); this.dirtyUI = true; }
    this.dirty = true;
  }

  _queueLevelUp(level, donuts) {
    const q = LEVEL_QUOTES[level];
    const lines = q ? [{ who: q.who, text: q.text }] : [{ who: null, text: `Springfield reaches level ${level}!` }];
    const reward = donuts ? { donuts } : {};
    this.queueDialog(lines, {
      title: `Level ${level}!`,
      reward,
      onClose: () => { this.checkUnlocks(); activateQuests(this); this.checkSoon(); this.dirtyUI = true; },
    });
  }

  // ---------- characters ----------
  /** All jobs for a character, with availability info. */
  characterJobs(charId) {
    const def = CHARACTERS[charId];
    if (!def) return [];
    const st = this.state;
    return def.tasks.map((t) => {
      let ok = true, reason = '';
      if (t.building) {
        const built = st.objects.some((o) => o.id === t.building && o.state === 'ready');
        if (!built) { ok = false; reason = `Needs ${BUILDINGS[t.building].name}`; }
      }
      return { task: t, ok, reason };
    });
  }

  doorTile(buildingId) {
    const o = this.state.objects.find((x) => x.id === buildingId && x.state === 'ready');
    if (!o) return null;
    const def = BUILDINGS[o.id];
    const [fw, fd] = footprint(def, o.rot || 0);
    const { w, h } = this.state.grid;
    const cand = [];
    // front (south, +y), then left (-x), right (+x), back (-y)
    for (let i = 0; i < fw; i++) cand.push([o.x + i, o.y + fd]);
    for (let j = 0; j < fd; j++) cand.push([o.x - 1, o.y + j]);
    for (let j = 0; j < fd; j++) cand.push([o.x + fw, o.y + j]);
    for (let i = 0; i < fw; i++) cand.push([o.x + i, o.y - 1]);
    for (const [cx, cy] of cand) {
      if (cx >= 0 && cy >= 0 && cx < w && cy < h && !this.blocked[cy * w + cx]) return { x: cx, y: cy };
    }
    return null;
  }

  nearestFreeTile(tx, ty, maxR = 4) {
    const { w, h } = this.state.grid;
    tx = Math.max(0, Math.min(w - 1, Math.round(tx)));
    ty = Math.max(0, Math.min(h - 1, Math.round(ty)));
    if (!this.blocked[ty * w + tx]) return { x: tx, y: ty };
    for (let r = 1; r <= maxR; r++) {
      for (let dx = -r; dx <= r; dx++) {
        for (let dy = -r; dy <= r; dy++) {
          if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
          const x = tx + dx, y = ty + dy;
          if (x < 0 || y < 0 || x >= w || y >= h) continue;
          if (!this.blocked[y * w + x]) return { x, y };
        }
      }
    }
    return null;
  }

  randomFreeTileNear(cx, cy, radius = 4) {
    const { w, h } = this.state.grid;
    for (let n = 0; n < 30; n++) {
      const x = Math.round(cx) + Math.floor((Math.random() * 2 - 1) * radius);
      const y = Math.round(cy) + Math.floor((Math.random() * 2 - 1) * radius);
      if (x < 0 || y < 0 || x >= w || y >= h) continue;
      if (!this.blocked[y * w + x]) return { x, y };
    }
    return null;
  }

  /** BFS path over free tiles. Returns array of tiles (excluding start), or null. */
  findPath(sx, sy, gx, gy) {
    const { w, h } = this.state.grid;
    sx = Math.max(0, Math.min(w - 1, Math.round(sx)));
    sy = Math.max(0, Math.min(h - 1, Math.round(sy)));
    gx = Math.max(0, Math.min(w - 1, Math.round(gx)));
    gy = Math.max(0, Math.min(h - 1, Math.round(gy)));
    if (this.blocked[sy * w + sx]) { const f = this.nearestFreeTile(sx, sy, 5); if (f) { sx = f.x; sy = f.y; } }
    if (this.blocked[gy * w + gx]) { const f = this.nearestFreeTile(gx, gy, 5); if (f) { gx = f.x; gy = f.y; } }
    if (sx === gx && sy === gy) return [];
    const n = w * h;
    const prev = new Int32Array(n).fill(-2);
    const queue = new Int32Array(n);
    let qh = 0, qt = 0;
    const start = sy * w + sx, goal = gy * w + gx;
    prev[start] = -1; queue[qt++] = start;
    while (qh < qt) {
      const cur = queue[qh++];
      if (cur === goal) break;
      const cx = cur % w, cy = (cur / w) | 0;
      for (const [dx, dy] of DIRS) {
        const nx = cx + dx, ny = cy + dy;
        if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
        const k = ny * w + nx;
        if (prev[k] !== -2 || this.blocked[k]) continue;
        prev[k] = cur; queue[qt++] = k;
      }
    }
    if (prev[goal] === -2) return null;
    const path = [];
    let cur = goal;
    while (cur !== start && cur >= 0) { path.push({ x: cur % w, y: (cur / w) | 0 }); cur = prev[cur]; }
    path.reverse();
    return path;
  }

  assignTask(charId, taskId) {
    const st = this.state, ch = st.chars[charId], now = Date.now();
    if (!ch || !ch.unlocked) return { ok: false, reason: 'Character is locked' };
    if (ch.state !== 'idle') return { ok: false, reason: 'Character is busy' };
    const t = findTask(charId, taskId);
    if (!t) return { ok: false, reason: 'Unknown job' };
    const info = this.characterJobs(charId).find((j) => j.task.id === taskId);
    if (!info || !info.ok) return { ok: false, reason: info ? info.reason : 'Unavailable' };
    let target = t.building ? this.doorTile(t.building) : null;
    if (!target) target = this.randomFreeTileNear(ch.x, ch.y, 3) || this.nearestFreeTile(ch.x, ch.y, 6);
    if (!target) target = { x: Math.floor(ch.x), y: Math.floor(ch.y) };
    st.stats.tasksAssigned += 1;
    ch.taskId = taskId; ch.since = now; ch.endsAt = 0;
    ch.pending = { taskId, tx: target.x, ty: target.y };
    const path = this.findPath(Math.floor(ch.x), Math.floor(ch.y), target.x, target.y);
    if (path && path.length) {
      ch.state = 'walking'; ch.path = path;
    } else {
      ch.x = target.x + 0.5; ch.y = target.y + 0.5;
      this._startWork(ch, t, now);
    }
    this.sfx('tap');
    this.markDirty(); this.checkSoon();
    return { ok: true };
  }

  _startWork(ch, task, now) {
    ch.state = 'working';
    ch.since = now;
    ch.endsAt = now + task.seconds * 1000;
    ch.pending = null;
    ch.path = [];
    this.dirtyUI = true; this.dirty = true;
  }

  _moveChar(id, ch, dt) {
    const speed = 1.55;
    let remain = speed * dt;
    let guard = 0;
    while (remain > 0 && ch.path.length && guard++ < 8) {
      const node = ch.path[0];
      const tx = node.x + 0.5, ty = node.y + 0.5;
      const dx = tx - ch.x, dy = ty - ch.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 0.0001) {
        const screenDx = dx - dy;                 // direction on screen (x-axis)
        if (Math.abs(screenDx) > 0.02) ch.face = screenDx > 0 ? 1 : -1;
      }
      if (dist <= remain) {
        ch.x = tx; ch.y = ty; remain -= dist; ch.path.shift();
      } else {
        ch.x += (dx / dist) * remain; ch.y += (dy / dist) * remain; remain = 0;
      }
    }
    if (!ch.path.length) {
      const now = Date.now();
      if (ch.pending) {
        const t = findTask(id, ch.pending.taskId);
        if (t) this._startWork(ch, t, now); else { ch.state = 'idle'; ch.pending = null; }
      } else {
        ch.state = 'idle';
        ch.nextWander = now + 5000 + Math.random() * 8000;
      }
      this.dirtyUI = true;
    }
  }

  collectTask(charId) {
    const st = this.state, ch = st.chars[charId];
    if (!ch || ch.state !== 'done') return { ok: false, reason: 'Not ready' };
    const t = findTask(charId, ch.taskId);
    ch.state = 'idle'; ch.taskId = null; ch.endsAt = 0; ch.pending = null; ch.path = []; ch.nextWander = 0;
    if (!t) { this.dirtyUI = true; return { ok: false }; }
    const cash = boosted(st, t.cash), xp = boosted(st, t.xp);
    st.stats.tasksDone += 1;
    const key = `${charId}:${t.id}`;
    st.stats.taskKey[key] = (st.stats.taskKey[key] || 0) + 1;
    this.addCash(cash); this.addXP(xp);
    let donut = false;
    if (t.donutChance && Math.random() < t.donutChance) { this.addDonuts(1); st.stats.donutsEarned += 1; donut = true; }
    this.pushFloat(ch.x, ch.y, `+$${cash}  +${xp} XP`, '#ffe95c');
    if (donut) this.pushFloat(ch.x + 0.3, ch.y - 0.3, '+1 donut!', '#ffb3d9');
    this.sfx('cash');
    this.markDirty(); this.checkSoon();
    return { ok: true, cash, xp, donut };
  }

  rushTask(charId) {
    const st = this.state, ch = st.chars[charId], now = Date.now();
    if (!ch || ch.state !== 'working') return { ok: false, reason: 'Nothing to rush' };
    const cost = rushCost(ch.endsAt - now);
    if (st.donuts < cost) return { ok: false, reason: 'Not enough donuts' };
    st.donuts -= cost;
    ch.endsAt = now; ch.state = 'done';
    this.sfx('donut');
    this.markDirty(); this.dirtyUI = true;
    return { ok: true, cost };
  }

  buildingRemaining(o, now) {
    if (o.state === 'building') return o.since + BUILDINGS[o.id].buildTime * 1000 - now;
    return 0;
  }

  rushBuilding(uid) {
    const o = this.uidToObj.get(uid), now = Date.now();
    if (!o || o.state !== 'building') return { ok: false, reason: 'Nothing to rush' };
    const cost = rushCost(o.since + BUILDINGS[o.id].buildTime * 1000 - now);
    if (this.state.donuts < cost) return { ok: false, reason: 'Not enough donuts' };
    this.state.donuts -= cost;
    this.finishObject(o, now, 'build');
    this.sfx('donut');
    return { ok: true, cost };
  }

  isCollectable(o, now = Date.now()) {
    if (!o || o.kind !== 'building' || o.state !== 'ready') return false;
    const def = BUILDINGS[o.id];
    if (!def || !def.income) return false;
    return now >= o.lastCollect + def.income.interval * 1000;
  }

  collectBuilding(uid) {
    const o = this.uidToObj.get(uid), now = Date.now();
    if (!this.isCollectable(o, now)) return { ok: false, reason: 'Not ready yet' };
    const st = this.state, def = BUILDINGS[o.id];
    const cash = boosted(st, def.income.cash), xp = boosted(st, def.income.xp);
    o.lastCollect = now;
    st.stats.incomeCollected += 1;
    st.stats.collectedById[o.id] = (st.stats.collectedById[o.id] || 0) + 1;
    this.addCash(cash); this.addXP(xp);
    this.pushFloat(o.x + (footprint(def, o.rot)[0]) / 2, o.y + (footprint(def, o.rot)[1]) / 2, `+$${cash}  +${xp} XP`, '#ffe95c');
    this.sfx('cash');
    this.markDirty(); this.checkSoon();
    return { ok: true, cash, xp };
  }

  unlockChar(id, silent = false) {
    const st = this.state;
    if (!CHARACTERS[id]) return false;
    if (st.chars[id] && st.chars[id].unlocked) return false;
    const pos = this.randomFreeTileNear(st.grid.w / 2, st.grid.h / 2 + 2, 7) || { x: Math.floor(st.grid.w / 2), y: Math.floor(st.grid.h / 2) };
    st.chars[id] = {
      unlocked: true, x: pos.x + 0.5, y: pos.y + 0.5, state: 'idle', taskId: null,
      since: 0, endsAt: 0, pending: null, path: [], face: 1,
    };
    if (!silent) {
      this.toast(`New character: ${CHARACTERS[id].name}!`, 'good');
      this.pushFloat(pos.x + 0.5, pos.y + 0.5, '★ Joined!', '#ffe95c');
      this.sfx('quest');
    }
    this.markDirty();
    return true;
  }

  checkUnlocks() {
    const st = this.state;
    let any = false;
    for (const c of CHARACTER_LIST) {
      if (st.chars[c.id] && st.chars[c.id].unlocked) continue;
      const u = c.unlock || { type: 'default' };
      let ok = false;
      if (u.type === 'default') ok = true;
      else if (u.type === 'building') ok = st.objects.some((o) => o.id === u.building && o.state === 'ready') && (!u.quest || st.quests.done.includes(u.quest));
      else if (u.type === 'quest') ok = st.quests.done.includes(u.quest);
      else if (u.type === 'level') ok = st.level >= u.level;
      if (ok && this.unlockChar(c.id, false)) any = true;
    }
    return any;
  }

  fixStuckCharacters() {
    const { w, h } = this.state.grid;
    for (const id of Object.keys(this.state.chars)) {
      const ch = this.state.chars[id];
      if (!ch || !ch.unlocked) continue;
      ch.x = Math.max(0.5, Math.min(w - 0.5, ch.x));
      ch.y = Math.max(0.5, Math.min(h - 0.5, ch.y));
      const tx = Math.floor(ch.x), ty = Math.floor(ch.y);
      if (tx >= 0 && ty >= 0 && tx < w && ty < h && this.blocked[ty * w + tx]) {
        const f = this.nearestFreeTile(tx, ty, 6);
        if (f) { ch.x = f.x + 0.5; ch.y = f.y + 0.5; ch.path = []; }
      }
    }
  }

  // ---------- floating texts ----------
  pushFloat(tileX, tileY, text, color = '#ffe95c') {
    this.floaters.push({ tx: tileX, ty: tileY, text, color, born: performance.now() });
    if (this.floaters.length > 30) this.floaters.splice(0, this.floaters.length - 30);
  }

  // ---------- per-frame update ----------
  checkSoon() { this._lastQuestCheck = 0; }

  update(dt, now) {
    const st = this.state;
    st.playTime = (st.playTime || 0) + dt;
    // construction
    for (const o of st.objects) {
      if (o.kind === 'building' && o.state === 'building') {
        const def = BUILDINGS[o.id];
        if (def && now >= o.since + def.buildTime * 1000) this.finishObject(o, now, 'build');
      }
    }
    // characters
    for (const id of Object.keys(st.chars)) {
      const ch = st.chars[id];
      if (!ch || !ch.unlocked) continue;
      if (ch.state === 'walking') {
        this._moveChar(id, ch, dt);
      } else if (ch.state === 'working') {
        if (now >= ch.endsAt) { ch.state = 'done'; ch.doneAt = now; this.dirtyUI = true; this.dirty = true; this.sfx('tap'); }
      } else if (ch.state === 'idle') {
        if (!ch.nextWander) ch.nextWander = now + 4000 + Math.random() * 7000;
        if (now > ch.nextWander) {
          ch.nextWander = now + 7000 + Math.random() * 9000;
          if (Math.random() < 0.7) {
            const target = this.randomFreeTileNear(ch.x, ch.y, 5);
            if (target) {
              const path = this.findPath(Math.floor(ch.x), Math.floor(ch.y), target.x, target.y);
              if (path && path.length) { ch.state = 'walking'; ch.path = path; ch.pending = null; this.dirtyUI = true; }
            }
          }
        }
      }
    }
    // quests (throttled)
    if (now - this._lastQuestCheck > 300) {
      this._lastQuestCheck = now;
      if (evaluateQuests(this)) { this.dirtyUI = true; this.dirty = true; }
    }
    // slow checks
    if (now - this._lastSlowCheck > 1000) {
      this._lastSlowCheck = now;
      ensureDaily(this);
      checkAchievements(this);
    }
  }

  /** Summary used by the save metadata + menu. */
  summary() {
    const st = this.state;
    return {
      level: st.level, cash: Math.floor(st.cash), donuts: st.donuts,
      buildings: st.objects.filter((o) => o.kind === 'building').length,
      chars: Object.values(st.chars).filter((c) => c.unlocked).length,
      questsDone: st.quests.done.length,
    };
  }
}

export { BUILDING_LIST, CHARACTER_LIST, activateQuests, evaluateQuests, snapshotStats };

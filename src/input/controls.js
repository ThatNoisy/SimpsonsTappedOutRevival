// Pointer / touch / wheel / keyboard input → camera, tap intents, placement mode.
import { BUILDINGS, footprint } from '../data/buildings.js';
import { CHARACTERS } from '../data/characters.js';
import { P } from '../render/art/helpers.js';

export class Controls {
  constructor(canvas, renderer, game, ui, sfx) {
    this.canvas = canvas;
    this.renderer = renderer;
    this.game = game;
    this.ui = ui;
    this.sfx = sfx;
    this.pointers = new Map();
    this.pinch = null;
    this._pm = null;
    this.keys = new Set();
    this._lastPaintTile = '';
    this._bind();
  }

  _bind() {
    const c = this.canvas;
    c.addEventListener('pointerdown', (e) => this.onDown(e));
    c.addEventListener('pointermove', (e) => this.onMove(e));
    c.addEventListener('pointerup', (e) => this.onUp(e));
    c.addEventListener('pointercancel', (e) => this.onUp(e, true));
    c.addEventListener('wheel', (e) => {
      e.preventDefault();
      this.sfx.unlock();
      const r = c.getBoundingClientRect();
      this.renderer.zoomAt(e.clientX - r.left, e.clientY - r.top, this.renderer.cam.zoom * Math.exp(-e.deltaY * 0.0014));
    }, { passive: false });
    c.addEventListener('contextmenu', (e) => e.preventDefault());
    window.addEventListener('keydown', (e) => this.onKey(e, true));
    window.addEventListener('keyup', (e) => this.onKey(e, false));
    window.addEventListener('blur', () => this.keys.clear());
  }

  pos(e) {
    const r = this.canvas.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }

  onDown(e) {
    if (e.button === 2 && !this.renderer.placement) { return; }
    e.preventDefault();
    this.sfx.unlock();
    try { this.canvas.setPointerCapture(e.pointerId); } catch { /* ignore */ }
    const p = this.pos(e);
    this.pointers.set(e.pointerId, { x: p.x, y: p.y, downX: p.x, downY: p.y, moved: false, t: performance.now(), type: e.pointerType });
    if (this.pointers.size === 2) {
      const [a, b] = [...this.pointers.values()];
      this.pinch = { dist: Math.hypot(a.x - b.x, a.y - b.y) || 1, zoom: this.renderer.cam.zoom };
      this._pm = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    } else if (this.pointers.size === 1 && this.renderer.placement) {
      this.updateGhostAt(p.x, p.y);
      this._lastPaintTile = '';
    }
  }

  onMove(e) {
    const p = this.pos(e);
    const ptr = this.pointers.get(e.pointerId);
    if (!ptr) {
      // hover with mouse while placing
      if (this.renderer.placement && e.pointerType === 'mouse') this.updateGhostAt(p.x, p.y);
      return;
    }
    const dx = p.x - ptr.x, dy = p.y - ptr.y;
    ptr.x = p.x; ptr.y = p.y;
    if (Math.hypot(p.x - ptr.downX, p.y - ptr.downY) > 7) ptr.moved = true;

    if (this.pointers.size >= 2) {
      const [a, b] = [...this.pointers.values()];
      const dist = Math.hypot(a.x - b.x, a.y - b.y) || 1;
      const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      if (!this.pinch) { this.pinch = { dist, zoom: this.renderer.cam.zoom }; this._pm = mid; return; }
      this.renderer.zoomAt(mid.x, mid.y, this.pinch.zoom * (dist / this.pinch.dist));
      if (this._pm) this.renderer.panBy(mid.x - this._pm.x, mid.y - this._pm.y);
      this._pm = mid;
      return;
    }

    const pl = this.renderer.placement;
    if (pl) {
      this.updateGhostAt(p.x, p.y);
      if (pl.mode === 'new' && pl.def && pl.def.kind === 'road' && ptr.moved) this.paintRoad();
      return;
    }
    if (ptr.moved) {
      this.canvas.classList.add('dragging');
      this.renderer.panBy(dx, dy);
    }
  }

  onUp(e, cancelled = false) {
    const ptr = this.pointers.get(e.pointerId);
    if (!ptr) return;
    this.pointers.delete(e.pointerId);
    this.canvas.classList.remove('dragging');
    if (this.pinch) {
      if (this.pointers.size < 2) { this.pinch = null; this._pm = null; for (const q of this.pointers.values()) { q.moved = true; q.downX = q.x; q.downY = q.y; } }
      return;
    }
    if (cancelled) return;
    if (ptr.moved) return;
    if (performance.now() - ptr.t > 700) return; // long press is not a tap
    const pl = this.renderer.placement;
    if (pl) {
      if (pl.mode === 'new' && pl.def && pl.def.kind === 'road') return; // road painting handled in move; single tap paints the tile under finger
      this.tryPlace();
    } else {
      this.handleTap(ptr.x, ptr.y);
    }
  }

  onKey(e, down) {
    const tag = (e.target && e.target.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    const k = e.key.toLowerCase();
    if (down) this.keys.add(k); else this.keys.delete(k);
    if (!down) return;
    if (k === 'escape') { this.ui.closeTop(); }
    else if (k === 'r') { if (this.renderer.placement) { this.rotatePlacement(); e.preventDefault(); } }
    else if (k === 'b') { this.ui.toggleShop(); }
    else if (k === 't') { this.ui.toggleQuests(); }
    else if (k === 'm' || k === 'i') { this.ui.toggleInventory(); }
    else if (k === 'e') { this.toggleEditMode(); }
    else if (k === '=' || k === '+') { this.zoomStep(1.18); }
    else if (k === '-' || k === '_') { this.zoomStep(1 / 1.18); }
    else if (k === ' ' && this.renderer.placement) { this.tryPlace(); e.preventDefault(); }
    else if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'w', 'a', 's', 'd'].includes(k)) { if (this.canvas === document.activeElement || document.body === document.activeElement) e.preventDefault(); }
  }

  tick(dt) {
    if (!this.keys.size) return;
    const sp = 560 * dt;
    let dx = 0, dy = 0;
    if (this.keys.has('arrowleft') || this.keys.has('a')) dx += sp;
    if (this.keys.has('arrowright') || this.keys.has('d')) dx -= sp;
    if (this.keys.has('arrowup') || this.keys.has('w')) dy += sp;
    if (this.keys.has('arrowdown') || this.keys.has('s')) dy -= sp;
    if (dx || dy) this.renderer.panBy(dx, dy);
  }

  zoomStep(f) {
    const r = this.renderer;
    r.zoomAt(r.view.w / 2, r.view.h / 2, r.cam.zoom * f);
  }

  // ---------- placement ----------
  defOf(pl) {
    if (!pl) return null;
    if (pl.mode === 'inv') { const it = this.game.state.inventory[pl.invIndex]; return it ? BUILDINGS[it.id] : null; }
    if (pl.mode === 'move') { const o = this.game.uidToObj.get(pl.uid); return o ? BUILDINGS[o.id] : null; }
    return BUILDINGS[pl.defId] || null;
  }

  startPlacement(opts) {
    const game = this.game, r = this.renderer;
    const def = opts.mode === 'inv' ? this.defOf({ mode: 'inv', invIndex: opts.invIndex })
      : opts.mode === 'move' ? BUILDINGS[(game.uidToObj.get(opts.uid) || {}).id] : BUILDINGS[opts.defId];
    if (!def) return;
    const [fw, fd] = footprint(def, opts.rot || 0);
    let x, y;
    if (opts.mode === 'move') { const o = game.uidToObj.get(opts.uid); x = o.x; y = o.y; }
    else {
      // start at the town centre of the current view
      const c = r.screenToTile(r.view.w / 2, r.view.h / 2);
      x = Math.round(c.x - fw / 2); y = Math.round(c.y - fd / 2);
    }
    x = Math.max(0, Math.min(game.state.grid.w - fw, x));
    y = Math.max(0, Math.min(game.state.grid.h - fd, y));
    r.placement = { mode: opts.mode, defId: opts.defId || def.id, uid: opts.uid || 0, invIndex: opts.invIndex, x, y, rot: opts.rot || 0, valid: true, reason: '' };
    r.placement.def = def;
    this._lastPaintTile = '';
    this.validate();
    this.canvas.classList.add('placing');
    this.ui.closePanel();
    this.ui.showPlaceBar();
    this.sfx.play('tap');
  }

  updateGhostAt(sx, sy) {
    const pl = this.renderer.placement;
    if (!pl) return;
    const def = this.defOf(pl);
    if (!def) return;
    const [fw, fd] = footprint(def, pl.rot);
    const t = this.renderer.screenToTile(sx, sy);
    const gx = Math.round(t.x - fw / 2), gy = Math.round(t.y - fd / 2);
    if (gx !== pl.x || gy !== pl.y) { pl.x = gx; pl.y = gy; this.validate(); this.ui.updatePlaceBar(); }
  }

  validate() {
    const pl = this.renderer.placement;
    if (!pl) return;
    const def = this.defOf(pl);
    pl.def = def;
    if (!def) { pl.valid = false; pl.reason = 'Unavailable'; return; }
    const game = this.game;
    const fit = game.canPlace(def, pl.x, pl.y, pl.rot, pl.mode === 'move' ? pl.uid : 0);
    if (!fit.ok) { pl.valid = false; pl.reason = fit.reason; return; }
    pl.valid = true;
    if (pl.mode === 'new') {
      if (!game.canAfford(def.cost, def.currency)) pl.reason = def.currency === 'donut' ? 'Not enough donuts' : 'Not enough cash';
      else pl.reason = '';
    } else pl.reason = '';
  }

  rotatePlacement() {
    const pl = this.renderer.placement;
    if (!pl) return;
    pl.rot = 1 - pl.rot;
    const def = this.defOf(pl);
    if (def) {
      const [fw, fd] = footprint(def, pl.rot);
      const { w, h } = this.game.state.grid;
      pl.x = Math.max(0, Math.min(w - fw, pl.x));
      pl.y = Math.max(0, Math.min(h - fd, pl.y));
    }
    this.validate();
    this.ui.updatePlaceBar();
    this.sfx.play('tap');
  }

  endPlacement() {
    this.renderer.placement = null;
    this.canvas.classList.remove('placing');
    this.ui.hidePlaceBar();
    this.ui.refreshHUD();
  }

  cancelPlacement() {
    this.endPlacement();
    this.sfx.play('tap');
  }

  tryPlace(silent = false) {
    const pl = this.renderer.placement, game = this.game;
    if (!pl) return false;
    const def = this.defOf(pl);
    this.validate();
    if (!def) { this.endPlacement(); return false; }
    if (!pl.valid) {
      if (!silent) { this.ui.toast(pl.reason || 'You cannot place it there', 'warn'); this.sfx.play('error'); }
      return false;
    }
    if (pl.mode === 'new') {
      if (!game.canAfford(def.cost, def.currency)) {
        if (!silent) { this.ui.toast(pl.reason || 'Not enough money', 'warn'); this.sfx.play('error'); }
        return false;
      }
      const res = game.placeNew(pl.defId, pl.x, pl.y, pl.rot);
      if (!res.ok) { if (!silent) { this.ui.toast(res.reason, 'warn'); this.sfx.play('error'); } return false; }
      if (def.kind === 'road') {
        // keep laying road tiles until the player cancels
        if (!game.canAfford(def.cost, def.currency)) { this.endPlacement(); this.ui.toast('Out of cash for more road tiles', 'warn'); }
        else this.ui.updatePlaceBar();
        return true;
      }
      this.endPlacement();
      this.renderer.selectedUid = res.obj.uid;
      if (res.construction) this.ui.toast(`${def.name} is under construction`, '');
      this.ui.showBuilding(res.obj);
      return true;
    }
    if (pl.mode === 'move') {
      const res = game.moveObject(pl.uid, pl.x, pl.y, pl.rot);
      if (!res.ok) { this.ui.toast(res.reason, 'warn'); this.sfx.play('error'); return false; }
      this.endPlacement();
      this.renderer.selectedUid = pl.uid;
      this.ui.toast(`${def.name} moved`);
      return true;
    }
    if (pl.mode === 'inv') {
      const res = game.placeFromInventory(pl.invIndex, pl.x, pl.y, pl.rot);
      if (!res.ok) { this.ui.toast(res.reason, 'warn'); this.sfx.play('error'); return false; }
      this.endPlacement();
      this.renderer.selectedUid = res.obj.uid;
      if (def.kind === 'building' && def.buildTime > 0) this.ui.toast(`${def.name} is under construction`, '');
      this.ui.showBuilding(res.obj);
      return true;
    }
    return false;
  }

  paintRoad() {
    const pl = this.renderer.placement;
    if (!pl) return;
    const key = pl.x + ',' + pl.y;
    if (key === this._lastPaintTile) return;
    if (!pl.valid) return;
    this._lastPaintTile = key;
    this.tryPlace(true);
  }

  toggleEditMode() {
    this.renderer.editMode = !this.renderer.editMode;
    if (this.renderer.editMode) {
      if (this.renderer.placement) this.endPlacement();
      this.ui.toast('Edit mode: tap a building or decoration to pick it up', '');
    }
    this.ui.refreshHUD();
  }

  // ---------- taps ----------
  handleTap(sx, sy) {
    const r = this.renderer, game = this.game, st = game.state, z = r.cam.zoom;
    // characters first
    for (const id of Object.keys(st.chars)) {
      const ch = st.chars[id];
      if (!ch || !ch.unlocked) continue;
      const p = P(ch.x, ch.y, 0);
      const s = r.worldToScreen(p.x, p.y);
      const cx = s.x, cy = s.y - 36 * Math.max(0.8, z);
      const rx = 25 * Math.max(0.8, z) + 9, ry = 50 * Math.max(0.8, z) + 8;
      const dx = (sx - cx) / rx, dy = (sy - cy) / ry;
      if (dx * dx + dy * dy <= 1) {
        r.selectedChar = id; r.selectedUid = 0;
        this.ui.showCharacter(id);
        this.sfx.play('tap');
        return;
      }
    }
    const t = r.screenToTile(sx, sy);
    const tx = Math.floor(t.x), ty = Math.floor(t.y);
    const obj = game.objectAtTile(tx, ty);
    if (obj && obj.kind !== 'road') {
      if (r.editMode) { this.startPlacement({ mode: 'move', uid: obj.uid, rot: obj.rot || 0 }); return; }
      if (game.isCollectable(obj)) { game.collectBuilding(obj.uid); r.selectedUid = 0; r.selectedChar = 0; this.ui.closePanel(); return; }
      r.selectedUid = obj.uid; r.selectedChar = 0;
      this.ui.showBuilding(obj);
      this.sfx.play('tap');
      return;
    }
    r.selectedUid = 0; r.selectedChar = 0;
    this.ui.closePanel();
  }
}

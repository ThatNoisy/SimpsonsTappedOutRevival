// Isometric Canvas 2D renderer: camera, terrain layer cache, depth-sorted scene,
// screen-space bubbles and floating reward texts.
import { BUILDINGS, footprint, CONFORM_CATS } from '../data/buildings.js';
import { CHARACTERS } from '../data/characters.js';
import { QUEST_MAP } from '../data/quests.js';
import { P, INK, hash2, rng, diamond, shade } from './art/helpers.js';
import { drawObject, drawBuildingArt, drawCharacterWorld } from './art/index.js';
import { drawDecorArt } from './art/decor.js';
import { fmtTime, fmtNum } from '../core/economy.js';

const MIN_ZOOM = 0.45, MAX_ZOOM = 2.0;
const FONT = "'Trebuchet MS', 'Segoe UI', Arial, sans-serif";

export class Renderer {
  constructor(canvas, game, hooks = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.game = game;
    this.hooks = hooks;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    this.cam = { x: 0, y: 0, zoom: 1 };
    this.view = { w: 1, h: 1 };
    this.terrain = document.createElement('canvas');
    this.terrainOffset = { x: 0, y: 0 };
    this.terrainVersion = -1;
    this.time = 0;
    this.selectedUid = 0;
    this.selectedChar = 0;
    this.editMode = false;
    this.placement = null; // { mode:'new'|'move'|'inv', defId, uid?, invIndex?, x, y, rot, valid, reason }
    this.questTargets = { chars: {}, buildings: {} };
    this._lastQT = 0;
    this._roadCells = new Map();
    this.resize();
  }

  // ---------- camera ----------
  resize() {
    const w = this.canvas.clientWidth || window.innerWidth || 360;
    const h = this.canvas.clientHeight || window.innerHeight || 640;
    this.view = { w, h };
    this.dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    const cw = Math.round(w * this.dpr), ch = Math.round(h * this.dpr);
    if (this.canvas.width !== cw || this.canvas.height !== ch) { this.canvas.width = cw; this.canvas.height = ch; }
    this.clampCamera();
  }

  worldBounds() {
    const { w, h } = this.game.state.grid;
    return { minX: -h * 32 - 24, maxX: w * 32 + 24, minY: -56, maxY: (w + h) * 16 + 34 };
  }

  clampCamera() {
    const z = this.cam.zoom; const W = this.view.w, H = this.view.h;
    const b = this.worldBounds();
    const pad = 14;
    // horizontal
    let lo = W - pad - b.maxX * z, hi = pad - b.minX * z;
    if (lo > hi) this.cam.x = W / 2 - ((b.minX + b.maxX) / 2) * z;
    else this.cam.x = Math.max(lo, Math.min(hi, this.cam.x));
    // vertical
    lo = H - pad - b.maxY * z; hi = pad - b.minY * z;
    if (lo > hi) this.cam.y = H / 2 - ((b.minY + b.maxY) / 2) * z;
    else this.cam.y = Math.max(lo, Math.min(hi, this.cam.y));
  }

  centerOnTile(tx, ty, zoom) {
    if (zoom) this.cam.zoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, zoom));
    const p = P(tx, ty, 0);
    this.cam.x = this.view.w / 2 - p.x * this.cam.zoom;
    this.cam.y = this.view.h / 2 - p.y * this.cam.zoom;
    this.clampCamera();
  }

  setCamera(cam) {
    this.cam.zoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, cam.zoom || 1));
    this.cam.x = cam.x || 0; this.cam.y = cam.y || 0;
    this.resize();
  }

  panBy(dx, dy) { this.cam.x += dx; this.cam.y += dy; this.clampCamera(); }

  zoomAt(px, py, newZoom) {
    const z0 = this.cam.zoom;
    const z1 = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, newZoom));
    if (z1 === z0) return;
    const wx = (px - this.cam.x) / z0, wy = (py - this.cam.y) / z0;
    this.cam.zoom = z1;
    this.cam.x = px - wx * z1; this.cam.y = py - wy * z1;
    this.clampCamera();
  }

  screenToWorld(sx, sy) { return { x: (sx - this.cam.x) / this.cam.zoom, y: (sy - this.cam.y) / this.cam.zoom }; }
  worldToScreen(wx, wy) { return { x: this.cam.x + wx * this.cam.zoom, y: this.cam.y + wy * this.cam.zoom }; }
  tileToScreen(tx, ty, z = 0) { const p = P(tx, ty, z); return this.worldToScreen(p.x, p.y); }
  screenToTile(sx, sy) {
    const w = this.screenToWorld(sx, sy);
    const a = w.y / 16, b = w.x / 32;
    return { x: (a + b) / 2, y: (a - b) / 2 };
  }

  // ---------- terrain layer ----------
  buildTerrain() {
    const { w, h } = this.game.state.grid;
    const game = this.game;
    const pad = 130;
    const minWx = -h * 32 - pad, maxWx = w * 32 + pad, minWy = -pad, maxWy = (w + h) * 16 + pad;
    const t = this.terrain;
    t.width = Math.ceil(maxWx - minWx); t.height = Math.ceil(maxWy - minWy);
    this.terrainOffset = { x: minWx, y: minWy };
    const c = t.getContext('2d');
    c.setTransform(1, 0, 0, 1, -minWx, -minWy);
    c.lineJoin = 'round'; c.lineCap = 'round';
    // outer wilderness: soft green meadow that fades darker to the far edges
    const bg = c.createLinearGradient(0, minWy, 0, maxWy);
    bg.addColorStop(0, '#4c9a3c'); bg.addColorStop(0.45, '#438d35'); bg.addColorStop(1, '#357a2c');
    c.fillStyle = bg; c.fillRect(minWx, minWy, t.width, t.height);
    // big soft light and dark patches of meadow
    const rand = rng(1337 + w * 31 + h);
    for (let i = 0; i < 120; i++) {
      const tx = -4 + rand() * (w + 8), ty = -4 + rand() * (h + 8);
      const p = P(tx, ty);
      c.beginPath(); c.ellipse(p.x, p.y, 24 + rand() * 70, 12 + rand() * 34, 0, 0, Math.PI * 2);
      c.fillStyle = rand() > 0.5 ? 'rgba(255,255,220,.055)' : 'rgba(0,40,0,.07)'; c.fill();
    }
    // outer forest (outside the playable grid), drawn back to front
    const trees = ['tree_round', 'tree_pine', 'bush', 'tree_round', 'tree_pine', 'bush'];
    const outer = [];
    for (let ty = -3; ty < h + 3; ty++) {
      for (let tx = -3; tx < w + 3; tx++) {
        if (tx >= 0 && ty >= 0 && tx < w && ty < h) continue;
        const r = hash2(tx * 7 + 11, ty * 13 + 5);
        const edge = Math.max(0, Math.abs(tx + 0.5 - w / 2) - w / 2, Math.abs(ty + 0.5 - h / 2) - h / 2);
        if (edge > 2.9) continue;
        // denser close to the town, thinner at the far rim
        const dens = 0.5 - edge * 0.11;
        if (r < dens) {
          const kind = trees[Math.floor(r * 1000) % trees.length];
          const jx = tx + 0.5 + (hash2(tx + 3, ty + 9) - 0.5) * 0.7;
          const jy = ty + 0.5 + (hash2(tx + 17, ty + 5) - 0.5) * 0.7;
          outer.push({ kind, r, jx, jy, depth: jx + jy });
        }
      }
    }
    outer.sort((a, b) => a.depth - b.depth);
    for (const o of outer) {
      const pal = o.kind === 'tree_pine' ? { kind: 'tree_pine', colors: ['#2f7d4a', '#3f9a5c', '#25633a'] }
        : o.kind === 'bush' ? { kind: 'bush' }
        : { kind: 'tree_round', size: 1.05 + o.r * 1.3, colors: ['#54a33f', '#6cbd52', '#438733'] };
      drawDecorArt(c, o.jx - 0.5, o.jy - 0.5, pal, 0, 0);
    }
    // playable grass: bright lawn with soft mowing stripes and small details
    for (let ty = 0; ty < h; ty++) {
      for (let tx = 0; tx < w; tx++) {
        const r = hash2(tx + 101, ty + 37);
        const stripe = ((tx + ty) & 3) < 2 ? 1.03 : 0.968;
        const tone = shade(['#80cb4d', '#7ec94b', '#82cd50', '#7dc84a'][Math.floor(r * 4) % 4], stripe);
        const p0 = P(tx, ty), p1 = P(tx + 1, ty), p2 = P(tx + 1, ty + 1), p3 = P(tx, ty + 1);
        c.beginPath(); c.moveTo(p0.x, p0.y); c.lineTo(p1.x, p1.y); c.lineTo(p2.x, p2.y); c.lineTo(p3.x, p3.y); c.closePath();
        c.fillStyle = tone; c.fill();
        // soft tile edge so the lawn reads as a patchwork, not a wire grid
        c.strokeStyle = 'rgba(40,110,30,.13)'; c.lineWidth = 1; c.stroke();
        if (r > 0.84) {
          // grass tufts
          const q = P(tx + 0.3 + (r - 0.84) * 5, ty + 0.3 + ((r * 7) % 1) * 0.35, 0);
          c.strokeStyle = 'rgba(42,112,32,.5)'; c.lineWidth = 1.5;
          c.beginPath(); c.moveTo(q.x - 3, q.y); c.lineTo(q.x - 4.4, q.y - 4); c.moveTo(q.x, q.y + 1); c.lineTo(q.x, q.y - 5); c.moveTo(q.x + 3, q.y); c.lineTo(q.x + 4.4, q.y - 4); c.stroke();
        } else if (r < 0.07) {
          // tiny clover flowers
          const q = P(tx + 0.3 + r * 6, ty + 0.35 + ((r * 11) % 1) * 0.3, 1.5);
          c.beginPath(); c.arc(q.x, q.y, 1.9, 0, Math.PI * 2);
          c.fillStyle = r < 0.035 ? '#fff6b0' : '#ffffff'; c.fill();
          c.fillStyle = '#ffb300'; c.beginPath(); c.arc(q.x, q.y, 0.8, 0, Math.PI * 2); c.fill();
        }
      }
    }
    // soft inner shade on the north edges of the lawn
    // grid border: thick cartoon outline + lighter rim
    c.beginPath(); c.moveTo(P(0, 0).x, P(0, 0).y); c.lineTo(P(w, 0).x, P(w, 0).y); c.lineTo(P(w, h).x, P(w, h).y); c.lineTo(P(0, h).x, P(0, h).y); c.closePath();
    c.strokeStyle = 'rgba(34,86,26,.9)'; c.lineWidth = 5; c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = 1.6; c.stroke();
    // roads / pavement (with auto-connecting lane lines)
    this._roadCells = new Map();
    for (const o of game.state.objects) {
      if (o.kind !== 'road') continue;
      this._roadCells.set(o.x + ',' + o.y, o);
    }
    for (const o of this._roadCells.values()) {
      const def = BUILDINGS[o.id];
      let mask = 0;
      if (this._roadCells.has(o.x + ',' + (o.y - 1))) mask |= 1;
      if (this._roadCells.has((o.x + 1) + ',' + o.y)) mask |= 2;
      if (this._roadCells.has(o.x + ',' + (o.y + 1))) mask |= 4;
      if (this._roadCells.has((o.x - 1) + ',' + o.y)) mask |= 8;
      drawDecorArt(c, o.x, o.y, def.art, 0, mask);
    }
    c.setTransform(1, 0, 0, 1, 0, 0);
    this.terrainVersion = game.layoutVersion;
  }

  // ---------- quest targets (for "!" bubbles) ----------
  updateQuestTargets(now) {
    if (now - this._lastQT < 400) return;
    this._lastQT = now;
    const st = this.game.state;
    const t = { chars: {}, buildings: {} };
    for (const id of Object.keys(st.quests.active)) {
      const q = QUEST_MAP[id]; const entry = st.quests.active[id];
      if (!q || !entry) continue;
      const step = q.steps[entry.step];
      if (!step) continue;
      if (step.type === 'task') t.chars[step.char] = true;
      if (step.type === 'haveBuilding') t.buildings[step.id] = true;
    }
    this.questTargets = t;
  }

  remainingTime(o, now) {
    const def = BUILDINGS[o.id];
    return o.lastCollect + def.income.interval * 1000 - now;
  }

  // ---------- main draw ----------
  render(now) {
    const ctx = this.ctx, game = this.game, st = game.state;
    this.time = now / 1000;
    const time = this.time;
    // resize check
    const cw = Math.round((this.canvas.clientWidth || window.innerWidth) * this.dpr);
    if (this.canvas.width !== cw || cw === 0) this.resize();
    if (this.terrainVersion !== game.layoutVersion) this.buildTerrain();
    this.updateQuestTargets(now);

    const W = this.view.w, H = this.view.h, z = this.cam.zoom, dpr = this.dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    // sky behind the floating town
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#7cc9ff'); sky.addColorStop(0.55, '#a8ddff'); sky.addColorStop(1, '#8ed2ff');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);
    this.drawClouds(ctx, time, W, H);

    // terrain layer: a floating island with a soil rim and rounded corners
    const ox = this.cam.x + this.terrainOffset.x * z, oy = this.cam.y + this.terrainOffset.y * z;
    const tw = this.terrain.width * z, th = this.terrain.height * z;
    const rad = Math.min(150 * z + 40, tw / 3, th / 3);
    ctx.save();
    ctx.beginPath(); this.roundRect(ctx, ox - 6 * z, oy - 6 * z, tw + 12 * z, th + 30 * z, rad); ctx.fillStyle = '#5d8f3a'; ctx.fill();
    ctx.beginPath(); this.roundRect(ctx, ox - 12 * z, oy - 12 * z, tw + 24 * z, th + 22 * z, rad + 8 * z); ctx.fillStyle = '#8a6a3f'; ctx.fill();
    ctx.beginPath(); this.roundRect(ctx, ox - 6 * z, oy - 6 * z, tw + 12 * z, th + 12 * z, rad); ctx.fillStyle = '#a8834b'; ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.beginPath(); this.roundRect(ctx, ox, oy, tw, th, rad); ctx.clip();
    ctx.imageSmoothingEnabled = z < 1;
    ctx.drawImage(this.terrain, ox, oy, tw, th);
    ctx.restore();

    // world transform
    ctx.setTransform(dpr * z, 0, 0, dpr * z, dpr * this.cam.x, dpr * this.cam.y);
    const vx0 = -this.cam.x / z, vy0 = -this.cam.y / z, vx1 = (W - this.cam.x) / z, vy1 = (H - this.cam.y) / z;

    // grid overlay while placing or editing
    const pl = this.placement;
    if (pl && st.settings.grid !== false) this.drawGrid(ctx, vx0, vy0, vx1, vy1);

    // gather drawables
    const items = [];
    for (const o of st.objects) {
      if (o.kind === 'road') continue;
      const def = BUILDINGS[o.id];
      if (!def) continue;
      const [fw, fd] = footprint(def, o.rot || 0);
      const minX = (o.x - (o.y + fd)) * 32, maxX = ((o.x + fw) - o.y) * 32;
      const maxY = ((o.x + fw) + (o.y + fd)) * 16, minY = maxY - 150;
      if (maxX < vx0 || minX > vx1 || maxY < vy0 || minY > vy1) continue;
      items.push({ t: 'obj', o, def, depth: (o.x + fw) + (o.y + fd), maxY });
    }
    // construction dust / building animation need nothing extra
    for (const id of Object.keys(st.chars)) {
      const ch = st.chars[id];
      if (!ch || !ch.unlocked) continue;
      const p = P(ch.x, ch.y, 0);
      if (p.x < vx0 - 60 || p.x > vx1 + 60 || p.y < vy0 - 40 || p.y > vy1 + 120) continue;
      items.push({ t: 'char', id, ch, def: CHARACTERS[id], depth: ch.x + ch.y + 0.05 });
    }
    items.sort((a, b) => a.depth - b.depth);

    // draw objects and characters
    for (const it of items) {
      if (it.t === 'obj') {
        const o = it.o;
        if (o.state === 'building' && it.def.kind === 'building') {
          // construction: scaffold look - draw building faded with barrier
          ctx.save(); ctx.globalAlpha = 0.5;
          drawObject(ctx, it.def, o, time, { mask: 0 });
          ctx.restore();
          this.drawConstruction(ctx, o, it.def, now, time);
        } else {
          ctx.save();
          if (o.uid === this.selectedUid) {
            const [fw, fd] = footprint(it.def, o.rot || 0);
            const pulse = 0.55 + 0.25 * Math.sin(time * 5);
            const pts = [P(o.x, o.y), P(o.x + fw, o.y), P(o.x + fw, o.y + fd), P(o.x, o.y + fd)];
            ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y);
            for (let i = 1; i < 4; i++) ctx.lineTo(pts[i].x, pts[i].y);
            ctx.closePath(); ctx.fillStyle = `rgba(255,233,92,${pulse * 0.5})`; ctx.fill();
            ctx.strokeStyle = '#ffe95c'; ctx.lineWidth = 3; ctx.stroke();
          }
          drawObject(ctx, it.def, o, time, { mask: 0 });
          ctx.restore();
        }
      } else {
        // hide working characters inside the doorway? keep visible and add a small progress ring in screen space
        drawCharacterWorld(ctx, it.def, P(it.ch.x, it.ch.y, 0), it.ch, time, { selected: this.selectedChar === it.id });
      }
    }

    // placement ghost
    if (pl) this.drawGhost(ctx, time);

    // ---------- screen-space layer ----------
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    // bubbles for objects
    for (const it of items) {
      if (it.t === 'obj') {
        const o = it.o;
        const [fw, fd] = footprint(it.def, o.rot || 0);
        const base = this.tileToScreen(o.x + fw / 2, o.y + fd / 2, 0);
        const rise = (it.def.kind === 'building' ? 74 : 44) * z;
        const bx = base.x, by = base.y - rise;
        if (bx < -40 || bx > W + 40 || by < -40 || by > H + 40) continue;
        if (o.state === 'building' && it.def.kind === 'building') {
          this.drawProgress(ctx, bx, by, 34, 7, Math.max(0, Math.min(1, 1 - this.remainingTime(o, now) / (it.def.buildTime * 1000))));
          this.drawLabel(ctx, bx, by - 12, fmtTime(Math.max(0, this.remainingTime(o, now) / 1000)), '#ffffff');
        } else if (it.def.kind === 'building') {
          if (game.isCollectable(o, now)) {
            const bob = Math.sin(time * 4 + o.uid) * 2.5;
            this.drawBubble(ctx, bx, by + bob, 14, '#7be06b', '$', '#1d4a1f');
          } else if (this.questTargets.buildings[o.id] && it.def.kind === 'building') {
            this.drawBubble(ctx, bx, by, 13, '#ffd90f', '!', '#20232a');
          }
        }
      } else {
        const ch = it.ch;
        const p = P(ch.x, ch.y, 0);
        const s = this.worldToScreen(p.x, p.y);
        const bx = s.x, by = s.y - 74 * Math.max(0.75, z) - 10;
        if (bx < -40 || bx > W + 40 || by < -40 || by > H + 40) continue;
        if (ch.state === 'done') {
          const bob = Math.sin(time * 4 + ch.x) * 2.5;
          const t = (CHARACTERS[it.id].tasks || []).find((x) => x.id === ch.taskId);
          this.drawBubble(ctx, bx, by + bob, 14, '#7be06b', '$', '#1d4a1f');
          if (t) this.drawLabel(ctx, bx, by + bob + 22, `+$${t.cash}`, '#d9ffd0');
        } else if (ch.state === 'working') {
          const t = (CHARACTERS[it.id].tasks || []).find((x) => x.id === ch.taskId);
          if (t) {
            const total = t.seconds * 1000, left = Math.max(0, ch.endsAt - now);
            this.drawProgress(ctx, bx, by + 8, 30, 6, 1 - left / total);
            this.drawLabel(ctx, bx, by - 2, fmtTime(left / 1000), '#ffffff');
          }
        } else if (this.questTargets.chars[it.id] && ch.state !== 'walking') {
          const bob = Math.sin(time * 5) * 2.5;
          this.drawBubble(ctx, bx, by + bob, 14, '#ffd90f', '!', '#20232a');
        }
      }
    }
    // floating texts
    const pf = performance.now();
    game.floaters = game.floaters.filter((f) => pf - f.born < 1500);
    for (const f of game.floaters) {
      const age = (pf - f.born) / 1500;
      const p = P(f.tx, f.ty, 0);
      const s = this.worldToScreen(p.x, p.y);
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - age * age);
      ctx.font = `900 ${Math.round(16)}px ${FONT}`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(32,35,42,.9)'; ctx.lineJoin = 'round';
      const yy = s.y - 54 - age * 46;
      ctx.strokeText(f.text, s.x, yy);
      ctx.fillStyle = f.color; ctx.fillText(f.text, s.x, yy);
      ctx.restore();
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  }

  drawGrid(ctx, vx0, vy0, vx1, vy1) {
    const { w, h } = this.game.state.grid;
    ctx.save();
    ctx.strokeStyle = 'rgba(20,40,10,.14)'; ctx.lineWidth = 1;
    const c = [[vx0, vy0], [vx1, vy0], [vx0, vy1], [vx1, vy1]];
    let minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
    for (const [wx, wy] of c) {
      const a = wy / 16, b = wx / 32;
      const tx = (a + b) / 2, ty = (a - b) / 2;
      minX = Math.min(minX, tx); maxX = Math.max(maxX, tx); minY = Math.min(minY, ty); maxY = Math.max(maxY, ty);
    }
    const tx0 = Math.max(0, Math.floor(minX) - 1), tx1 = Math.min(w, Math.ceil(maxX) + 1);
    const ty0 = Math.max(0, Math.floor(minY) - 1), ty1 = Math.min(h, Math.ceil(maxY) + 1);
    ctx.beginPath();
    for (let tx = tx0; tx <= tx1; tx++) {
      const a = P(tx, ty0), b = P(tx, ty1);
      ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
    }
    for (let ty = ty0; ty <= ty1; ty++) {
      const a = P(tx0, ty), b = P(tx1, ty);
      ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
    }
    ctx.stroke();
    ctx.restore();
  }

  drawConstruction(ctx, o, def, now, time) {
    const [fw, fd] = footprint(def, o.rot || 0);
    // dirt lot
    diamond(ctx, o.x, o.y, fw, fd, 'rgba(150,112,66,.5)', 'rgba(90,62,32,.6)', 2);
    // yellow/black barrier around the footprint
    const p = P(o.x, o.y + fd, 0), p2 = P(o.x + fw, o.y + fd, 0);
    const seg = 6;
    for (let i = 0; i < seg; i++) {
      const a = { x: p.x + (p2.x - p.x) * (i / seg), y: p.y + (p2.y - p.y) * (i / seg) };
      const b = { x: p.x + (p2.x - p.x) * ((i + 1) / seg), y: p.y + (p2.y - p.y) * ((i + 1) / seg) };
      ctx.strokeStyle = i % 2 ? '#20232a' : '#ffd90f'; ctx.lineWidth = 5; ctx.lineCap = 'butt';
      ctx.beginPath(); ctx.moveTo(a.x, a.y - 2); ctx.lineTo(b.x, b.y - 2); ctx.stroke();
    }
    // little crane arm
    const c = P(o.x + fw * 0.5, o.y + fd * 0.5, 0);
    const top = { x: c.x, y: c.y - 62 };
    ctx.strokeStyle = '#f2a900'; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(c.x, c.y - 6); ctx.lineTo(top.x, top.y); ctx.stroke();
    const sw = Math.sin(time * 2 + o.uid) * 0.5;
    ctx.beginPath(); ctx.moveTo(top.x, top.y); ctx.lineTo(top.x + 22 + sw * 8, top.y + 6); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(top.x + 22 + sw * 8, top.y + 6); ctx.lineTo(top.x + 22 + sw * 8, top.y + 22); ctx.stroke();
    ctx.fillStyle = '#d64933'; ctx.fillRect(top.x + 15 + sw * 8, top.y + 22, 14, 10);
    ctx.strokeStyle = INK; ctx.lineWidth = 1.5; ctx.strokeRect(top.x + 15 + sw * 8, top.y + 22, 14, 10);
  }

  drawGhost(ctx, time) {
    const pl = this.placement, game = this.game, st = game.state;
    const def = pl.mode === 'inv' ? (st.inventory[pl.invIndex] && BUILDINGS[st.inventory[pl.invIndex].id])
      : BUILDINGS[pl.defId || (game.uidToObj.get(pl.uid) || {}).id];
    if (!def) return;
    const [fw, fd] = footprint(def, pl.rot);
    const ok = pl.valid;
    // footprint highlight
    for (let i = 0; i < fw; i++) {
      for (let j = 0; j < fd; j++) {
        const pts = [P(pl.x + i, pl.y + j), P(pl.x + i + 1, pl.y + j), P(pl.x + i + 1, pl.y + j + 1), P(pl.x + i, pl.y + j + 1)];
        ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y);
        for (let k = 1; k < 4; k++) ctx.lineTo(pts[k].x, pts[k].y);
        ctx.closePath();
        ctx.fillStyle = ok ? 'rgba(90,230,110,.42)' : 'rgba(255,80,70,.45)'; ctx.fill();
        ctx.strokeStyle = ok ? 'rgba(30,130,50,.9)' : 'rgba(180,40,30,.9)'; ctx.lineWidth = 1.6; ctx.stroke();
      }
    }
    ctx.save();
    ctx.globalAlpha = 0.78;
    if (def.kind === 'building') drawBuildingArt(ctx, pl.x, pl.y, fw, fd, def.art, time);
    else drawDecorArt(ctx, pl.x, pl.y, def.art, time, 0);
    ctx.restore();
  }

  drawClouds(ctx, time, W, H) {
    const clouds = [
      [-0.08, 0.10, 1.15, 0.6], [0.62, 0.04, 0.95, 0.8], [0.1, 0.86, 1.05, 0.45],
      [0.8, 0.78, 1.25, 0.55], [0.36, 0.3, 0.72, 0.9], [0.55, 0.55, 0.68, 0.35],
    ];
    ctx.save();
    for (const [fx, fy, sc, sp] of clouds) {
      const span = W + 300 * sc;
      const x = ((fx * span + time * 7 * sp) % span) - 150 * sc;
      const y = fy * H;
      const s = sc * (0.9 + 0.25 * Math.min(1, Math.max(0, 1.1 - this.cam.zoom)));
      ctx.globalAlpha = 0.86;
      ctx.fillStyle = '#ffffff';
      const puffs = [[-44, 2, 26], [-16, -12, 32], [16, -8, 30], [44, 2, 24], [0, 6, 30]];
      ctx.beginPath();
      for (const [dx, dy, r] of puffs) {
        ctx.moveTo(x + dx * s + r * s, y + dy * s);
        ctx.arc(x + dx * s, y + dy * s, r * s, 0, Math.PI * 2);
      }
      ctx.fill();
      ctx.fillStyle = 'rgba(150,200,240,.45)';
      ctx.beginPath();
      ctx.ellipse(x, y + 14 * s, 58 * s, 10 * s, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  drawBubble(ctx, x, y, r, fill, icon, iconCol) {
    ctx.save();
    // pointer
    ctx.beginPath(); ctx.moveTo(x - r * 0.45, y + r * 0.75); ctx.lineTo(x, y + r * 1.55); ctx.lineTo(x + r * 0.45, y + r * 0.75); ctx.closePath();
    ctx.fillStyle = INK; ctx.fill();
    ctx.beginPath(); ctx.moveTo(x - r * 0.26, y + r * 0.78); ctx.lineTo(x, y + r * 1.28); ctx.lineTo(x + r * 0.26, y + r * 0.78); ctx.closePath();
    ctx.fillStyle = fill; ctx.fill();
    // badge
    ctx.beginPath(); ctx.arc(x, y, r + 3, 0, Math.PI * 2); ctx.fillStyle = INK; ctx.fill();
    const g = ctx.createLinearGradient(x, y - r, x, y + r);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.35, fill);
    g.addColorStop(1, fill);
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = g; ctx.fill();
    // gloss
    ctx.beginPath(); ctx.ellipse(x - r * 0.22, y - r * 0.42, r * 0.55, r * 0.3, -0.4, 0, Math.PI * 2); ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fill();
    ctx.font = `900 ${Math.round(r * 1.45)}px ${FONT}`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineJoin = 'round';
    if (icon === '$') ctx.strokeText(icon, x, y + 1);
    ctx.fillStyle = iconCol; ctx.fillText(icon, x, y + 1);
    ctx.restore();
  }

  drawProgress(ctx, x, y, w, h, frac) {
    frac = Math.max(0, Math.min(1, frac));
    ctx.save();
    ctx.fillStyle = 'rgba(32,35,42,.85)';
    this.roundRect(ctx, x - w / 2 - 2, y - h / 2 - 2, w + 4, h + 4, 5); ctx.fill();
    ctx.fillStyle = '#e8e2c8';
    this.roundRect(ctx, x - w / 2, y - h / 2, w, h, 3); ctx.fill();
    ctx.fillStyle = frac >= 1 ? '#3fae4a' : '#ffd90f';
    this.roundRect(ctx, x - w / 2, y - h / 2, Math.max(3, w * frac), h, 3); ctx.fill();
    ctx.restore();
  }

  drawLabel(ctx, x, y, text, col) {
    ctx.save();
    ctx.font = `900 12px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineWidth = 3.5; ctx.strokeStyle = 'rgba(32,35,42,.9)'; ctx.lineJoin = 'round';
    ctx.strokeText(text, x, y); ctx.fillStyle = col; ctx.fillText(text, x, y);
    ctx.restore();
  }

  roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
}

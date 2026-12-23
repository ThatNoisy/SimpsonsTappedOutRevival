// Isometric Canvas 2D renderer: camera, terrain layer cache, depth-sorted scene,
// screen-space bubbles and floating reward texts.
import { BUILDINGS, footprint, CONFORM_CATS } from '../data/buildings.js';
import { CHARACTERS } from '../data/characters.js';
import { QUEST_MAP } from '../data/quests.js';
import { P, INK, hash2, rng, diamond, shade } from './art/helpers.js';
import { drawObject, drawBuildingArt, drawCharacterWorld } from './art/index.js';
import { drawDecorArt } from './art/decor.js';
import { fmtTime, fmtNum } from '../core/economy.js';

const MIN_ZOOM = 0.62, MAX_ZOOM = 2.0;
// Extra scenery around the buildable grid (world pixels): north, south and side margins.
const PAD = { n: 800, s: 580, x: 640 };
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
    return { minX: -h * 32 - PAD.x, maxX: w * 32 + PAD.x, minY: -PAD.n, maxY: (w + h) * 16 + PAD.s };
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
  // The whole map is one continuous landscape: far mountains, big green hills (one with the
  // SPRINGFIELD sign), a dense forest ring, the bright town lawn, then roads and pavement.
  buildTerrain() {
    const { w, h } = this.game.state.grid;
    const game = this.game;
    const minWx = -h * 32 - PAD.x, maxWx = w * 32 + PAD.x, minWy = -PAD.n, maxWy = (w + h) * 16 + PAD.s;
    const t = this.terrain;
    t.width = Math.ceil(maxWx - minWx); t.height = Math.ceil(maxWy - minWy);
    this.terrainOffset = { x: minWx, y: minWy };
    const c = t.getContext('2d');
    c.setTransform(1, 0, 0, 1, -minWx, -minWy);
    c.lineJoin = 'round'; c.lineCap = 'round';

    // 1. meadow base: cooler and darker far away, brighter around the town
    const bg = c.createLinearGradient(0, minWy, 0, maxWy);
    bg.addColorStop(0, '#28663a'); bg.addColorStop(0.2, '#347a3b'); bg.addColorStop(0.48, '#4a9639'); bg.addColorStop(1, '#367a2d');
    c.fillStyle = bg; c.fillRect(minWx, minWy, t.width, t.height);

    // 2. soft light and dark meadow patches
    const rand = rng(1337 + w * 31 + h);
    for (let i = 0; i < 200; i++) {
      const tx = -18 + rand() * (w + 36), ty = -14 + rand() * (h + 28);
      const p = P(tx, ty);
      c.beginPath(); c.ellipse(p.x, p.y, 30 + rand() * 90, 14 + rand() * 40, 0, 0, Math.PI * 2);
      c.fillStyle = rand() > 0.5 ? 'rgba(255,255,210,.05)' : 'rgba(0,40,0,.075)'; c.fill();
    }

    // 3. distant mountain range on the far north edge
    this._paintMountains(c, minWx, maxWx, minWy);

    // 4. big green hills around the town (the first one carries the sign)
    const hills = [
      { x: (w * 0.3 + 3.2) * 32, y: (w * 0.3 - 2.2) * 16, rx: 262, ry: 78, sign: true, pal: ['#8ad058', '#66b347', '#3f8a36', '#2c6a2a'] },
      { x: (-3.8 - w * 0.3) * 32, y: (-3.8 + w * 0.3) * 16, rx: 235, ry: 66, pal: ['#82cb53', '#5ea843', '#3a8233', '#2a6628'] },
      { x: (w + 4.4) * 32 - 30, y: (w + 6.4) * 16 + 10, rx: 190, ry: 64, pal: ['#7cc650', '#5aa242', '#387d32', '#296327'] },
      { x: -(w + 6) * 32 + 30, y: (w + 0.5) * 16, rx: 200, ry: 70, pal: ['#7cc650', '#5aa242', '#387d32', '#296327'] },
      { x: (w + 9) * 32 - 120, y: (w + 3) * 16, rx: 230, ry: 70, pal: ['#75c04c', '#549c40', '#34782f', '#266026'] },
      { x: (w + 2.8) * 32 - 20, y: (w + 8.8) * 16, rx: 250, ry: 64, pal: ['#75c04c', '#549c40', '#34782f', '#266026'] },
    ];
    this._hills = hills;
    for (const hill of hills) {
      const g = c.createRadialGradient(hill.x - hill.rx * 0.24, hill.y - hill.ry * 0.7, 8, hill.x, hill.y, hill.rx * 1.02);
      g.addColorStop(0, hill.pal[0]); g.addColorStop(0.5, hill.pal[1]); g.addColorStop(0.86, hill.pal[2]); g.addColorStop(1, hill.pal[3]);
      c.beginPath(); c.ellipse(hill.x, hill.y, hill.rx, hill.ry, 0, 0, Math.PI * 2);
      c.fillStyle = g; c.fill();
      c.strokeStyle = hill.pal[3]; c.lineWidth = 4; c.stroke();
      c.beginPath(); c.ellipse(hill.x - hill.rx * 0.06, hill.y - hill.ry * 0.1, hill.rx * 0.82, hill.ry * 0.68, 0, Math.PI * 1.04, Math.PI * 1.94);
      c.strokeStyle = 'rgba(255,255,210,.3)'; c.lineWidth = 5; c.stroke();
      c.beginPath(); c.ellipse(hill.x, hill.y + hill.ry * 0.3, hill.rx * 0.9, hill.ry * 0.55, 0, 0.15, Math.PI - 0.15);
      c.strokeStyle = 'rgba(10,50,10,.2)'; c.lineWidth = 7; c.stroke();
    }
    const signHill = hills[0];
    this._paintSign(c, signHill);

    // 5. forest ring: dense trees right outside the town, thinning toward the far edges
    const pals = [
      { w: 3.0, pal: { kind: 'tree_round', colors: ['#59ad43', '#74c65a', '#469036'] } },
      { w: 2.4, pal: { kind: 'tree_pine', colors: ['#2f7d4a', '#3f9a5c', '#25633a'] } },
      { w: 1.6, pal: { kind: 'tree_round', colors: ['#68b84a', '#86d066', '#4c9a3a'] } },
      { w: 1.4, pal: { kind: 'tree_pine', colors: ['#337f54', '#45a066', '#245e3b'] } },
      { w: 1.3, pal: { kind: 'bush' } },
      { w: 1.2, pal: { kind: 'tree_round', colors: ['#4c9c3d', '#62b250', '#3a7f2e'] } },
    ];
    const wsum = pals.reduce((a, p) => a + p.w, 0);
    const hillAt = (x, y) => {
      for (const hl of hills) { const dx = (x - hl.x) / (hl.rx * 1.02), dy = (y - hl.y) / (hl.ry * 1.02); if (dx * dx + dy * dy < 1) return hl; }
      return null;
    };
    const outer = [];
    const txA = Math.floor(-h / 2 - 36), txB = Math.ceil(w + h / 2 + 34), tyA = Math.floor(-w / 2 - 36), tyB = Math.ceil(h + w / 2 + 34);
    for (let ty = tyA; ty <= tyB; ty++) {
      for (let tx = txA; tx <= txB; tx++) {
        if (tx >= 0 && ty >= 0 && tx < w && ty < h) continue;
        const p = P(tx + 0.5, ty + 0.5);
        if (p.x < minWx - 70 || p.x > maxWx + 70 || p.y < minWy + 150 || p.y > maxWy + 60) continue;
        const ex = tx < 0 ? -tx : tx >= w ? tx - w + 1 : 0;
        const ey = ty < 0 ? -ty : ty >= h ? ty - h + 1 : 0;
        const edge = Math.max(ex, ey);
        let dens = edge <= 1 ? 0.88 : edge === 2 ? 0.76 : edge === 3 ? 0.64 : edge === 4 ? 0.52 : edge <= 6 ? 0.4 : edge <= 9 ? 0.28 : 0.17;
        const cluster = hash2(Math.floor(tx / 3) + 17, Math.floor(ty / 3) + 29);
        if (cluster < 0.26) dens *= 0.42;
        const hl = hillAt(p.x, p.y);
        if (hl) {
          // keep the sign hill clean so the letters read clearly; other hills get a few trees
          if (hl.sign) {
            const dx = (p.x - hl.x) / (hl.rx * 1.02), dy = (p.y - hl.y) / (hl.ry * 1.04);
            if (dx * dx + dy * dy < 1) continue;
            dens = 0.55;
          } else dens = 0.28;
        }
        const r = hash2(tx * 7 + 11, ty * 13 + 5);
        if (r > dens) continue;
        const r2 = hash2(tx * 3 + 5, ty * 11 + 7);
        let pick = r2 * wsum, pal = pals[0].pal;
        for (const q of pals) { pick -= q.w; if (pick <= 0) { pal = q.pal; break; } }
        const jx = p.x + (hash2(tx + 3, ty + 9) - 0.5) * 24;
        const jy = p.y + (hash2(tx + 17, ty + 5) - 0.5) * 12;
        const s = pal.kind === 'bush' ? 0.85 + r2 * 0.6 : pal.kind === 'tree_pine' ? 0.8 + r2 * 0.55 : 0.9 + r2 * 0.8;
        outer.push({ pal, jx, jy, s, depth: jx + jy });
      }
    }
    outer.sort((a, b) => a.depth - b.depth);
    for (const o of outer) {
      c.save(); c.translate(o.jx, o.jy); c.scale(o.s, o.s);
      drawDecorArt(c, -0.5, -0.5, o.pal, 0, 0);
      c.restore();
    }

    // 6. playable lawn: bright grass with soft mowing stripes and small details
    for (let ty = 0; ty < h; ty++) {
      for (let tx = 0; tx < w; tx++) {
        const r = hash2(tx + 101, ty + 37);
        const stripe = ((tx + ty) & 3) < 2 ? 1.02 : 0.98;
        const tone = shade(['#7fc94c', '#7dc74a', '#81cb4f', '#7ec84b'][Math.floor(r *4) % 4], stripe);
        const p0 = P(tx, ty), p1 = P(tx + 1, ty), p2 = P(tx + 1, ty + 1), p3 = P(tx, ty + 1);
        c.beginPath(); c.moveTo(p0.x, p0.y); c.lineTo(p1.x, p1.y); c.lineTo(p2.x, p2.y); c.lineTo(p3.x, p3.y); c.closePath();
        c.fillStyle = tone; c.fill();
        if (r > 0.86) {
          // grass tufts
          const q = P(tx + 0.3 + (r - 0.86) * 6, ty + 0.3 + ((r * 7) % 1) * 0.35, 0);
          c.strokeStyle = 'rgba(42,112,32,.5)'; c.lineWidth = 1.6;
          c.beginPath(); c.moveTo(q.x - 3, q.y); c.lineTo(q.x - 4.4, q.y - 4); c.moveTo(q.x, q.y + 1); c.lineTo(q.x, q.y - 5); c.moveTo(q.x + 3, q.y); c.lineTo(q.x + 4.4, q.y - 4); c.stroke();
        } else if (r < 0.055) {
          // tiny clover flowers
          const q = P(tx + 0.3 + r * 6, ty + 0.35 + ((r * 11) % 1) * 0.3, 1.5);
          c.beginPath(); c.arc(q.x, q.y, 1.9, 0, Math.PI * 2);
          c.fillStyle = r < 0.027 ? '#fff6b0' : '#ffffff'; c.fill();
          c.fillStyle = '#ffb300'; c.beginPath(); c.arc(q.x, q.y, 0.8, 0, Math.PI * 2); c.fill();
        }
      }
    }
    // lawn edge: soft dark outline so the town sits in the grass like a diorama
    c.beginPath(); c.moveTo(P(0, 0).x, P(0, 0).y); c.lineTo(P(w, 0).x, P(w, 0).y); c.lineTo(P(w, h).x, P(w, h).y); c.lineTo(P(0, h).x, P(0, h).y); c.closePath();
    c.strokeStyle = 'rgba(30,80,24,.55)'; c.lineWidth = 5; c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.14)'; c.lineWidth = 1.6; c.stroke();

    // 7. roads / pavement (auto-connecting lane lines and sidewalks)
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

  _paintMountains(c, minX, maxX, topY) {
    for (let layer = 0; layer < 2; layer++) {
      const rand = rng(4242 + layer * 97);
      const baseY = topY + 300 - layer * 60;
      const amp = layer === 0 ? 170 : 120;
      const top = layer === 0 ? '#8ea6cc' : '#6f8cb8';
      const bot = layer === 0 ? '#b9c9e2' : '#93a9cc';
      let x = minX - 60;
      while (x < maxX + 120) {
        const wP = 170 + rand() * 150, hP = amp * (0.55 + rand() * 0.5);
        const peakX = x + wP * (0.4 + rand() * 0.2), peakY = baseY - hP;
        const g = c.createLinearGradient(0, peakY, 0, baseY);
        g.addColorStop(0, top); g.addColorStop(1, bot);
        c.beginPath(); c.moveTo(x, baseY);
        c.quadraticCurveTo(peakX - wP * 0.24, peakY + hP * 0.3, peakX, peakY);
        c.quadraticCurveTo(peakX + wP * 0.22, peakY + hP * 0.34, x + wP, baseY);
        c.closePath(); c.fillStyle = g; c.fill();
        // shaded right face
        c.beginPath(); c.moveTo(peakX, peakY);
        c.quadraticCurveTo(peakX + wP * 0.22, peakY + hP * 0.34, x + wP, baseY);
        c.lineTo(peakX + wP * 0.06, baseY); c.closePath();
        c.fillStyle = 'rgba(40,60,110,.2)'; c.fill();
        // snow cap
        const capY = peakY + hP * 0.24;
        c.beginPath(); c.moveTo(peakX, peakY);
        c.lineTo(peakX - wP * 0.13, capY); c.lineTo(peakX - wP * 0.05, capY + 10); c.lineTo(peakX + wP * 0.01, capY - 4);
        c.lineTo(peakX + wP * 0.07, capY + 9); c.lineTo(peakX + wP * 0.13, capY); c.closePath();
        c.fillStyle = 'rgba(245,250,255,.9)'; c.fill();
        x += wP * 0.6;
      }
    }
    // dark tree line at the foot of the mountains to blend them into the meadow
    const rg = c.createLinearGradient(0, topY + 270, 0, topY + 350);
    rg.addColorStop(0, 'rgba(34,86,50,0)'); rg.addColorStop(1, 'rgba(30,80,44,.85)');
    c.fillStyle = rg; c.fillRect(minX, topY + 270, maxX - minX, 80);
  }

  _paintSign(c, hill) {
    const text = 'SPRINGFIELD';
    const n = text.length;
    c.save();
    c.font = "900 38px 'Arial Black', 'Trebuchet MS', Arial, sans-serif";
    c.textAlign = 'center'; c.textBaseline = 'middle';
    const widths = [...text].map((ch) => c.measureText(ch).width + 1.5);
    const total = widths.reduce((a, b) => a + b, 0);
    const cx = hill.x - 4, cy = hill.y - 8;
    for (let pass = 0; pass < 2; pass++) {
      let px = -total / 2;
      for (let i = 0; i < n; i++) {
        const t = (px + widths[i] / 2 + total / 2) / total;
        const ang = (t - 0.5) * 0.2;
        const yy = cy - Math.sin(t * Math.PI) * 14;
        const xx = cx + px + widths[i] / 2;
        c.save(); c.translate(xx, yy); c.rotate(ang);
        if (pass === 0) {
          c.lineJoin = 'round'; c.lineWidth = 10; c.strokeStyle = '#1d3a27'; c.strokeText(text[i], 0, 0);
        } else { c.fillStyle = '#ffffff'; c.fillText(text[i], 0, 0); }
        c.restore();
        px += widths[i];
      }
    }
    c.restore();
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

    // terrain layer: one continuous landscape that fills the view
    const ox = this.cam.x + this.terrainOffset.x * z, oy = this.cam.y + this.terrainOffset.y * z;
    const tw = this.terrain.width * z, th = this.terrain.height * z;
    ctx.save();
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
          // game timestamps (lastCollect, since, endsAt, doneAt) use Date.now(); `now` is the animation clock
          const clock = Date.now();
          this.drawProgress(ctx, bx, by, 34, 7, Math.max(0, Math.min(1, 1 - this.remainingTime(o, clock) / (it.def.buildTime * 1000))));
          this.drawLabel(ctx, bx, by - 12, fmtTime(Math.max(0, this.remainingTime(o, clock) / 1000)), '#ffffff');
        } else if (it.def.kind === 'building') {
          if (game.isCollectable(o, Date.now())) {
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
        const bx = s.x, by = s.y - 104 * Math.max(0.8, z) - 4;
        if (bx < -40 || bx > W + 40 || by < -40 || by > H + 40) continue;
        if (ch.state === 'done') {
          const bob = Math.sin(time * 4 + ch.x) * 2.5;
          const t = (CHARACTERS[it.id].tasks || []).find((x) => x.id === ch.taskId);
          this.drawBubble(ctx, bx, by + bob, 14, '#7be06b', '$', '#1d4a1f');
          if (t) this.drawLabel(ctx, bx, by + bob + 22, `+$${t.cash}`, '#d9ffd0');
        } else if (ch.state === 'working') {
          const t = (CHARACTERS[it.id].tasks || []).find((x) => x.id === ch.taskId);
          if (t) {
            const total = t.seconds * 1000, left = Math.max(0, ch.endsAt - Date.now());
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

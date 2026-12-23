// Art dispatcher + shop/panel thumbnails.
import * as A from './buildingsA.js';
import * as B from './buildingsB.js';
import { drawDecorArt } from './decor.js';
import { drawCharacterAt, drawFigure } from './characterArt.js';
import { getSprites } from '../sprites.js';
import { footprint } from '../../data/buildings.js';

const BUILDING_ARTISTS = {
  house: A.artHouse, shack: A.artShack, shop: A.artShop, tavern: A.artTavern,
  civic: A.artCivic, tower: A.artTower, school: B.artSchool, industrial: B.artIndustrial,
  reactor: B.artReactor, control: B.artControl, farm: B.artFarm, donut: B.artDonut,
  theatre: B.artTheatre, lab: B.artLab, lair: B.artLair, observatory: B.artObservatory,
  prison: B.artPrison, brewery: B.artBrewery, billboard_building: B.artBillboardBuilding,
};

export function drawBuildingArt(ctx, x, y, w, d, a, time = 0) {
  const fn = BUILDING_ARTISTS[a.kind] || A.artHouse;
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  // soft cast shadow on the grass, to the south-east of the footprint
  ctx.save();
  const sx = (x + w / 2 - (y + d / 2)) * 32 + 8, sy = (x + w / 2 + y + d / 2) * 16 + 9;
  const rx = (w + d) * 16 + 10, ry = (w + d) * 7.5 + 6;
  const sh = ctx.createRadialGradient(sx, sy, 2, sx, sy, rx);
  sh.addColorStop(0, 'rgba(18,48,12,.34)'); sh.addColorStop(0.65, 'rgba(18,48,12,.2)'); sh.addColorStop(1, 'rgba(18,48,12,0)');
  ctx.beginPath(); ctx.ellipse(sx, sy, rx, ry, 0, 0, Math.PI * 2); ctx.fillStyle = sh; ctx.fill();
  ctx.restore();
  fn(ctx, x, y, w, d, a, time);
}

export function drawObject(ctx, def, obj, time, opts = {}) {
  const [w, d] = footprint(def, obj.rot || 0);
  if (def.kind === 'building') drawBuildingArt(ctx, obj.x, obj.y, w, d, def.art, time);
  else drawDecorArt(ctx, obj.x, obj.y, def.art, time, opts.mask || 0);
}

// World height of a sprite figure (world pixels at zoom 1).
const SPRITE_H = 112;

function drawSpriteFigure(ctx, def, img, pos, ch, time, opts = {}) {
  const look = def.look || {};
  const targetH = look.kid ? SPRITE_H * 0.82 : SPRITE_H;
  const sc = targetH / img.height;
  const w = img.width * sc, h = img.height * sc;
  const face = ch.face >= 0 ? 1 : -1;
  const walking = ch.state === 'walking';
  const seed = (def.id.charCodeAt(0) % 7) * 1.3;
  const bob = walking ? Math.abs(Math.sin(time * 11 + seed)) * 2.2 : 0;
  ctx.save();
  ctx.translate(pos.x, pos.y);
  if (opts.selected) {
    ctx.beginPath(); ctx.ellipse(0, 0, 20, 10, 0, 0, Math.PI * 2);
    ctx.strokeStyle = '#ffe95c'; ctx.lineWidth = 3.2; ctx.stroke();
    ctx.strokeStyle = '#20232a'; ctx.lineWidth = 1.0; ctx.stroke();
  }
  const sg = ctx.createRadialGradient(0, 0, 2, 0, 0, 18);
  sg.addColorStop(0, 'rgba(0,0,0,.32)'); sg.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.beginPath(); ctx.ellipse(0, 0, 18, 7.6, 0, 0, Math.PI * 2); ctx.fillStyle = sg; ctx.fill();
  ctx.scale(face, 1);
  ctx.drawImage(img, -w / 2, -h - bob + 1, w, h);
  ctx.restore();
}

const DONE_FPS = 8;

export function drawCharacterWorld(ctx, charDef, pos, ch, time, opts = {}) {
  const sp = getSprites(charDef.id);
  if (sp && sp.idle.length) {
    const state = ch.state;
    // task finished: play the "done" pose once, then stand idle until the player collects.
    // ch.doneAt is set by game.update() with Date.now() (same clock as endsAt).
    if (state === 'done' && sp.done && sp.done.length) {
      const t = (Date.now() - (ch.doneAt || 0)) / 1000;
      if (t >= 0 && t < sp.done.length / DONE_FPS) {
        drawSpriteFigure(ctx, charDef, sp.done[Math.floor(t * DONE_FPS)], pos, ch, time, opts);
        return;
      }
    }
    let frames = sp.idle, fps = 2.2;
    if (state === 'walking' && sp.walk.length) {
      frames = sp.walk; fps = 8;
    } else if (state === 'working') {
      // a loop for this task (work_<taskId>), else the generic work loop, else idle
      const wf = (sp.workByTask && sp.workByTask[ch.taskId]) || sp.work;
      if (wf && wf.length) { frames = wf; fps = 6; }
    }
    const seed = (charDef.id.charCodeAt(0) % 7) * 0.37;
    const idx = Math.floor((time + seed) * fps) % frames.length;
    drawSpriteFigure(ctx, charDef, frames[idx], pos, ch, time, opts);
    return;
  }
  drawCharacterAt(ctx, charDef, { x: pos.x, y: pos.y, state: ch.state, face: ch.face }, time, opts);
}

const TWID = 128, THGT = 84;

function prep(canvas) {
  if (canvas.width !== TWID) canvas.width = TWID;
  if (canvas.height !== THGT) canvas.height = THGT;
  const ctx = canvas.getContext('2d');
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, TWID, THGT);
  return ctx;
}

/** Draw a building / decoration into a small shop card canvas. */
export function renderDefThumb(canvas, def, time = 0) {
  const ctx = prep(canvas);
  if (!def) return;
  if (def.kind === 'building') {
    const [w, d] = def.size;
    const H = 104;
    const spanX = (w + d) * 32, spanY = (w + d) * 16 + H;
    const s = Math.min(122 / spanX, 80 / spanY);
    const cx = (w - d) * 16, cy = ((w + d) * 16 - H) / 2;
    ctx.setTransform(s, 0, 0, s, TWID / 2 - cx * s, THGT / 2 - cy * s);
    drawBuildingArt(ctx, 0, 0, w, d, def.art, time);
  } else {
    const s = 0.84;
    ctx.setTransform(s, 0, 0, s, TWID / 2, THGT - 16);
    drawDecorArt(ctx, 0, 0, def.art, time, 0);
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}

/** Draw a character into a panel canvas. */
export function renderCharThumb(canvas, charDef, time = 0, state = 'idle') {
  const ctx = prep(canvas);
  if (!charDef) return;
  const sp = getSprites(charDef.id);
  const img = sp && (sp.idle[0] || sp.walk[0]);
  if (img) {
    const s = Math.min((THGT - 8) / img.height, (TWID - 16) / img.width);
    const w = img.width * s, h = img.height * s;
    ctx.beginPath(); ctx.ellipse(TWID / 2, THGT - 7, 16, 5.6, 0, 0, Math.PI * 2); ctx.fillStyle = 'rgba(0,0,0,.16)'; ctx.fill();
    ctx.drawImage(img, TWID / 2 - w / 2, THGT - 4 - h, w, h);
    return;
  }
  const s = (charDef.look && charDef.look.kid) ? 0.56 : 0.61;
  ctx.setTransform(s, 0, 0, s, TWID / 2, THGT - 3);
  ctx.beginPath(); ctx.ellipse(0, 0, 15, 6, 0, 0, Math.PI * 2); ctx.fillStyle = 'rgba(0,0,0,.16)'; ctx.fill();
  drawFigure(ctx, charDef.look || {}, {
    bob: state === 'working' ? Math.abs(Math.sin(time * 4)) * 1.2 : Math.sin(time * 2) * 0.6,
    swing: state === 'walking' ? Math.sin(time * 11) : 0,
    working: state === 'working',
  });
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}

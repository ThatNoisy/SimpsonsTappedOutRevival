// Art dispatcher + shop/panel thumbnails.
import * as A from './buildingsA.js';
import * as B from './buildingsB.js';
import { drawDecorArt } from './decor.js';
import { drawCharacterAt, drawFigure } from './characterArt.js';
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
  fn(ctx, x, y, w, d, a, time);
}

export function drawObject(ctx, def, obj, time, opts = {}) {
  const [w, d] = footprint(def, obj.rot || 0);
  if (def.kind === 'building') drawBuildingArt(ctx, obj.x, obj.y, w, d, def.art, time);
  else drawDecorArt(ctx, obj.x, obj.y, def.art, time, opts.mask || 0);
}

export function drawCharacterWorld(ctx, charDef, pos, ch, time, opts = {}) {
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
  const s = 0.82;
  ctx.setTransform(s, 0, 0, s, TWID / 2, THGT - 8);
  ctx.beginPath(); ctx.ellipse(0, 0, 13, 5.5, 0, 0, Math.PI * 2); ctx.fillStyle = 'rgba(0,0,0,.16)'; ctx.fill();
  drawFigure(ctx, charDef.look || {}, {
    bob: state === 'working' ? Math.abs(Math.sin(time * 4)) * 1.2 : Math.sin(time * 2) * 0.6,
    swing: state === 'walking' ? Math.sin(time * 11) : 0,
    working: state === 'working',
  });
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}

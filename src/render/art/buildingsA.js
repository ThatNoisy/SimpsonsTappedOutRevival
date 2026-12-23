// Building artists, part A: houses, shacks, shops, taverns, civic buildings, towers.
import {
  P, INK, shade, poly, line, diamond, wallL, wallR, boxIso, gableBox,
  textR, winR, winL, dome, shade as sh,
} from './helpers.js';

export function artHouse(ctx, x, y, w, d, a, time = 0) {
  const lawn = a.lawn || '#8fd257';
  // mowed lawn base
  diamond(ctx, x, y, w, d, lawn, '#4f8f2d', 2.4);
  diamond(ctx, x + 0.1, y + 0.1, w - 0.2, d - 0.2, shade(lawn, 1.05), null);
  // mowing stripes
  ctx.save();
  ctx.beginPath();
  const c0 = P(x, y), c1 = P(x + w, y), c2 = P(x + w, y + d), c3 = P(x, y + d);
  ctx.moveTo(c0.x, c0.y); ctx.lineTo(c1.x, c1.y); ctx.lineTo(c2.x, c2.y); ctx.lineTo(c3.x, c3.y); ctx.closePath(); ctx.clip();
  for (let i = 0; i < 6; i++) {
    const f = (i + 0.5) / 6;
    const p1 = P(x + f, y, 0), p2 = P(x + f, y + d, 0);
    line(ctx, p1.x, p1.y, p2.x, p2.y, 'rgba(255,255,255,.09)', 5);
  }
  ctx.restore();
  const ix = x + 0.34, iy = y + 0.34, iw = w - 0.68, id = d - 0.68;
  const wallH = a.stories === 2 ? 46 : 33;
  const roofH = Math.max(20, (id / 2) * 16 + 4);
  const xF = ix + iw, yF = iy + id;

  // front path from the door to the street
  const doorX0 = ix + iw * 0.56, doorX1 = doorX0 + 0.52;
  diamond(ctx, doorX0 - 0.06, yF, 0.64, y + d - yF + 0.04, '#efe3c6', '#b8a988', 1.4);
  diamond(ctx, doorX0 - 0.02, yF, 0.2, y + d - yF, '#f7eed8', null);
  // front step
  diamond(ctx, doorX0 - 0.08, yF + 0.02, 0.68, 0.16, '#d9cdb2', INK, 1.4, 2);

  // walls with a soft gradient
  const wallG = ctx.createLinearGradient(0, P(ix, iy, wallH).y, 0, P(xF, yF, 0).y);
  wallG.addColorStop(0, shade(a.walls, 1.08)); wallG.addColorStop(1, shade(a.walls, 0.9));
  const cols = { left: shade(a.walls, 1.03), right: shade(a.walls, 0.8), top: a.walls };
  // garage (left wing) is part of the house body for two-storey or wide houses
  const g = gableBox(ctx, ix, iy, iw, id, wallH, roofH, cols, a.roof, shade(a.walls, 0.72));

  // horizontal siding lines
  ctx.save();
  ctx.beginPath(); ctx.moveTo(P(ix, yF, wallH).x, P(ix, yF, wallH).y); ctx.lineTo(P(xF, yF, wallH).x, P(xF, yF, wallH).y); ctx.lineTo(P(xF, yF, 0).x, P(xF, yF, 0).y); ctx.lineTo(P(ix, yF, 0).x, P(ix, yF, 0).y); ctx.closePath(); ctx.clip();
  for (let z = 6; z < wallH; z += 6) {
    const p1 = P(ix, yF, z), p2 = P(xF, yF, z);
    line(ctx, p1.x, p1.y, p2.x, p2.y, 'rgba(0,0,0,.08)', 1);
  }
  ctx.restore();

  // chimney behind the ridge with brick bands and a cap
  if (a.chimney) {
    const chx = ix + iw * 0.16, chy = iy + id * 0.3;
    boxIso(ctx, chx, chy, 0.36, 0.36, roofH + 13, { left: '#c9644c', right: '#9c4535', top: '#7a3528' }, { z: wallH - 6 });
    for (let i = 1; i < 4; i++) {
      const zz = wallH - 6 + ((roofH + 13) * i) / 4;
      const q1 = P(chx + 0.36, chy, zz), q2 = P(chx + 0.36, chy + 0.36, zz);
      line(ctx, q1.x, q1.y, q2.x, q2.y, 'rgba(0,0,0,.2)', 1.1);
      const q3 = P(chx, chy + 0.36, zz);
      line(ctx, q3.x, q3.y, q2.x, q2.y, 'rgba(0,0,0,.14)', 1.1);
    }
    boxIso(ctx, chx - 0.04, chy - 0.04, 0.44, 0.44, 3, { left: '#8a8f96', right: '#6b7078', top: '#a5aab2' }, { z: wallH - 6 + roofH + 13 });
    // smoke puffs
    for (let i = 0; i < 2; i++) {
      const ph = ((time * 0.22 + i * 0.5) % 1);
      const sp = P(chx + 0.18, chy + 0.18, wallH + roofH + 20);
      ctx.beginPath(); ctx.arc(sp.x + Math.sin(time + i * 3) * 5 * ph, sp.y - ph * 26, 3 + ph * 6, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255,255,255,${0.4 * (1 - ph)})`; ctx.fill();
    }
  }
  // roof edge shadow on the front wall
  line(ctx, P(ix, yF, wallH).x, P(ix, yF, wallH).y, P(xF, yF, wallH).x, P(xF, yF, wallH).y, shade(a.roof, 0.55), 2.8);
  // corner trim boards
  wallR(ctx, yF, ix, ix + 0.1, 0, wallH, a.trim || '#ffffff', INK, 1.4);
  wallR(ctx, yF, xF - 0.1, xF, 0, wallH, a.trim || '#ffffff', INK, 1.4);
  wallL(ctx, ix, iy, iy + 0.1, 0, wallH, shade(a.trim || '#ffffff', 0.95), INK, 1.4);

  // door frame + door + knob + tiny awning
  wallR(ctx, yF, doorX0 - 0.06, doorX1 + 0.06, 0, 19, a.trim || '#ffffff', INK, 1.6);
  wallR(ctx, yF + 0.001, doorX0, doorX1, 0, 17, a.door, INK, 1.8);
  wallR(ctx, yF + 0.002, doorX0 + 0.09, doorX0 + 0.22, 6, 15, '#bfe6ff', '#ffffff', 1.8);
  const k = P(doorX1 - 0.09, yF + 0.003, 8);
  ctx.beginPath(); ctx.arc(k.x, k.y, 1.9, 0, Math.PI * 2); ctx.fillStyle = '#ffe08a'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.1; ctx.stroke();
  // little porch roof over the door
  poly(ctx, [P(doorX0 - 0.14, yF, 21), P(doorX1 + 0.14, yF, 21), P(doorX1 + 0.14, yF + 0.12, 19), P(doorX0 - 0.14, yF + 0.12, 19)], shade(a.roof, 0.92), INK, 1.6);

  // windows
  winR(ctx, yF, ix + 0.2, ix + 0.86, 9, 22);
  if (a.stories === 2) winR(ctx, yF, doorX0 - 0.05, doorX1 + 0.05, 28, 41);
  winL(ctx, ix, iy + id * 0.24, iy + id * 0.62, 9, 22);
  if (a.stories === 2) winL(ctx, ix, iy + id * 0.3, iy + id * 0.62, 28, 41);
  // flower box under the front window
  wallR(ctx, yF + 0.004, ix + 0.18, ix + 0.88, 6.2, 8.8, '#8a5a32', INK, 1.3);
  for (let i = 0; i < 4; i++) {
    const p = P(ix + 0.26 + i * 0.17, yF + 0.006, 10.2);
    ctx.beginPath(); ctx.arc(p.x, p.y, 2.2, 0, Math.PI * 2);
    ctx.fillStyle = ['#ff6b8a', '#ffd90f', '#ff9f45', '#c084fc'][i % 4]; ctx.fill(); ctx.strokeStyle = '#2f6b23'; ctx.lineWidth = 0.8; ctx.stroke();
  }

  // garage door on the left wall
  if (a.garage) {
    wallL(ctx, ix, iy + id * 0.08, iy + id * 0.52, 0, 21, a.garageColor || '#e7d9bb', INK, 2.0);
    for (let i = 1; i < 4; i++) {
      const z = i * 5.2;
      const p1 = P(ix, iy + id * 0.08, z), p2 = P(ix, iy + id * 0.52, z);
      line(ctx, p1.x, p1.y, p2.x, p2.y, 'rgba(0,0,0,.2)', 1.2);
    }
    const pm = P(ix, iy + id * 0.3, 0), pm2 = P(ix, iy + id * 0.3, 21);
    line(ctx, pm.x, pm.y, pm2.x, pm2.y, 'rgba(0,0,0,.16)', 1.2);
    // driveway
    diamond(ctx, x + 0.04, iy + id * 0.02, 0.34, id * 0.58, '#cfc6b2', '#a89f8a', 1.3);
  }

  // bushes by the front corners
  for (const [bx, by, br] of [[ix + 0.04, yF - 0.02, 8], [xF - 0.06, yF + 0.02, 7]]) {
    const p = P(bx, by, 0);
    ctx.beginPath(); ctx.arc(p.x, p.y - br * 0.7, br, 0, Math.PI * 2);
    ctx.fillStyle = '#4e9a3a'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.7; ctx.stroke();
    ctx.beginPath(); ctx.arc(p.x - br * 0.25, p.y - br * 1.0, br * 0.45, 0, Math.PI * 2);
    ctx.fillStyle = '#6cbd52'; ctx.fill();
  }
  // flowers along the path
  if (!a.messy) {
    for (let i = 0; i < 4; i++) {
      const p = P(x + 0.25 + i * 0.16 + (i % 2) * 0.05, y + d - 0.32, 3);
      ctx.beginPath(); ctx.arc(p.x, p.y, 2.4, 0, Math.PI * 2);
      ctx.fillStyle = ['#ff6b8a', '#ffd90f', '#ff9f45', '#c084fc'][i % 4]; ctx.fill(); ctx.strokeStyle = '#2f6b23'; ctx.lineWidth = 0.9; ctx.stroke();
    }
  } else {
    // trash can for the messy house
    boxIso(ctx, x + w - 0.55, y + d - 0.45, 0.28, 0.28, 12, { left: '#8a8f96', right: '#6b7078', top: '#a5aab2' });
  }
  if (a.tidy) {
    // clipped hedge along the left wall and a tiny mailbox
    boxIso(ctx, x + 0.06, iy + 0.08, 0.18, id * 0.82, 9, { left: '#5fae3e', right: '#3f8230', top: '#7cc24a' });
    const mp = P(xF, yF + 0.25, 0);
    line(ctx, mp.x, mp.y, mp.x, mp.y - 14, '#6b5b4a', 2.2);
    ctx.beginPath(); ctx.arc(mp.x, mp.y - 16, 3.4, 0, Math.PI * 2); ctx.fillStyle = '#e04a3f'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.3; ctx.stroke();
  }
}

export function artShack(ctx, x, y, w, d, a) {
  diamond(ctx, x, y, w, d, '#9a8a62', '#6b5d3d', 2);
  const ix = x + 0.3, iy = y + 0.3, iw = w - 0.6, id = d - 0.6;
  const wallH = 28, roofH = Math.max(16, (id / 2) * 16 + 2);
  const cols = { left: shade(a.walls, 1.05), right: shade(a.walls, 0.8), top: a.walls };
  gableBox(ctx, ix, iy, iw, id, wallH, roofH, cols, a.roof, shade(a.walls, 0.68));
  // planks
  for (let i = 1; i < 3; i++) {
    const z = i * 9;
    const p1 = P(ix, iy + id, z), p2 = P(ix + iw, iy + id, z);
    line(ctx, p1.x, p1.y, p2.x, p2.y, 'rgba(0,0,0,.22)', 1.2);
    const q1 = P(ix, iy, z), q2 = P(ix, iy + id, z);
    line(ctx, q1.x, q1.y, q2.x, q2.y, 'rgba(0,0,0,.18)', 1.2);
  }
  wallR(ctx, iy + id, ix + iw * 0.55, ix + iw * 0.55 + 0.45, 0, 16, a.door, INK, 1.6);
  winR(ctx, iy + id, ix + 0.15, ix + 0.6, 9, 19, '#d9f0ff');
  // patched roof
  poly(ctx, [P(ix + iw * 0.35, iy + id * 0.95, wallH + 2), P(ix + iw * 0.62, iy + id * 0.95, wallH + 2), P(ix + iw * 0.62, iy + id / 2, wallH + roofH - 2), P(ix + iw * 0.35, iy + id / 2, wallH + roofH - 2)], shade(a.roof, 1.35), INK, 1.2);
}

export function artShop(ctx, x, y, w, d, a, time = 0) {
  // parking lot with paint lines and a curb
  diamond(ctx, x, y, w, d, a.lot || '#cfc9b8', '#8d8776', 2.3);
  diamond(ctx, x + 0.08, y + 0.08, w - 0.16, d - 0.16, shade(a.lot || '#cfc9b8', 1.06), null);
  for (let i = 0; i < 3; i++) {
    const p1 = P(x + 0.35 + i * 0.45, y + d - 0.34, 0), p2 = P(x + 0.55 + i * 0.45, y + d - 0.06, 0);
    line(ctx, p1.x, p1.y, p2.x, p2.y, 'rgba(255,255,255,.75)', 1.8);
  }
  const ix = x + 0.26, iy = y + 0.24, iw = w - 0.52, id = d - 0.62;
  const wallH = 38, xF = ix + iw, yF = iy + id;
  // side wall + roof
  boxIso(ctx, ix, iy, iw, id, wallH, { left: shade(a.walls, 1.03), right: shade(a.walls, 0.8), top: shade(a.roof || '#b7b1a4', 0.95) });
  // roof parapet: inner lip + sunlit rim
  diamond(ctx, ix + 0.08, iy + 0.08, iw - 0.16, id - 0.16, shade(a.roof || '#b7b1a4', 1.04), 'rgba(0,0,0,.2)', 1.3, wallH);
  line(ctx, P(ix, yF, wallH - 1).x, P(ix, yF, wallH - 1).y, P(xF, yF, wallH - 1).x, P(xF, yF, wallH - 1).y, shade(a.roof || '#b7b1a4', 0.62), 3);
  line(ctx, P(ix, yF, wallH + 0.5).x, P(ix, yF, wallH + 0.5).y, P(xF, yF, wallH + 0.5).x, P(xF, yF, wallH + 0.5).y, 'rgba(255,255,255,.3)', 1.4);
  // storefront glass with shiny panes
  const gx0 = ix + 0.12, gx1 = xF - 0.72;
  const gg = ctx.createLinearGradient(0, P(gx0, yF, 19).y, 0, P(gx0, yF, 4).y);
  gg.addColorStop(0, '#d9f2ff'); gg.addColorStop(0.55, '#a8dcfb'); gg.addColorStop(1, '#7fc6ee');
  wallR(ctx, yF, gx0, gx1, 4, 19, '#3a5f78', INK, 2.2);
  wallR(ctx, yF + 0.001, gx0 + 0.03, gx1 - 0.03, 4.7, 18.3, gg, null);
  for (let i = 1; i < 4; i++) {
    const mx = gx0 + 0.03 + (gx1 - gx0 - 0.06) * i / 4;
    wallR(ctx, yF + 0.002, mx - 0.03, mx + 0.03, 4.6, 18.4, '#ffffff');
    // diagonal shine in each pane
    const a0 = P(mx - 0.14, yF + 0.003, 16.6), a1 = P(mx - 0.06, yF + 0.003, 8.6);
    line(ctx, a0.x, a0.y, a1.x, a1.y, 'rgba(255,255,255,.55)', 2.4);
  }
  // goods on display shelf
  for (let i = 0; i < 5; i++) {
    const p = P(gx0 + 0.14 + i * 0.26, yF + 0.004, 6.2);
    ctx.fillStyle = ['#f0604c', '#ffd23e', '#4fd1c5', '#f48fb1', '#8bea52'][i % 5];
    ctx.fillRect(p.x - 2.4, p.y - 3.4, 4.8, 5.6); ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 0.8; ctx.strokeRect(p.x - 2.4, p.y - 3.4, 4.8, 5.6);
  }
  // awning stripes with a wavy edge
  const n = Math.max(5, Math.round((iw - 0.08) * 2.4)); const sw = (iw - 0.08) / n;
  for (let i = 0; i < n; i++) {
    const c = i % 2 ? (a.awning2 || '#ffffff') : a.awning;
    const x0 = ix + 0.04 + i * sw, x1 = x0 + sw;
    wallR(ctx, yF + 0.002, x0, x1, 19, 27.5, c, INK, 1.2);
    // little scallop hanging below
    const p0 = P(x0, yF + 0.003, 19), p1 = P(x1, yF + 0.003, 19);
    ctx.beginPath(); ctx.moveTo(p0.x, p0.y); ctx.quadraticCurveTo((p0.x + p1.x) / 2, p0.y + 4.2, p1.x, p1.y); ctx.closePath();
    ctx.fillStyle = c; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.2; ctx.stroke();
  }
  // sign band
  wallR(ctx, yF, ix + 0.08, xF - 0.08, 27.5, 38.5, a.sign, INK, 2.2);
  line(ctx, P(ix + 0.1, yF + 0.001, 37.2).x, P(ix + 0.1, yF + 0.001, 37.2).y, P(xF - 0.1, yF + 0.001, 37.2).x, P(xF - 0.1, yF + 0.001, 37.2).y, 'rgba(255,255,255,.28)', 1.6);
  for (const bx of [ix + 0.15, xF - 0.15]) {
    const q = P(bx, yF + 0.002, 33);
    ctx.beginPath(); ctx.arc(q.x, q.y, 1.5, 0, Math.PI * 2); ctx.fillStyle = 'rgba(255,255,255,.65)'; ctx.fill();
  }
  const avail = iw * 35.8 - 12;
  const size = Math.min(10.5, avail / (Math.max(4, a.signText.length) * 0.63));
  textR(ctx, yF + 0.003, ix + iw / 2, 29.8, a.signText, { size, color: a.signColor || '#ffffff', stroke: a.signStroke || INK });
  // door with frame and step
  wallR(ctx, yF, xF - 0.72, xF - 0.16, 0, 21.5, a.trim || '#ffffff', INK, 1.8);
  wallR(ctx, yF + 0.002, xF - 0.68, xF - 0.2, 0, 20, '#4a3a2a', INK, 1.8);
  wallR(ctx, yF + 0.003, xF - 0.62, xF - 0.26, 7, 18, '#bfe6ff', '#ffffff', 1.8);
  diamond(ctx, xF - 0.76, yF + 0.02, 0.66, 0.14, '#d9d2c0', INK, 1.3, 2);
  // window on the left wall
  winL(ctx, ix, iy + id * 0.3, iy + id * 0.72, 9, 21);
  // roof details: AC unit and vent pipe
  boxIso(ctx, ix + iw * 0.1, iy + id * 0.2, 0.5, 0.42, 8, { left: '#e3ded2', right: '#b3ad9f', top: '#f2eee4' }, { z: wallH });
  const vp = P(ix + iw * 0.72, iy + id * 0.32, wallH);
  line(ctx, vp.x, vp.y, vp.x, vp.y - 9, '#8a8f96', 3.4);
  ctx.beginPath(); ctx.ellipse(vp.x, vp.y - 10, 4.6, 2.2, 0, 0, Math.PI * 2); ctx.fillStyle = '#b9bec6'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.4; ctx.stroke();
  // planter by the door
  const pp = P(xF + 0.02, yF - 0.02, 0);
  ctx.beginPath(); ctx.arc(pp.x, pp.y - 6, 7, 0, Math.PI * 2); ctx.fillStyle = '#54a33f'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.8; ctx.stroke();
  ctx.beginPath(); ctx.arc(pp.x - 2, pp.y - 8, 2.4, 0, Math.PI * 2); ctx.fillStyle = '#6cbd52'; ctx.fill();
  if (a.cyber) {
    const p = P(ix + iw * 0.8, iy + id * 0.4, wallH);
    line(ctx, p.x, p.y, p.x, p.y - 26, '#6b7280', 2.4);
    ctx.beginPath(); ctx.arc(p.x, p.y - 28, 3.4, 0, Math.PI * 2); ctx.fillStyle = (Math.sin(time * 4) > 0) ? '#ff5252' : '#7a1f1f'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(p.x - 10, p.y - 14, 8, 5, -0.5, 0, Math.PI * 2); ctx.fillStyle = '#e5e7eb'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.5; ctx.stroke();
  }
}

export function artTavern(ctx, x, y, w, d, a, time) {
  diamond(ctx, x, y, w, d, '#b9b3a4', '#7d786b', 2);
  const ix = x + 0.26, iy = y + 0.26, iw = w - 0.52, id = d - 0.6;
  const wallH = 40, xF = ix + iw, yF = iy + id;
  boxIso(ctx, ix, iy, iw, id, wallH, { left: shade(a.walls, 1.05), right: shade(a.walls, 0.78), top: a.roof });
  // brick pattern
  ctx.strokeStyle = 'rgba(0,0,0,.16)'; ctx.lineWidth = 1;
  for (let row = 0; row < 4; row++) {
    const z = 4 + row * 8;
    let p1 = P(ix, yF, z), p2 = P(xF, yF, z);
    line(ctx, p1.x, p1.y, p2.x, p2.y, 'rgba(0,0,0,.16)', 1);
    p1 = P(ix, iy, z); p2 = P(ix, iy + id, z);
    line(ctx, p1.x, p1.y, p2.x, p2.y, 'rgba(0,0,0,.12)', 1);
  }
  // sign board
  wallR(ctx, yF + 0.001, ix + 0.15, xF - 0.15, 27, 41, a.sign, INK, 1.8);
  textR(ctx, yF + 0.002, ix + iw / 2, 30.2, a.signText, { size: 11.5, color: '#20232a', stroke: null });
  // door + glowing window
  wallR(ctx, yF, ix + iw * 0.42, ix + iw * 0.42 + 0.5, 0, 18, '#3a2416', INK, 1.6);
  winR(ctx, yF, ix + 0.14, ix + iw * 0.36, 7, 19, '#ffd76a');
  winR(ctx, yF, ix + iw * 0.68, xF - 0.14, 7, 19, '#ffd76a');
  winL(ctx, ix, iy + id * 0.3, iy + id * 0.7, 10, 22, '#ffd76a');
  // neon flicker
  const p = P(ix + iw * 0.5, yF + 0.01, 44);
  ctx.beginPath(); ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
  ctx.fillStyle = Math.sin(time * 5) > -0.6 ? '#ff6b6b' : '#7a2b2b'; ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 1.2; ctx.stroke();
}

export function artCivic(ctx, x, y, w, d, a) {
  // paved plaza base
  diamond(ctx, x, y, w, d, a.ground || '#d9d2c0', '#9a927e', 2.3);
  diamond(ctx, x + 0.1, y + 0.1, w - 0.2, d - 0.2, shade(a.ground || '#d9d2c0', 1.06), null);
  const ix = x + 0.28, iy = y + 0.3, iw = w - 0.56, id = d - 0.72;
  const wallH = 40, xF = ix + iw, yF = iy + id;
  boxIso(ctx, ix, iy, iw, id, wallH, { left: shade(a.walls, 1.04), right: shade(a.walls, 0.82), top: shade(a.roof, 0.96) });
  // cornice and parapet
  line(ctx, P(ix, yF, wallH - 1).x, P(ix, yF, wallH - 1).y, P(xF, yF, wallH - 1).x, P(xF, yF, wallH - 1).y, shade(a.roof, 0.6), 3);
  line(ctx, P(ix, yF, wallH + 0.6).x, P(ix, yF, wallH + 0.6).y, P(xF, yF, wallH + 0.6).x, P(xF, yF, wallH + 0.6).y, 'rgba(255,255,255,.35)', 1.6);
  // steps
  diamond(ctx, ix + 0.25, yF, iw - 0.5, 0.26, '#efe9db', INK, 1.5, 1.6);
  diamond(ctx, ix + 0.12, yF + 0.2, iw - 0.24, 0.22, '#ded8ca', INK, 1.5, 0.8);
  // frieze + sign
  wallR(ctx, yF, ix + 0.04, xF - 0.04, 27, wallH, a.sign || shade(a.roof, 0.95), INK, 2.1);
  const avail = iw * 35.8 - 10;
  const size = Math.min(10, avail / (Math.max(4, (a.signText || '').length) * 0.63));
  textR(ctx, yF + 0.002, ix + iw / 2, 29.8, a.signText || '', { size, color: a.signColor || '#ffffff' });
  if (a.columns) {
    // shaded recess behind the columns
    wallR(ctx, yF + 0.001, ix + 0.08, xF - 0.08, 0, 27, shade(a.walls, 0.78), null);
    const n = 4, cw = 0.17;
    for (let i = 0; i < n; i++) {
      const cx = ix + 0.12 + i * ((iw - 0.3 - cw) / (n - 1));
      wallR(ctx, yF + 0.003, cx, cx + cw, 0, 26, '#ffffff', INK, 1.5);
      wallR(ctx, yF + 0.004, cx + cw * 0.55, cx + cw * 0.86, 0, 26, 'rgba(0,0,0,.1)', null);
      // capital and base
      wallR(ctx, yF + 0.004, cx - 0.035, cx + cw + 0.035, 24, 27.4, '#f2ecdc', INK, 1.4);
      wallR(ctx, yF + 0.004, cx - 0.035, cx + cw + 0.035, 0, 3, '#e2dbca', INK, 1.4);
    }
    // dark doorway in the middle
    const midX = ix + iw / 2;
    wallR(ctx, yF + 0.002, midX - 0.3, midX + 0.3, 0, 21, '#3a2f26', INK, 1.8);
    wallR(ctx, yF + 0.003, midX - 0.2, midX + 0.2, 0, 14, '#6b4a2a', null);
    // small pediment over the frieze
    const mp = P(ix + iw / 2, yF + 0.003, wallH);
    poly(ctx, [P(ix + iw * 0.24, yF + 0.003, wallH), P(ix + iw * 0.76, yF + 0.003, wallH), P(ix + iw / 2, yF + 0.003, wallH + 11)], shade(a.walls, 1.02), INK, 1.9);
  } else {
    wallR(ctx, yF, ix + iw * 0.42, ix + iw * 0.42 + 0.55, 0, 20, '#4a3a2a', INK, 1.8);
    wallR(ctx, yF + 0.001, ix + iw * 0.42 + 0.08, ix + iw * 0.42 + 0.2, 6, 17, '#bfe6ff', '#ffffff', 1.4);
    winR(ctx, yF, ix + 0.16, ix + iw * 0.36, 8, 22);
    winR(ctx, yF, ix + iw * 0.62, xF - 0.16, 8, 22);
  }
  winL(ctx, ix, iy + id * 0.2, iy + id * 0.48, 10, 24);
  winL(ctx, ix, iy + id * 0.56, iy + id * 0.84, 10, 24);
  // roof details
  if (a.crenels) {
    for (let i = 0; i < 5; i++) {
      const cx = ix + 0.1 + i * ((iw - 0.3) / 4);
      wallR(ctx, yF + 0.002, cx, cx + 0.22, wallH, wallH + 9, shade(a.walls, 0.92), INK, 1.6);
      wallR(ctx, yF + 0.003, cx + 0.03, cx + 0.19, wallH + 1.5, wallH + 7.5, shade(a.walls, 1.02), null);
    }
  }
  if (a.badge) {
    const p = P(ix + iw / 2, yF + 0.02, 33.5);
    ctx.beginPath();
    for (let i = 0; i < 10; i++) { const r = i % 2 ? 2.6 : 5.6, an = -Math.PI / 2 + i * Math.PI / 5; const sx = p.x + Math.cos(an) * r, sy = p.y + Math.sin(an) * r; if (i === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy); }
    ctx.closePath(); ctx.fillStyle = '#ffd90f'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.4; ctx.stroke();
  }
  // bushes flanking the steps
  for (const bp of [[ix - 0.02, yF + 0.1], [xF + 0.02, yF + 0.02]]) {
    const q = P(bp[0], bp[1], 0);
    ctx.beginPath(); ctx.arc(q.x, q.y - 6, 7.5, 0, Math.PI * 2); ctx.fillStyle = '#4e9a3a'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.8; ctx.stroke();
    ctx.beginPath(); ctx.arc(q.x - 2, q.y - 8.4, 2.5, 0, Math.PI * 2); ctx.fillStyle = '#6cbd52'; ctx.fill();
  }
}

export function artTower(ctx, x, y, w, d, a) {
  diamond(ctx, x, y, w, d, a.lawn || '#8bcf55', '#4f8f2d', 2);
  const ix = x + 0.3, iy = y + 0.32, iw = w - 0.6, id = d - 0.66;
  const wallH = 34, roofH = Math.max(16, (id / 2) * 16 + 2);
  const xF = ix + iw, yF = iy + id;
  const cols = { left: shade(a.walls, 1.03), right: shade(a.walls, 0.8), top: a.walls };
  gableBox(ctx, ix, iy, iw, id, wallH, roofH, cols, a.roof, shade(a.walls, 0.7));
  // arched windows
  winL(ctx, ix, iy + id * 0.2, iy + id * 0.42, 10, 24);
  winL(ctx, ix, iy + id * 0.58, iy + id * 0.82, 10, 24);
  wallR(ctx, yF, ix + 0.18, ix + 0.72, 0, 22, '#6b3f22', INK, 1.6);
  const k = P(ix + 0.36, yF, 26);
  ctx.beginPath(); ctx.arc(k.x, k.y, 5, Math.PI, 0); ctx.fillStyle = '#ffd76a'; ctx.fill();
  // steeple at the front-left corner
  const sx = x + 0.1, sy = y + d * 0.52, sw = 0.78;
  const sh = wallH + 36;
  boxIso(ctx, sx, sy, sw, sw, sh, { left: shade(a.walls, 1.05), right: shade(a.walls, 0.82), top: '#cdbfa4' });
  winR(ctx, sy + sw, sx + 0.3, sx + 0.48, sh - 16, sh - 4, '#4a3a2a');
  winR(ctx, sy + sw, sx + 0.3, sx + 0.48, 14, 30, '#4a3a2a');
  // spire
  const tip = P(sx + sw / 2, sy + sw / 2, sh + 30);
  poly(ctx, [P(sx, sy + sw, sh), P(sx + sw, sy + sw, sh), tip], shade(a.roof, 0.85), INK, 1.7);
  poly(ctx, [P(sx + sw, sy, sh), P(sx + sw, sy + sw, sh), tip], shade(a.roof, 0.65), INK, 1.7);
  // cross
  line(ctx, tip.x, tip.y, tip.x, tip.y - 14, a.cross || '#d4af37', 2.6);
  line(ctx, tip.x - 5, tip.y - 9, tip.x + 5, tip.y - 9, a.cross || '#d4af37', 2.6);
}

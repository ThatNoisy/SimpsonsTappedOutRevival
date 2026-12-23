// Building artists, part A: houses, shacks, shops, taverns, civic buildings, towers.
import {
  P, INK, shade, poly, line, diamond, wallL, wallR, boxIso, gableBox,
  textR, winR, winL, dome, shade as sh,
} from './helpers.js';

export function artHouse(ctx, x, y, w, d, a, time) {
  const lawn = a.lawn || '#8bcf55';
  diamond(ctx, x, y, w, d, lawn, '#4f8f2d', 2);
  diamond(ctx, x + 0.12, y + 0.12, w - 0.24, d - 0.24, shade(lawn, 1.05), null);
  const ix = x + 0.3, iy = y + 0.3, iw = w - 0.6, id = d - 0.6;
  const wallH = a.stories === 2 ? 46 : 32;
  const roofH = Math.max(18, (id / 2) * 16 + 2);
  const xF = ix + iw, yF = iy + id;
  // front path from the door to the street
  const doorX0 = ix + iw * 0.56, doorX1 = doorX0 + 0.5;
  diamond(ctx, doorX0 - 0.04, yF, 0.58, y + d - yF + 0.02, '#e6d9bd', '#b8a988', 1.2);
  const cols = { left: shade(a.walls, 1.04), right: shade(a.walls, 0.8), top: a.walls };
  const g = gableBox(ctx, ix, iy, iw, id, wallH, roofH, cols, a.roof, shade(a.walls, 0.7));
  // chimney behind the ridge
  if (a.chimney) {
    boxIso(ctx, ix + iw * 0.16, iy + id * 0.34, 0.34, 0.34, roofH + 12, { left: '#c0604a', right: '#9c4535', top: '#6e2f22' }, { z: wallH - 6 });
  }
  // roof edge shadow
  line(ctx, P(ix, yF, wallH).x, P(ix, yF, wallH).y, P(xF, yF, wallH).x, P(xF, yF, wallH).y, shade(a.roof, 0.6), 2.2);
  // door + knob
  wallR(ctx, yF, doorX0, doorX1, 0, 17, a.door, INK, 1.6);
  wallR(ctx, yF, doorX0 + 0.08, doorX0 + 0.2, 6, 15, '#bfe6ff', '#ffffff', 1.6);
  const k = P(doorX1 - 0.08, yF, 8);
  ctx.beginPath(); ctx.arc(k.x, k.y, 1.7, 0, Math.PI * 2); ctx.fillStyle = '#ffe08a'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1; ctx.stroke();
  // windows
  winR(ctx, yF, ix + 0.18, ix + 0.82, 9, 21);
  if (a.stories === 2) winR(ctx, yF, doorX0 - 0.05, doorX1 + 0.05, 28, 40);
  winL(ctx, ix, iy + id * 0.24, iy + id * 0.62, 9, 21);
  if (a.stories === 2) winL(ctx, ix, iy + id * 0.3, iy + id * 0.62, 28, 40);
  // garage door on the left wall
  if (a.garage) {
    wallL(ctx, ix, iy + id * 0.08, iy + id * 0.5, 0, 20, a.garageColor || '#e2d6b8', INK, 1.5);
    for (let i = 1; i < 4; i++) {
      const z = i * 5;
      const p1 = P(ix, iy + id * 0.08, z), p2 = P(ix, iy + id * 0.5, z);
      line(ctx, p1.x, p1.y, p2.x, p2.y, 'rgba(0,0,0,.18)', 1.1);
    }
  }
  // flowers along the path
  if (!a.messy) {
    for (let i = 0; i < 4; i++) {
      const p = P(x + 0.25 + i * 0.16 + (i % 2) * 0.05, y + d - 0.35, 3);
      ctx.beginPath(); ctx.arc(p.x, p.y, 2.2, 0, Math.PI * 2);
      ctx.fillStyle = ['#ff6b8a', '#ffd90f', '#ff9f45', '#c084fc'][i % 4]; ctx.fill();
    }
  } else {
    // trash can for the messy house
    const p = P(x + w - 0.4, y + d - 0.3, 0);
    boxIso(ctx, x + w - 0.55, y + d - 0.45, 0.28, 0.28, 12, { left: '#8a8f96', right: '#6b7078', top: '#a5aab2' });
  }
  if (a.tidy) {
    // little hedge by the left wall
    diamond(ctx, x + 0.04, iy + 0.1, 0.18, id * 0.8, '#4f9a3a', INK, 1.2);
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

export function artShop(ctx, x, y, w, d, a, time) {
  diamond(ctx, x, y, w, d, a.lot || '#cfc9b8', '#8d8776', 2);
  // parking lines
  for (let i = 0; i < 3; i++) {
    const p1 = P(x + 0.35 + i * 0.45, y + d - 0.3, 0), p2 = P(x + 0.55 + i * 0.45, y + d - 0.05, 0);
    line(ctx, p1.x, p1.y, p2.x, p2.y, 'rgba(255,255,255,.65)', 1.6);
  }
  const ix = x + 0.26, iy = y + 0.24, iw = w - 0.52, id = d - 0.62;
  const wallH = 37, xF = ix + iw, yF = iy + id;
  boxIso(ctx, ix, iy, iw, id, wallH, { left: shade(a.walls, 1.03), right: shade(a.walls, 0.8), top: a.roof || '#b7b1a4' });
  // roof lip
  line(ctx, P(ix, yF, wallH - 1).x, P(ix, yF, wallH - 1).y, P(xF, yF, wallH - 1).x, P(xF, yF, wallH - 1).y, shade(a.roof || '#b7b1a4', 0.7), 2.5);
  // storefront glass
  wallR(ctx, yF, ix + 0.12, xF - 0.72, 4, 19, '#bfe6ff', '#ffffff', 2.6);
  for (let i = 1; i < 4; i++) {
    const mx = ix + 0.12 + (iw - 0.84) * i / 4;
    wallR(ctx, yF, mx - 0.025, mx + 0.025, 4, 19, '#ffffff');
  }
  // awning stripes
  const n = Math.max(4, Math.round((iw - 0.08) * 2.2)); const sw = (iw - 0.08) / n;
  for (let i = 0; i < n; i++) {
    wallR(ctx, yF + 0.001, ix + 0.04 + i * sw, ix + 0.04 + (i + 1) * sw, 19, 27, i % 2 ? (a.awning2 || '#ffffff') : a.awning, INK, 1.1);
  }
  // sign band
  wallR(ctx, yF, ix + 0.08, xF - 0.08, 27, 38, a.sign, INK, 1.6);
  const avail = iw * 35.8 - 12;
  const size = Math.min(10, avail / (Math.max(4, a.signText.length) * 0.63));
  textR(ctx, yF + 0.001, ix + iw / 2, 29.4, a.signText, { size, color: a.signColor || '#ffffff', stroke: a.signStroke || INK });
  // door
  wallR(ctx, yF, xF - 0.68, xF - 0.2, 0, 20, '#4a3a2a', INK, 1.5);
  wallR(ctx, yF, xF - 0.62, xF - 0.26, 7, 18, '#bfe6ff', '#ffffff', 1.4);
  // roof details
  boxIso(ctx, ix + iw * 0.12, iy + id * 0.2, 0.5, 0.4, 8, { left: '#d6d0c2', right: '#aba596', top: '#e6e1d5' }, { z: wallH });
  if (a.cyber) {
    const p = P(ix + iw * 0.8, iy + id * 0.4, wallH);
    line(ctx, p.x, p.y, p.x, p.y - 26, '#6b7280', 2.2);
    ctx.beginPath(); ctx.arc(p.x, p.y - 28, 3, 0, Math.PI * 2); ctx.fillStyle = (Math.sin(time * 4) > 0) ? '#ff5252' : '#7a1f1f'; ctx.fill();
    ctx.beginPath(); ctx.ellipse(p.x - 10, p.y - 14, 8, 5, -0.5, 0, Math.PI * 2); ctx.fillStyle = '#e5e7eb'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.4; ctx.stroke();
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
  diamond(ctx, x, y, w, d, a.ground || '#d9d2c0', '#9a927e', 2);
  const ix = x + 0.28, iy = y + 0.3, iw = w - 0.56, id = d - 0.72;
  const wallH = 40, xF = ix + iw, yF = iy + id;
  boxIso(ctx, ix, iy, iw, id, wallH, { left: shade(a.walls, 1.04), right: shade(a.walls, 0.82), top: a.roof });
  // steps
  diamond(ctx, ix + 0.25, yF, iw - 0.5, 0.26, '#e8e2d4', INK, 1.2);
  diamond(ctx, ix + 0.12, yF + 0.2, iw - 0.24, 0.22, '#dcd6c8', INK, 1.2);
  // frieze + sign
  wallR(ctx, yF, ix + 0.04, xF - 0.04, 27, wallH, a.sign || shade(a.roof, 0.95), INK, 1.6);
  const avail = iw * 35.8 - 10;
  const size = Math.min(9.5, avail / (Math.max(4, (a.signText || '').length) * 0.63));
  textR(ctx, yF + 0.001, ix + iw / 2, 29.6, a.signText || '', { size, color: a.signColor || '#ffffff' });
  if (a.columns) {
    const n = 4, cw = 0.15;
    for (let i = 0; i < n; i++) {
      const cx = ix + 0.12 + i * ((iw - 0.3 - cw) / (n - 1));
      wallR(ctx, yF + 0.002, cx, cx + cw, 0, 26, '#ffffff', INK, 1.3);
      wallR(ctx, yF + 0.002, cx - 0.03, cx + cw + 0.03, 24, 27, '#f0e9d8', INK, 1.2);
      wallR(ctx, yF + 0.002, cx - 0.03, cx + cw + 0.03, 0, 3, '#e2dbca', INK, 1.2);
    }
    // dark doorway between the middle columns
    const midX = ix + iw / 2;
    wallR(ctx, yF + 0.001, midX - 0.3, midX + 0.3, 0, 21, '#3a2f26', INK, 1.5);
  } else {
    wallR(ctx, yF, ix + iw * 0.42, ix + iw * 0.42 + 0.55, 0, 19, '#4a3a2a', INK, 1.5);
    winR(ctx, yF, ix + 0.16, ix + iw * 0.36, 8, 20);
    winR(ctx, yF, ix + iw * 0.62, xF - 0.16, 8, 20);
  }
  winL(ctx, ix, iy + id * 0.25, iy + id * 0.62, 10, 22);
  // roof details
  if (a.crenels) {
    for (let i = 0; i < 5; i++) {
      const cx = ix + 0.1 + i * ((iw - 0.3) / 4);
      wallR(ctx, yF + 0.002, cx, cx + 0.22, wallH, wallH + 8, shade(a.walls, 0.92), INK, 1.3);
    }
  }
  if (a.badge) {
    const p = P(ix + iw / 2, yF + 0.02, 33.5);
    ctx.beginPath(); ctx.arc(p.x, p.y, 4.2, 0, Math.PI * 2); ctx.fillStyle = '#ffd90f'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.3; ctx.stroke();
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

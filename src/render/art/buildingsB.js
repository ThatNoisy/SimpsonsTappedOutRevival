// Building artists, part B: school, industrial, reactor, control, farm, donut shop,
// theatre, lab, volcano lair, observatory, prison, brewery, stadium billboard.
import {
  P, INK, shade, poly, line, diamond, wallL, wallR, boxIso, gableBox,
  textR, winR, winL, dome, coolingTower,
} from './helpers.js';

function cylinder(ctx, cx, cy, r, h, col, z0 = 0, band = true) {
  const b = P(cx, cy, z0), t = P(cx, cy, z0 + h);
  ctx.beginPath();
  ctx.moveTo(b.x - r, b.y);
  ctx.lineTo(t.x - r, t.y);
  ctx.ellipse(t.x, t.y, r, r * 0.42, 0, Math.PI, 0, false);
  ctx.lineTo(b.x + r, b.y);
  ctx.ellipse(b.x, b.y, r, r * 0.42, 0, 0, Math.PI, false);
  ctx.closePath();
  const g = ctx.createLinearGradient(b.x - r, 0, b.x + r, 0);
  g.addColorStop(0, shade(col, 1.18)); g.addColorStop(0.5, col); g.addColorStop(1, shade(col, 0.72));
  ctx.fillStyle = g; ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(t.x, t.y, r, r * 0.42, 0, 0, Math.PI * 2);
  ctx.fillStyle = shade(col, 1.25); ctx.fill(); ctx.stroke();
  if (band) {
    ctx.beginPath(); ctx.ellipse(t.x, t.y - h * 0.35, r, r * 0.42, 0, 0.05, Math.PI - 0.05);
    ctx.strokeStyle = shade(col, 0.7); ctx.lineWidth = 1.2; ctx.stroke();
  }
}

export function artSchool(ctx, x, y, w, d, a) {
  diamond(ctx, x, y, w, d, '#8bcf55', '#4f8f2d', 2);
  const ix = x + 0.26, iy = y + 0.3, iw = w - 0.56, id = d - 0.7;
  const wallH = 36, xF = ix + iw, yF = iy + id;
  boxIso(ctx, ix, iy, iw, id, wallH, { left: shade(a.walls, 1.04), right: shade(a.walls, 0.82), top: a.roof });
  wallR(ctx, yF, ix + 0.05, xF - 0.05, 26, wallH, a.roof, INK, 1.5);
  textR(ctx, yF + 0.001, ix + iw / 2, 28.6, a.signText, { size: 8.6, color: '#fff3c4' });
  // windows + doors
  winR(ctx, yF, ix + 0.15, ix + 0.72, 8, 20);
  winR(ctx, yF, xF - 0.72, xF - 0.15, 8, 20);
  winL(ctx, ix, iy + id * 0.22, iy + id * 0.55, 9, 21);
  wallR(ctx, yF, ix + iw / 2 - 0.32, ix + iw / 2 + 0.32, 0, 20, '#5a3a22', INK, 1.5);
  diamond(ctx, ix + 0.3, yF, iw - 0.6, 0.26, '#e8e2d4', INK, 1.2);
  // central clock tower at the front
  const tw = 0.86, tx = ix + iw / 2 - tw / 2, ty = yF - 0.62, th = wallH + 24;
  boxIso(ctx, tx, ty, tw, tw, th, { left: shade('#f4ecd4', 1.03), right: shade('#f4ecd4', 0.82), top: '#8a3b2f' });
  const yT = ty + tw;
  wallR(ctx, yT, tx + 0.22, tx + tw - 0.22, th - 22, th - 6, '#fff8e0', INK, 2);
  const c = P(tx + tw / 2, yT + 0.01, th - 14);
  ctx.beginPath(); ctx.arc(c.x, c.y, 6.2, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.5; ctx.stroke();
  line(ctx, c.x, c.y, c.x + 3.4, c.y - 1.6, INK, 1.4);
  line(ctx, c.x, c.y, c.x, c.y + 3.4, INK, 1.4);
  const tip = P(tx + tw / 2, ty + tw / 2, th + 18);
  poly(ctx, [P(tx, yT, th), P(tx + tw, yT, th), tip], shade(a.roof, 0.85), INK, 1.6);
  poly(ctx, [P(tx + tw, ty, th), P(tx + tw, yT, th), tip], shade(a.roof, 0.65), INK, 1.6);
}

export function artIndustrial(ctx, x, y, w, d, a, time) {
  diamond(ctx, x, y, w, d, '#b9b3a6', '#7a756a', 2);
  const ix = x + 0.3, iy = y + 0.32, iw = w - 0.6;
  boxIso(ctx, ix, iy, iw, d * 0.42, 20, { left: shade(a.walls, 1.03), right: shade(a.walls, 0.8), top: a.accent });
  for (let i = 0; i < 3; i++) winR(ctx, iy + d * 0.42, ix + 0.25 + i * (iw - 0.5) / 3, ix + 0.25 + i * (iw - 0.5) / 3 + 0.42, 7, 15, '#ffe28a');
  coolingTower(ctx, x + w * 0.32, y + d * 0.46, 15, 11, 56, a, time);
  coolingTower(ctx, x + w * 0.74, y + d * 0.7, 12.5, 9, 44, a, time + 0.6);
  // glowing vent
  const p = P(x + w * 0.5, y + d * 0.9, 3);
  ctx.beginPath(); ctx.ellipse(p.x, p.y, 12, 5, 0, 0, Math.PI * 2);
  ctx.fillStyle = `rgba(155,232,107,${0.45 + 0.2 * Math.sin(time * 3)})`; ctx.fill();
}

export function artReactor(ctx, x, y, w, d, a, time) {
  diamond(ctx, x, y, w, d, '#b9b3a6', '#7a756a', 2);
  const ix = x + 0.3, iy = y + 0.3, iw = w - 0.6, id = d - 0.6;
  boxIso(ctx, ix, iy, iw, id, 26, { left: '#c4beb1', right: '#9a9487', top: '#8f897c' });
  for (let i = 0; i < 2; i++) winR(ctx, iy + id, ix + 0.22 + i * (iw - 0.5), ix + 0.22 + i * (iw - 0.5) + 0.6, 8, 20, '#d7ffcf');
  const c = P(ix + iw * 0.5, iy + id * 0.45, 26);
  const r = 25;
  const pulse = 0.5 + 0.2 * Math.sin(time * 2.4);
  ctx.beginPath(); ctx.arc(c.x, c.y - 10, r * 1.5, 0, Math.PI * 2);
  ctx.fillStyle = `rgba(125,255,92,${0.22 * pulse})`; ctx.fill();
  const g = ctx.createRadialGradient(c.x - 6, c.y - 20, 3, c.x, c.y, r);
  g.addColorStop(0, '#f0ffe6'); g.addColorStop(0.55, a.glow); g.addColorStop(1, '#2f8f3a');
  ctx.beginPath(); ctx.arc(c.x, c.y, r, Math.PI, 0, false); ctx.closePath();
  ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.7; ctx.stroke();
  line(ctx, c.x - r, c.y, c.x + r, c.y, INK, 1.7);
  // pipes
  line(ctx, c.x + r + 2, c.y + 2, c.x + r + 14, c.y + 8, '#6b665c', 3);
  line(ctx, c.x - r - 2, c.y + 2, c.x - r - 14, c.y + 8, '#6b665c', 3);
}

export function artControl(ctx, x, y, w, d, a, time) {
  diamond(ctx, x, y, w, d, '#cfc9b8', '#8d8776', 2);
  const ix = x + 0.28, iy = y + 0.28, iw = w - 0.56, id = d - 0.62;
  const wallH = 42, xF = ix + iw, yF = iy + id;
  boxIso(ctx, ix, iy, iw, id, wallH, { left: shade(a.walls, 1.04), right: shade(a.walls, 0.8), top: '#8f897c' });
  // hazard stripe
  const sw = 0.22;
  for (let i = 0; i < 12; i++) wallR(ctx, yF, ix + i * sw, ix + (i + 1) * sw, 0, 5, i % 2 ? '#20232a' : a.accent, null);
  // big control-room windows
  wallR(ctx, yF, ix + 0.14, xF - 0.14, 15, 27, '#8fe3c4', INK, 1.6);
  for (let i = 1; i < 4; i++) { const mx = ix + 0.14 + (iw - 0.28) * i / 4; wallR(ctx, yF, mx - 0.025, mx + 0.025, 15, 27, '#3a4a44'); }
  wallR(ctx, yF, ix + iw / 2 - 0.28, ix + iw / 2 + 0.28, 0, 12, '#4a3a2a', INK, 1.4);
  wallR(ctx, yF, ix + 0.06, xF - 0.06, 29, 40, '#3a6ea5', INK, 1.5);
  textR(ctx, yF + 0.001, ix + iw / 2, 31.6, a.signText, { size: 8.4, color: '#ffffff' });
  // antenna mast
  const p = P(ix + iw * 0.78, iy + id * 0.4, wallH);
  line(ctx, p.x, p.y, p.x, p.y - 30, '#6b7280', 2.4);
  line(ctx, p.x - 7, p.y - 22, p.x + 7, p.y - 22, '#6b7280', 1.8);
  ctx.beginPath(); ctx.arc(p.x, p.y - 31, 3, 0, Math.PI * 2);
  ctx.fillStyle = Math.sin(time * 4) > 0 ? '#ff5252' : '#7a1f1f'; ctx.fill();
  boxIso(ctx, ix + iw * 0.12, iy + id * 0.25, 0.5, 0.42, 8, { left: '#d6d0c2', right: '#aba596', top: '#e6e1d5' }, { z: wallH });
}

export function artFarm(ctx, x, y, w, d, a) {
  diamond(ctx, x, y, w, d, '#8a6a44', '#5a4428', 2);
  // crop rows
  for (let r = 0; r < 4; r++) {
    for (let i = 0; i < 5; i++) {
      const px = x + 0.3 + i * 0.5, py = y + d - 0.34 - r * 0.34;
      const p = P(px, py, 4);
      ctx.beginPath(); ctx.arc(p.x, p.y, 2.6, 0, Math.PI * 2); ctx.fillStyle = (r + i) % 2 ? '#5fae3e' : '#7cc24a'; ctx.fill();
      ctx.strokeStyle = '#2f6b23'; ctx.lineWidth = 0.8; ctx.stroke();
    }
  }
  // barn
  const ix = x + 0.26, iy = y + 0.24, bw = 1.75, bd = 1.5, wallH = 26;
  const roofH = Math.max(18, (bd / 2) * 16 + 2);
  const xF = ix + bw, yF = iy + bd;
  gableBox(ctx, ix, iy, bw, bd, wallH, roofH, { left: shade(a.walls, 1.05), right: shade(a.walls, 0.8), top: a.walls }, a.roof, shade(a.walls, 0.72));
  // white barn trim
  line(ctx, P(xF, iy + 0.1, 6).x, P(xF, iy + 0.1, 6).y, P(xF, yF - 0.15, wallH - 4).x, P(xF, yF - 0.15, wallH - 4).y, '#fff', 1.8);
  line(ctx, P(xF, yF - 0.15, 6).x, P(xF, yF - 0.15, 6).y, P(xF, iy + 0.1, wallH - 4).x, P(xF, iy + 0.1, wallH - 4).y, '#fff', 1.8);
  wallR(ctx, yF, ix + bw * 0.3, ix + bw * 0.72, 0, 18, '#5a1f18', '#fff', 2);
  // silo
  cylinder(ctx, x + w - 0.55, y + 0.62, 11, 40, a.silo || '#cfd6da', 0);
  dome(ctx, P(x + w - 0.55, y + 0.62, 40).x, P(x + w - 0.55, y + 0.62, 40).y, 11, shade(a.silo || '#cfd6da', 0.8), INK, 1.6);
}

export function artDonut(ctx, x, y, w, d, a, time) {
  diamond(ctx, x, y, w, d, '#f3dfe6', '#b58a98', 2);
  const ix = x + 0.3, iy = y + 0.28, iw = w - 0.6, id = d - 0.7;
  const wallH = 28, xF = ix + iw, yF = iy + id;
  boxIso(ctx, ix, iy, iw, id, wallH, { left: shade(a.walls, 1.04), right: shade(a.walls, 0.8), top: '#fff4f7' });
  wallR(ctx, yF, ix + 0.12, xF - 0.14, 4, 17, '#cfeeff', '#ffffff', 2.4);
  const n = 7, sw = (iw - 0.08) / n;
  for (let i = 0; i < n; i++) wallR(ctx, yF + 0.001, ix + 0.04 + i * sw, ix + 0.04 + (i + 1) * sw, 17, 24, i % 2 ? '#ffffff' : a.awning, INK, 1.1);
  wallR(ctx, yF, ix + 0.06, xF - 0.06, 24, 34, '#fff', INK, 1.6);
  textR(ctx, yF + 0.001, ix + iw / 2, 26.4, a.signText, { size: 8.6, color: '#d6336c' });
  wallR(ctx, yF, xF - 0.62, xF - 0.18, 0, 18, '#5a3a4a', INK, 1.4);
  // giant donut on a pole
  const bob = Math.sin(time * 2) * 1.6;
  const p0 = P(ix + iw * 0.45, iy + id * 0.42, wallH);
  const pc = P(ix + iw * 0.45, iy + id * 0.42, wallH + 44 + bob);
  line(ctx, p0.x, p0.y, pc.x, pc.y + 12, '#8a8f96', 4);
  ctx.beginPath(); ctx.ellipse(pc.x, pc.y, 26, 20, 0, 0, Math.PI * 2); ctx.fillStyle = '#f6b26b'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(pc.x, pc.y - 2, 23, 16, 0, 0, Math.PI * 2); ctx.fillStyle = '#ff8fb3'; ctx.fill();
  ctx.beginPath(); ctx.ellipse(pc.x, pc.y - 1, 8.5, 6, 0, 0, Math.PI * 2); ctx.fillStyle = '#7a4a2a'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.stroke();
  const cols = ['#fff', '#ffd90f', '#7bd3ff', '#7bd36b', '#fff'];
  for (let i = 0; i < 9; i++) {
    const ang = i * 0.7 + 0.3;
    const sx = pc.x + Math.cos(ang) * (14 + (i % 3) * 2), sy = pc.y - 1 + Math.sin(ang) * (9 + (i % 2));
    line(ctx, sx - 2, sy - 1, sx + 2, sy + 1, cols[i % cols.length], 1.8);
  }
}

export function artTheatre(ctx, x, y, w, d, a, time) {
  diamond(ctx, x, y, w, d, '#d9c8b0', '#9a8a70', 2);
  const ix = x + 0.28, iy = y + 0.3, iw = w - 0.56, id = d - 0.7;
  const wallH = 40, xF = ix + iw, yF = iy + id;
  boxIso(ctx, ix, iy, iw, id, wallH, { left: shade(a.walls, 1.04), right: shade(a.walls, 0.8), top: '#6b4a36' });
  for (let i = 0; i < 5; i++) {
    const cx = ix + 0.12 + i * ((iw - 0.36) / 4);
    wallR(ctx, yF + 0.002, cx, cx + 0.14, 0, wallH, shade(a.walls, 0.92), INK, 1.2);
  }
  // marquee
  wallR(ctx, yF + 0.004, ix + 0.08, xF - 0.08, 24, 36, '#fff3b0', INK, 1.8);
  textR(ctx, yF + 0.005, ix + iw / 2, 27.2, a.signText, { size: 11, color: '#8a1c1c', stroke: null });
  for (let i = 0; i < 6; i++) {
    const p = P(ix + 0.2 + i * ((iw - 0.34) / 5), yF + 0.006, 34.6);
    ctx.beginPath(); ctx.arc(p.x, p.y, 1.9, 0, Math.PI * 2);
    ctx.fillStyle = (Math.floor(time * 3) + i) % 2 ? '#fff' : '#ffd90f'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 0.9; ctx.stroke();
  }
  wallR(ctx, yF, ix + iw * 0.36, ix + iw * 0.64, 0, 20, '#3a2a22', INK, 1.6);
  wallR(ctx, yF + 0.003, ix + iw * 0.38, ix + iw * 0.62, 0, 6, a.accent, INK, 1.2);
  // sunburst top
  const p = P(ix + iw / 2, yF + 0.003, wallH);
  for (let i = -2; i <= 2; i++) line(ctx, p.x, p.y - 2, p.x + i * 14, p.y - 12, a.accent, 2);
}

export function artLab(ctx, x, y, w, d, a, time) {
  diamond(ctx, x, y, w, d, '#cfd6de', '#8d96a0', 2);
  const ix = x + 0.3, iy = y + 0.34, iw = w - 0.62, id = d - 0.9;
  const wallH = 48, xF = ix + iw, yF = iy + id;
  boxIso(ctx, ix + iw * 0.42, iy, iw * 0.58, id, wallH, { left: shade(a.walls, 1.03), right: shade(a.walls, 0.8), top: '#9aa6b4' });
  boxIso(ctx, ix, iy + id * 0.22, iw * 0.46, id * 0.78, 26, { left: shade(a.walls, 0.98), right: shade(a.walls, 0.76), top: a.accent });
  for (let r = 0; r < 3; r++) for (let i = 0; i < 2; i++) winR(ctx, yF, ix + iw * 0.5 + i * 0.55, ix + iw * 0.5 + i * 0.55 + 0.36, 10 + r * 12, 20 + r * 12, r === 1 ? '#8ff5ea' : '#bfe6ff');
  wallR(ctx, yF + 0.001, ix + 0.06, ix + iw * 0.4, 14, 26, a.accent, INK, 1.6);
  textR(ctx, yF + 0.002, ix + 0.06 + iw * 0.17, 17.4, a.signText, { size: 6.4, color: '#083b36', stroke: null });
  // brain-dome + antenna
  const c = P(ix + iw * 0.62, iy + id * 0.4, wallH);
  dome(ctx, c.x, c.y, 14, '#e7eef7', INK, 1.6);
  line(ctx, c.x, c.y - 14, c.x, c.y - 28, '#6b7280', 2);
  ctx.beginPath(); ctx.arc(c.x, c.y - 30, 3.4, 0, Math.PI * 2);
  ctx.fillStyle = Math.sin(time * 5) > 0 ? '#4fd1c5' : '#1f6b64'; ctx.fill();
  // lightning flicker
  if (Math.sin(time * 1.7) > 0.85) {
    ctx.beginPath(); ctx.moveTo(c.x - 14, c.y - 8); ctx.lineTo(c.x - 26, c.y - 18); ctx.lineTo(c.x - 22, c.y - 20); ctx.lineTo(c.x - 34, c.y - 30);
    ctx.strokeStyle = '#fff36b'; ctx.lineWidth = 2.2; ctx.stroke();
  }
}

export function artLair(ctx, x, y, w, d, a, time) {
  diamond(ctx, x, y, w, d, '#6b5a4a', '#3a2f26', 2);
  const c = P(x + w * 0.5, y + d * 0.52, 0);
  const rx = w * 15 + 8, ryy = d * 7 + 6;
  const peakX = c.x - 2, peakY = c.y - 70;
  ctx.beginPath();
  ctx.moveTo(c.x - rx, c.y);
  ctx.bezierCurveTo(c.x - rx + 8, c.y - 34, peakX - 12, peakY + 12, peakX, peakY);
  ctx.lineTo(peakX + 16, peakY + 3);
  ctx.bezierCurveTo(peakX + 26, peakY + 24, c.x + rx - 10, c.y - 22, c.x + rx, c.y);
  ctx.ellipse(c.x, c.y, rx, ryy, 0, 0, Math.PI, false);
  ctx.closePath();
  const g = ctx.createLinearGradient(c.x - rx, 0, c.x + rx, 0);
  g.addColorStop(0, '#8a7562'); g.addColorStop(0.5, a.rock); g.addColorStop(1, '#3f3229');
  ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.8; ctx.stroke();
  // lava crater
  ctx.beginPath(); ctx.ellipse(peakX + 8, peakY + 1, 11, 4.6, 0, 0, Math.PI * 2);
  ctx.fillStyle = a.lava; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.3; ctx.stroke();
  // lava streams
  ctx.strokeStyle = a.lava; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(peakX + 10, peakY + 5); ctx.quadraticCurveTo(peakX + 24, peakY + 26, c.x + 12, c.y - 8); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(peakX + 2, peakY + 5); ctx.quadraticCurveTo(peakX - 10, peakY + 30, c.x - 18, c.y - 6); ctx.stroke();
  // secret door
  ctx.beginPath();
  const dx = c.x + 2, dy = c.y + 2;
  ctx.moveTo(dx - 11, dy); ctx.lineTo(dx - 11, dy - 14); ctx.quadraticCurveTo(dx, dy - 26, dx + 11, dy - 14); ctx.lineTo(dx + 11, dy); ctx.closePath();
  ctx.fillStyle = '#2f2320'; ctx.fill(); ctx.strokeStyle = a.lava; ctx.lineWidth = 2; ctx.stroke();
  for (let i = 0; i < 3; i++) { const p = P(x + w * 0.35 + i * 0.5, y + d * 0.86, 2); ctx.beginPath(); ctx.arc(p.x, p.y, 2, 0, Math.PI * 2); ctx.fillStyle = '#ffb300'; ctx.fill(); }
  // smoke
  for (let i = 0; i < 3; i++) {
    const ph = (time * 0.3 + i * 0.33) % 1;
    ctx.beginPath(); ctx.arc(peakX + 8 + Math.sin(time + i * 2) * (5 + ph * 10), peakY - 6 - ph * 42, 6 + ph * 12, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(120,110,105,${0.4 * (1 - ph)})`; ctx.fill();
  }
}

export function artObservatory(ctx, x, y, w, d, a) {
  diamond(ctx, x, y, w, d, '#8bcf55', '#4f8f2d', 2);
  const ix = x + 0.3, iy = y + 0.36, iw = w - 0.6, id = d - 0.76;
  const wallH = 32, xF = ix + iw, yF = iy + id;
  boxIso(ctx, ix, iy, iw, id, wallH, { left: shade(a.walls, 1.03), right: shade(a.walls, 0.82), top: '#b9b3a6' });
  wallR(ctx, yF, ix + 0.06, xF - 0.06, 24, 32, '#3a4f6b', INK, 1.5);
  textR(ctx, yF + 0.001, ix + iw / 2, 26, a.signText, { size: 7.4, color: '#fff' });
  wallR(ctx, yF, ix + iw / 2 - 0.28, ix + iw / 2 + 0.28, 0, 18, '#3a2f26', INK, 1.5);
  winR(ctx, yF, ix + 0.14, ix + iw * 0.4, 7, 18);
  winR(ctx, yF, xF - iw * 0.4, xF - 0.14, 7, 18);
  // dome
  const c = P(ix + iw * 0.5, iy + id * 0.44, wallH);
  const r = 23;
  const g = ctx.createLinearGradient(c.x - r, c.y - r, c.x + r, c.y);
  g.addColorStop(0, '#f2f6fb'); g.addColorStop(0.5, a.dome); g.addColorStop(1, '#6f7d90');
  ctx.beginPath(); ctx.arc(c.x, c.y, r, Math.PI, 0, false); ctx.closePath();
  ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.7; ctx.stroke();
  // slit + telescope
  ctx.beginPath(); ctx.moveTo(c.x + 4, c.y - r + 2); ctx.lineTo(c.x + 17, c.y - 9); ctx.lineTo(c.x + 23, c.y - 4); ctx.lineTo(c.x + 12, c.y - r + 8); ctx.closePath();
  ctx.fillStyle = '#2f3a4a'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.3; ctx.stroke();
  line(ctx, c.x + 8, c.y - 10, c.x + 26, c.y - 30, '#4a5568', 5);
  line(ctx, c.x + 8, c.y - 10, c.x + 26, c.y - 30, '#8a94a6', 1.6);
}

export function artPrison(ctx, x, y, w, d, a) {
  diamond(ctx, x, y, w, d, '#b9b3a6', '#7a756a', 2);
  const ix = x + 0.28, iy = y + 0.36, iw = w - 0.56, id = d - 0.8;
  const wallH = 40, xF = ix + iw, yF = iy + id;
  boxIso(ctx, ix, iy, iw, id, wallH, { left: shade(a.walls, 1.04), right: shade(a.walls, 0.8), top: a.roof });
  // barred windows
  for (let i = 0; i < 4; i++) {
    const x0 = ix + 0.2 + i * ((iw - 0.5) / 4);
    wallR(ctx, yF, x0, x0 + 0.34, 14, 28, '#2f2a26', INK, 1.4);
    for (let b = 1; b < 3; b++) wallR(ctx, yF + 0.001, x0 + b * 0.11 - 0.012, x0 + b * 0.11 + 0.012, 14, 28, '#cfc9b8');
    const p1 = P(x0, yF, 21), p2 = P(x0 + 0.34, yF, 21); line(ctx, p1.x, p1.y, p2.x, p2.y, '#cfc9b8', 1.6);
  }
  wallR(ctx, yF, ix + iw / 2 - 0.32, ix + iw / 2 + 0.32, 0, 20, '#3f3a34', INK, 1.8);
  for (let b = 1; b < 4; b++) wallR(ctx, yF + 0.001, ix + iw / 2 - 0.32 + b * 0.16 - 0.015, ix + iw / 2 - 0.32 + b * 0.16 + 0.015, 0, 20, '#9c968a');
  // barbed wire
  const p1 = P(ix, yF, wallH + 4), p2 = P(xF, yF, wallH + 4);
  line(ctx, p1.x, p1.y, p2.x, p2.y, '#6b665c', 1.6);
  // guard tower at the left corner
  const tx = x + 0.08, ty = y + 0.5, tw = 0.7, th = wallH + 22;
  boxIso(ctx, tx, ty, tw, tw, th, { left: shade(a.walls, 1.08), right: shade(a.walls, 0.86), top: '#6b665c' });
  winR(ctx, ty + tw, tx + 0.14, tx + tw - 0.14, th - 18, th - 6, '#ffe28a');
  poly(ctx, [P(tx - 0.1, ty + tw + 0.1, th), P(tx + tw + 0.1, ty + tw + 0.1, th), P(tx + tw / 2, ty + tw / 2, th + 14)], a.roof, INK, 1.6);
}

export function artBrewery(ctx, x, y, w, d, a, time) {
  diamond(ctx, x, y, w, d, '#cfc9b8', '#8d8776', 2);
  const ix = x + 0.3, iy = y + 0.34, iw = w - 0.6, id = d - 0.72;
  const wallH = 40, xF = ix + iw, yF = iy + id;
  boxIso(ctx, ix, iy, iw, id, wallH, { left: shade(a.walls, 1.04), right: shade(a.walls, 0.8), top: '#8f897c' });
  wallR(ctx, yF, ix + 0.08, xF - 0.08, 26, 42, a.sign, INK, 1.8);
  textR(ctx, yF + 0.001, ix + iw / 2, 29.4, a.signText, { size: 12.5, color: '#ffffff' });
  winR(ctx, yF, ix + 0.16, ix + iw * 0.38, 6, 20, '#ffe9a8');
  wallR(ctx, yF, ix + iw * 0.46, ix + iw * 0.72, 0, 18, '#4a3a2a', INK, 1.5);
  winR(ctx, yF, ix + iw * 0.78, xF - 0.16, 6, 20, '#ffe9a8');
  for (let i = 0; i < 2; i++) {
    const cx = i === 0 ? ix + iw * 0.28 : ix + iw * 0.72;
    cylinder(ctx, cx, iy + id * 0.36, 12, 30, '#b8c0c8', wallH, true);
    const p = P(cx, iy + id * 0.36, wallH + 30);
    ctx.beginPath(); ctx.arc(p.x, p.y - 2, 3.2, 0, Math.PI * 2); ctx.fillStyle = (Math.sin(time * 2 + i * 2) > 0) ? '#ffd90f' : '#8a7a2a'; ctx.fill();
  }
}

export function artBillboardBuilding(ctx, x, y, w, d, a) {
  diamond(ctx, x, y, w, d, '#c9d6c0', '#6f8a5f', 2);
  const ix = x + 0.3, iy = y + 0.3, iw = w - 0.6, id = d - 0.66;
  const wallH = 22, xF = ix + iw, yF = iy + id;
  boxIso(ctx, ix, iy, iw, id, wallH, { left: shade(a.walls, 1.04), right: shade(a.walls, 0.8), top: a.roof });
  // rail and crowd dots
  for (let i = 0; i < 6; i++) {
    const p = P(ix + 0.25 + i * (iw - 0.5) / 5, yF - 0.1, wallH + 3);
    ctx.beginPath(); ctx.arc(p.x, p.y, 2.4, 0, Math.PI * 2); ctx.fillStyle = i % 2 ? '#ffd90f' : '#ffffff'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 0.9; ctx.stroke();
  }
  winR(ctx, yF, ix + 0.2, ix + iw * 0.4, 5, 15, '#ffe9a8');
  wallR(ctx, yF, ix + iw * 0.52, ix + iw * 0.78, 0, 15, '#3a2f26', INK, 1.5);
  // billboard
  const bz0 = wallH + 14, bz1 = wallH + 40;
  for (let i = 0; i < 2; i++) {
    const p0 = P(ix + 0.45 + i * (iw - 0.9), yF - 0.2, wallH), p1 = P(ix + 0.45 + i * (iw - 0.9), yF - 0.2, bz0);
    line(ctx, p0.x, p0.y, p1.x, p1.y, '#6b5b4a', 3);
  }
  wallR(ctx, yF - 0.2, ix + 0.08, xF - 0.08, bz0, bz1, a.sign, INK, 2);
  const avail = iw * 35.8 - 12;
  const size = Math.min(10.5, avail / (a.signText.length * 0.62));
  textR(ctx, yF - 0.19, ix + iw / 2, bz0 + 6.5, a.signText, { size, color: '#20232a', stroke: null });
  textR(ctx, yF - 0.19, ix + iw / 2, bz0 + 2.2, 'PLACE YOUR BETS', { size: 5.4, color: '#7a1c1c', stroke: null });
}

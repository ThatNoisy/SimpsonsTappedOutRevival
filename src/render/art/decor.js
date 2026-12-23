// Decoration + road tile artwork. mask bits: 1 = north (y-1), 2 = east (x+1), 4 = south (x+1), 8 = west (x-1).
import { P, INK, shade, poly, line, diamond, boxIso, textR } from './helpers.js';

function roadTile(ctx, x, y, mask) {
  diamond(ctx, x, y, 1, 1, '#5b6068', '#41454b', 1.5);
  ctx.fillStyle = '#f0d98a';
  const w = 0.07, c0 = 0.5 - w / 2, c1 = 0.5 + w / 2;
  if (mask & 1) diamond(ctx, x + c0, y, w, 0.5, '#f0d98a');
  if (mask & 4) diamond(ctx, x + c0, y + 0.5, w, 0.5, '#f0d98a');
  if (mask & 8) diamond(ctx, x, y + c0, 0.5, w, '#f0d98a');
  if (mask & 2) diamond(ctx, x + 0.5, y + c0, 0.5, w, '#f0d98a');
  if (!mask) { const c = P(x + 0.5, y + 0.5, 0.6); ctx.beginPath(); ctx.ellipse(c.x, c.y, 7, 3, 0, 0, Math.PI * 2); ctx.fillStyle = 'rgba(240,217,138,.8)'; ctx.fill(); }
  // curb highlight on the south edges
  const a = P(x + 1, y + 1, 0.6), b = P(x, y + 1, 0.6), d = P(x + 1, y, 0.6);
  line(ctx, b.x, b.y, a.x, a.y, 'rgba(255,255,255,.16)', 2.4);
  line(ctx, a.x, a.y, d.x, d.y, 'rgba(0,0,0,.2)', 2.4);
}

function pavementTile(ctx, x, y) {
  diamond(ctx, x, y, 1, 1, '#dcd6c8', '#a8a293', 1.4);
  const a = P(x + 0.5, y, 0.5), b = P(x + 0.5, y + 1, 0.5);
  line(ctx, a.x, a.y, b.x, b.y, 'rgba(0,0,0,.08)', 1.2);
  const c = P(x, y + 0.5, 0.5), d = P(x + 1, y + 0.5, 0.5);
  line(ctx, c.x, c.y, d.x, d.y, 'rgba(0,0,0,.08)', 1.2);
}

export function drawDecorArt(ctx, x, y, a, time = 0, mask = 0) {
  const cx = x + 0.5, cy = y + 0.5;
  const c = P(cx, cy, 0);
  const sway = Math.sin(time * 1.3 + x * 0.7 + y * 0.4) * 1.6;
  switch (a.kind) {
    case 'road': roadTile(ctx, x, y, mask); break;
    case 'pavement': pavementTile(ctx, x, y); break;
    case 'tree_round': {
      const s = a.size || 1;
      const col = a.colors || ['#4e9a3a', '#63b54a', '#3f8230'];
      ctx.beginPath(); ctx.ellipse(c.x, c.y, 13 * s, 5.5 * s, 0, 0, Math.PI * 2); ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.fill();
      poly(ctx, [{ x: c.x - 3.2 * s, y: c.y }, { x: c.x - 2.4 * s, y: c.y - 14 * s }, { x: c.x + 2.4 * s, y: c.y - 14 * s }, { x: c.x + 3.2 * s, y: c.y }], '#8a5a32', INK, 1.4);
      const circles = [[0, -26 * s, 15 * s, col[0]], [-11 * s, -18 * s, 10.5 * s, col[2]], [11 * s, -18 * s, 10.5 * s, col[2]], [-4 * s, -33 * s, 9 * s, col[1]], [6 * s, -30 * s, 8 * s, col[1]]];
      for (const [ox, oy, r, f] of circles) {
        ctx.beginPath(); ctx.arc(c.x + ox + sway * (r / 18), c.y + oy, r, 0, Math.PI * 2);
        ctx.fillStyle = f; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.5; ctx.stroke();
      }
      ctx.beginPath(); ctx.arc(c.x - 3 + sway, c.y - 35 * s, 3.4 * s, 0, Math.PI * 2); ctx.fillStyle = 'rgba(255,255,255,.22)'; ctx.fill();
      break;
    }
    case 'tree_pine': {
      const col = a.colors || ['#2f7d4a', '#3f9a5c', '#25633a'];
      ctx.beginPath(); ctx.ellipse(c.x, c.y, 11, 4.5, 0, 0, Math.PI * 2); ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.fill();
      poly(ctx, [{ x: c.x - 2.6, y: c.y }, { x: c.x - 2, y: c.y - 10 }, { x: c.x + 2, y: c.y - 10 }, { x: c.x + 2.6, y: c.y }], '#6b4a2b', INK, 1.3);
      const tiers = [[-10, 22, 22], [-26, 18, 20], [-42, 13, 18]];
      tiers.forEach(([oy, half, h], i) => {
        const dx = sway * (0.4 + i * 0.3);
        poly(ctx, [{ x: c.x + dx, y: c.y + oy - h }, { x: c.x + half, y: c.y + oy }, { x: c.x - half, y: c.y + oy }], col[i === 1 ? 0 : i === 0 ? 2 : 1], INK, 1.5);
      });
      break;
    }
    case 'bush': {
      for (const [ox, oy, r, f] of [[0, -9, 10, '#4e9a3a'], [-9, -6, 7.5, '#3f8230'], [9, -6, 7.5, '#3f8230'], [-2, -13, 6.5, '#63b54a']]) {
        ctx.beginPath(); ctx.arc(c.x + ox, c.y + oy, r, 0, Math.PI * 2); ctx.fillStyle = f; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.4; ctx.stroke();
      }
      break;
    }
    case 'flowers': {
      ctx.beginPath(); ctx.ellipse(c.x, c.y - 2, 15, 7, 0, 0, Math.PI * 2); ctx.fillStyle = '#5fae3e'; ctx.fill(); ctx.strokeStyle = '#2f6b23'; ctx.lineWidth = 1.2; ctx.stroke();
      const cols = ['#ff6b8a', '#ffd90f', '#ff9f45', '#c084fc', '#ffffff', '#ff6b8a', '#7bd3ff'];
      for (let i = 0; i < 7; i++) {
        const p = P(cx - 0.3 + (i * 0.11) + (i % 2 ? 0.03 : -0.02), cy - 0.08 + (i % 3) * 0.09, 5);
        ctx.beginPath(); ctx.arc(p.x, p.y, 2.6, 0, Math.PI * 2); ctx.fillStyle = cols[i]; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 0.9; ctx.stroke();
      }
      break;
    }
    case 'hedge':
      boxIso(ctx, x + 0.12, y + 0.12, 0.76, 0.76, 15, { left: '#5fae3e', right: '#3f8230', top: '#7cc24a' });
      break;
    case 'fence': {
      const p1 = P(x + 0.14, y + 0.86, 0), p2 = P(x + 0.86, y + 0.86, 0);
      line(ctx, p1.x, p1.y - 7, p2.x, p2.y - 7, '#ffffff', 3.4); line(ctx, p1.x, p1.y - 7, p2.x, p2.y - 7, INK, 1);
      line(ctx, p1.x, p1.y - 12, p2.x, p2.y - 12, '#ffffff', 3.4); line(ctx, p1.x, p1.y - 12, p2.x, p2.y - 12, INK, 1);
      for (const f of [0.14, 0.5, 0.86]) {
        const p = P(x + f, y + 0.86, 0);
        poly(ctx, [{ x: p.x, y: p.y - 17 }, { x: p.x + 3, y: p.y - 19 }, { x: p.x + 3, y: p.y }, { x: p.x - 3, y: p.y }], '#ffffff', INK, 1.3);
      }
      break;
    }
    case 'bench': {
      boxIso(ctx, x + 0.2, y + 0.5, 0.6, 0.26, 9, { left: '#a8703c', right: '#7d5229', top: '#c48a4e' });
      const p1 = P(x + 0.2, y + 0.52, 9), p2 = P(x + 0.8, y + 0.52, 9);
      line(ctx, p1.x, p1.y, p2.x, p2.y, '#7d5229', 3);
      line(ctx, p1.x, p1.y - 9, p2.x, p2.y - 9, '#7d5229', 3.6);
      line(ctx, p1.x, p1.y - 9, p2.x, p2.y - 9, INK, 0.9);
      break;
    }
    case 'lamp': {
      line(ctx, c.x, c.y, c.x, c.y - 36, '#3a4048', 3.2);
      line(ctx, c.x, c.y, c.x, c.y - 36, '#5b636d', 1.4);
      ctx.beginPath(); ctx.ellipse(c.x, c.y, 6, 2.6, 0, 0, Math.PI * 2); ctx.fillStyle = '#3a4048'; ctx.fill();
      const glow = ctx.createRadialGradient(c.x, c.y - 42, 1, c.x, c.y - 42, 16);
      glow.addColorStop(0, 'rgba(255,238,150,.55)'); glow.addColorStop(1, 'rgba(255,238,150,0)');
      ctx.beginPath(); ctx.arc(c.x, c.y - 42, 16, 0, Math.PI * 2); ctx.fillStyle = glow; ctx.fill();
      ctx.beginPath(); ctx.arc(c.x, c.y - 42, 5.4, 0, Math.PI * 2); ctx.fillStyle = '#fff3b0'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.5; ctx.stroke();
      break;
    }
    case 'fountain': {
      ctx.beginPath(); ctx.ellipse(c.x, c.y - 2, 25, 11.5, 0, 0, Math.PI * 2); ctx.fillStyle = '#cfc9bc'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.8; ctx.stroke();
      ctx.beginPath(); ctx.ellipse(c.x, c.y - 4, 19, 8.2, 0, 0, Math.PI * 2); ctx.fillStyle = '#7fd0f5'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.3; ctx.stroke();
      poly(ctx, [{ x: c.x - 4, y: c.y - 4 }, { x: c.x - 3, y: c.y - 26 }, { x: c.x + 3, y: c.y - 26 }, { x: c.x + 4, y: c.y - 4 }], '#b9b3a6', INK, 1.4);
      ctx.beginPath(); ctx.ellipse(c.x, c.y - 27, 10, 4.2, 0, 0, Math.PI * 2); ctx.fillStyle = '#dcd6c8'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.4; ctx.stroke();
      for (let i = 0; i < 6; i++) {
        const ph = (time * 0.9 + i / 6) % 1;
        const ang = (i / 6) * Math.PI * 2;
        const dx = Math.cos(ang) * (4 + ph * 16), dy = -Math.sin(ph * Math.PI) * 14 + ph * 16;
        ctx.beginPath(); ctx.arc(c.x + dx, c.y - 28 + dy, 2.2, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,${0.9 - ph * 0.7})`; ctx.fill();
      }
      break;
    }
    case 'statue': {
      boxIso(ctx, x + 0.28, y + 0.32, 0.44, 0.4, 12, { left: '#cfc9bc', right: '#a39d90', top: '#e2dccf' });
      const b = P(cx, cy - 0.06, 12);
      poly(ctx, [{ x: b.x - 5, y: b.y }, { x: b.x - 4, y: b.y - 24 }, { x: b.x + 4, y: b.y - 24 }, { x: b.x + 5, y: b.y }], '#7fa392', INK, 1.5);
      ctx.beginPath(); ctx.arc(b.x, b.y - 30, 5.4, 0, Math.PI * 2); ctx.fillStyle = '#7fa392'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.5; ctx.stroke();
      line(ctx, b.x + 4, b.y - 20, b.x + 13, b.y - 32, '#7fa392', 3.4);
      line(ctx, b.x + 4, b.y - 20, b.x + 13, b.y - 32, INK, 1);
      break;
    }
    case 'gold_statue': {
      boxIso(ctx, x + 0.3, y + 0.34, 0.4, 0.38, 13, { left: '#e2dccf', right: '#a39d90', top: '#fff8e6' });
      const b = P(cx, cy - 0.06, 13);
      ctx.beginPath(); ctx.ellipse(b.x, b.y - 26, 14, 10, 0, 0, Math.PI * 2);
      ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.stroke();
      ctx.beginPath(); ctx.ellipse(b.x, b.y - 26, 14, 10, 0, 0, Math.PI * 2);
      ctx.strokeStyle = '#ffcf33'; ctx.lineWidth = 6; ctx.stroke();
      const sp = Math.sin(time * 3) * 0.6 + 0.6;
      ctx.beginPath(); ctx.arc(b.x - 6, b.y - 31, 2.4 * sp + 1, 0, Math.PI * 2); ctx.fillStyle = '#fffbe0'; ctx.fill();
      break;
    }
    case 'billboard': {
      for (const f of [0.22, 0.78]) {
        const p0 = P(x + f, y + 0.86, 0), p1 = P(x + f, y + 0.86, 16);
        line(ctx, p0.x, p0.y, p1.x, p1.y, '#6b5b4a', 3.2);
      }
      const q0 = P(x + 0.86, y + 0.5, 0), q1 = P(x + 0.86, y + 0.5, 16);
      line(ctx, q0.x, q0.y, q1.x, q1.y, '#6b5b4a', 3.2);
      poly(ctx, [P(x + 0.86, y + 0.04, 16), P(x + 0.86, y + 0.96, 16), P(x + 0.86, y + 0.96, 44), P(x + 0.86, y + 0.04, 44)], '#fff3b0', INK, 1.8);
      textR(ctx, x + 0.86, y + 0.5, 21, 'SPRINGFIELD', { size: 7.4, color: '#c0392b' });
      textR(ctx, x + 0.86, y + 0.5, 17.4, 'A CROMULENT TOWN', { size: 4.4, color: '#20232a', stroke: null });
      break;
    }
    case 'balloon': {
      const bob = Math.sin(time * 1.6 + x) * 3;
      line(ctx, c.x, c.y, c.x + Math.sin(time * 1.1 + y) * 4, c.y - 46 + bob, '#8a8f96', 1.4);
      ctx.beginPath(); ctx.ellipse(c.x, c.y - 60 + bob, 17, 13.5, 0, 0, Math.PI * 2); ctx.fillStyle = '#ff8fb3'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.8; ctx.stroke();
      ctx.beginPath(); ctx.ellipse(c.x, c.y - 59 + bob, 6, 4.4, 0, 0, Math.PI * 2); ctx.fillStyle = '#7fd0f5'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.4; ctx.stroke();
      line(ctx, c.x - 9, c.y - 68 + bob, c.x - 6, c.y - 66 + bob, '#fff', 2);
      break;
    }
    default: break;
  }
}

// Isometric drawing helpers shared by all procedural artwork.
// World pixel space: tile (tx,ty) top corner → ((tx-ty)*32, (tx+ty)*16), z goes up.
export const TW = 64, TH = 32;
export const INK = '#20232a';

export const P = (tx, ty, z = 0) => ({ x: (tx - ty) * 32, y: (tx + ty) * 16 - z });

export function hexToRgb(h) {
  h = String(h).replace('#', '');
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  const n = parseInt(h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** Multiply brightness: f < 1 darker, f > 1 lighter. Accepts hex or rgb(). */
export function shade(col, f) {
  let r, g, b;
  if (col.startsWith('rgb')) {
    const m = col.match(/[\d.]+/g) || [128, 128, 128];
    r = +m[0]; g = +m[1]; b = +m[2];
  } else { [r, g, b] = hexToRgb(col); }
  const c = (v) => Math.max(0, Math.min(255, Math.round(v * f)));
  return `rgb(${c(r)},${c(g)},${c(b)})`;
}

export function poly(ctx, pts, fill, stroke = null, lw = 1.5) {
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(); }
}

export function line(ctx, x1, y1, x2, y2, col, lw = 1.5) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
  ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.stroke();
}

/** Horizontal tile-space rectangle on the ground (or at height z). */
export function diamond(ctx, x, y, w, d, fill, stroke = null, lw = 1.5, z = 0) {
  poly(ctx, [P(x, y, z), P(x + w, y, z), P(x + w, y + d, z), P(x, y + d, z)], fill, stroke, lw);
}

/** Wall on the plane x = xp, spanning y0..y1 and height z0..z1 (faces south-west). */
export function wallL(ctx, xp, y0, y1, z0, z1, fill, stroke = null, lw = 1.5) {
  poly(ctx, [P(xp, y0, z1), P(xp, y1, z1), P(xp, y1, z0), P(xp, y0, z0)], fill, stroke, lw);
}

/** Wall on the plane y = yp, spanning x0..x1 and height z0..z1 (faces south-east). */
export function wallR(ctx, yp, x0, x1, z0, z1, fill, stroke = null, lw = 1.5) {
  poly(ctx, [P(x0, yp, z1), P(x1, yp, z1), P(x1, yp, z0), P(x0, yp, z0)], fill, stroke, lw);
}

/** Axis-aligned isometric box. cols = { left, right, top, stroke? } */
export function boxIso(ctx, x, y, w, d, h, cols, opts = {}) {
  const z = opts.z || 0, o = {};
  const A = P(x, y, z + h), B = P(x + w, y, z + h), C = P(x + w, y + d, z + h), D = P(x, y + d, z + h);
  const B0 = P(x + w, y, z), C0 = P(x + w, y + d, z), D0 = P(x, y + d, z);
  const st = cols.stroke || INK, lw = opts.lw || 1.6;
  if (!opts.noLeft) poly(ctx, [D0, C0, C, D], cols.left, st, lw);
  if (!opts.noRight) poly(ctx, [C0, B0, B, C], cols.right, st, lw);
  if (!opts.noTop) poly(ctx, [A, B, C, D], cols.top, st, lw);
  return { A, B, C, D };
}

/** Box with a gable roof (ridge along the x axis). Returns front-wall geometry. */
export function gableBox(ctx, x, y, w, d, h, roofH, cols, roofCol, gableCol) {
  const xF = x + w, yF = y + d, midY = y + d / 2;
  boxIso(ctx, x, y, w, d, h, cols, { noTop: true });
  const R1 = P(x, midY, h + roofH), R2 = P(xF, midY, h + roofH);
  poly(ctx, [P(xF, y, h), P(xF, yF, h), R2], gableCol || shade(roofCol, 0.8), INK, 1.6);
  poly(ctx, [P(x, yF, h), P(xF, yF, h), R2, R1], roofCol, INK, 1.8);
  const a = P(x + w * 0.1, yF - d * 0.12, h + roofH * 0.22), b = P(xF - w * 0.1, yF - d * 0.12, h + roofH * 0.22);
  line(ctx, a.x, a.y, b.x, b.y, shade(roofCol, 1.3), 1.2);
  return { R1, R2, xF, yF };
}

/** Text written along a right-facing wall (plane y = yPlane), centred on xMid. */
export function textR(ctx, yPlane, xMid, zBase, text, opts = {}) {
  const { size = 9, color = '#ffffff', stroke = INK, weight = 900 } = opts;
  const p = P(xMid, yPlane, zBase);
  ctx.save();
  ctx.transform(0.8944, 0.4472, 0, 1, p.x, p.y);
  ctx.font = `${weight} ${size}px 'Trebuchet MS', 'Arial Black', Arial, sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  if (stroke) { ctx.lineJoin = 'round'; ctx.lineWidth = 2.6; ctx.strokeStyle = stroke; ctx.strokeText(text, 0, 0); }
  ctx.fillStyle = color; ctx.fillText(text, 0, 0);
  ctx.restore();
}

/** Text written along a left-facing wall (plane x = xPlane), centred on yMid. */
export function textL(ctx, xPlane, yMid, zBase, text, opts = {}) {
  const { size = 9, color = '#ffffff', stroke = INK, weight = 900 } = opts;
  const p = P(xPlane, yMid, zBase);
  ctx.save();
  ctx.transform(-0.8944, 0.4472, 0, 1, p.x, p.y);
  ctx.font = `${weight} ${size}px 'Trebuchet MS', 'Arial Black', Arial, sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  if (stroke) { ctx.lineJoin = 'round'; ctx.lineWidth = 2.6; ctx.strokeStyle = stroke; ctx.strokeText(text, 0, 0); }
  ctx.fillStyle = color; ctx.fillText(text, 0, 0);
  ctx.restore();
}

export function winR(ctx, yp, x0, x1, z0, z1, glass = '#bfe6ff') {
  wallR(ctx, yp, x0, x1, z0, z1, glass, '#ffffff', 2.4);
  wallR(ctx, yp, (x0 + x1) / 2 - 0.02, (x0 + x1) / 2 + 0.02, z0, z1, '#ffffff');
}
export function winL(ctx, xp, y0, y1, z0, z1, glass = '#bfe6ff') {
  wallL(ctx, xp, y0, y1, z0, z1, glass, '#ffffff', 2.4);
  wallL(ctx, xp, (y0 + y1) / 2 - 0.02, (y0 + y1) / 2 + 0.02, z0, z1, '#ffffff');
}

/** Half-dome (drawn over the top of cx,cy with radius r). */
export function dome(ctx, cx, cy, r, fill, stroke = INK, lw = 1.6) {
  ctx.beginPath();
  ctx.arc(cx, cy, r, Math.PI, 0, false);
  ctx.closePath();
  ctx.fillStyle = fill; ctx.fill();
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}

/** Deterministic pseudo-random generator. */
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hash2(x, y) {
  let h = (x * 374761393 + y * 668265263) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/** Hyperboloid cooling tower with animated steam. */
export function coolingTower(ctx, cx, cy, baseR, topR, h, col, time, steamOn = true) {
  const b = P(cx, cy, 0), t = P(cx, cy, h);
  ctx.beginPath();
  ctx.moveTo(b.x - baseR, b.y);
  ctx.bezierCurveTo(b.x - baseR * 0.55, b.y - h * 0.5, t.x - topR, t.y + h * 0.3, t.x - topR, t.y);
  ctx.lineTo(t.x + topR, t.y);
  ctx.bezierCurveTo(t.x + topR, t.y + h * 0.3, b.x + baseR * 0.55, b.y - h * 0.5, b.x + baseR, b.y);
  ctx.ellipse(b.x, b.y, baseR, baseR * 0.45, 0, 0, Math.PI, false);
  ctx.closePath();
  const g = ctx.createLinearGradient(b.x - baseR, 0, b.x + baseR, 0);
  g.addColorStop(0, shade(col.walls, 1.08)); g.addColorStop(0.55, col.walls); g.addColorStop(1, shade(col.walls, 0.72));
  ctx.fillStyle = g; ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.stroke();
  // dark opening
  ctx.beginPath(); ctx.ellipse(t.x, t.y, topR, topR * 0.45, 0, 0, Math.PI * 2);
  ctx.fillStyle = shade(col.walls, 0.45); ctx.fill(); ctx.stroke();
  // banding
  ctx.strokeStyle = shade(col.walls, 0.85); ctx.lineWidth = 1;
  ctx.beginPath(); ctx.ellipse(t.x, t.y + h * 0.35, topR * 1.25, topR * 0.5, 0, 0.1, Math.PI - 0.1); ctx.stroke();
  if (steamOn) {
    for (let i = 0; i < 3; i++) {
      const ph = ((time * 0.35 + i * 0.33) % 1);
      const sy = t.y - ph * 46;
      const sx = t.x + Math.sin(time * 1.3 + i * 2.1) * (5 + ph * 10);
      const r = 7 + ph * 13;
      ctx.beginPath(); ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255,255,255,${0.42 * (1 - ph)})`; ctx.fill();
    }
  }
}

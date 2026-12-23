// Original stylised cartoon character figures, drawn procedurally.
// Look: tall small-town cartoon people (about 95 px, feet at 0,0): yellow skin,
// thin near-black outlines, flat colour with a soft tone, long legs, rounded belly
// or straight torso, big head with white eyes, half-lidded eyelids and an overbite
// muzzle. Hair and hats follow each character. Kids are drawn smaller.
import { INK, shade } from './helpers.js';

// Dark warm ink for the characters (buildings use the cooler INK).
const CINK = '#241a10';
const LW = 1.9;   // main silhouette outline
const DW = 1.5;   // inner detail lines

function roundRect(c, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  c.moveTo(x + rad, y);
  c.lineTo(x + w - rad, y); c.quadraticCurveTo(x + w, y, x + w, y + rad);
  c.lineTo(x + w, y + h - rad); c.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  c.lineTo(x + rad, y + h); c.quadraticCurveTo(x, y + h, x, y + h - rad);
  c.lineTo(x, y + rad); c.quadraticCurveTo(x, y, x + rad, y);
  c.closePath();
}

function ell(c, x, y, rx, ry, rot = 0) { c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); }

// Draw a group of shapes as one silhouette: first the ink outline (a thick stroke under
// the fill), then the fills on top, so overlapping shapes merge into one clean form.
function union(ctx, paths, fill, lw = LW) {
  ctx.save();
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.fillStyle = CINK; ctx.strokeStyle = CINK; ctx.lineWidth = lw * 2;
  for (const p of paths) { ctx.beginPath(); p(ctx); ctx.fill(); ctx.stroke(); }
  ctx.fillStyle = fill;
  for (const p of paths) { ctx.beginPath(); p(ctx); ctx.fill(); }
  ctx.restore();
}

function fillStroke(ctx, path, fill, lw = DW, stroke = CINK) {
  ctx.save();
  ctx.beginPath(); path(ctx);
  ctx.fillStyle = fill; ctx.fill();
  ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke();
  ctx.restore();
}

function stroke(ctx, path, col, lw = DW) {
  ctx.save();
  ctx.beginPath(); path(ctx);
  ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke();
  ctx.restore();
}

// A ring of chunky triangular points around (cx, cy) from angle a0 to a1 (canvas radians).
function spikeCrown(ctx, cx, cy, rBase, rTip, a0, a1, n, fill, lw = LW) {
  const step = (a1 - a0) / n;
  const hw = rBase * step * 0.68;
  const paths = [];
  for (let i = 0; i < n; i++) {
    const a = a0 + step * (i + 0.5);
    const ux = Math.cos(a), uy = Math.sin(a);
    const bx = cx + ux * rBase, by = cy + uy * rBase;
    const tx = cx + ux * rTip, ty = cy + uy * rTip;
    paths.push((c) => { c.moveTo(bx - uy * hw, by + ux * hw); c.lineTo(tx, ty); c.lineTo(bx + uy * hw, by - ux * hw); c.closePath(); });
  }
  union(ctx, paths, fill, lw);
}

/** Draw a character figure at the current context origin (feet). */
export function drawFigure(ctx, look, opts = {}) {
  const { bob = 0, swing = 0, working = false, seed = 0 } = opts;
  const skin = look.skin || '#ffd90f';
  const t = Date.now() / 160 + seed;
  ctx.save();
  ctx.translate(0, -bob);
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';

  const pants = look.pants || '#3b62b8';
  const shirt = look.dress ? (look.dressColor || '#ff7a59') : (look.shirt || '#ffffff');
  const shoesCol = look.shoes || '#6d6a66';
  const lsL = Math.max(0, swing) * 2.2, lsR = Math.max(0, -swing) * 2.2;

  // shoe: rounded, heel at x, toe to the right
  const shoe = (x, y) => {
    union(ctx, [(c) => {
      c.moveTo(x + 3.6, y - 8.4);
      c.lineTo(x + 11, y - 8.4);
      c.bezierCurveTo(x + 14.4, y - 8.4, x + 15.6, y - 3.6, x + 14.2, y - 1.6);
      c.bezierCurveTo(x + 13.4, y - 0.3, x + 11.6, y, x + 9.4, y);
      c.lineTo(x + 3.6, y);
      c.bezierCurveTo(x + 0.6, y, x - 0.2, y - 5.6, x + 3.6, y - 8.4);
      c.closePath();
    }], shoesCol, LW);
    stroke(ctx, (c) => { c.moveTo(x + 2.4, y - 1.8); c.lineTo(x + 12.6, y - 1.8); }, 'rgba(0,0,0,.32)', 1.3);
    stroke(ctx, (c) => { c.moveTo(x + 4.6, y - 6.4); c.quadraticCurveTo(x + 8.4, y - 7.2, x + 11, y - 5.6); }, 'rgba(255,255,255,.28)', 1.3);
  };

  // ---------------- legs / shoes ----------------
  if (look.dress) {
    union(ctx, [(c) => roundRect(c, -7.8, -21 + lsL, 6.4, 16, 3.2), (c) => roundRect(c, 1.4, -21 + lsR, 6.4, 16, 3.2)], skin, LW);
    shoe(-10.6, lsL); shoe(0.4, lsR);
  } else if (look.shorts) {
    union(ctx, [(c) => roundRect(c, -9.4, -36 + lsL, 7.6, 31, 3.6), (c) => roundRect(c, 1.4, -36 + lsR, 7.6, 31, 3.6)], skin, LW);
    const socks = look.socks || '#ffffff';
    union(ctx, [(c) => roundRect(c, -9.8, -13.4 + lsL, 8.4, 8, 1.6), (c) => roundRect(c, 1.0, -13.4 + lsR, 8.4, 8, 1.6)], socks, 1.5);
    union(ctx, [(c) => roundRect(c, -10.8, -43.5 + lsL, 9.8, 15.5, 3.6), (c) => roundRect(c, 1.0, -43.5 + lsR, 9.8, 15.5, 3.6)], look.shortsColor || pants, LW);
    shoe(-10.6, lsL); shoe(0.4, lsR);
  } else {
    union(ctx, [(c) => roundRect(c, -10.4, -43.5 + lsL, 9.8, 39.5, 3.8), (c) => roundRect(c, 0.8, -43.5 + lsR, 9.8, 39.5, 3.8)], pants, LW);
    shoe(-10.6, lsL); shoe(0.4, lsR);
  }

  // ---------------- arms (behind torso) ----------------
  const armCol = look.dress ? skin : (look.sleeves || shirt);
  const shortSl = !look.dress && !!look.shortSleeves;
  const arms = [
    { sx: -10.2, ang: (working ? -0.95 + Math.sin(t) * 0.4 : swing * 0.5 + 0.1), side: -1 },
    { sx: 10.2, ang: (working ? 0.95 - Math.sin(t) * 0.4 : -swing * 0.5 - 0.1), side: 1 },
  ];
  for (const a of arms) {
    ctx.save(); ctx.translate(a.sx, -67.4); ctx.rotate(a.ang);
    const hand = [
      (c) => ell(c, 0, 27.6, 3.9, 4.0),
      (c) => ell(c, a.side < 0 ? 3.0 : -3.0, 26.4, 1.9, 2.6, a.side < 0 ? -0.5 : 0.5),
    ];
    if (shortSl) {
      union(ctx, [(c) => roundRect(c, -3.1, 4, 6.2, 21.4, 3.1)], skin, LW);
      union(ctx, hand, skin, LW);
      union(ctx, [(c) => roundRect(c, -4.0, -2.4, 8.0, 12, 3.3)], shirt, LW);
      stroke(ctx, (c) => { c.moveTo(-3.4, 8.2); c.lineTo(3.4, 8.2); }, 'rgba(0,0,0,.16)', 1.2);
    } else {
      union(ctx, [(c) => roundRect(c, -3.1, -2, 6.2, 27.8, 3.1)], armCol, LW);
      union(ctx, hand, skin, LW);
    }
    stroke(ctx, (c) => { c.arc(0, 27.6, 2.0, a.side < 0 ? 0.5 : 2.2, a.side < 0 ? 2.6 : 4.4); }, 'rgba(0,0,0,.18)', 1.2);
    ctx.restore();
  }

  // ---------------- torso ----------------
  const shirtG = ctx.createLinearGradient(-10, -74, 12, -40);
  shirtG.addColorStop(0, shade(shirt, 1.06)); shirtG.addColorStop(0.55, shirt); shirtG.addColorStop(1, shade(shirt, 0.9));
  if (look.dress) {
    union(ctx, [(c) => {
      c.moveTo(-7.8, -72.4);
      c.bezierCurveTo(-4, -70.4, 4, -70.4, 8.2, -72.6);
      c.bezierCurveTo(9.8, -64, 11.6, -40, 12.6, -19.6);
      c.bezierCurveTo(12.8, -16.6, 10.4, -15.2, 0, -15.2);
      c.bezierCurveTo(-10.4, -15.2, -12.8, -16.6, -12.6, -19.6);
      c.bezierCurveTo(-11.6, -40, -9.8, -64, -7.8, -72.4);
      c.closePath();
    }], shirtG, LW);
    stroke(ctx, (c) => { c.moveTo(-11.6, -19.6); c.quadraticCurveTo(0, -16.6, 11.6, -19.6); }, shade(shirt, 0.78), 1.6);
    stroke(ctx, (c) => { c.moveTo(-8.6, -48); c.quadraticCurveTo(0, -46.6, 9.2, -48); }, shade(shirt, 0.88), 1.4);
  } else if (look.belly) {
    union(ctx, [(c) => {
      c.moveTo(-9.4, -73.6);
      c.bezierCurveTo(-11.4, -71.4, -12.6, -60, -11.8, -51);
      c.bezierCurveTo(-11, -44.4, -5.6, -40.4, 1.2, -40.4);
      c.bezierCurveTo(9, -40.4, 14.8, -43.6, 15.6, -52);
      c.bezierCurveTo(16.4, -61, 13.4, -70.4, 9.6, -73.6);
      c.bezierCurveTo(6, -75.8, -6, -75.8, -9.4, -73.6);
      c.closePath();
    }], shirtG, LW);
    stroke(ctx, (c) => { c.moveTo(-9.6, -45.4); c.quadraticCurveTo(2, -41.8, 13.2, -46.6); }, 'rgba(0,0,0,.13)', 1.5);
    stroke(ctx, (c) => { c.moveTo(9.4, -71); c.quadraticCurveTo(17.2, -58, 10.6, -45.4); }, 'rgba(0,0,0,.10)', 1.5);
  } else {
    union(ctx, [(c) => {
      c.moveTo(-9.8, -73.4);
      c.bezierCurveTo(-11.2, -71.6, -11.4, -60, -10.2, -49.4);
      c.bezierCurveTo(-9.8, -44, -6.4, -40.6, 0, -40.6);
      c.bezierCurveTo(6.4, -40.6, 9.8, -44, 10.2, -49.4);
      c.bezierCurveTo(11.4, -60, 11.2, -71.6, 9.8, -73.4);
      c.bezierCurveTo(6, -75.6, -6, -75.6, -9.8, -73.4);
      c.closePath();
    }], shirtG, LW);
  }
  // clothes on the torso
  if (look.suit) {
    fillStroke(ctx, (c) => { c.moveTo(-5.2, -73.8); c.lineTo(0, -63.4); c.lineTo(5.2, -73.8); c.closePath(); }, '#ffffff', 1.6);
    union(ctx, [(c) => { c.moveTo(-9.2, -73.8); c.lineTo(-2.8, -62); c.lineTo(-5.2, -56.6); c.lineTo(-10, -67.4); c.closePath(); },
                (c) => { c.moveTo(9.4, -73.8); c.lineTo(3.0, -62); c.lineTo(5.4, -56.6); c.lineTo(10.2, -67.4); c.closePath(); }], shade(shirt, 0.78), 1.7);
    fillStroke(ctx, (c) => { c.moveTo(-0.9, -68.2); c.lineTo(1.3, -68.2); c.lineTo(2.0, -58); c.lineTo(0.3, -55.6); c.lineTo(-1.6, -58); c.closePath(); }, '#b93a2e', 1.4);
  } else if (look.labcoat) {
    stroke(ctx, (c) => { c.moveTo(0.4, -69); c.lineTo(0.4, -41); }, shade(shirt, 0.72), 1.6);
    fillStroke(ctx, (c) => { c.moveTo(-5.2, -73.8); c.lineTo(0.4, -63.6); c.lineTo(5.4, -73.8); c.closePath(); }, '#cfeaff', 1.5);
    fillStroke(ctx, (c) => { c.moveTo(-0.9, -68.4); c.lineTo(1.2, -68.4); c.lineTo(2.0, -59.4); c.lineTo(0.3, -56.6); c.lineTo(-1.6, -59.4); c.closePath(); }, '#c0392b', 1.3);
    union(ctx, [(c) => roundRect(c, 2.8, -54.6, 4.8, 5.2, 1.4)], shade(shirt, 0.88), 1.3);
    union(ctx, [(c) => ell(c, -2.8, -53.6, 1.3, 1.3), (c) => ell(c, -2.8, -48.2, 1.3, 1.3)], shade(shirt, 0.82), 1.1);
  } else if (look.apron) {
    const ap = (c) => {
      c.moveTo(-6.8, -58);
      c.lineTo(6.6, -58);
      c.quadraticCurveTo(7.8, -47, 7.2, -33.8);
      c.lineTo(-6.6, -33.8);
      c.quadraticCurveTo(-7.6, -46, -6.8, -58);
      c.closePath();
    };
    union(ctx, [ap], look.apron, 1.8);
    stroke(ctx, (c) => { c.moveTo(-4.6, -58.6); c.lineTo(-5.6, -73.2); c.moveTo(4.6, -58.6); c.lineTo(5.6, -73.2); }, CINK, 1.7);
    stroke(ctx, (c) => { c.moveTo(-4.4, -55.6); c.lineTo(4.4, -55.6); }, 'rgba(0,0,0,.22)', 1.4);
  }
  if (look.collar && !look.suit && !look.dress) {
    fillStroke(ctx, (c) => { c.moveTo(-5.0, -73.6); c.lineTo(0, -66.2); c.lineTo(5.0, -73.6); c.closePath(); }, '#ffffff', 1.6);
    stroke(ctx, (c) => { c.moveTo(0, -66.2); c.lineTo(0, -60); }, 'rgba(0,0,0,.2)', 1.3);
  }
  if (look.necklace) {
    const nc = look.necklaceColor || '#ffffff';
    for (let i = -2; i <= 2; i++) union(ctx, [(c) => c.arc(i * 2.9, -67.6 + Math.abs(i) * 1.2, 2.0, 0, Math.PI * 2)], nc, 1.1);
  }

  // ---------------- head ----------------
  const R = 12.6;
  const hx = 0.8, hy = -82.4;
  const HRX = R * 0.94, HRY = R * 1.02;
  const skinFill = ctx.createLinearGradient(hx - HRX, hy - HRY, hx + HRX, hy + HRY);
  skinFill.addColorStop(0, shade(skin, 1.03));
  skinFill.addColorStop(0.55, skin);
  skinFill.addColorStop(1, shade(skin, 0.95));

  hairBack(ctx, look, hx, hy, R);

  // ear (behind the head so the head covers its inner half)
  union(ctx, [(c) => ell(c, hx - HRX + 1.0, hy + 1.8, 3.5, 4.4)], skin, LW);
  stroke(ctx, (c) => { c.arc(hx - HRX + 1.3, hy + 1.8, 1.7, 0.9, 4.2); }, 'rgba(0,0,0,.28)', 1.2);

  // head silhouette: cranium plus the overbite muzzle as one shape
  union(ctx, [
    (c) => ell(c, hx, hy, HRX, HRY),
    (c) => ell(c, hx + R * 0.66, hy + R * 0.5, R * 0.58, R * 0.52),
  ], skinFill, LW);

  // eyes: two white ovals side by side, half-lidded
  const e1 = hx + R * 0.18, e2 = hx + R * 0.62, ey = hy - R * 0.26;
  const erx = R * 0.27, ery = R * 0.36;
  fillStroke(ctx, (c) => ell(c, e1, ey, erx, ery), '#ffffff', 1.7);
  fillStroke(ctx, (c) => ell(c, e2, ey, erx, ery), '#ffffff', 1.7);
  for (const ex of [e1, e2]) {
    ctx.beginPath(); ctx.ellipse(ex + 0.8, ey + 0.3, 1.5, 1.95, 0, 0, Math.PI * 2); ctx.fillStyle = '#14110e'; ctx.fill();
  }
  // eyelids: a small skin flap over the top of each eye with a thin lid line
  for (const ex of [e1, e2]) {
    ctx.save();
    ctx.beginPath(); ctx.ellipse(ex, ey, erx - 0.05, ery - 0.05, 0, 0, Math.PI * 2); ctx.clip();
    ctx.beginPath();
    ctx.moveTo(ex - erx - 1, ey - ery * 0.68);
    ctx.quadraticCurveTo(ex, ey - ery * 0.46, ex + erx + 1, ey - ery * 0.68);
    ctx.lineTo(ex + erx + 1, ey - ery - 2); ctx.lineTo(ex - erx - 1, ey - ery - 2); ctx.closePath();
    ctx.fillStyle = shade(skin, 0.99); ctx.fill();
    ctx.strokeStyle = CINK; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.restore();
    stroke(ctx, (c) => ell(c, ex, ey, erx, ery), CINK, 1.7);
  }
  if (look.brow && !look.glasses) {
    stroke(ctx, (c) => { c.moveTo(e1 - 3.2, ey - 5.6); c.quadraticCurveTo(e1, ey - 6.8, e1 + 2.8, ey - 5.6); }, look.brow, 1.8);
    stroke(ctx, (c) => { c.moveTo(e2 - 2.8, ey - 5.6); c.quadraticCurveTo(e2, ey - 6.8, e2 + 3.2, ey - 5.6); }, look.brow, 1.8);
  }
  if (look.glasses) {
    const gr = look.hair === 'mad' ? 5.4 : 5.0;
    for (const ex of [e1, e2]) {
      stroke(ctx, (c) => c.arc(ex + 0.1, ey - 0.1, gr, 0, Math.PI * 2), CINK, 1.7);
      stroke(ctx, (c) => c.arc(ex + 0.1, ey - 0.1, gr - 1.2, Math.PI * 1.08, Math.PI * 1.42), 'rgba(255,255,255,.85)', 1.1);
    }
    stroke(ctx, (c) => { c.moveTo(e1 + gr + 0.1, ey - 0.2); c.lineTo(e2 - gr, ey - 0.2); }, CINK, 1.6);
    stroke(ctx, (c) => { c.moveTo(e1 - gr + 0.2, ey - 0.2); c.lineTo(hx - HRX + 1.0, ey + 0.6); }, CINK, 1.6);
  }

  // nose bump on the front of the face
  union(ctx, [(c) => ell(c, hx + R * 1.26, hy + R * 0.2, 3.2, 3.7)], skinFill, LW);

  // mouth
  stroke(ctx, (c) => { c.moveTo(hx + R * 0.4, hy + R * 0.5); c.quadraticCurveTo(hx + R * 0.8, hy + R * 0.88, hx + R * 1.24, hy + R * 0.46); }, CINK, 1.8);
  if (look.beard) {
    union(ctx, [(c) => ell(c, hx + R * 0.56, hy + R * 0.78, R * 0.88, R * 0.62)], look.beard, 1.9);
    stroke(ctx, (c) => { c.moveTo(hx + R * 0.6, hy + R * 0.7); c.quadraticCurveTo(hx + R * 0.84, hy + R * 0.93, hx + R * 1.1, hy + R * 0.66); }, 'rgba(0,0,0,.4)', 1.5);
  }
  if (look.mustache) {
    union(ctx, [(c) => ell(c, hx + R * 0.88, hy + R * 0.44, R * 0.44, R * 0.18, 0.06)], look.mustache, 1.6);
  }

  // hair on top / hats
  hairFront(ctx, look, hx, hy, R);
  ctx.restore();
}

// Hair that sits behind the head: big shapes (beehive, star hair, spikes).
function hairBack(ctx, look, hx, hy, R) {
  const hair = look.hair || 'short';
  const col = look.hairColor || '#6b4a2b';
  if (hair === 'beehive') {
    const top = hy - R * 3.78;
    const g = ctx.createLinearGradient(hx - R, 0, hx + R, 0);
    g.addColorStop(0, shade(col, 1.2)); g.addColorStop(0.5, col); g.addColorStop(1, shade(col, 0.8));
    const hive = (c) => {
      c.moveTo(hx - R * 0.98, hy - R * 0.1);
      c.bezierCurveTo(hx - R * 1.1, hy - R * 1.15, hx - R * 0.96, hy - R * 1.9, hx - R * 0.74, top + R * 0.5);
      c.bezierCurveTo(hx - R * 0.56, top - R * 0.14, hx + R * 0.5, top - R * 0.14, hx + R * 0.66, top + R * 0.5);
      c.bezierCurveTo(hx + R * 0.9, hy - R * 1.9, hx + R * 1.08, hy - R * 1.15, hx + R * 0.96, hy - R * 0.1);
      c.closePath();
    };
    union(ctx, [hive], g, LW);
    ctx.save();
    ctx.beginPath(); hive(ctx); ctx.clip();
    for (let i = 0; i < 7; i++) {
      stroke(ctx, (c) => { c.ellipse(hx, hy - R * 1.2 - i * R * 0.3, R * 0.6, R * 0.16, 0, 0.2, Math.PI - 0.2); }, 'rgba(0,0,0,.26)', 1.3);
    }
    stroke(ctx, (c) => { c.moveTo(hx - R * 0.5, top + R * 0.6); c.quadraticCurveTo(hx - R * 0.68, hy - R * 1.8, hx - R * 0.4, hy - R * 0.6); }, 'rgba(255,255,255,.34)', 2.0);
    ctx.restore();
  } else if (hair === 'spiky') {
    // a crown of points across the top of the head (yellow, same as skin)
    spikeCrown(ctx, hx, hy, R - 2, R + 8.4, -Math.PI * 0.99, -Math.PI * 0.01, 9, col, LW);
  } else if (hair === 'spiky_girl') {
    // star-shaped hair: chunky points around the top and sides
    spikeCrown(ctx, hx, hy, R - 1.4, R + 7.8, -Math.PI * 1.1, Math.PI * 0.1, 8, col, LW);
  } else if (hair === 'old') {
    // fringe of hair around the back of a bald head
    union(ctx, [(c) => ell(c, hx - R * 0.66, hy + R * 0.5, R * 0.44, R * 0.32, -0.4)], col, LW);
  }
}

// Hair and hats drawn over the head.
function hairFront(ctx, look, hx, hy, R) {
  const hair = look.hair || 'short';
  const col = look.hairColor || '#6b4a2b';
  if (hair === 'bald') {
    // two hairs on top and the zigzag above the ear
    stroke(ctx, (c) => { c.moveTo(hx - R * 0.36, hy - R * 0.98); c.quadraticCurveTo(hx - R * 0.3, hy - R - 4.8, hx - R * 0.04, hy - R - 1.9); }, CINK, 1.8);
    stroke(ctx, (c) => { c.moveTo(hx + R * 0.06, hy - R - 1.6); c.quadraticCurveTo(hx + R * 0.26, hy - R - 4.6, hx + R * 0.42, hy - R - 0.9); }, CINK, 1.8);
    stroke(ctx, (c) => {
      c.moveTo(hx - R * 0.92, hy - 3.2); c.lineTo(hx - R * 0.68, hy - 5.8); c.lineTo(hx - R * 0.5, hy - 3.2);
      c.lineTo(hx - R * 0.32, hy - 5.8); c.lineTo(hx - R * 0.14, hy - 3.0); c.lineTo(hx + R * 0.04, hy - 5.4);
    }, CINK, 1.7);
  } else if (hair === 'short' || hair === 'glasses') {
    const capPath = (c) => {
      c.moveTo(hx - R * 0.96, hy - 1.4);
      c.bezierCurveTo(hx - R * 1.14, hy - R * 0.98, hx - R * 0.52, hy - R * 1.16, hx + R * 0.04, hy - R * 1.17);
      c.bezierCurveTo(hx + R * 0.62, hy - R * 1.17, hx + R * 1.02, hy - R * 0.82, hx + R * 1.0, hy - R * 0.4);
      c.bezierCurveTo(hx + R * 0.66, hy - R * 0.76, hx - R * 0.04, hy - R * 0.9, hx - R * 0.5, hy - R * 0.62);
      c.bezierCurveTo(hx - R * 0.86, hy - R * 0.36, hx - R * 0.9, hy - R * 0.2, hx - R * 0.96, hy - 1.4);
      c.closePath();
    };
    union(ctx, [capPath], col, LW);
    if (hair === 'glasses') union(ctx, [(c) => roundRect(c, hx - R * 1.06, hy - R * 0.66, 3.8, 8.2, 1.6)], col, 1.7);
    stroke(ctx, (c) => { c.moveTo(hx - R * 0.6, hy - R * 0.88); c.quadraticCurveTo(hx - R * 0.1, hy - R * 1.12, hx + R * 0.42, hy - R * 0.98); }, 'rgba(255,255,255,.26)', 1.5);
  } else if (hair === 'cap') {
    const hc = look.hatColor || '#d94141';
    const g = ctx.createLinearGradient(hx - R, hy - R * 1.7, hx + R, hy);
    g.addColorStop(0, shade(hc, 1.18)); g.addColorStop(1, shade(hc, 0.84));
    // the cap sits above the eyes so the face stays clear
    union(ctx, [(c) => {
      c.moveTo(hx - R * 0.98, hy - R * 0.7);
      c.bezierCurveTo(hx - R * 1.14, hy - R * 1.78, hx + R * 1.1, hy - R * 1.78, hx + R * 0.96, hy - R * 0.72);
      c.closePath();
    }], g, LW);
    // hair peeking out at the back
    if (look.hairColor) union(ctx, [(c) => ell(c, hx - R * 0.82, hy - 0.6, 3.2, 3.9, -0.2)], col, 1.7);
    // button, seam and the brim
    union(ctx, [(c) => ell(c, hx, hy - R * 1.62, 1.9, 1.4)], shade(hc, 0.88), 1.5);
    stroke(ctx, (c) => { c.moveTo(hx - R * 0.4, hy - R * 1.5); c.quadraticCurveTo(hx + R * 0.2, hy - R * 1.0, hx + R * 0.06, hy - R * 0.74); }, 'rgba(0,0,0,.24)', 1.3);
    union(ctx, [(c) => {
      c.moveTo(hx + R * 0.1, hy - R * 0.8);
      c.quadraticCurveTo(hx + R * 1.5, hy - R * 0.92, hx + R * 1.86, hy - R * 0.52);
      c.quadraticCurveTo(hx + R * 1.6, hy - R * 0.3, hx + R * 0.22, hy - R * 0.46);
      c.closePath();
    }], shade(hc, 0.84), LW);
  } else if (hair === 'old') {
    // fluffy side tufts and a comb-over on a bald head
    union(ctx, [
      (c) => ell(c, hx - R * 0.84, hy + 0.4, 3.0, 3.8, -0.25),
      (c) => ell(c, hx - R * 0.48, hy - R * 0.94, 2.8, 2.1, 0.5),
    ], col, 1.8);
    stroke(ctx, (c) => { c.moveTo(hx - R * 0.32, hy - R * 0.94); c.quadraticCurveTo(hx - R * 0.04, hy - R * 1.2, hx + R * 0.4, hy - R * 0.9); }, col, 1.8);
    stroke(ctx, (c) => { c.moveTo(hx - R * 0.14, hy - R * 0.74); c.quadraticCurveTo(hx + R * 0.12, hy - R * 0.98, hx + R * 0.56, hy - R * 0.76); }, col, 1.6);
  } else if (hair === 'mad') {
    // wild white tufts at the sides of a bald head
    for (const s of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const a = s < 0 ? Math.PI - 0.1 - i * 0.4 : -0.1 + i * 0.4;
        const nx = -Math.sin(a), ny = Math.cos(a);
        const bx = hx + Math.cos(a) * (R * 0.84), by = hy - 0.4 + Math.sin(a) * (R * 0.84);
        const tx = hx + Math.cos(a) * (R * 1.68), ty = hy - 0.4 + Math.sin(a) * (R * 1.68);
        union(ctx, [(c) => { c.moveTo(bx + nx * 2.5, by + ny * 2.5); c.lineTo(tx, ty); c.lineTo(bx - nx * 2.5, by - ny * 2.5); c.closePath(); }], col, 1.7);
      }
    }
    stroke(ctx, (c) => { c.moveTo(hx - R * 0.38, hy - R * 0.84); c.quadraticCurveTo(hx - R * 0.05, hy - R * 1.02, hx + R * 0.28, hy - R * 0.86); }, 'rgba(255,255,255,.55)', 1.8);
  }
}

/** Draw a full character at world pixel position (sx, sy = feet). */
export function drawCharacterAt(ctx, def, ch, time, opts = {}) {
  const look = def.look || {};
  const walking = ch.state === 'walking';
  const working = ch.state === 'working';
  const seed = (def.id.charCodeAt(0) % 7) * 1.3;
  const bob = walking ? Math.abs(Math.sin(time * 11 + seed)) * 2.4 : (working ? Math.abs(Math.sin(time * 4 + seed)) * 1.2 : Math.sin(time * 2 + seed) * 0.6);
  const swing = walking ? Math.sin(time * 11 + seed) : 0;
  const scale = (look.kid ? 0.82 : 1) * 1.04;
  ctx.save();
  ctx.translate(ch.x, ch.y);
  if (opts.selected) {
    ctx.beginPath(); ctx.ellipse(0, 0, 20, 10, 0, 0, Math.PI * 2);
    ctx.strokeStyle = '#ffe95c'; ctx.lineWidth = 3.2; ctx.stroke();
    ctx.strokeStyle = INK; ctx.lineWidth = 1.0; ctx.stroke();
  }
  // soft ground shadow
  const sg = ctx.createRadialGradient(0, 0, 2, 0, 0, 17);
  sg.addColorStop(0, 'rgba(0,0,0,.34)'); sg.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.beginPath(); ctx.ellipse(0, 0, 17, 7.6, 0, 0, Math.PI * 2); ctx.fillStyle = sg; ctx.fill();
  const face = ch.face >= 0 ? 1 : -1;
  ctx.scale(face * scale, scale);
  drawFigure(ctx, look, { bob, swing, working, seed });
  ctx.restore();
}

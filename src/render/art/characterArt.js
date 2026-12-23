// Original stylised cartoon character figures, drawn procedurally.
// Look: bright flat colours with a soft light-to-dark tone, thick warm dark outlines,
// big heads with big white eyes and an overbite muzzle, like classic yellow cartoon
// townsfolk. Feet at local (0,0); the adult figure is about 85 px tall (more with
// hair or hats). Kids are drawn smaller.
import { INK, shade } from './helpers.js';

// Warm dark brown ink for the characters (buildings use the cooler INK).
const CINK = '#2a1c0e';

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
function union(ctx, paths, fill, lw = 3) {
  ctx.save();
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.fillStyle = CINK; ctx.strokeStyle = CINK; ctx.lineWidth = lw * 2;
  for (const p of paths) { ctx.beginPath(); p(ctx); ctx.fill(); ctx.stroke(); }
  ctx.fillStyle = fill;
  for (const p of paths) { ctx.beginPath(); p(ctx); ctx.fill(); }
  ctx.restore();
}

function fillStroke(ctx, path, fill, lw = 2.4, stroke = CINK) {
  ctx.save();
  ctx.beginPath(); path(ctx);
  ctx.fillStyle = fill; ctx.fill();
  ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke();
  ctx.restore();
}

function stroke(ctx, path, col, lw = 2.4) {
  ctx.save();
  ctx.beginPath(); path(ctx);
  ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke();
  ctx.restore();
}

// A ring of chunky triangular points around (cx, cy) from angle a0 to a1 (canvas radians).
// Each point is its own triangle; the union merges their bases into one silhouette.
function spikeCrown(ctx, cx, cy, rBase, rTip, a0, a1, n, fill, lw = 3) {
  const step = (a1 - a0) / n;
  const hw = rBase * step * 0.54;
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

  const pants = look.pants || '#3b5fa8';
  const shoesCol = look.shoes || '#3a332c';
  const shirt = look.dress ? (look.dressColor || '#ff7a59') : (look.shirt || '#ffffff');
  const lsL = Math.max(0, swing) * 2.4, lsR = Math.max(0, -swing) * 2.4;

  const shoe = (x, y) => {
    union(ctx, [(c) => roundRect(c, x, y - 7.2, 12, 7.2, 3.2)], shoesCol, 2.8);
    stroke(ctx, (c) => { c.moveTo(x + 2.4, y - 5.6); c.lineTo(x + 7.4, y - 5.6); }, 'rgba(255,255,255,.35)', 1.6);
    stroke(ctx, (c) => { c.moveTo(x + 1.6, y - 1.5); c.lineTo(x + 10.4, y - 1.5); }, 'rgba(0,0,0,.35)', 1.5);
  };

  // ---------------- legs / shoes ----------------
  if (look.dress) {
    union(ctx, [(c) => roundRect(c, -8.4, -17 + lsL, 6.8, 13, 3.2), (c) => roundRect(c, 1.6, -17 + lsR, 6.8, 13, 3.2)], skin, 2.8);
    shoe(-10.4, lsL); shoe(0.6, lsR);
  } else if (look.shorts) {
    union(ctx, [(c) => roundRect(c, -9.6, -18 + lsL, 8, 13, 3.2), (c) => roundRect(c, 1.6, -18 + lsR, 8, 13, 3.2)], skin, 2.8);
    union(ctx, [(c) => roundRect(c, -11.2, -29 + lsL, 9.8, 14.5, 3.6), (c) => roundRect(c, 1.4, -29 + lsR, 9.8, 14.5, 3.6)], look.shortsColor || pants, 3);
    shoe(-11.6, lsL); shoe(0.4, lsR);
  } else {
    union(ctx, [(c) => roundRect(c, -11.2, -28 + lsL, 9.9, 24, 3.6), (c) => roundRect(c, 1.3, -28 + lsR, 9.9, 24, 3.6)], pants, 3);
    shoe(-11.6, lsL); shoe(0.4, lsR);
  }

  // ---------------- arms (behind torso) ----------------
  const armCol = look.dress ? skin : (look.sleeves || shirt);
  const arms = [
    { sx: -11.4, ang: (working ? -0.9 + Math.sin(t) * 0.45 : swing * 0.5 + 0.12), side: -1 },
    { sx: 11.4, ang: (working ? 0.9 - Math.sin(t) * 0.45 : -swing * 0.5 - 0.12), side: 1 },
  ];
  for (const a of arms) {
    ctx.save(); ctx.translate(a.sx, -44.5); ctx.rotate(a.ang);
    union(ctx, [(c) => roundRect(c, -4, -2, 8, 21, 4)], armCol, 2.8);
    // hand with a thumb bump on the inner side
    union(ctx, [
      (c) => ell(c, 0, 21.4, 4.9, 5.1),
      (c) => ell(c, a.side < 0 ? 3.8 : -3.8, 19.4, 2.5, 3.4, a.side < 0 ? -0.5 : 0.5),
    ], skin, 2.8);
    stroke(ctx, (c) => { c.arc(0, 21.4, 2.4, a.side < 0 ? 0.5 : 2.2, a.side < 0 ? 2.6 : 4.4); }, 'rgba(0,0,0,.22)', 1.3);
    ctx.restore();
  }

  // ---------------- torso ----------------
  const shirtG = ctx.createLinearGradient(-10, -52, 10, -16);
  shirtG.addColorStop(0, shade(shirt, 1.10)); shirtG.addColorStop(0.5, shirt); shirtG.addColorStop(1, shade(shirt, 0.86));
  if (look.dress) {
    union(ctx, [(c) => {
      c.moveTo(-11.4, -50);
      c.bezierCurveTo(-13, -42, -15.5, -28, -17.2, -17.6);
      c.bezierCurveTo(-17.4, -14.2, -14, -13.4, 0, -13.4);
      c.bezierCurveTo(14, -13.4, 17.4, -14.2, 17.2, -17.6);
      c.bezierCurveTo(15.5, -28, 13, -42, 11.4, -50);
      c.bezierCurveTo(8, -53.6, -8, -53.6, -11.4, -50);
      c.closePath();
    }], shirtG, 3);
    // hem and a small waist line
    stroke(ctx, (c) => { c.moveTo(-12, -17.4); c.quadraticCurveTo(1, -14.6, 12.6, -17.4); }, shade(shirt, 0.74), 2.2);
    stroke(ctx, (c) => { c.moveTo(-10.2, -35); c.quadraticCurveTo(0, -33.4, 10.2, -35); }, shade(shirt, 0.84), 2.2);
  } else if (look.belly) {
    union(ctx, [(c) => {
      c.moveTo(-11.8, -50);
      c.bezierCurveTo(-15, -45, -17.2, -34, -16.4, -26.5);
      c.bezierCurveTo(-15.6, -19.5, -8, -16.6, 2, -16.6);
      c.bezierCurveTo(12, -16.6, 18, -20.4, 18.6, -28.5);
      c.bezierCurveTo(19.2, -37.5, 15.6, -45.6, 11.8, -50);
      c.bezierCurveTo(8, -53.6, -8, -53.6, -11.8, -50);
      c.closePath();
    }], shirtG, 3);
    stroke(ctx, (c) => { c.arc(2, -27, 13.4, 0.35, 1.35); }, shade(shirt, 0.8), 2.4);
  } else {
    union(ctx, [(c) => {
      c.moveTo(-11.8, -50);
      c.bezierCurveTo(-14.4, -45, -14.2, -34, -12.6, -25.6);
      c.bezierCurveTo(-11.2, -21.4, -6, -20.6, 0, -20.6);
      c.bezierCurveTo(6, -20.6, 11.2, -21.4, 12.6, -25.6);
      c.bezierCurveTo(14.2, -34, 14.4, -45, 11.8, -50);
      c.bezierCurveTo(8, -53.6, -8, -53.6, -11.8, -50);
      c.closePath();
    }], shirtG, 3);
  }
  // clothes on the torso
  if (look.suit) {
    fillStroke(ctx, (c) => { c.moveTo(-7.4, -51); c.lineTo(0, -38.6); c.lineTo(7.4, -51); c.closePath(); }, '#ffffff', 2.2);
    union(ctx, [(c) => { c.moveTo(-8.6, -51.4); c.lineTo(-1.2, -40.4); c.lineTo(-4.6, -33.6); c.lineTo(-9.4, -45.4); c.closePath(); },
                (c) => { c.moveTo(8.6, -51.4); c.lineTo(1.2, -40.4); c.lineTo(4.6, -33.6); c.lineTo(9.4, -45.4); c.closePath(); }], shade(shirt, 0.8), 2.2);
    fillStroke(ctx, (c) => { c.moveTo(-1.3, -45.4); c.lineTo(1.9, -45.4); c.lineTo(2.8, -35.4); c.lineTo(0.4, -32); c.lineTo(-2.1, -35.4); c.closePath(); }, '#c0392b', 1.9);
  } else if (look.labcoat) {
    stroke(ctx, (c) => { c.moveTo(0.6, -46); c.lineTo(0.6, -17); }, shade(shirt, 0.7), 2.2);
    fillStroke(ctx, (c) => { c.moveTo(-7, -51); c.lineTo(0.4, -38.4); c.lineTo(7, -51); c.closePath(); }, '#bfe6ff', 2.0);
    fillStroke(ctx, (c) => { c.moveTo(-1.2, -45.4); c.lineTo(2, -45.4); c.lineTo(2.8, -36); c.lineTo(0.4, -32.6); c.lineTo(-2, -36); c.closePath(); }, '#d94141', 1.8);
    union(ctx, [(c) => roundRect(c, 3.4, -31.4, 6, 6.4, 1.6)], shade(shirt, 0.86), 1.8);
    union(ctx, [(c) => ell(c, -3.6, -30, 1.6, 1.6), (c) => ell(c, -3.6, -23.6, 1.6, 1.6)], shade(shirt, 0.8), 1.4);
  } else if (look.apron) {
    union(ctx, [(c) => {
      c.moveTo(-8.6, -38);
      c.lineTo(8.2, -38);
      c.quadraticCurveTo(9.4, -24, 8.6, -13.6);
      c.lineTo(-8, -13.6);
      c.quadraticCurveTo(-9.4, -25, -8.6, -38);
      c.closePath();
    }], look.apron, 2.6);
    stroke(ctx, (c) => { c.moveTo(-5.4, -39.4); c.lineTo(-6.8, -50.4); c.moveTo(5.4, -39.4); c.lineTo(6.8, -50.4); }, CINK, 2.2);
    stroke(ctx, (c) => { c.moveTo(-5.6, -35.6); c.lineTo(5.6, -35.6); }, 'rgba(0,0,0,.25)', 1.8);
  }
  if (look.collar && !look.suit && !look.dress) {
    fillStroke(ctx, (c) => { c.moveTo(-6.8, -51.4); c.lineTo(0, -42.6); c.lineTo(6.8, -51.4); c.closePath(); }, look.shirt && look.shirt.toLowerCase() === '#ffffff' ? '#ffffff' : '#ffffff', 2.3);
    stroke(ctx, (c) => { c.moveTo(0, -42.6); c.lineTo(0, -34); }, 'rgba(0,0,0,.28)', 1.8);
  }
  if (look.necklace) {
    const ncol = look.necklaceColor || '#ffffff';
    for (let i = -2; i <= 2; i++) {
      union(ctx, [(c) => ell(c, i * 3.6, -46 + Math.abs(i) * 1.5, 2.6, 2.6)], ncol, 1.5);
    }
  }

  // ---------------- head ----------------
  const R = 17.5;
  const hx = 1.5, hy = -65.5;
  const skinFill = ctx.createLinearGradient(hx - R, hy - R, hx + R + 6, hy + R);
  skinFill.addColorStop(0, shade(skin, 1.12));
  skinFill.addColorStop(0.45, skin);
  skinFill.addColorStop(1, shade(skin, 0.86));

  hairBack(ctx, look, hx, hy, R, skin);

  // ear (behind the head so the head covers its inner half)
  union(ctx, [(c) => ell(c, hx - R + 1.2, hy + 2.8, 4.8, 5.6)], skin, 2.8);
  stroke(ctx, (c) => { c.arc(hx - R + 1.6, hy + 2.8, 2.2, 0.9, 4.3); }, 'rgba(0,0,0,.3)', 1.6);

  // head silhouette: big round head plus the overbite muzzle as one shape
  union(ctx, [
    (c) => c.arc(hx, hy, R, 0, Math.PI * 2),
    (c) => ell(c, hx + 12.2, hy + 7.4, 9.9, 8.3),
  ], skinFill, 3);

  // eyes: two big white ovals side by side
  const e1 = hx + 4.5, e2 = hx + 12.1, ey = hy - 3.4;
  const glassR = look.hair === 'mad' ? 7.6 : 6.8;
  fillStroke(ctx, (c) => ell(c, e1, ey, 4.7, 6.7), '#ffffff', 2.6);
  fillStroke(ctx, (c) => ell(c, e2, ey, 4.7, 6.7), '#ffffff', 2.6);
  for (const ex of [e1, e2]) {
    ctx.beginPath(); ctx.ellipse(ex + 1.0, ey + 0.4, 2.2, 2.9, 0, 0, Math.PI * 2); ctx.fillStyle = '#14110e'; ctx.fill();
    ctx.beginPath(); ctx.arc(ex + 0.2, ey - 1.0, 0.9, 0, Math.PI * 2); ctx.fillStyle = '#ffffff'; ctx.fill();
  }
  if (look.brow && !look.glasses) {
    stroke(ctx, (c) => { c.moveTo(e1 - 4.6, ey - 8.6); c.quadraticCurveTo(e1, ey - 10.4, e1 + 4.2, ey - 8.6); }, look.brow, 2.6);
    stroke(ctx, (c) => { c.moveTo(e2 - 4.2, ey - 8.6); c.quadraticCurveTo(e2, ey - 10.4, e2 + 4.6, ey - 8.6); }, look.brow, 2.6);
  }
  if (look.glasses) {
    for (const ex of [e1, e2]) {
      fillStroke(ctx, (c) => c.arc(ex + 0.2, ey - 0.2, glassR, 0, Math.PI * 2), 'rgba(255,255,255,.16)', 2.5);
      stroke(ctx, (c) => c.arc(ex + 0.2, ey - 0.2, glassR - 1.7, Math.PI * 1.08, Math.PI * 1.42), 'rgba(255,255,255,.85)', 1.5);
    }
    stroke(ctx, (c) => { c.moveTo(e1 + glassR + 0.2, ey - 0.4); c.lineTo(e2 - glassR - 0.1, ey - 0.4); }, CINK, 2.4);
    stroke(ctx, (c) => { c.moveTo(e1 - glassR + 0.3, ey - 0.4); c.lineTo(hx - R + 1.6, ey + 0.6); }, CINK, 2.3);
  }

  // nose bump on the front of the face
  union(ctx, [(c) => ell(c, hx + R + 1.6, hy + 2.6, 4.9, 5.5)], skinFill, 2.8);

  // mouth
  stroke(ctx, (c) => { c.moveTo(hx + 7.6, hy + 8.4); c.quadraticCurveTo(hx + 14, hy + 14.8, hx + 21.6, hy + 7.6); }, CINK, 2.5);
  if (look.beard) {
    union(ctx, [(c) => ell(c, hx + 8.2, hy + 12.4, 13.2, 9.4)], look.beard, 2.8);
    stroke(ctx, (c) => { c.moveTo(hx + 9.2, hy + 10.6); c.quadraticCurveTo(hx + 14.2, hy + 15.6, hx + 20, hy + 10.2); }, 'rgba(0,0,0,.45)', 2);
  }
  if (look.mustache) {
    union(ctx, [(c) => ell(c, hx + 13.8, hy + 6.6, 7.6, 3.1, 0.06)], look.mustache, 2.4);
  }

  // hair on top / hats
  hairFront(ctx, look, hx, hy, R);
  ctx.restore();
}

// Hair that sits behind the head: big shapes (beehive, star hair, spikes).
function hairBack(ctx, look, hx, hy, R, skin) {
  const hair = look.hair || 'short';
  const col = look.hairColor || '#6b4a2b';
  if (hair === 'beehive') {
    const top = hy - R - 34;
    const g = ctx.createLinearGradient(hx - R, 0, hx + R + 2, 0);
    g.addColorStop(0, shade(col, 1.26)); g.addColorStop(0.5, col); g.addColorStop(1, shade(col, 0.72));
    const hive = (c) => {
      c.moveTo(hx - R + 1, hy - 1);
      c.bezierCurveTo(hx - R - 3, hy - R * 0.8, hx - R - 2.2, hy - R - 15, hx - R + 2.6, top + 9);
      c.bezierCurveTo(hx - R + 5.4, top + 0.6, hx + R - 8, top + 0.6, hx + R - 4.4, top + 10);
      c.bezierCurveTo(hx + R + 0.2, hy - R - 14, hx + R + 2, hy - R * 0.8, hx + R - 1, hy - 1);
      c.closePath();
    };
    union(ctx, [hive], g, 3);
    ctx.save();
    ctx.beginPath(); hive(ctx); ctx.clip();
    for (let i = 0; i < 5; i++) {
      stroke(ctx, (c) => { c.ellipse(hx, hy - R - 1 - i * 6.6, R * 0.66, 2.8, 0, 0.2, Math.PI - 0.2); }, 'rgba(0,0,0,.2)', 1.6);
    }
    stroke(ctx, (c) => { c.moveTo(hx - R * 0.5, top + 12); c.quadraticCurveTo(hx - R * 0.62, hy - R - 12, hx - R * 0.34, hy - R * 0.3); }, 'rgba(255,255,255,.4)', 2.6);
    ctx.restore();
  } else if (hair === 'spiky') {
    // a crown of tall points across the top of the head (yellow, same as skin)
    spikeCrown(ctx, hx, hy, R - 3, R + 12.6, -Math.PI * 0.99, -Math.PI * 0.01, 9, col, 3);
  } else if (hair === 'spiky_girl') {
    // star-shaped hair: big points all around the top and sides
    spikeCrown(ctx, hx, hy, R - 2, R + 10.4, -Math.PI * 1.12, Math.PI * 0.12, 8, col, 3);
  }
}

// Hair and hats drawn over the head.
function hairFront(ctx, look, hx, hy, R) {
  const hair = look.hair || 'short';
  const col = look.hairColor || '#6b4a2b';
  if (hair === 'bald') {
    // two hairs on top and the zigzag above the ear
    stroke(ctx, (c) => { c.moveTo(hx - 7.4, hy - R + 1); c.quadraticCurveTo(hx - 5.6, hy - R - 6.4, hx - 1.2, hy - R - 2.2); }, CINK, 2.5);
    stroke(ctx, (c) => { c.moveTo(hx + 0.6, hy - R - 1.8); c.quadraticCurveTo(hx + 4.6, hy - R - 6, hx + 7.8, hy - R - 1); }, CINK, 2.5);
    stroke(ctx, (c) => {
      c.moveTo(hx - R + 1.4, hy - 4.6); c.lineTo(hx - R + 4.2, hy - 8.2); c.lineTo(hx - R + 6.4, hy - 4.8);
      c.lineTo(hx - R + 9.2, hy - 8.2); c.lineTo(hx - R + 11.4, hy - 4.4); c.lineTo(hx - R + 13.4, hy - 7.4);
    }, CINK, 2.3);
  } else if (hair === 'short' || hair === 'glasses') {
    const capPath = (c) => {
      c.moveTo(hx - R - 0.6, hy - 1.8);
      c.bezierCurveTo(hx - R - 2.4, hy - R * 0.96, hx - R * 0.5, hy - R - 3.4, hx + 0.5, hy - R - 3.6);
      c.bezierCurveTo(hx + R * 0.66, hy - R - 3.6, hx + R + 0.5, hy - R * 0.8, hx + R * 1.02, hy - R * 0.36);
      c.bezierCurveTo(hx + R * 0.62, hy - R * 0.76, hx - R * 0.1, hy - R * 0.9, hx - R * 0.52, hy - R * 0.62);
      c.bezierCurveTo(hx - R * 0.84, hy - R * 0.34, hx - R * 0.86, hy - R * 0.2, hx - R - 0.6, hy - 1.8);
      c.closePath();
    };
    union(ctx, [capPath], col, 2.8);
    if (hair === 'glasses') union(ctx, [(c) => roundRect(c, hx - R - 1.4, hy - R * 0.62, 5.4, 11, 2.2)], col, 2.4);
    stroke(ctx, (c) => { c.moveTo(hx - R * 0.6, hy - R * 0.84); c.quadraticCurveTo(hx - R * 0.1, hy - R - 1.2, hx + R * 0.44, hy - R * 0.92); }, 'rgba(255,255,255,.28)', 1.9);
  } else if (hair === 'cap') {
    const hc = look.hatColor || '#d94141';
    const g = ctx.createLinearGradient(hx - R, hy - R - 6, hx + R, hy);
    g.addColorStop(0, shade(hc, 1.22)); g.addColorStop(1, shade(hc, 0.82));
    // the cap sits above the eyes so the face stays clear
    union(ctx, [(c) => {
      c.moveTo(hx - R - 0.8, hy - R * 0.66);
      c.bezierCurveTo(hx - R - 1.4, hy - R - 11.5, hx + R + 1.6, hy - R - 11.5, hx + R + 0.8, hy - R * 0.68);
      c.closePath();
    }], g, 3);
    // hair peeking out at the back
    if (look.hairColor) union(ctx, [(c) => ell(c, hx - R + 1.6, hy - 0.6, 4.4, 5.2, -0.2)], col, 2.6);
    // button, seam and the brim
    union(ctx, [(c) => ell(c, hx, hy - R - 8.2, 2.6, 1.9)], shade(hc, 0.88), 2.2);
    stroke(ctx, (c) => { c.moveTo(hx - 0.6, hy - R - 6.4); c.quadraticCurveTo(hx + 1.6, hy - R * 0.86, hx + 0.6, hy - R * 0.72); }, 'rgba(0,0,0,.24)', 1.8);
    union(ctx, [(c) => {
      c.moveTo(hx + R * 0.1, hy - R * 0.72);
      c.quadraticCurveTo(hx + R + 7.5, hy - R * 0.8, hx + R + 12.8, hy - R * 0.5);
      c.quadraticCurveTo(hx + R + 10.8, hy - R * 0.32, hx + R * 0.25, hy - R * 0.46);
      c.closePath();
    }], shade(hc, 0.84), 2.8);
  } else if (hair === 'old') {
    // fluffy side tufts and a comb-over on a bald head
    union(ctx, [
      (c) => ell(c, hx - R + 2.4, hy + 0.8, 5.0, 6.2, -0.25),
      (c) => ell(c, hx - R + 6.4, hy - R * 0.74, 4.8, 3.4, 0.5),
    ], col, 2.8);
    stroke(ctx, (c) => { c.moveTo(hx - R * 0.42, hy - R + 2.6); c.quadraticCurveTo(hx - 1, hy - R - 3.6, hx + R * 0.46, hy - R + 1.6); }, col, 2.6);
    stroke(ctx, (c) => { c.moveTo(hx - R * 0.24, hy - R + 5.6); c.quadraticCurveTo(hx + 1, hy - R + 0.8, hx + R * 0.62, hy - R * 0.82); }, col, 2.4);
  } else if (hair === 'mad') {
    // wild white tufts at the sides of a bald head
    for (const s of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const a = s < 0 ? Math.PI - 0.12 - i * 0.38 : -0.12 + i * 0.38;
        const nx = -Math.sin(a), ny = Math.cos(a);
        const bx = hx + Math.cos(a) * (R - 2), by = hy - 0.6 + Math.sin(a) * (R - 2);
        const tx = hx + Math.cos(a) * (R + 9.6), ty = hy - 0.6 + Math.sin(a) * (R + 9.6);
        union(ctx, [(c) => { c.moveTo(bx + nx * 3.4, by + ny * 3.4); c.lineTo(tx, ty); c.lineTo(bx - nx * 3.4, by - ny * 3.4); c.closePath(); }], col, 2.4);
      }
    }
    stroke(ctx, (c) => { c.moveTo(hx - R * 0.36, hy - R * 0.82); c.quadraticCurveTo(hx - R * 0.05, hy - R * 1.02, hx + R * 0.26, hy - R * 0.86); }, 'rgba(255,255,255,.6)', 2.2);
  }
}

/** Draw a full character at world pixel position (sx, sy = feet). */
export function drawCharacterAt(ctx, def, ch, time, opts = {}) {
  const look = def.look || {};
  const walking = ch.state === 'walking';
  const working = ch.state === 'working';
  const seed = (def.id.charCodeAt(0) % 7) * 1.3;
  const bob = walking ? Math.abs(Math.sin(time * 11 + seed)) * 2.8 : (working ? Math.abs(Math.sin(time * 4 + seed)) * 1.4 : Math.sin(time * 2 + seed) * 0.7);
  const swing = walking ? Math.sin(time * 11 + seed) : 0;
  const scale = (look.kid ? 0.85 : 1) * 1.05;
  ctx.save();
  ctx.translate(ch.x, ch.y);
  if (opts.selected) {
    ctx.beginPath(); ctx.ellipse(0, 0, 22, 11, 0, 0, Math.PI * 2);
    ctx.strokeStyle = '#ffe95c'; ctx.lineWidth = 3.6; ctx.stroke();
    ctx.strokeStyle = INK; ctx.lineWidth = 1.1; ctx.stroke();
  }
  // soft ground shadow
  const sg = ctx.createRadialGradient(0, 0, 2, 0, 0, 19);
  sg.addColorStop(0, 'rgba(0,0,0,.36)'); sg.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.beginPath(); ctx.ellipse(0, 0, 19, 8.6, 0, 0, Math.PI * 2); ctx.fillStyle = sg; ctx.fill();
  const face = ch.face >= 0 ? 1 : -1;
  ctx.scale(face * scale, scale);
  drawFigure(ctx, look, { bob, swing, working, seed });
  ctx.restore();
}

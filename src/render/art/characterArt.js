// Original stylised cartoon character figures, drawn procedurally.
// Look: bright flat colours, thick dark outlines, big heads with big eyes and an
// overbite muzzle, like the classic yellow cartoon townsfolk.
// Feet at local (0,0); the figure is about 70 px tall (taller with big hair/hats).
import { INK, poly, line, shade } from './helpers.js';

function rr(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y); ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad); ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad); ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}
function fillStroke(ctx, fill, lw = 2.1) {
  ctx.fillStyle = fill; ctx.fill();
  if (lw > 0) { ctx.strokeStyle = INK; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(); }
}
function ellipse(ctx, x, y, rx, ry, fill, lw = 2.1, rot = 0) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); fillStroke(ctx, fill, lw);
}
function skinGrad(ctx, skin, cy, r) {
  const g = ctx.createRadialGradient(-r * 0.35, cy - r * 0.4, r * 0.15, 0, cy, r * 1.25);
  g.addColorStop(0, shade(skin, 1.1));
  g.addColorStop(0.6, skin);
  g.addColorStop(1, shade(skin, 0.9));
  return g;
}

/** Draw a character figure at the current context origin (feet). */
export function drawFigure(ctx, look, opts = {}) {
  const { bob = 0, swing = 0, working = false, seed = 0 } = opts;
  const skin = look.skin || '#ffd90f';
  const ink = INK;
  const t = Date.now() / 160 + seed;
  ctx.save();
  ctx.translate(0, -bob);
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';

  // ---------------- legs / shoes ----------------
  const legCol = look.pants || '#555';
  if (look.dress) {
    const s = look.dressColor || '#ff7a59';
    // legs (skin) + shoes
    const l1 = Math.max(0, swing) * 2, l2 = Math.max(0, -swing) * 2;
    rr(ctx, -6.4, -11 + l1, 4.8, 10, 2.2); fillStroke(ctx, skin, 1.8);
    rr(ctx, 1.6, -11 + l2, 4.8, 10, 2.2); fillStroke(ctx, skin, 1.8);
    rr(ctx, -8.2, -3.4 + l1, 7.4, 3.8, 1.8); fillStroke(ctx, '#2b2b2b', 1.6);
    rr(ctx, 1.4, -3.4 + l2, 7.4, 3.8, 1.8); fillStroke(ctx, '#2b2b2b', 1.6);
    // dress
    const g = ctx.createLinearGradient(-11, -38, 11, -8);
    g.addColorStop(0, shade(s, 1.12)); g.addColorStop(1, shade(s, 0.86));
    poly(ctx, [{ x: -8, y: -37 }, { x: 8, y: -37 }, { x: 12, y: -9 }, { x: -12, y: -9 }], g, ink, 2.1);
    if (look.longDress) rr(ctx, -11, -11, 22, 8, 4), fillStroke(ctx, s, 2.0);
  } else {
    const l1 = Math.max(0, swing) * 2.2, l2 = Math.max(0, -swing) * 2.2;
    // shorts (Bart) or trousers
    const short = look.shorts;
    const lc = short ? (look.shortsColor || legCol) : legCol;
    if (short) {
      rr(ctx, -6.8, -15 + l1, 6, 8, 2.6); fillStroke(ctx, lc, 1.9);
      rr(ctx, 0.8, -15 + l2, 6, 8, 2.6); fillStroke(ctx, lc, 1.9);
      rr(ctx, -6.2, -8.4 + l1, 4.8, 7, 2.2); fillStroke(ctx, skin, 1.7);
      rr(ctx, 1.4, -8.4 + l2, 4.8, 7, 2.2); fillStroke(ctx, skin, 1.7);
    } else {
      rr(ctx, -6.6, -16 + l1, 5.8, 15 - l1, 2.6); fillStroke(ctx, lc, 1.9);
      rr(ctx, 0.8, -16 + l2, 5.8, 15 - l2, 2.6); fillStroke(ctx, lc, 1.9);
    }
    rr(ctx, -8, -3.6 + l1, 7.6, 4, 2); fillStroke(ctx, look.shoes || '#2b2b2b', 1.7);
    rr(ctx, 0.4, -3.6 + l2, 7.6, 4, 2); fillStroke(ctx, look.shoes || '#2b2b2b', 1.7);
  }

  // ---------------- torso ----------------
  const shirt = look.dress ? look.dressColor : (look.shirt || '#ffffff');
  const shirtG = ctx.createLinearGradient(0, -40, 0, -12);
  shirtG.addColorStop(0, shade(shirt, 1.08)); shirtG.addColorStop(1, shade(shirt, 0.88));
  if (look.belly) {
    // round belly poking out in front (right side)
    ctx.beginPath(); ctx.ellipse(2.8, -21, 12, 11.5, 0, 0, Math.PI * 2); fillStroke(ctx, shirtG, 2.2);
    // shirt hem shadow
    ctx.beginPath(); ctx.arc(3.2, -21, 11, 0.35, 1.5); ctx.strokeStyle = 'rgba(0,0,0,.14)'; ctx.lineWidth = 2; ctx.stroke();
    // collar
    poly(ctx, [{ x: -5, y: -37 }, { x: 0.5, y: -31 }, { x: 6, y: -37 }], shade(shirt, 0.93), ink, 1.8);
  }
  rr(ctx, -9.4, -38, 18.8, 23, 6); fillStroke(ctx, shirtG, 2.2);
  if (look.labcoat) {
    line(ctx, 0.3, -37, 0.3, -16, shade(shirt, 0.72), 1.4);
    poly(ctx, [{ x: -4.5, y: -38 }, { x: 0.3, y: -32.5 }, { x: 5, y: -38 }], '#bfe6ff', ink, 1.4);
    rr(ctx, 3.5, -25, 3, 4, 1); fillStroke(ctx, shade(shirt, 0.82), 0.9);
  }
  if (look.suit) {
    poly(ctx, [{ x: -5.5, y: -38 }, { x: 0.3, y: -28.5 }, { x: 6, y: -38 }], '#ffffff', ink, 1.5);
    line(ctx, 0.3, -28.5, 0.3, -23, '#b03030', 2.4);
  }
  if (look.collar && !look.suit) {
    poly(ctx, [{ x: -5.5, y: -38 }, { x: 0.3, y: -32.5 }, { x: 6, y: -38 }], '#ffffff', ink, 1.6);
  }
  if (look.apron) {
    rr(ctx, -5.5, -27, 13, 16, 3); fillStroke(ctx, look.apron, 1.7);
    line(ctx, -5.5, -27, 7.5, -27, ink, 1.5);
  }
  if (look.necklace) {
    const ncol = look.necklaceColor || '#ffffff';
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath(); ctx.arc(i * 3 + 0.5, -35.5 + Math.abs(i) * 0.9, 1.7, 0, Math.PI * 2);
      fillStroke(ctx, ncol, 0.9);
    }
  }

  // ---------------- arms ----------------
  const armCol = look.dress ? skin : (look.sleeves || shirt);
  const aL = working ? -0.9 + Math.sin(t) * 0.5 : swing * 0.55;
  const aR = working ? 0.9 - Math.sin(t) * 0.5 : -swing * 0.55;
  for (const [sx, ang] of [[-9.4, aL], [9.6, aR]]) {
    ctx.save(); ctx.translate(sx, -34); ctx.rotate(ang);
    const left = sx < 0;
    rr(ctx, left ? -4 : -1.8, -1, 5, 15, 2.4); fillStroke(ctx, armCol, 1.9);
    ellipse(ctx, left ? -1.5 : 0.7, 15.4, 3.1, 3.1, skin, 1.7);
    ctx.restore();
  }

  // ---------------- head ----------------
  const hx = 0.5, hy = -51.5, R = 12.6;
  drawHair(ctx, look, hx, hy, true, skin);
  // head circle with soft shading
  ctx.beginPath(); ctx.arc(hx, hy, R, 0, Math.PI * 2); fillStroke(ctx, skinGrad(ctx, skin, hy, R), 2.3);
  // cheek shade
  ctx.beginPath(); ctx.arc(hx + 3, hy + 5, R * 0.82, 0.3, 1.3); ctx.strokeStyle = 'rgba(160,90,0,.12)'; ctx.lineWidth = 2.4; ctx.stroke();

  // ear
  ellipse(ctx, hx - R + 0.6, hy + 2.2, 3.1, 3.6, skin, 1.8);
  ctx.beginPath(); ctx.arc(hx - R + 0.8, hy + 2.2, 1.3, 0.6, 4.2); ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = 1; ctx.stroke();

  // overbite muzzle
  ctx.beginPath();
  ctx.ellipse(hx + R - 0.4, hy + 6.4, 5.6, 4.4, 0.12, 0, Math.PI * 2);
  fillStroke(ctx, skinGrad(ctx, skin, hy + 6, 6), 2.0);
  // cover the seam between head and muzzle
  ctx.beginPath(); ctx.ellipse(hx + R - 1.4, hy + 5.2, 4.0, 3.2, 0.12, 0, Math.PI * 2);
  ctx.fillStyle = skin; ctx.fill();

  // eyes: two tall white ovals side by side, pupils looking right
  const e1 = hx + 1.9, e2 = hx + 8.4, ey = hy - 3.2;
  for (const [ex, erx] of [[e1, 3.5], [e2, 3.5]]) {
    ellipse(ctx, ex, ey, erx, 4.6, '#ffffff', 1.8);
  }
  // pupils (a little toward the facing side)
  const lookX = 1.05, lookY = 0.2;
  ctx.beginPath(); ctx.arc(e1 + lookX, ey + lookY, 1.75, 0, Math.PI * 2); ctx.fillStyle = ink; ctx.fill();
  ctx.beginPath(); ctx.arc(e2 + lookX, ey + lookY, 1.75, 0, Math.PI * 2); ctx.fillStyle = ink; ctx.fill();
  // eyelid line / brows
  if (look.brow) {
    line(ctx, e1 - 3.4, ey - 5.6, e1 + 2.4, ey - 6.4, look.brow, 2.0);
    line(ctx, e2 - 2.2, ey - 6.4, e2 + 3.4, ey - 5.6, look.brow, 2.0);
  }
  if (look.glasses) {
    ctx.save();
    ctx.strokeStyle = ink; ctx.lineWidth = 2.0;
    ctx.beginPath(); ctx.arc(e1 + 0.4, ey, 5.1, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(e2 + 0.4, ey, 5.1, 0, Math.PI * 2); ctx.stroke();
    line(ctx, e1 + 5.4, ey - 0.4, e2 - 4.6, ey - 0.4, ink, 1.8);
    line(ctx, e1 - 4.6, ey - 0.2, hx - R + 0.8, ey + 0.6, ink, 1.7);
    ctx.restore();
  }
  // nose bump on the front of the face
  ellipse(ctx, hx + R + 0.2, hy + 2.6, 3.4, 3.9, skin, 1.9);
  // mouth on the muzzle
  if (look.beard) {
    ctx.beginPath(); ctx.arc(hx + 2.6, hy + 5.6, 11.0, 0.12, Math.PI - 0.22); ctx.closePath(); fillStroke(ctx, look.beard, 1.8);
    ctx.beginPath(); ctx.arc(hx + 3.2, hy + 6.2, 3.6, 0.2, Math.PI - 0.3); ctx.closePath(); fillStroke(ctx, '#5a3a2a', 1.1);
  } else if (look.mustache) {
    ctx.beginPath(); ctx.ellipse(hx + 7.4, hy + 6.6, 6.2, 2.7, 0.08, 0, Math.PI * 2); fillStroke(ctx, look.mustache, 1.5);
  } else {
    ctx.beginPath(); ctx.arc(hx + 6.2, hy + 5.6, 3.9, 0.35, Math.PI - 0.5); ctx.strokeStyle = ink; ctx.lineWidth = 1.8; ctx.stroke();
  }
  // hair in front / hats
  drawHair(ctx, look, hx, hy, false, skin);
  ctx.restore();
}

function drawHair(ctx, look, hx, hy, behind, skin) {
  const hair = look.hair || 'short';
  const col = look.hairColor || '#6b4a2b';
  const ink = INK;
  if (behind) {
    switch (hair) {
      case 'beehive': {
        // tall blue beehive: stacked rounded tube with a curled top
        const g = ctx.createLinearGradient(hx - 12, 0, hx + 12, 0);
        g.addColorStop(0, shade(col, 1.16)); g.addColorStop(0.55, col); g.addColorStop(1, shade(col, 0.78));
        ctx.beginPath();
        ctx.moveTo(hx - 11.5, hy + 3);
        ctx.quadraticCurveTo(hx - 15, hy - 13, hx - 12.5, hy - 29);
        ctx.quadraticCurveTo(hx - 11, hy - 41, hx - 1, hy - 41);
        ctx.quadraticCurveTo(hx + 10, hy - 41, hx + 11, hy - 29);
        ctx.quadraticCurveTo(hx + 13.5, hy - 13, hx + 10.5, hy + 3);
        ctx.closePath();
        fillStroke(ctx, g, 2.3);
        // strands
        ctx.strokeStyle = 'rgba(0,0,0,.2)'; ctx.lineWidth = 1.4;
        for (let i = 0; i < 4; i++) {
          ctx.beginPath(); ctx.ellipse(hx, hy - 7 - i * 8.5, 10, 3.2, 0, 0.15, Math.PI - 0.15); ctx.stroke();
        }
        ctx.beginPath(); ctx.moveTo(hx - 5, hy - 35); ctx.quadraticCurveTo(hx, hy - 39, hx + 4, hy - 36); ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 2; ctx.stroke();
        break;
      }
      case 'spiky': case 'spiky_girl': {
        // star-burst hair behind the head
        const spikes = hair === 'spiky_girl' ? 12 : 9;
        const a0 = hair === 'spiky_girl' ? 0 : Math.PI * 0.94, a1 = hair === 'spiky_girl' ? Math.PI * 2 : Math.PI * 2.06;
        ctx.beginPath();
        for (let i = 0; i <= spikes * 2; i++) {
          const a = a0 + ((a1 - a0) * i) / (spikes * 2);
          const rr = i % 2 === 0 ? 13.5 : (hair === 'spiky_girl' ? 21 : 19);
          const px = hx - 1 + Math.cos(a) * rr, py = hy - 1 + Math.sin(a) * rr;
          if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.closePath(); fillStroke(ctx, col, 2.2);
        break;
      }
      case 'short': case 'glasses': case 'cap': case 'old': case 'mad': {
        // back mass of hair around the head
        ctx.beginPath(); ctx.arc(hx - 1.8, hy - 1.7, 13.0, 0, Math.PI * 2); fillStroke(ctx, hair === 'mad' ? '#f2f2f2' : col, 2.1);
        break;
      }
      default: break;
    }
    return;
  }
  // hair on top / front details
  switch (hair) {
    case 'bald': {
      // two little "M" hairs on top and a zigzag over the ear
      ctx.strokeStyle = col; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(hx - 6, hy - 11.6); ctx.quadraticCurveTo(hx - 3.2, hy - 17, hx + 0.6, hy - 12.8); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(hx - 0.4, hy - 12.4); ctx.quadraticCurveTo(hx + 3, hy - 16.6, hx + 6.4, hy - 12.2); ctx.stroke();
      // zigzag in front of the ear
      ctx.beginPath();
      ctx.moveTo(hx - 11.8, hy - 4.5);
      ctx.lineTo(hx - 9.4, hy - 6.6); ctx.lineTo(hx - 8.2, hy - 4.4); ctx.lineTo(hx - 6.2, hy - 6.4); ctx.lineTo(hx - 5.0, hy - 4.2);
      ctx.lineTo(hx - 3.2, hy - 6.2);
      ctx.lineWidth = 1.9; ctx.stroke();
      break;
    }
    case 'spiky': case 'spiky_girl': {
      // front spikes over the forehead line
      const n = hair === 'spiky_girl' ? 6 : 7;
      for (let i = 0; i < n; i++) {
        const bx = hx - 8 + i * ((hair === 'spiky_girl' ? 17 : 16) / (n - 1));
        const tipX = bx + 4.6, tipY = hy - 13.5 - (i % 2 ? 3 : 6);
        poly(ctx, [{ x: bx - 3.2, y: hy - 7.5 }, { x: tipX, y: tipY }, { x: bx + 3.4, y: hy - 8.6 }], col, ink, 1.9);
      }
      break;
    }
    case 'short': case 'glasses': {
      // neat side-parted cap of hair
      ctx.beginPath();
      ctx.moveTo(hx - 13, hy - 1.5);
      ctx.quadraticCurveTo(hx - 15, hy - 14, hx - 3, hy - 15.5);
      ctx.quadraticCurveTo(hx + 9, hy - 15.5, hx + 11.4, hy - 7.2);
      ctx.quadraticCurveTo(hx + 6, hy - 10.4, hx + 0.6, hy - 10.8);
      ctx.quadraticCurveTo(hx - 6.4, hy - 11, hx - 9.4, hy - 5.2);
      ctx.quadraticCurveTo(hx - 10.2, hy - 2.6, hx - 13, hy - 1.5);
      ctx.closePath(); fillStroke(ctx, col, 2.0);
      if (hair === 'glasses') {
        // sideburn
        rr(ctx, hx - 12.4, hy - 5.4, 4.2, 9, 1.6); fillStroke(ctx, col, 1.4);
      }
      if (hair === 'short') ctx.strokeStyle = 'rgba(255,255,255,.18)', ctx.lineWidth = 1.6, ctx.beginPath(), ctx.moveTo(hx - 8, hy - 11.5), ctx.quadraticCurveTo(hx - 2, hy - 13.6, hx + 5, hy - 12.4), ctx.stroke();
      break;
    }
    case 'mad': {
      // wild white side tufts
      for (const s of [-1, 1]) {
        for (let i = 0; i < 4; i++) {
          const a = s < 0 ? Math.PI - 0.15 - i * 0.28 : -0.15 + i * 0.28;
          const px = hx + 0.4 + Math.cos(a) * 11.5, py = hy - 2 + Math.sin(a) * 11.5;
          const qx = hx + 0.4 + Math.cos(a) * (20 + (i % 2) * 3), qy = hy - 2 + Math.sin(a) * (20 + (i % 2) * 3);
          poly(ctx, [{ x: px, y: py - 3 }, { x: qx, y: qy }, { x: px, y: py + 3.4 }], '#f2f2f2', ink, 1.8);
        }
      }
      // bald top shine
      ctx.beginPath(); ctx.ellipse(hx - 3, hy - 10.4, 4.2, 1.6, -0.35, 0, Math.PI * 2); ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.fill();
      break;
    }
    case 'old': {
      // tuft above the ear and thin comb-over strands
      ellipse(ctx, hx - 9.4, hy - 7.6, 4.8, 4.0, col, 1.8, -0.4);
      ctx.strokeStyle = col; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(hx - 5.4, hy - 11.2); ctx.quadraticCurveTo(hx + 0.2, hy - 16.8, hx + 6.4, hy - 12.4); ctx.stroke();
      break;
    }
    case 'cap': {
      // baseball cap: crown + brim to the right + button
      const hc = look.hatColor || '#d94141';
      ctx.beginPath(); ctx.arc(hx, hy - 1.4, 13.2, Math.PI + 0.02, -0.02); ctx.closePath();
      const g = ctx.createLinearGradient(hx - 12, hy - 14, hx + 12, hy);
      g.addColorStop(0, shade(hc, 1.2)); g.addColorStop(1, shade(hc, 0.82));
      fillStroke(ctx, g, 2.2);
      // brim
      poly(ctx, [{ x: hx + 2, y: hy - 7 }, { x: hx + 19.5, y: hy - 4.4 }, { x: hx + 19, y: hy - 0.8 }, { x: hx + 5, y: hy - 1.8 }], shade(hc, 0.92), ink, 2.0);
      // seam + button
      ctx.beginPath(); ctx.moveTo(hx - 1, hy - 14.2); ctx.quadraticCurveTo(hx + 1.5, hy - 9, hx + 0.4, hy - 4.8); ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = 1.3; ctx.stroke();
      ellipse(ctx, hx, hy - 14.6, 2.0, 1.6, shade(hc, 0.85), 1.4);
      break;
    }
    default: break;
  }
}


/** Draw a full character at world pixel position (sx, sy = feet). */
export function drawCharacterAt(ctx, def, ch, time, opts = {}) {
  const look = def.look || {};
  const walking = ch.state === 'walking';
  const working = ch.state === 'working';
  const seed = (def.id.charCodeAt(0) % 7) * 1.3;
  const bob = walking ? Math.abs(Math.sin(time * 11 + seed)) * 2.6 : (working ? Math.abs(Math.sin(time * 4 + seed)) * 1.3 : Math.sin(time * 2 + seed) * 0.7);
  const swing = walking ? Math.sin(time * 11 + seed) : 0;
  ctx.save();
  ctx.translate(ch.x, ch.y);
  if (opts.selected) {
    ctx.beginPath(); ctx.ellipse(0, 0, 21, 10.5, 0, 0, Math.PI * 2);
    ctx.strokeStyle = '#ffe95c'; ctx.lineWidth = 3.6; ctx.stroke();
    ctx.strokeStyle = INK; ctx.lineWidth = 1.1; ctx.stroke();
  }
  // soft ground shadow
  const sg = ctx.createRadialGradient(0, 0, 2, 0, 0, 17);
  sg.addColorStop(0, 'rgba(0,0,0,.34)'); sg.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.beginPath(); ctx.ellipse(0, 0, 17, 8, 0, 0, Math.PI * 2); ctx.fillStyle = sg; ctx.fill();
  const face = ch.face >= 0 ? 1 : -1;
  ctx.scale(face * 1.04, 1.04);
  drawFigure(ctx, look, { bob, swing, working, seed });
  ctx.restore();
}

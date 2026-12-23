// Original stylised character figures, drawn procedurally.
// Feet at local (0,0); the figure is about 66 px tall at 100% (taller with big hair/hats).
import { INK, poly, line } from './helpers.js';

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
function fillStroke(ctx, fill, lw = 1.8) {
  ctx.fillStyle = fill; ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.stroke();
}

/** Draw a character figure at the current context origin (feet). */
export function drawFigure(ctx, look, opts = {}) {
  const { bob = 0, swing = 0, working = false, seed = 0 } = opts;
  const skin = look.skin || '#ffd90f';
  const ink = INK;
  ctx.save();
  ctx.translate(0, -bob);

  // legs
  const legCol = look.pants || '#555';
  if (look.dress) {
    const s = look.dressColor || '#ff7a59';
    poly(ctx, [{ x: -6, y: -26 }, { x: 6, y: -26 }, { x: 11, y: -8 }, { x: -11, y: -8 }], s, ink, 1.8);
    if (!look.longDress) {
      rr(ctx, -6, -9 + swing * 1.5, 4.6, 9, 2); fillStroke(ctx, skin, 1.5);
      rr(ctx, 1.4, -9 - swing * 1.5, 4.6, 9, 2); fillStroke(ctx, skin, 1.5);
    }
    rr(ctx, -8, -3, 6, 3.6, 1.8); fillStroke(ctx, ink, 0);
    rr(ctx, 2, -3, 6, 3.6, 1.8); fillStroke(ctx, ink, 0);
  } else {
    rr(ctx, -6.4, -15 + Math.max(0, swing) * 2.2, 5.6, 15 - Math.max(0, swing) * 2.2, 2.4); fillStroke(ctx, legCol, 1.6);
    rr(ctx, 0.8, -15 + Math.max(0, -swing) * 2.2, 5.6, 15 - Math.max(0, -swing) * 2.2, 2.4); fillStroke(ctx, legCol, 1.6);
    // shoes
    rr(ctx, -7.5, -3.6 + Math.max(0, swing) * 1.2, 7.4, 3.8, 1.8); fillStroke(ctx, look.shoes || '#2b2b2b', 1.4);
    rr(ctx, 0.4, -3.6 + Math.max(0, -swing) * 1.2, 7.4, 3.8, 1.8); fillStroke(ctx, look.shoes || '#2b2b2b', 1.4);
  }

  // torso
  const shirt = look.dress ? look.dressColor : (look.shirt || '#ffffff');
  if (look.belly) {
    ctx.beginPath(); ctx.ellipse(1.5, -19, 11.5, 10, 0, 0, Math.PI * 2); fillStroke(ctx, shirt, 1.8);
  }
  rr(ctx, -9, -37, 18, 22, 6); fillStroke(ctx, shirt, 1.8);
  if (look.labcoat) {
    line(ctx, 0, -36, 0, -17, shadeSafe(shirt, 0.8), 1.2);
    poly(ctx, [{ x: -4, y: -37 }, { x: 0, y: -32 }, { x: 4, y: -37 }], '#bfe6ff', ink, 1.2);
  }
  if (look.suit) {
    poly(ctx, [{ x: -5, y: -37 }, { x: 0, y: -28 }, { x: 5, y: -37 }], '#ffffff', ink, 1.2);
    line(ctx, 0, -28, 0, -22, '#b03030', 2.2);
  }
  if (look.collar) {
    poly(ctx, [{ x: -5, y: -37 }, { x: 0, y: -32 }, { x: 5, y: -37 }], '#ffffff', ink, 1.3);
  }
  if (look.apron) {
    rr(ctx, -6, -26, 12, 15, 3); fillStroke(ctx, look.apron, 1.4);
    line(ctx, -6, -26, 6, -26, ink, 1.2);
  }
  if (look.necklace) {
    ctx.fillStyle = '#ffffff'; ctx.strokeStyle = ink; ctx.lineWidth = 0.8;
    for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.arc(i * 3, -35 + Math.abs(i) * 0.7, 1.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
  }

  // arms
  const armCol = look.dress ? skin : (look.sleeves || shirt);
  const aL = working ? -0.9 + Math.sin(Date.now() / 160 + seed) * 0.5 : swing * 0.6;
  const aR = working ? 0.9 - Math.sin(Date.now() / 160 + seed) * 0.5 : -swing * 0.6;
  for (const [sx, ang] of [[-9, aL], [9, aR]]) {
    ctx.save(); ctx.translate(sx, -33); ctx.rotate(ang);
    rr(ctx, sx < 0 ? -4 : -1, 0, 4.6, 15, 2.3); fillStroke(ctx, armCol, 1.5);
    ctx.beginPath(); ctx.arc(sx < 0 ? -1.6 : 1.6, 15.5, 2.9, 0, Math.PI * 2); fillStroke(ctx, skin, 1.4);
    ctx.restore();
  }

  // head
  const hx = 0, hy = -49;
  // hair behind the head
  drawHair(ctx, look, hx, hy, true);
  ctx.beginPath(); ctx.arc(hx, hy, 10.4, 0, Math.PI * 2); fillStroke(ctx, skin, 1.9);
  // ear
  ctx.beginPath(); ctx.arc(hx - 9.6, hy + 1.5, 2.4, 0, Math.PI * 2); fillStroke(ctx, skin, 1.3);
  // eyes
  for (const ex of [hx + 2.2, hx + 8.4]) {
    ctx.beginPath(); ctx.ellipse(ex, hy - 2.4, 3.1, 3.9, 0, 0, Math.PI * 2); fillStroke(ctx, '#ffffff', 1.2);
    ctx.beginPath(); ctx.arc(ex + 1.0, hy - 1.8, 1.5, 0, Math.PI * 2); ctx.fillStyle = ink; ctx.fill();
  }
  if (look.glasses) {
    ctx.beginPath(); ctx.arc(hx + 2.2, hy - 2.4, 4.6, 0, Math.PI * 2); ctx.strokeStyle = ink; ctx.lineWidth = 1.7; ctx.stroke();
    ctx.beginPath(); ctx.arc(hx + 8.4, hy - 2.4, 4.6, 0, Math.PI * 2); ctx.strokeStyle = ink; ctx.lineWidth = 1.7; ctx.stroke();
    line(ctx, hx + 6.8, hy - 2.4, hx + 3.8, hy - 2.4, ink, 1.5);
  }
  // nose
  ctx.beginPath(); ctx.ellipse(hx + 12.6, hy + 2.2, 3.6, 2.9, -0.2, 0, Math.PI * 2); fillStroke(ctx, skin, 1.6);
  // mouth / moustache / beard
  if (look.beard) {
    ctx.beginPath(); ctx.arc(hx + 2.5, hy + 4.2, 9.6, 0.05, Math.PI - 0.15); ctx.closePath(); fillStroke(ctx, look.beard, 1.4);
    ctx.beginPath(); ctx.arc(hx + 4.5, hy + 5.2, 3.6, 0, Math.PI * 2); ctx.fillStyle = look.beard; ctx.fill();
  } else if (look.mustache) {
    ctx.beginPath(); ctx.ellipse(hx + 6.6, hy + 5.6, 5.6, 2.4, 0, 0, Math.PI * 2); fillStroke(ctx, look.mustache, 1.2);
  } else {
    ctx.beginPath(); ctx.arc(hx + 5, hy + 4.2, 4.2, 0.25, Math.PI - 0.35); ctx.strokeStyle = ink; ctx.lineWidth = 1.7; ctx.lineCap = 'round'; ctx.stroke();
  }
  // hair in front / hats
  drawHair(ctx, look, hx, hy, false);
  ctx.restore();
}

function shadeSafe(hex, f) { return hex; }

function drawHair(ctx, look, hx, hy, behind) {
  const hair = look.hair || 'short';
  const col = look.hairColor || '#6b4a2b';
  const ink = INK;
  if (!behind) {
    switch (hair) {
      case 'bald': {
        // two hairs + side tufts
        ctx.strokeStyle = col; ctx.lineWidth = 1.8; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(hx - 4, hy - 10.4); ctx.quadraticCurveTo(hx - 1, hy - 14.5, hx + 3, hy - 11.6); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(hx + 1, hy - 10.6); ctx.quadraticCurveTo(hx + 4, hy - 14, hx + 7, hy - 11.4); ctx.stroke();
        ctx.beginPath(); ctx.arc(hx - 9.4, hy - 3, 2.6, 0, Math.PI * 2); ctx.fillStyle = col; ctx.fill();
        break;
      }
      case 'spiky': case 'spiky_girl': {
        const spikes = hair === 'spiky_girl' ? 11 : 7;
        ctx.beginPath();
        for (let i = 0; i < spikes; i++) {
          const a0 = Math.PI + (i / spikes) * Math.PI * (hair === 'spiky_girl' ? 2 : 1);
          const a1 = Math.PI + ((i + 0.5) / spikes) * Math.PI * (hair === 'spiky_girl' ? 2 : 1);
          const a2 = Math.PI + ((i + 1) / spikes) * Math.PI * (hair === 'spiky_girl' ? 2 : 1);
          const r0 = 11.5, r1 = hair === 'spiky_girl' ? 19 : 17;
          const p0 = { x: hx + Math.cos(a0) * r0, y: hy + Math.sin(a0) * r0 };
          const p1 = { x: hx + Math.cos(a1) * r1, y: hy + Math.sin(a1) * r1 };
          const p2 = { x: hx + Math.cos(a2) * r0, y: hy + Math.sin(a2) * r0 };
          if (i === 0) ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y);
        }
        ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = 1.7; ctx.lineJoin = 'round'; ctx.stroke();
        break;
      }
      case 'short': case 'glasses': {
        ctx.beginPath(); ctx.arc(hx, hy, 11, Math.PI + 0.18, -0.18, false); ctx.quadraticCurveTo(hx + 4, hy - 6.4, hx - 10.4, hy - 2.4); ctx.closePath();
        ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = 1.6; ctx.stroke();
        break;
      }
      case 'mad': {
        for (const s of [-1, 1]) {
          for (let i = 0; i < 4; i++) {
            const a = (s < 0 ? Math.PI - 0.25 - i * 0.3 : -0.25 + i * 0.3);
            const p0 = { x: hx + Math.cos(a) * 9, y: hy + Math.sin(a) * 9 };
            const p1 = { x: hx + Math.cos(a + 0.12 * s) * 18, y: hy + Math.sin(a + 0.12 * s) * 18 };
            const p2 = { x: hx + Math.cos(a + 0.24 * s) * 9, y: hy + Math.sin(a + 0.24 * s) * 9 };
            poly(ctx, [p0, p1, p2], col, ink, 1.4);
          }
        }
        break;
      }
      case 'old': {
        ctx.beginPath(); ctx.arc(hx - 10, hy - 1, 4.4, 0.6, Math.PI * 1.5); ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = 1.3; ctx.stroke();
        break;
      }
      case 'cap': {
        // hat crown + brim
        ctx.beginPath(); ctx.arc(hx, hy - 2, 11.2, Math.PI + 0.05, -0.05); ctx.closePath();
        ctx.fillStyle = look.hatColor || col; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = 1.8; ctx.stroke();
        poly(ctx, [{ x: hx + 3, y: hy - 6 }, { x: hx + 17, y: hy - 3.5 }, { x: hx + 16, y: hy - 0.5 }, { x: hx + 5, y: hy - 2.4 }], look.hatColor || col, ink, 1.6);
        break;
      }
      default: break;
    }
  } else {
    switch (hair) {
      case 'beehive': {
        rr(ctx, hx - 9.5, hy - 52, 21, 46, 10); fillStroke(ctx, col, 1.9);
        ctx.beginPath(); ctx.ellipse(hx + 1, hy - 3, 10.6, 6, 0, 0, Math.PI); ctx.fillStyle = col; ctx.fill();
        line(ctx, hx - 4, hy - 44, hx + 2, hy - 30, 'rgba(255,255,255,.25)', 2);
        for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(hx - 2 + i * 3.4, hy - 44 + i * 8, 4.6, Math.PI * 0.15, Math.PI * 0.85); ctx.strokeStyle = 'rgba(0,0,0,.2)'; ctx.lineWidth = 1.3; ctx.stroke(); }
        break;
      }
      case 'spiky_girl': {
        // hair behind the head already covered by front spikes; add back mass
        ctx.beginPath(); ctx.arc(hx - 1, hy - 1, 12.5, 0, Math.PI * 2); ctx.fillStyle = col; ctx.fill();
        break;
      }
      case 'short': case 'glasses': case 'cap': case 'old': case 'mad': {
        ctx.beginPath(); ctx.arc(hx - 1, hy, 11.2, 0, Math.PI * 2); ctx.fillStyle = hair === 'mad' ? '#f2f2f2' : col; ctx.fill();
        break;
      }
      case 'spiky': {
        ctx.beginPath(); ctx.arc(hx - 1, hy, 11.6, 0, Math.PI * 2); ctx.fillStyle = col; ctx.fill();
        break;
      }
      default: break;
    }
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
  ctx.save();
  ctx.translate(ch.x, ch.y);
  if (opts.selected) {
    ctx.beginPath(); ctx.ellipse(0, 0, 19, 9.5, 0, 0, Math.PI * 2);
    ctx.strokeStyle = '#ffe95c'; ctx.lineWidth = 3.2; ctx.stroke();
    ctx.strokeStyle = INK; ctx.lineWidth = 1; ctx.stroke();
  }
  ctx.beginPath(); ctx.ellipse(0, 0, 13.5, 6.4, 0, 0, Math.PI * 2); ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.fill();
  const face = ch.face >= 0 ? 1 : -1;
  ctx.scale(face, 1);
  drawFigure(ctx, look, { bob, swing, working, seed });
  ctx.restore();
}

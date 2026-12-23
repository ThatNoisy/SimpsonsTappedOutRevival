// Achievements + daily challenges.
import { ACHIEVEMENTS, DAILY_POOL } from '../data/achievements.js';
import { localDateStr } from './economy.js';

function seededPick(dateStr, count) {
  // deterministic hash → pick `count` distinct entries from the pool in a stable order
  let h = 2166136261;
  for (let i = 0; i < dateStr.length; i++) { h ^= dateStr.charCodeAt(i); h = Math.imul(h, 16777619); }
  const arr = DAILY_POOL.map((p, i) => ({ p, k: Math.imul(h ^ (i + 1), 2654435761) >>> 0 }));
  arr.sort((a, b) => a.k - b.k);
  return arr.slice(0, count).map((x) => x.p);
}

export function ensureDaily(game) {
  const st = game.state;
  const today = localDateStr();
  if (st.daily && st.daily.date === today) return false;
  const picks = seededPick(today, 3);
  const stats = st.stats;
  st.daily = {
    date: today,
    items: picks.map((p) => ({ id: p.id, n: p.n, stat: p.stat, name: p.name, reward: p.reward, claimed: false })),
    base: {},
  };
  for (const p of picks) st.daily.base[p.stat] = stats[p.stat] || 0;
  if (st.flags.dailySeen !== today) {
    st.flags.dailySeen = today;
    game.toast('New daily challenges are ready!', 'gold');
  }
  return true;
}

export function dailyProgress(game, item) {
  const st = game.state;
  const base = (st.daily && st.daily.base[item.stat]) || 0;
  return Math.max(0, Math.min(item.n, (st.stats[item.stat] || 0) - base));
}

export function dailyLabel(item) {
  return item.name.replace('@n', item.n);
}

export function claimDaily(game, id) {
  const st = game.state;
  if (!st.daily) return false;
  const item = st.daily.items.find((i) => i.id === id);
  if (!item || item.claimed) return false;
  if (dailyProgress(game, item) < item.n) return false;
  item.claimed = true;
  const r = item.reward || {};
  if (r.cash) game.addCash(r.cash);
  if (r.donuts) game.addDonuts(r.donuts);
  game.toast(`Daily challenge complete: +${r.cash ? '$' + r.cash : ''}${r.cash && r.donuts ? ' ' : ''}${r.donuts ? r.donuts + ' donut' + (r.donuts > 1 ? 's' : '') : ''}`, 'gold');
  game.sfx('quest');
  return true;
}

export function checkAchievements(game) {
  const st = game.state;
  let any = false;
  for (const a of ACHIEVEMENTS) {
    if (st.achievements[a.id] != null) continue;
    let ok = false;
    try { ok = !!a.check(st); } catch { ok = false; }
    if (!ok) continue;
    st.achievements[a.id] = Date.now();
    any = true;
    game.toast(`Achievement unlocked: ${a.name}`, 'gold');
    if (a.donuts) game.addDonuts(a.donuts);
    game.sfx('donut');
  }
  return any;
}

// Economy helpers: conform-o-meter, reward multiplier, formatting, rushing costs.
import { BUILDINGS, CONFORM_STARS } from '../data/buildings.js';

/** Total Conform-o-meter points from everything currently placed in town. */
export function conformPoints(state) {
  let pts = 0;
  for (const o of state.objects) {
    if (o.kind === 'road') continue;
    const def = BUILDINGS[o.id];
    if (def && def.conform) pts += def.conform.points;
  }
  return pts;
}

/** 0..5 stars. Each star adds a +2% bonus to cash and XP rewards (max +10%). */
export function conformStars(state) {
  const pts = conformPoints(state);
  let stars = 0;
  for (let i = 0; i < CONFORM_STARS.length; i++) if (pts >= CONFORM_STARS[i]) stars = i;
  return stars;
}

export function rewardMultiplier(state) {
  return 1 + conformStars(state) * 0.02;
}

/** Apply the conform bonus to a base reward. */
export function boosted(state, amount) {
  return Math.max(1, Math.round(amount * rewardMultiplier(state)));
}

export function snapshotStats(stats) {
  return {
    buildingsBuilt: stats.buildingsBuilt, decorPlaced: stats.decorPlaced, roadsPlaced: stats.roadsPlaced,
    tasksDone: stats.tasksDone, tasksAssigned: stats.tasksAssigned, incomeCollected: stats.incomeCollected,
    cashEarned: stats.cashEarned, questSteps: stats.questSteps, questsDone: stats.questsDone,
    collectedById: { ...(stats.collectedById || {}) },
    taskKey: { ...(stats.taskKey || {}) },
  };
}

export function fmtNum(n) {
  return Math.floor(n).toLocaleString('en-US');
}

export function fmtTime(sec) {
  sec = Math.max(0, Math.ceil(sec));
  if (sec < 60) return sec + 's';
  if (sec < 3600) {
    const m = Math.floor(sec / 60), s = sec % 60;
    return s ? `${m}m ${s}s` : `${m}m`;
  }
  if (sec < 86400) {
    const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60);
    return m ? `${h}h ${m}m` : `${h}h`;
  }
  const d = Math.floor(sec / 86400), h = Math.floor((sec % 86400) / 3600);
  return h ? `${d}d ${h}h` : `${d}d`;
}

/** Donuts needed to finish something right now. 1 donut per started 15 minutes, 1..60. */
export function rushCost(remainingMs) {
  if (remainingMs <= 0) return 0;
  return Math.min(60, Math.max(1, Math.ceil(remainingMs / (15 * 60 * 1000))));
}

export function localDateStr(d = new Date()) {
  const y = d.getFullYear(), m = String(d.getMonth() + 1).padStart(2, '0'), day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

// Quest system: activation, step evaluation against live game state and rewards.
import { QUESTS, QUEST_MAP } from '../data/quests.js';
import { snapshotStats } from './economy.js';

function isBuilt(game, id) {
  return game.state.objects.some((o) => o.id === id && o.state === 'ready');
}

/** True when the requirement of a single quest step is currently met. */
export function stepSatisfied(game, step, base) {
  const s = game.state.stats;
  switch (step.type) {
    case 'haveBuilding':
      return isBuilt(game, step.id);
    case 'task':
      return ((s.taskKey && s.taskKey[`${step.char}:${step.taskId}`]) || 0) > ((base.taskKey && base.taskKey[`${step.char}:${step.taskId}`]) || 0);
    case 'collectIncome':
      return s.incomeCollected - base.incomeCollected >= step.n;
    case 'collectFrom':
      return ((s.collectedById && s.collectedById[step.id]) || 0) - ((base.collectedById && base.collectedById[step.id]) || 0) >= step.n;
    case 'placeDecor':
      return s.decorPlaced - base.decorPlaced >= step.n;
    case 'earn':
      return s.cashEarned - base.cashEarned >= step.n;
    case 'level':
      return game.state.level >= step.n;
    default:
      return false;
  }
}

/** Activate every quest whose level and prerequisite quests are satisfied. */
export function activateQuests(game) {
  const st = game.state;
  let changed = false;
  for (const q of QUESTS) {
    if (st.quests.done.includes(q.id) || st.quests.active[q.id]) continue;
    if (st.level < q.level) continue;
    if (!q.requires.every((r) => st.quests.done.includes(r))) continue;
    st.quests.active[q.id] = { step: 0, startedAt: Date.now() };
    st.quests.base[q.id] = snapshotStats(st.stats);
    st.quests.stepBase[q.id] = snapshotStats(st.stats);
    changed = true;
    game.toast(`New quest: ${q.name}`, 'gold');
    game.sfx('quest');
    if (q.intro && q.intro.length) game.queueDialog(q.intro, { title: q.name });
  }
  return changed;
}

/** Advance and complete active quests. Returns true if anything changed. */
export function evaluateQuests(game) {
  const st = game.state;
  let changed = false;
  for (const id of Object.keys(st.quests.active)) {
    const q = QUEST_MAP[id];
    if (!q) { delete st.quests.active[id]; continue; }
    const entry = st.quests.active[id];
    let guard = 0;
    while (entry.step < q.steps.length && guard++ < 10) {
      const base = st.quests.stepBase[id] || snapshotStats(st.stats);
      if (!stepSatisfied(game, q.steps[entry.step], base)) break;
      entry.step += 1;
      st.stats.questSteps += 1;
      st.quests.stepBase[id] = snapshotStats(st.stats);
      changed = true;
      if (entry.step < q.steps.length) {
        game.toast(`Quest step done: ${q.name}`, 'good');
        game.sfx('quest');
      }
    }
    if (entry.step >= q.steps.length) {
      // complete the quest
      delete st.quests.active[id];
      delete st.quests.base[id];
      delete st.quests.stepBase[id];
      st.quests.done.push(id);
      st.stats.questsDone += 1;
      changed = true;
      const r = q.reward || {};
      if (r.cash) game.addCash(r.cash);
      if (r.donuts) game.addDonuts(r.donuts);
      if (r.xp) game.addXP(r.xp);
      if (r.unlockChars) r.unlockChars.forEach((c) => game.unlockChar(c, true));
      const lines = [];
      if (q.outro && q.outro.length) lines.push(...q.outro);
      else lines.push({ who: null, text: `${q.name} is complete!` });
      game.queueDialog(lines, {
        title: 'Quest Complete: ' + q.name,
        reward: r,
        onClose: () => { game.checkUnlocks(); activateQuests(game); },
      });
      game.sfx('quest');
    }
  }
  if (changed) activateQuests(game);
  return changed;
}

/** UI helper: steps with status done / now / todo. */
export function questStepsView(game, id) {
  const q = QUEST_MAP[id];
  const entry = game.state.quests.active[id];
  if (!q || !entry) return [];
  const base = game.state.quests.stepBase[id] || snapshotStats(game.state.stats);
  return q.steps.map((s, i) => ({
    desc: s.desc,
    status: i < entry.step ? 'done' : i === entry.step ? 'now' : 'todo',
    satisfied: i === entry.step ? stepSatisfied(game, s, base) : i < entry.step,
  }));
}

export function activeQuestList(game) {
  const st = game.state;
  return Object.keys(st.quests.active)
    .map((id) => ({ id, def: QUEST_MAP[id], entry: st.quests.active[id] }))
    .filter((x) => x.def)
    .sort((a, b) => a.def.level - b.def.level);
}

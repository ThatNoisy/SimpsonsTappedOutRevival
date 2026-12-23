// Menu panel tabs: save slots, daily challenges, achievements, settings, help.
import { ACHIEVEMENTS } from '../data/achievements.js';
import { QUESTS } from '../data/quests.js';
import { dailyProgress, dailyLabel } from '../core/progress.js';
import { fmtNum, fmtTime } from '../core/economy.js';

export const MENU_TABS = [['save', 'Save'], ['daily', 'Daily'], ['awards', 'Awards'], ['settings', 'Settings'], ['help', 'Help']];

function esc(s) { return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
function rewardText(r) {
  if (!r) return '';
  const parts = [];
  if (r.cash) parts.push('$' + fmtNum(r.cash));
  if (r.donuts) parts.push(r.donuts + ' donut' + (r.donuts > 1 ? 's' : ''));
  return parts.join(' + ');
}

export function menuTabsHtml(active) {
  return `<div class="tabs">${MENU_TABS.map(([id, name]) => `<button class="tab ${id === active ? 'on' : ''}" data-action="menu-tab" data-tab="${id}">${name}</button>`).join('')}</div>`;
}

export function menuBody(ui, tab) {
  if (tab === 'save') return saveBody(ui);
  if (tab === 'daily') return dailyBody(ui);
  if (tab === 'awards') return awardsBody(ui);
  if (tab === 'settings') return settingsBody(ui);
  return helpBody(ui);
}

function saveBody(ui) {
  const slots = ['slot1', 'slot2', 'slot3'];
  let html = '<p style="margin:4px 0 10px;font-weight:700;font-size:13px;color:#4a4f5c">Your town saves automatically. Use the slots below to keep extra copies.</p>';
  for (let i = 0; i < slots.length; i++) {
    const slot = slots[i];
    const rec = ui.slotsMeta && ui.slotsMeta[slot];
    const isActive = ui.activeSlot === slot;
    const sub = rec
      ? `Level ${rec.meta.level} · $${fmtNum(rec.meta.cash)} · ${rec.meta.buildings} buildings · ${rec.meta.chars} characters<br>${new Date(rec.updatedAt).toLocaleString()}${isActive ? ' · current slot' : ''}`
      : `Empty${isActive ? ' · current slot' : ''}`;
    html += `<div class="row"><span>Slot ${i + 1}<span class="sub">${sub}</span></span>
      <span style="display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end">
        ${isActive ? '' : `<button class="cbtn blue" data-action="slot-load" data-slot="${slot}">Load</button>`}
        <button class="cbtn" data-action="slot-save" data-slot="${slot}">${isActive ? 'Save now' : 'Save here'}</button>
        ${rec ? `<button class="cbtn danger sq" data-action="slot-delete" data-slot="${slot}" title="Delete slot">🗑</button>` : ''}
      </span></div>`;
  }
  html += `<div class="row"><span>Current slot<span class="sub">Start over in ${ui.activeSlot.replace('slot', 'Slot ')}</span></span><button class="cbtn danger" data-action="slot-new">New town</button></div>`;
  html += `<div class="row"><span>Backup<span class="sub">Download or restore a save file</span></span>
    <span style="display:flex;gap:6px">
      <button class="cbtn blue" data-action="export">Export</button>
      <button class="cbtn file-btn">Import<input type="file" id="import-file" accept="application/json,.json"></button>
    </span></div>`;
  html += `<p style="margin:8px 0 0;font-weight:700;font-size:12px;color:#4a4f5c">Storage: ${ui.storage.usingFallback ? 'localStorage (IndexedDB unavailable)' : 'IndexedDB'}. Saves stay on this device and work offline.</p>`;
  return html;
}

function dailyBody(ui) {
  const st = ui.game.state;
  const daily = st.daily;
  if (!daily) return '<div class="empty">No daily challenges yet.</div>';
  let html = `<p style="margin:4px 0 10px;font-weight:700;font-size:13px;color:#4a4f5c">Three challenges every day. They reset at midnight (${esc(daily.date)}).</p>`;
  for (const item of daily.items) {
    const p = dailyProgress(ui.game, item);
    const done = p >= item.n;
    const rew = rewardText(item.reward);
    html += `<div class="row"><span>${esc(dailyLabel(item))}<span class="sub">${p} / ${item.n} · Reward: ${rew}</span></span>
      ${item.claimed ? '<span style="font-weight:900;color:#2a7d33">Claimed ✓</span>'
        : `<button class="cbtn ${done ? 'primary' : ''}" data-action="claim-daily" data-id="${item.id}" ${done ? '' : 'disabled'}>Claim</button>`}
    </div>`;
  }
  html += `<p style="margin:6px 0 0;font-weight:700;font-size:12px;color:#4a4f5c">Tip: income, tasks, decorations and quest steps all count towards daily challenges.</p>`;
  return html;
}

function awardsBody(ui) {
  const st = ui.game.state;
  const got = ACHIEVEMENTS.filter((a) => st.achievements[a.id] != null).length;
  let html = `<p style="margin:4px 0 10px;font-weight:700;font-size:13px;color:#4a4f5c">${got} of ${ACHIEVEMENTS.length} unlocked. Each award gives donuts.</p>`;
  for (const a of ACHIEVEMENTS) {
    const on = st.achievements[a.id] != null;
    html += `<div class="ach ${on ? 'on' : ''}"><span class="ico">${on ? a.icon : '🔒'}</span><span class="t">${esc(a.name)}<small>${esc(a.desc)}</small></span><span class="r">+${a.donuts} 🍩</span></div>`;
  }
  return html;
}

function settingsBody(ui) {
  const s = ui.game.state.settings;
  const tg = (key, label, sub) => `<div class="row"><span>${label}<span class="sub">${sub}</span></span><div class="toggle ${s[key] ? 'on' : ''}" data-action="toggle-setting" data-key="${key}"></div></div>`;
  let html = '';
  html += tg('sound', 'Sound effects', 'Short synthesized sounds for taps and rewards');
  html += tg('grid', 'Show tile grid while placing', 'Helps with exact building placement');
  html += tg('autosave', 'Autosave', 'Save the town every few seconds and when you leave');
  html += `<div class="row"><span>Camera<span class="sub">Back to the town centre</span></span><span style="display:flex;gap:6px"><button class="cbtn blue" data-action="center-cam">Centre</button><button class="cbtn" data-action="reset-zoom">Zoom 100%</button></span></div>`;
  html += `<div class="row"><span>Save data<span class="sub">${Object.keys(ui.game.state.objects).length} objects · play time ${fmtTime(ui.game.state.playTime)}</span></span><span style="font-weight:900">v1.0</span></div>`;
  return html;
}

function helpBody(ui) {
  return `
  <div class="quest"><h4>How to play</h4>
    <ul class="steps" style="list-style:disc;padding-left:18px;font-weight:700;font-size:13px">
      <li>Tap a character, pick a job, wait for the timer, then tap the character again to collect cash and XP.</li>
      <li>Tap a building with a $ bubble to collect its income.</li>
      <li>Open <b>Build</b> to buy buildings and decorations, then tap a free spot to place them. Tap ⟳ (or press R) to rotate.</li>
      <li>Use <b>Edit</b> (or right-click) to pick up a placed building and move it. Store buildings to your inventory from their panel.</li>
      <li>Follow the <b>Tasks</b> book for quests. Quests unlock characters and pay big rewards.</li>
      <li>XP fills the bar at the top. Level up to unlock new buildings and earn donuts.</li>
      <li>Donuts buy premium items and can finish construction or jobs early.</li>
    </ul></div>
  <div class="quest"><h4>Camera controls</h4>
    <ul class="steps" style="list-style:disc;padding-left:18px;font-weight:700;font-size:13px">
      <li><b>Mouse:</b> drag to scroll, wheel to zoom, right-click a building to move it.</li>
      <li><b>Touch:</b> drag with one finger to scroll, pinch with two fingers to zoom.</li>
      <li><b>Keyboard:</b> WASD / arrow keys scroll, + and − zoom, R rotates, B opens the shop, T opens tasks, I opens inventory, E toggles edit mode, Esc cancels.</li>
    </ul></div>
  <div class="quest"><h4>About</h4>
    <p style="margin:0;font-weight:700;font-size:13px">A fan-made browser revival of an isometric town-building classic. All artwork is drawn in code, all sounds are synthesized, and the game runs fully offline in your browser. Not affiliated with EA, Disney or Fox.</p></div>`;
}

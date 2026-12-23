// HUD, panels (shop, inventory, quests, character, building, menu), dialogs and toasts.
import { BUILDINGS, BUILDING_LIST, CATEGORIES } from '../data/buildings.js';
import { CHARACTERS, CHARACTER_LIST, findTask } from '../data/characters.js';
import { QUEST_MAP, QUESTS } from '../data/quests.js';
import { xpToNext, LEVEL_QUOTES } from '../data/levels.js';
import { activeQuestList, questStepsView } from '../core/quests.js';
import { conformPoints, conformStars, boosted, fmtNum, fmtTime, rushCost } from '../core/economy.js';
import { claimDaily, dailyProgress } from '../core/progress.js';
import { renderDefThumb, renderCharThumb } from '../render/art/index.js';
import { getSprites } from '../render/sprites.js';
import { MENU_TABS, menuTabsHtml, menuBody } from './menus.js';

const SPEAKERS = {
  'homer': 'homer', 'lisa': 'lisa', 'bart': 'bart', 'marge': 'marge', 'apu': 'apu', 'ned': 'ned',
  'flanders': 'ned', 'cletus': 'cletus', 'milhouse': 'milhouse', 'willie': 'willie', 'burns': 'burns',
  'mr. burns': 'burns', 'moe': 'moe', 'lovejoy': 'lovejoy', 'wiggum': 'wiggum', 'skinner': 'skinner',
  'frink': 'frink', 'grampa': 'grampa', 'grampa simpson': 'grampa',
};

function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function rewardHtml(r) {
  if (!r) return '';
  const parts = [];
  if (r.cash) parts.push(`<span>+$${fmtNum(r.cash)}</span>`);
  if (r.xp) parts.push(`<span style="color:#1d5fa5">+${fmtNum(r.xp)} XP</span>`);
  if (r.donuts) parts.push(`<span class="donut">+${r.donuts} donut${r.donuts > 1 ? 's' : ''}</span>`);
  return parts.length ? `<div class="d-rew">${parts.join('')}</div>` : '';
}

export class UI {
  constructor(game, controls, renderer, sfx, storage) {
    this.game = game;
    this.controls = controls;
    this.renderer = renderer;
    this.sfx = sfx;
    this.storage = storage;
    this.actions = {};
    this.panelKind = null;
    this.dialogQueue = [];
    this._dialogOpen = false;
    this._dialogCanvas = null;
    this._livePanelCanvas = null;
    this._timer = null;
    this._tick = 0;
    this._prev = { cash: game.state.cash, donuts: game.state.donuts };
    this._lastStatus = '';
    this.shopCat = 'all';
    this.shopQuery = '';
    this.shopSort = 'default';
    this.invQuery = '';
    this.menuTab = 'save';
    this.activeSlot = 'slot1';
    this.slotsMeta = {};
    this._cacheEls();
    this._bind();
  }

  _cacheEls() {
    const $ = (id) => document.getElementById(id);
    const all = (sel) => [...document.querySelectorAll(sel)];
    this.el = {
      levelNums: all('.level-num'), xpFills: all('.xp-fill'), xpTexts: all('.xp-text'), cashVals: all('.cash-val'), donutVals: all('.donut-val'),
      cashPill: $('cash-pill'), donutPill: $('donut-pill'), questBadge: $('quest-badge'), dailyBadge: $('daily-badge'), conform: $('conform'),
      conformStars: $('conform-stars'), conformBonus: $('conform-bonus'), btnBuild: $('btn-build'), btnQuests: $('btn-quests'),
      btnInventory: $('btn-inventory'), btnMove: $('btn-move'), btnMenu: $('btn-menu'), btnGift: $('btn-gift'),
      btnChars: $('btn-chars'), btnCharsBig: $('btn-chars-big'), btnAwards: $('btn-awards'), btnDecor: $('btn-decor'),
      btnBook: $('btn-book'), btnMores: all('.more-btn'), avatar: $('avatar-canvas'), panel: $('panel'),
      dialogWrap: $('dialog-wrap'), dialog: $('dialog'), toasts: $('toasts'), placeBar: $('place-bar'), placeText: $('place-text'),
      hintBar: $('hint-bar'), saveFlash: $('save-flash'), btnRotate: $('btn-rotate'), btnPlaceCancel: $('btn-place-cancel'),
      btnZoomIn: $('btn-zoom-in'), btnZoomOut: $('btn-zoom-out'),
    };
  }

  _bind() {
    const el = this.el;
    el.btnBuild.addEventListener('click', () => { this.sfx.unlock(); this.toggleShop(); });
    el.btnQuests.addEventListener('click', () => { this.sfx.unlock(); this.toggleQuests(); });
    el.btnInventory.addEventListener('click', () => { this.sfx.unlock(); this.toggleInventory(); });
    el.btnMove.addEventListener('click', () => { this.sfx.unlock(); this.controls.toggleEditMode(); });
    el.btnMenu.addEventListener('click', () => { this.sfx.unlock(); this.toggleMenu(); });
    el.btnZoomIn.addEventListener('click', () => this.controls.zoomStep(1.2));
    el.btnZoomOut.addEventListener('click', () => this.controls.zoomStep(1 / 1.2));
    el.btnRotate.addEventListener('click', () => this.controls.rotatePlacement());
    el.btnPlaceCancel.addEventListener('click', () => this.controls.cancelPlacement());

    const bind = (b, fn) => b && b.addEventListener('click', () => { this.sfx.unlock(); fn(); });
    bind(el.btnGift, () => this._toggleMenuTab('daily'));
    bind(el.btnAwards, () => this._toggleMenuTab('awards'));
    bind(el.btnBook, () => this.toggleQuests());
    bind(el.btnChars, () => this.toggleCharacters());
    bind(el.btnCharsBig, () => this.toggleCharacters());
    bind(el.btnDecor, () => { if (this.panelKind === 'shop' && this.shopCat === 'decor') this.closePanel(); else this.showShop('decor'); });
    for (const b of el.btnMores) bind(b, () => this.showGetMore());
    this._drawAvatar();

    el.panel.addEventListener('click', (e) => this._onPanelClick(e));
    el.panel.addEventListener('input', (e) => this._onPanelInput(e));
    el.panel.addEventListener('change', (e) => this._onPanelChange(e));
    el.dialogWrap.addEventListener('click', (e) => {
      const b = e.target.closest('[data-dialog]');
      if (b) this._advanceDialog();
      else if (e.target === el.dialogWrap) this._advanceDialog();
    });
  }

  // Original cartoon portrait for the profile badge (drawn in code, no image files).
  _drawAvatar() {
    const cv = this.el.avatar;
    if (!cv) return;
    const c = cv.getContext('2d');
    const W = cv.width, H = cv.height;
    c.clearRect(0, 0, W, H);
    // use the supplied Homer sprite for the portrait when it exists (head = top square of the frame)
    const sp = getSprites('homer');
    const img = sp && (sp.idle[0] || sp.walk[0]);
    if (img) {
      const side = Math.min(img.width, img.height * 0.42);
      const sx = (img.width - side) / 2, sy = 0;
      c.save();
      c.imageSmoothingQuality = 'high';
      c.drawImage(img, sx, sy, side, side * 1.02, 0, 1, W, W * 1.02);
      c.restore();
      return;
    }
    c.save();
    c.scale(W / 96, H / 96);
    c.lineJoin = 'round'; c.lineCap = 'round';
    const ink = '#2a1c0e';
    // silhouette helper: ink outline first, then the fill on top
    const blob = (paths, fill, lw) => {
      c.fillStyle = ink; c.strokeStyle = ink; c.lineWidth = lw * 2;
      for (const p of paths) { c.beginPath(); p(c); c.fill(); c.stroke(); }
      c.fillStyle = fill;
      for (const p of paths) { c.beginPath(); p(c); c.fill(); }
    };
    const fs = (path, fill, lw, col = ink) => { c.beginPath(); path(c); c.fillStyle = fill; c.fill(); if (lw) { c.strokeStyle = col; c.lineWidth = lw; c.stroke(); } };
    const st = (path, col = ink, lw = 3.6) => { c.beginPath(); path(c); c.strokeStyle = col; c.lineWidth = lw; c.stroke(); };
    const skin = '#ffd90f';
    const hg = c.createLinearGradient(12, 10, 82, 78);
    hg.addColorStop(0, '#ffe95c'); hg.addColorStop(0.45, skin); hg.addColorStop(1, '#e2ae00');
    // shoulders and collar
    blob([(k) => k.ellipse(48, 102, 46, 27, 0, 0, Math.PI * 2)], '#f6f6f6', 3.4);
    fs((k) => { k.moveTo(31, 80); k.lineTo(48, 99); k.lineTo(64, 80); k.closePath(); }, '#ffffff', 3.2);
    st((k) => { k.moveTo(48, 99); k.lineTo(48, 108); }, 'rgba(0,0,0,.25)', 2.4);
    // ear (behind the head)
    blob([(k) => k.ellipse(12.6, 50, 8, 9.6, 0, 0, Math.PI * 2)], skin, 3.4);
    st((k) => k.arc(13, 50, 4, 0.9, 4.3), 'rgba(0,0,0,.3)', 2);
    // head (slightly taller than wide) and overbite muzzle as one shape
    blob([(k) => k.ellipse(44, 45, 31, 33.5, 0, 0, Math.PI * 2), (k) => k.ellipse(63, 58, 18, 16, 0, 0, Math.PI * 2)], hg, 3.0);
    // two hairs on top and the zigzag above the ear
    st((k) => { k.moveTo(33, 12.6); k.quadraticCurveTo(35.4, 1.2, 43.4, 9.8); }, ink, 2.6);
    st((k) => { k.moveTo(46, 9.2); k.quadraticCurveTo(53.4, 1.0, 58.6, 12); }, ink, 2.6);
    st((k) => { k.moveTo(13.4, 47.4); k.lineTo(19.4, 40); k.lineTo(23.6, 47.2); k.lineTo(29.4, 40.4); k.lineTo(33.4, 47.4); k.lineTo(37.6, 41.4); }, ink, 2.4);
    // eyes: white ovals with pupils looking right and a half-lowered eyelid
    for (const [ex, ey] of [[34.5, 39.5], [60, 39.5]]) {
      const erx = 10.6, ery = 12.6;
      fs((k) => k.ellipse(ex, ey, erx, ery, 0, 0, Math.PI * 2), '#ffffff', 2.8);
      c.beginPath(); c.ellipse(ex + 2.2, ey + 1.2, 3.0, 3.8, 0, 0, Math.PI * 2); c.fillStyle = '#14110e'; c.fill();
      c.save();
      c.beginPath(); c.ellipse(ex, ey, erx - 0.2, ery - 0.2, 0, 0, Math.PI * 2); c.clip();
      c.beginPath();
      c.moveTo(ex - erx - 2, ey - ery * 0.3);
      c.quadraticCurveTo(ex, ey + ery * 0.05, ex + erx + 2, ey - ery * 0.3);
      c.lineTo(ex + erx + 2, ey - ery - 3); c.lineTo(ex - erx - 2, ey - ery - 3); c.closePath();
      c.fillStyle = '#ffd90f'; c.fill(); c.strokeStyle = ink; c.lineWidth = 2.2; c.stroke();
      c.restore();
      st((k) => k.ellipse(ex, ey, erx, ery, 0, 0, Math.PI * 2), ink, 2.8);
    }
    // nose bump and mouth
    blob([(k) => k.ellipse(77, 45, 8.2, 9.2, 0, 0, Math.PI * 2)], hg, 2.8);
    st((k) => { k.moveTo(54.6, 70.4); k.quadraticCurveTo(68.6, 80.4, 82.4, 67.6); }, ink, 3.0);
    c.restore();
  }

  _toggleMenuTab(tab) {
    if (this.panelKind === 'menu' && this.menuTab === tab) this.closePanel();
    else this.showMenu(tab);
  }

  showGetMore() {
    this.queueDialog([{ who: 'homer', text: 'Psst! Donuts are free in this fan revival. You earn them when you level up, finish tasks, collect awards and claim daily challenges. There is nothing to buy.' }], { title: 'Get More Donuts' });
  }

  // ================= HUD =================
  refreshHUD() {
    const g = this.game, st = g.state, el = this.el;
    const need = xpToNext(st.level);
    const xpPct = Math.min(100, (st.xp / need) * 100) + '%';
    const xpLabel = `${fmtNum(st.xp)}/${fmtNum(need)}`;
    for (const n of el.levelNums) n.textContent = st.level;
    for (const f of el.xpFills) f.style.width = xpPct;
    for (const t of el.xpTexts) t.textContent = xpLabel;
    for (const c of el.cashVals) c.textContent = fmtNum(st.cash);
    for (const d of el.donutVals) d.textContent = fmtNum(st.donuts);
    if (st.cash !== this._prev.cash) { el.cashPill.classList.remove('pop'); void el.cashPill.offsetWidth; el.cashPill.classList.add('pop'); this._prev.cash = st.cash; }
    if (st.donuts !== this._prev.donuts) { el.donutPill.classList.remove('pop'); void el.donutPill.offsetWidth; el.donutPill.classList.add('pop'); this._prev.donuts = st.donuts; }
    const stars = conformStars(st), pts = conformPoints(st);
    el.conformStars.textContent = '★'.repeat(stars) + '☆'.repeat(5 - stars);
    el.conformBonus.textContent = `+${stars * 2}%`;
    el.conform.title = `Conform-o-meter: ${pts} points → ${stars} star${stars === 1 ? '' : 's'} (+${stars * 2}% cash and XP)`;
    const qn = Object.keys(st.quests.active).length;
    el.questBadge.textContent = String(qn);
    el.questBadge.classList.toggle('zero', qn === 0);
    const claimable = ((st.daily && st.daily.items) || []).filter((it) => !it.claimed && dailyProgress(g, it) >= it.n).length;
    el.dailyBadge.textContent = String(claimable);
    el.dailyBadge.classList.toggle('zero', claimable === 0);
    el.btnMove.classList.toggle('active', !!this.renderer.editMode);
    el.btnBuild.classList.toggle('active', this.panelKind === 'shop');
    el.btnInventory.classList.toggle('active', this.panelKind === 'inventory');
    el.btnQuests.classList.toggle('active', this.panelKind === 'quests');
    el.btnBook.classList.toggle('active', this.panelKind === 'quests');
    el.btnChars.classList.toggle('active', this.panelKind === 'characters');
    el.btnCharsBig.classList.toggle('active', this.panelKind === 'characters');
    el.btnGift.classList.toggle('active', this.panelKind === 'menu' && this.menuTab === 'daily');
    el.btnAwards.classList.toggle('active', this.panelKind === 'menu' && this.menuTab === 'awards');
    el.btnDecor.classList.toggle('active', this.panelKind === 'shop' && this.shopCat === 'decor');
    el.btnMenu.classList.toggle('active', this.panelKind === 'menu' && this.menuTab !== 'daily' && this.menuTab !== 'awards');
  }

  toast(msg, type = '') {
    const el = this.el.toasts;
    while (el.children.length >= 4) el.removeChild(el.firstChild);
    const d = document.createElement('div');
    d.className = 'toast ' + (type || '');
    d.textContent = msg;
    el.appendChild(d);
    setTimeout(() => { d.classList.add('out'); setTimeout(() => d.remove(), 420); }, 2400);
  }

  flashSaved() {
    const f = this.el.saveFlash;
    f.classList.add('on');
    clearTimeout(this._flashT);
    this._flashT = setTimeout(() => f.classList.remove('on'), 900);
  }

  // ================= dialogs =================
  queueDialog(lines, opts = {}) {
    if (!lines || !lines.length) { if (opts.onClose) opts.onClose(); return; }
    this.dialogQueue.push({ lines, opts, idx: 0 });
    if (!this._dialogOpen) this._showDialogGroup();
  }

  _showDialogGroup() {
    const g = this.dialogQueue[0];
    if (!g) {
      this._dialogOpen = false; this._dialogCanvas = null;
      this.el.dialogWrap.classList.add('hidden');
      if (!this.panelKind) this._stopTimer();
      return;
    }
    this._dialogOpen = true;
    this._startTimer();
    this.el.dialogWrap.classList.remove('hidden');
    const line = g.lines[g.idx];
    const isLast = g.idx === g.lines.length - 1;
    const sid = line.who ? (SPEAKERS[line.who.toLowerCase()] || (CHARACTERS[line.who.toLowerCase()] ? line.who.toLowerCase() : null)) : null;
    const title = g.opts.title ? `<div style="font-weight:900;font-size:11.5px;letter-spacing:.6px;text-transform:uppercase;color:#4a4f5c;margin-bottom:6px">${esc(g.opts.title)}</div>` : '';
    this.el.dialog.innerHTML = `${title}
      <div class="d-who">${sid ? `<canvas data-live-char="${sid}" width="128" height="84"></canvas>` : ''}<span>${esc(line.who || 'Springfield')}</span></div>
      <div class="d-text">${esc(line.text)}</div>
      ${isLast ? rewardHtml(g.opts.reward) : ''}
      <div class="d-btns"><button class="cbtn primary" data-dialog="next">${isLast ? 'OK' : 'Next'}</button></div>`;
    const cv = this.el.dialog.querySelector('canvas[data-live-char]');
    this._dialogCanvas = cv ? { canvas: cv, def: CHARACTERS[cv.dataset.liveChar], state: 'idle' } : null;
    if (this._dialogCanvas) renderCharThumb(this._dialogCanvas.canvas, this._dialogCanvas.def, performance.now() / 1000, 'idle');
    this.sfx.play('tap');
  }

  _advanceDialog() {
    const g = this.dialogQueue[0];
    if (!g) { this.el.dialogWrap.classList.add('hidden'); this._dialogOpen = false; return; }
    g.idx += 1;
    if (g.idx >= g.lines.length) {
      this.dialogQueue.shift();
      this._dialogCanvas = null;
      const cb = g.opts.onClose;
      this._showDialogGroup();
      if (cb) { try { cb(); } catch (e) { console.error(e); } }
      this.refreshHUD();
      if (this.panelKind === 'quests') this.showQuests();
    } else {
      this._showDialogGroup();
    }
  }

  closeTop() {
    if (this._dialogOpen) { this._advanceDialog(); return; }
    if (this.renderer.placement) { this.controls.cancelPlacement(); return; }
    if (this.panelKind) { this.closePanel(); return; }
    if (this.renderer.editMode) { this.renderer.editMode = false; this.refreshHUD(); }
  }

  // ================= panel plumbing =================
  _shell(title, bodyHtml) {
    return `<div class="sheet-head"><div class="sheet-title">${title}</div><button class="x-btn" data-action="close" aria-label="Close"><svg class="ic" viewBox="0 0 24 24"><use href="#i-close"/></svg></button></div><div class="sheet-body">${bodyHtml}</div>`;
  }

  _openPanel(kind, html) {
    this.panelKind = kind;
    this.el.panel.innerHTML = html;
    this.el.panel.classList.add('open');
    this._lastStatus = '';
    this._startTimer();
    this.refreshHUD();
  }

  closePanel() {
    if (!this.panelKind) return;
    this.panelKind = null;
    this.el.panel.classList.remove('open');
    if (!this._dialogOpen) this._stopTimer();
    this._livePanelCanvas = null;
    this.renderer.selectedUid = 0;
    this.renderer.selectedChar = 0;
    this.refreshHUD();
  }

  _startTimer() {
    if (this._timer) return;
    this._timer = setInterval(() => this._tickPanel(), 150);
  }
  _stopTimer() {
    if (this._timer) { clearInterval(this._timer); this._timer = null; }
  }

  _tickPanel() {
    const now = performance.now() / 1000;
    if (this._dialogCanvas) renderCharThumb(this._dialogCanvas.canvas, this._dialogCanvas.def, now, 'idle');
    if (this.panelKind === 'character') {
      if (this._livePanelCanvas) this._livePanelCanvas();
      this._updateCharacterLive();
    } else if (this.panelKind === 'building') {
      this._updateBuildingLive();
    } else if (this.panelKind === 'quests') {
      this._tick += 1;
      if (this._tick % 5 === 0) {
        const body = this.el.panel.querySelector('.sheet-body');
        if (body) body.innerHTML = this._questsBody();
      }
    } else if (this.panelKind === 'menu' && this.menuTab === 'daily') {
      this._tick += 1;
      if (this._tick % 6 === 0) {
        // Only refresh the daily list: the tab bar lives in .sheet-body too and must stay.
        const body = this.el.panel.querySelector('#menu-body');
        if (body) body.innerHTML = menuBody(this, 'daily');
      }
    }
  }

  // ================= toggle helpers =================
  toggleShop() { if (this.panelKind === 'shop') this.closePanel(); else this.showShop(); }
  toggleQuests() { if (this.panelKind === 'quests') this.closePanel(); else this.showQuests(); }
  toggleInventory() { if (this.panelKind === 'inventory') this.closePanel(); else this.showInventory(); }
  toggleMenu() { if (this.panelKind === 'menu') this.closePanel(); else this.showMenu(); }
  toggleCharacters() { if (this.panelKind === 'characters') this.closePanel(); else this.showCharacters(); }

  // ================= character list =================
  showCharacters() {
    this.renderer.selectedUid = 0; this.renderer.selectedChar = 0;
    const g = this.game, st = g.state, now = Date.now();
    const ids = CHARACTER_LIST.map((c) => c.id).filter((id) => CHARACTERS[id]);
    const card = (id) => {
      const def = CHARACTERS[id], ch = st.chars[id];
      if (!ch || !ch.unlocked) {
        const u = def.unlock || {};
        const hint = u.type === 'level' ? `Unlocks at level ${u.level}` : u.type === 'quest' ? 'Unlocks from a task chain' : u.type === 'building' ? 'Unlocks from a building' : 'Locked';
        return `<div class="char-card locked"><canvas data-char="${id}" width="128" height="84"></canvas><span class="cn">${esc(def.name)}</span><span class="cs">${esc(hint)}</span></div>`;
      }
      let status = 'Idle — tap for jobs';
      if (ch.state === 'walking') status = 'Walking to a job';
      else if (ch.state === 'working') { const t = findTask(id, ch.taskId); status = `${t ? t.name : 'Working'} · ${fmtTime(Math.max(0, ch.endsAt - now) / 1000)}`; }
      else if (ch.state === 'done') status = 'Ready to collect!';
      return `<button class="char-card" data-action="char-open" data-char="${id}"><canvas data-char="${id}" width="128" height="84"></canvas><span class="cn">${esc(def.name)}</span><span class="cs">${esc(status)}</span></button>`;
    };
    const unlocked = ids.filter((id) => st.chars[id] && st.chars[id].unlocked);
    const locked = ids.filter((id) => !(st.chars[id] && st.chars[id].unlocked));
    const body = `<div class="section-label">In town (${unlocked.length})</div>`
      + (unlocked.length ? `<div class="chars-grid">${unlocked.map(card).join('')}</div>` : '<div class="empty">No characters yet. Place the Simpson House to find Homer.</div>')
      + (locked.length ? `<div class="section-label">Not unlocked yet (${locked.length})</div><div class="chars-grid">${locked.map(card).join('')}</div>` : '');
    this._openPanel('characters', this._shell('<svg class="ic" viewBox="0 0 40 40"><use href="#i-bart"/></svg> Characters', body));
    this.el.panel.querySelectorAll('canvas[data-char]').forEach((cv) => {
      const def = CHARACTERS[cv.dataset.char], ch = st.chars[cv.dataset.char];
      if (def) renderCharThumb(cv, def, 0, ch && ch.state === 'working' ? 'working' : 'idle');
    });
  }

  // ================= shop =================
  showShop(cat) {
    if (cat) this.shopCat = cat;
    this.renderer.selectedUid = 0; this.renderer.selectedChar = 0;
    const tabs = `<div class="tabs">${CATEGORIES.map((c) => `<button class="tab ${c.id === this.shopCat ? 'on' : ''}" data-action="shop-cat" data-cat="${c.id}">${c.icon} ${c.name}</button>`).join('')}</div>`;
    const search = `<div class="search-row">
      <input id="shop-search" type="search" placeholder="Search items…" value="${esc(this.shopQuery)}" autocomplete="off" autocorrect="off" spellcheck="false">
      <select id="shop-sort" aria-label="Sort">
        <option value="default">Default</option>
        <option value="price-asc">Price ↑</option>
        <option value="price-desc">Price ↓</option>
        <option value="name">Name</option>
        <option value="level">Unlock level</option>
      </select>
    </div>`;
    this._openPanel('shop', this._shell('<svg class="ic" viewBox="0 0 24 24"><use href="#i-hammer"/></svg> Build', tabs + search + '<div id="shop-grid" class="cards"></div>'));
    const sel = this.el.panel.querySelector('#shop-sort');
    if (sel) sel.value = this.shopSort;
    this._fillShopGrid();
    // the grid lives outside .sheet-body padding for a tighter look
    const body = this.el.panel.querySelector('.sheet-body');
    if (body) { body.style.paddingLeft = '0'; body.style.paddingRight = '0'; }
    const grid = this.el.panel.querySelector('#shop-grid');
    if (grid) { grid.style.padding = '0 12px 6px'; }
  }

  _fillShopGrid() {
    const grid = this.el.panel.querySelector('#shop-grid');
    if (!grid) return;
    const g = this.game;
    const q = this.shopQuery.trim().toLowerCase();
    const searching = q.length > 0;
    // A search looks in every category, not only in the open tab.
    let list = BUILDING_LIST.filter((d) => searching || this.shopCat === 'all' || d.cat === this.shopCat);
    if (searching) list = list.filter((d) => d.name.toLowerCase().includes(q) || (d.desc || '').toLowerCase().includes(q));
    const s = this.shopSort;
    if (s === 'price-asc') list = [...list].sort((a, b) => a.cost - b.cost);
    else if (s === 'price-desc') list = [...list].sort((a, b) => b.cost - a.cost);
    else if (s === 'name') list = [...list].sort((a, b) => a.name.localeCompare(b.name));
    else if (s === 'level') list = [...list].sort((a, b) => a.level - b.level || a.cost - b.cost);
    let html = '';
    if (!searching && (this.shopCat === 'all' || this.shopCat === 'decor')) html += this._landCardHtml();
    for (const def of list) {
      const lock = g.lockReason(def);
      const placedCount = g.state.objects.filter((o) => o.id === def.id).length;
      const invCount = g.state.inventory.filter((i) => i.id === def.id).length;
      const owned = def.unique ? (lock === 'Built' ? 'Built' : '') : (placedCount + invCount > 0 ? 'x' + (placedCount + invCount) : '');
      const meta = def.kind === 'building'
        ? `${def.size[0]}×${def.size[1]} · ${def.buildTime >= 60 ? fmtTime(def.buildTime) : def.buildTime + 's'} build · Lvl ${def.level}`
        : 'Decoration';
      html += `<div class="card ${lock ? 'locked' : ''} ${owned ? 'owned' : ''}" data-action="card" data-id="${def.id}" ${lock ? `data-lock="${esc(lock)}"` : ''} ${owned ? `data-owned="${esc(owned)}"` : ''}>
        ${def.tag ? `<span class="tag">${def.tag}</span>` : ''}
        <canvas data-def="${def.id}" width="128" height="84"></canvas>
        <div class="name">${esc(def.name)}</div>
        <div class="meta">${meta}</div>
        <div class="price ${def.currency}"><span class="dot"></span>${fmtNum(def.cost)}</div>
      </div>`;
    }
    if (!html) html = '<div class="empty" style="grid-column:1/-1">No items match your search.</div>';
    grid.innerHTML = html;
    grid.querySelectorAll('canvas[data-def]').forEach((cv) => {
      const def = BUILDINGS[cv.dataset.def];
      if (def) renderDefThumb(cv, def, 0);
    });
  }

  _landCardHtml() {
    const info = this.game.nextLandInfo();
    if (!info) {
      return `<div class="card land locked" data-lock="All land is yours"><span class="tag">Land</span><div style="font-size:34px;line-height:74px">🗺️</div><div class="name">Land Expansion</div><div class="meta">Town is at maximum size</div></div>`;
    }
    const lock = this.game.state.level < info.level ? `Level ${info.level}` : '';
    return `<div class="card land ${lock ? 'locked' : ''}" data-action="land" ${lock ? `data-lock="${esc(lock)}"` : ''}>
      <span class="tag">Land</span><div style="font-size:34px;line-height:74px">🗺️</div>
      <div class="name">Land Expansion</div><div class="meta">Town grows to ${info.w}×${info.h}</div>
      <div class="price cash"><span class="dot"></span>${fmtNum(info.cost)}</div></div>`;
  }

  // ================= inventory =================
  showInventory() {
    this.renderer.selectedUid = 0; this.renderer.selectedChar = 0;
    const head = `<div class="search-row" style="padding-top:6px"><input id="inv-search" type="search" placeholder="Search your inventory and town…" value="${esc(this.invQuery)}" autocomplete="off"></div>`;
    this._openPanel('inventory', this._shell('<svg class="ic" viewBox="0 0 24 24"><use href="#i-box"/></svg> Inventory', head + '<div id="inv-body"></div>'));
    this._fillInventory();
  }

  _fillInventory() {
    const body = this.el.panel.querySelector('#inv-body');
    if (!body) return;
    const g = this.game, st = g.state;
    const q = this.invQuery.trim().toLowerCase();
    const inv = st.inventory.map((it, idx) => ({ it, idx, def: BUILDINGS[it.id] })).filter((x) => x.def && (!q || x.def.name.toLowerCase().includes(q)));
    const placed = st.objects.filter((o) => o.kind !== 'road').map((o) => ({ o, def: BUILDINGS[o.id] })).filter((x) => x.def && (!q || x.def.name.toLowerCase().includes(q)))
      .sort((a, b) => a.def.name.localeCompare(b.def.name));
    let html = `<div class="section-label">Stored items (${inv.length})</div>`;
    if (!inv.length) html += '<div class="empty" style="padding:10px">Nothing stored. Use “Store” on a building panel to keep it here.</div>';
    else {
      html += '<div class="cards">';
      for (const x of inv) {
        html += `<div class="card" data-action="inv-place" data-idx="${x.idx}">
          <canvas data-def="${x.def.id}" width="128" height="84"></canvas>
          <div class="name">${esc(x.def.name)}</div>
          <div class="meta">Tap to place</div>
          <div class="price cash" style="color:#1d6fa5">Place</div>
        </div>`;
      }
      html += '</div>';
    }
    html += `<div class="section-label">Placed in town (${placed.length})</div>`;
    if (!placed.length) html += '<div class="empty" style="padding:10px">Your town is empty. Open Build to place your first building.</div>';
    else {
      for (const x of placed) {
        const o = x.o;
        const status = o.kind === 'building' ? (o.state === 'building' ? 'Under construction' : 'Income every ' + fmtTime(x.def.income.interval)) : 'Decoration';
        html += `<div class="row"><span>${esc(x.def.name)}<span class="sub">${status}</span></span>
          <span style="display:flex;gap:6px">
            <button class="cbtn blue" data-action="inv-find" data-uid="${o.uid}">Locate</button>
            <button class="cbtn" data-action="inv-move" data-uid="${o.uid}">Move</button>
          </span></div>`;
      }
    }
    body.innerHTML = html;
    body.querySelectorAll('canvas[data-def]').forEach((cv) => { const def = BUILDINGS[cv.dataset.def]; if (def) renderDefThumb(cv, def, 0); });
  }

  // ================= quests =================
  toggleQuestsPanel() { this.toggleQuests(); }

  showQuests() {
    this.renderer.selectedUid = 0; this.renderer.selectedChar = 0;
    this._openPanel('quests', this._shell('<svg class="ic" viewBox="0 0 24 24"><use href="#i-tasks"/></svg> Tasks', this._questsBody()));
  }

  _questsBody() {
    const g = this.game, st = g.state;
    const active = activeQuestList(g);
    let html = '';
    if (!active.length) html += '<div class="empty">No active quests right now.<br>Level up or finish the current chain to unlock more.</div>';
    for (const { id, def } of active) {
      const steps = questStepsView(g, id);
      const r = def.reward || {};
      html += `<div class="quest"><h4>${esc(def.name)}<span class="lvl">Lvl ${def.level}</span></h4><ul class="steps">`;
      for (const s of steps) {
        html += `<li class="${s.status} ${s.status === 'now' && s.satisfied ? 'done' : ''}"><span class="box">${s.status === 'done' || (s.status === 'now' && s.satisfied) ? '✓' : ''}</span><span>${esc(s.desc)}</span></li>`;
      }
      html += `</ul><div class="rew">Reward: ${[r.cash ? '$' + fmtNum(r.cash) : '', r.xp ? fmtNum(r.xp) + ' XP' : '', r.donuts ? r.donuts + ' donut' + (r.donuts > 1 ? 's' : '') : ''].filter(Boolean).join(' · ')}</div></div>`;
    }
    const done = st.quests.done.length;
    html += `<div class="section-label">Progress</div><div class="row"><span>Quests completed<span class="sub">${done} of ${QUESTS.length}</span></span><span style="font-weight:900">${done}/${QUESTS.length}</span></div>`;
    return html;
  }

  // ================= character panel =================
  showCharacter(charId) {
    const def = CHARACTERS[charId], ch = this.game.state.chars[charId];
    if (!def || !ch) return;
    const jobs = this.game.characterJobs(charId);
    let jobsHtml = '';
    for (const j of jobs) {
      const t = j.task;
      const busy = ch.state !== 'idle';
      const locked = !j.ok || busy;
      const meta = j.ok ? (t.building ? `Needs ${BUILDINGS[t.building].name}` : 'Anywhere in town') : j.reason;
      jobsHtml += `<div class="job ${locked ? 'locked' : ''}" data-action="job" data-char="${charId}" data-task="${t.id}">
        <span class="dur">${fmtTime(t.seconds)}</span>
        <span class="jt"><span class="jn">${esc(t.name)}</span><span class="jm"> · ${esc(meta)}</span></span>
        <span class="jr"><span class="cash">$${fmtNum(t.cash)}</span><br><span class="xp">${fmtNum(t.xp)} XP</span></span>
      </div>`;
    }
    const html = `<div class="sheet-head"><div class="sheet-title">${esc(def.name)}</div><button class="x-btn" data-action="close" aria-label="Close"><svg class="ic" viewBox="0 0 24 24"><use href="#i-close"/></svg></button></div>
      <div class="sheet-body">
        <div class="detail">
          <canvas id="ch-canvas" width="128" height="84"></canvas>
          <div class="detail-info">
            <h3>${esc(def.name)}</h3>
            <div style="color:#4a4f5c;font-weight:700;margin-bottom:4px">${esc(def.title || '')}</div>
            <div id="ch-status" class="stat"></div>
            <div id="ch-action" class="btn-row"></div>
          </div>
        </div>
        <div class="section-label">Jobs</div>
        <div class="jobs">${jobsHtml}</div>
      </div>`;
    this._openPanel('character', html);
    const cv = this.el.panel.querySelector('#ch-canvas');
    this._livePanelCanvas = () => {
      if (cv && cv.isConnected) renderCharThumb(cv, def, performance.now() / 1000, this.game.state.chars[charId] ? this.game.state.chars[charId].state : 'idle');
    };
    this._lastStatus = '';
    this._updateCharacterLive();
  }

  _updateCharacterLive() {
    const chId = this.renderer.selectedChar;
    if (!chId) return;
    const def = CHARACTERS[chId], ch = this.game.state.chars[chId], st = this.game.state;
    if (!def || !ch) return;
    const now = Date.now();
    let status = '', action = '';
    if (ch.state === 'idle') {
      status = 'Idle — pick a job below.';
    } else if (ch.state === 'walking') {
      const t = findTask(chId, ch.pending ? ch.pending.taskId : ch.taskId);
      status = `Walking to: ${t ? t.name : 'job'}…`;
    } else if (ch.state === 'working') {
      const t = findTask(chId, ch.taskId);
      const left = Math.max(0, ch.endsAt - now);
      const cost = rushCost(ch.endsAt - now);
      status = `Working: ${t ? t.name : ''} · ${fmtTime(left / 1000)} left`;
      action = `<button class="cbtn blue" data-action="rush-task" data-char="${chId}" ${st.donuts < cost ? 'disabled' : ''}>Finish now · ${cost} 🍩</button>`;
    } else if (ch.state === 'done') {
      const t = findTask(chId, ch.taskId);
      const cash = t ? boosted(st, t.cash) : 0, xp = t ? boosted(st, t.xp) : 0;
      status = `${t ? t.name : 'Job'} complete!`;
      action = `<button class="cbtn primary" data-action="collect-task" data-char="${chId}">Collect $${fmtNum(cash)} + ${fmtNum(xp)} XP</button>`;
    }
    const key = status + '|' + action + '|' + ch.state;
    if (key === this._lastStatus) return;
    this._lastStatus = key;
    const s = this.el.panel.querySelector('#ch-status');
    const a = this.el.panel.querySelector('#ch-action');
    if (s) s.textContent = status;
    if (a) a.innerHTML = action;
  }

  // ================= building panel =================
  showBuilding(obj) {
    const def = BUILDINGS[obj.id];
    if (!def) return;
    this.renderer.selectedUid = obj.uid;
    const unlocks = (def.unlocks || []).filter((c) => !(this.game.state.chars[c] && this.game.state.chars[c].unlocked)).map((c) => CHARACTERS[c].name);
    const income = def.income
      ? `Every ${fmtTime(def.income.interval)}: <b>$${fmtNum(def.income.cash)}</b> + <b>${fmtNum(def.income.xp)} XP</b> (before Conform bonus)`
      : (def.kind === 'building' ? 'No regular income.' : esc(def.desc || ''));
    const html = `<div class="sheet-head"><div class="sheet-title">${esc(def.name)}</div><button class="x-btn" data-action="close" aria-label="Close"><svg class="ic" viewBox="0 0 24 24"><use href="#i-close"/></svg></button></div>
      <div class="sheet-body">
        <div class="detail">
          <canvas id="b-canvas" width="128" height="84" data-def="${def.id}"></canvas>
          <div class="detail-info">
            <h3>${esc(def.name)}</h3>
            <div style="margin-bottom:4px">${income}</div>
            <div id="b-status" class="stat"></div>
            ${unlocks.length ? `<div style="margin-top:4px;color:#1d5fa5;font-weight:800">Unlocks: ${esc(unlocks.join(', '))}</div>` : ''}
          </div>
        </div>
        <div id="b-action" class="btn-row"></div>
        ${def.desc ? `<p style="margin:6px 0 10px;font-weight:700;font-size:13px;color:#4a4f5c">${esc(def.desc)}</p>` : ''}
        <div class="section-label">Manage</div>
        <div class="btn-row">
          <button class="cbtn blue" data-action="move-b" data-uid="${obj.uid}">✥ Move</button>
          <button class="cbtn" data-action="store-b" data-uid="${obj.uid}">📦 Store</button>
          ${def.sell > 0 ? `<button class="cbtn danger" data-action="sell-b" data-uid="${obj.uid}">Sell $${fmtNum(def.sell)}</button>` : `<button class="cbtn danger" data-action="sell-b" data-uid="${obj.uid}">Remove</button>`}
        </div>
      </div>`;
    this._openPanel('building', html);
    const cv = this.el.panel.querySelector('#b-canvas');
    if (cv) renderDefThumb(cv, def, 0);
    this._lastStatus = '';
    this._updateBuildingLive();
  }

  _updateBuildingLive() {
    const uid = this.renderer.selectedUid;
    const o = this.game.uidToObj.get(uid);
    const bodyS = this.el.panel.querySelector('#b-status');
    const bodyA = this.el.panel.querySelector('#b-action');
    if (!o || !bodyS || !bodyA) return;
    const def = BUILDINGS[o.id], now = Date.now(), st = this.game.state;
    let status = '', action = '';
    if (o.state === 'building') {
      const left = Math.max(0, o.since + def.buildTime * 1000 - now);
      const cost = rushCost(o.since + def.buildTime * 1000 - now);
      status = `🚧 Under construction · ${fmtTime(left / 1000)} left`;
      action = `<button class="cbtn blue" data-action="rush-b" data-uid="${uid}" ${st.donuts < cost ? 'disabled' : ''}>Finish now · ${cost} 🍩</button>`;
    } else if (def.income) {
      const readyAt = o.lastCollect + def.income.interval * 1000;
      if (now >= readyAt) {
        status = '💰 Income is ready!';
        action = `<button class="cbtn primary" data-action="collect-b" data-uid="${uid}">Collect $${fmtNum(boosted(st, def.income.cash))} + ${fmtNum(boosted(st, def.income.xp))} XP</button>`;
      } else {
        status = `Next income in ${fmtTime((readyAt - now) / 1000)}`;
      }
    } else {
      status = def.kind === 'building' ? 'Open for business' : 'Placed in town';
    }
    const key = status + '|' + action;
    if (key === this._lastStatus) return;
    this._lastStatus = key;
    bodyS.textContent = status;
    bodyA.innerHTML = action;
  }

  // ================= menu panel =================
  async showMenu(tab) {
    if (tab) this.menuTab = tab;
    this.renderer.selectedUid = 0; this.renderer.selectedChar = 0;
    try {
      const list = await this.storage.listSlots();
      const map = {};
      list.forEach((r) => { map[r.slot] = r; });
      this.slotsMeta = map;
    } catch { this.slotsMeta = {}; }
    this.activeSlot = await this.storage.getActiveSlot();
    this._openPanel('menu', this._shell('<svg class="ic" viewBox="0 0 24 24"><use href="#i-menu"/></svg> Menu', menuTabsHtml(this.menuTab) + `<div id="menu-body">${menuBody(this, this.menuTab)}</div>`));
  }

  rerenderMenu() {
    if (this.panelKind !== 'menu') return;
    this.el.panel.innerHTML = this._shell('<svg class="ic" viewBox="0 0 24 24"><use href="#i-menu"/></svg> Menu', menuTabsHtml(this.menuTab) + `<div id="menu-body">${menuBody(this, this.menuTab)}</div>`);
  }

  // ================= place bar =================
  showPlaceBar() {
    this.el.placeBar.classList.remove('hidden');
    this.updatePlaceBar();
    this.refreshHUD();
  }
  hidePlaceBar() { this.el.placeBar.classList.add('hidden'); }
  updatePlaceBar() {
    const pl = this.renderer.placement;
    if (!pl) { this.el.placeBar.classList.add('hidden'); return; }
    const def = this.controls.defOf(pl);
    if (!def) { this.el.placeBar.classList.add('hidden'); return; }
    let txt = '';
    if (pl.mode === 'new') {
      if (def.kind === 'road') txt = `Lay ${def.name} · $${def.cost} each · drag to paint, ✕ to stop`;
      else txt = `Place ${def.name} · ${def.currency === 'donut' ? '🍩' : '$'}${fmtNum(def.cost)} · tap to place`;
    } else if (pl.mode === 'move') txt = `Move ${def.name} · tap to drop it`;
    else txt = `Place ${def.name} from inventory · tap to place`;
    if (pl.reason) txt += ` · ${pl.reason}`;
    this.el.placeText.textContent = txt;
    this.el.placeText.style.color = pl.valid ? '' : '#a52f27';
  }

  // ================= panel events =================
  _onPanelClick(e) {
    const el = e.target.closest('[data-action]');
    if (!el) return;
    const act = el.dataset.action;
    const g = this.game;
    switch (act) {
      case 'close': this.closePanel(); break;
      case 'char-open': { const id = el.dataset.char; if (CHARACTERS[id]) this.showCharacter(id); break; }
      case 'shop-cat': this.shopCat = el.dataset.cat; this.showShop(this.shopCat); break;
      case 'card': {
        const def = BUILDINGS[el.dataset.id];
        if (!def) break;
        const lock = g.lockReason(def);
        if (lock) { this.toast(lock === 'Built' ? 'Only one can be built' : `Unlocks at level ${def.level}`, 'warn'); this.sfx.play('error'); break; }
        if (!g.canAfford(def.cost, def.currency)) { this.toast(def.currency === 'donut' ? 'Not enough donuts' : 'Not enough cash', 'warn'); this.sfx.play('error'); break; }
        this.controls.startPlacement({ mode: 'new', defId: def.id });
        break;
      }
      case 'land': {
        const res = g.buyLand();
        if (!res.ok) { this.toast(res.reason, 'warn'); this.sfx.play('error'); break; }
        this._fillShopGrid();
        this.refreshHUD();
        break;
      }
      case 'inv-place': this.controls.startPlacement({ mode: 'inv', invIndex: +el.dataset.idx }); break;
      case 'inv-find': {
        const o = g.uidToObj.get(+el.dataset.uid);
        if (!o) break;
        const def = BUILDINGS[o.id];
        const [fw, fd] = [def.kind === 'building' ? def.size[0] : 1, def.kind === 'building' ? def.size[1] : 1];
        this.renderer.centerOnTile(o.x + (o.rot ? fd : fw) / 2, o.y + (o.rot ? fw : fd) / 2);
        this.showBuilding(o);
        break;
      }
      case 'inv-move': { const uid = +el.dataset.uid; const o = g.uidToObj.get(uid); if (o) this.controls.startPlacement({ mode: 'move', uid, rot: o.rot || 0 }); break; }
      case 'job': {
        const chId = el.dataset.char, taskId = el.dataset.task;
        const ch = g.state.chars[chId];
        if (!ch) break;
        if (ch.state !== 'idle') { this.toast(`${CHARACTERS[chId].name} is busy`, 'warn'); break; }
        const res = g.assignTask(chId, taskId);
        if (!res.ok) { this.toast(res.reason, 'warn'); this.sfx.play('error'); break; }
        const t = findTask(chId, taskId);
        this.toast(`${CHARACTERS[chId].name}: ${t.name} (${fmtTime(t.seconds)})`, '');
        this.closePanel();
        break;
      }
      case 'collect-task': {
        const chId = el.dataset.char;
        const res = g.collectTask(chId);
        if (res.ok) this.toast(`+$${fmtNum(res.cash)} and +${fmtNum(res.xp)} XP`, 'good');
        this.showCharacter(chId);
        break;
      }
      case 'rush-task': {
        const chId = el.dataset.char;
        const res = g.rushTask(chId);
        if (!res.ok) { this.toast(res.reason, 'warn'); this.sfx.play('error'); }
        else this.toast(`Job finished for ${res.cost} donut${res.cost > 1 ? 's' : ''}`);
        this.showCharacter(chId);
        break;
      }
      case 'collect-b': {
        const uid = +el.dataset.uid;
        const res = g.collectBuilding(uid);
        if (res.ok) this.toast(`+$${fmtNum(res.cash)} and +${fmtNum(res.xp)} XP`, 'good');
        const o = g.uidToObj.get(uid);
        if (o) this.showBuilding(o); else this.closePanel();
        break;
      }
      case 'rush-b': {
        const uid = +el.dataset.uid;
        const res = g.rushBuilding(uid);
        if (!res.ok) { this.toast(res.reason, 'warn'); this.sfx.play('error'); }
        else this.toast(`Construction finished for ${res.cost} donut${res.cost > 1 ? 's' : ''}`);
        const o = g.uidToObj.get(uid);
        if (o) this.showBuilding(o); else this.closePanel();
        break;
      }
      case 'move-b': { const uid = +el.dataset.uid; const o = g.uidToObj.get(uid); if (o) this.controls.startPlacement({ mode: 'move', uid, rot: o.rot || 0 }); break; }
      case 'store-b': {
        const uid = +el.dataset.uid;
        const res = g.storeObject(uid);
        if (!res.ok) this.toast(res.reason, 'warn');
        this.closePanel();
        break;
      }
      case 'sell-b': {
        const uid = +el.dataset.uid;
        const o = g.uidToObj.get(uid);
        if (!o) break;
        const def = BUILDINGS[o.id];
        const res = g.sellObject(uid);
        if (!res.ok) { this.toast(res.reason, 'warn'); break; }
        this.closePanel();
        break;
      }
      case 'menu-tab': this.menuTab = el.dataset.tab; this.rerenderMenu(); break;
      case 'slot-save': this.actions.saveSlot && this.actions.saveSlot(el.dataset.slot); break;
      case 'slot-load': this.actions.loadSlot && this.actions.loadSlot(el.dataset.slot); break;
      case 'slot-delete': this.actions.deleteSlot && this.actions.deleteSlot(el.dataset.slot); break;
      case 'slot-new': this.actions.newTown && this.actions.newTown(); break;
      case 'export': this.actions.exportSave && this.actions.exportSave(); break;
      case 'toggle-setting': {
        const key = el.dataset.key;
        g.state.settings[key] = !g.state.settings[key];
        if (key === 'sound') this.sfx.enabled = !!g.state.settings.sound;
        g.markDirty();
        this.rerenderMenu();
        break;
      }
      case 'center-cam': { const gr = g.state.grid; this.renderer.centerOnTile(gr.w / 2, gr.h / 2); break; }
      case 'reset-zoom': { const gr = g.state.grid; this.renderer.centerOnTile(gr.w / 2, gr.h / 2, 1); break; }
      case 'claim-daily': {
        if (claimDaily(g, el.dataset.id)) { this.rerenderMenu(); this.refreshHUD(); }
        break;
      }
      default: break;
    }
  }

  _onPanelInput(e) {
    if (e.target.id === 'shop-search') { this.shopQuery = e.target.value; this._fillShopGrid(); }
    else if (e.target.id === 'inv-search') { this.invQuery = e.target.value; this._fillInventory(); }
  }

  _onPanelChange(e) {
    if (e.target.id === 'shop-sort') { this.shopSort = e.target.value; this._fillShopGrid(); }
    else if (e.target.id === 'import-file') {
      const f = e.target.files && e.target.files[0];
      if (f && this.actions.importSave) this.actions.importSave(f);
    }
  }
}

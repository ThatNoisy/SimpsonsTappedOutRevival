// Boot: load save, build game, renderer, UI, input; run the main loop; autosave.
import { Storage } from './core/storage.js';
import { Game, createNewState } from './core/game.js';
import { Renderer } from './render/renderer.js';
import { Controls } from './input/controls.js';
import { UI } from './ui/ui.js';
import { Sfx } from './core/audio.js';
import { preloadSprites, SPRITE_STORE } from './render/sprites.js';

const $ = (id) => document.getElementById(id);

function fatal(msg) {
  const l = $('load-text');
  if (l) { l.textContent = msg; l.style.color = '#ffe0dd'; }
  const d = $('loading');
  if (d && d.classList.contains('hide')) d.classList.remove('hide');
}

async function boot() {
  const setLoad = (t) => { const l = $('load-text'); if (l) l.textContent = t; };
  setLoad('Opening your save…');
  try { await Storage.init(); } catch (e) { console.warn(e); }
  const activeSlot = await Storage.getActiveSlot().catch(() => 'slot1');
  let rec = null;
  try { rec = await Storage.loadSlot(activeSlot); } catch (e) { console.warn('[boot] load failed', e); }
  let state, isNew = false;
  if (rec && rec.state) state = rec.state;
  else { state = createNewState(); isNew = true; }

  setLoad('Building Springfield…');
  const sfx = new Sfx();
  let uiRef = null;
  const pending = { toasts: [], dialogs: [] };
  const hooks = {
    onToast: (m, t) => (uiRef ? uiRef.toast(m, t) : pending.toasts.push([m, t])),
    onDialog: (l, o) => (uiRef ? uiRef.queueDialog(l, o) : pending.dialogs.push([l, o])),
    onSfx: (n) => sfx.play(n),
  };
  const game = new Game(state, hooks);
  if (!game.state.settings) game.state.settings = { sound: true, grid: true, autosave: true };
  sfx.enabled = game.state.settings.sound !== false;

  const canvas = $('game');
  const renderer = new Renderer(canvas, game);
  const ui = new UI(game, null, renderer, sfx, Storage);
  const controls = new Controls(canvas, renderer, game, ui, sfx);
  ui.controls = controls;
  ui.activeSlot = activeSlot;
  uiRef = ui;

  if (game.state.cam) renderer.setCamera(game.state.cam);
  else {
    const g = game.state.grid;
    const wide = (canvas.clientWidth || window.innerWidth) >= 900;
    renderer.centerOnTile(g.w / 2, g.h / 2, wide ? 1.3 : 0.95);
  }

  // ---------- save actions ----------
  const saveNow = async (slot = null, quiet = false) => {
    const target = slot || ui.activeSlot || activeSlot;
    game.state.cam = { x: renderer.cam.x, y: renderer.cam.y, zoom: renderer.cam.zoom };
    game.state.updatedAt = Date.now();
    try {
      await Storage.saveSlot(target, game.state);
      if (target === ui.activeSlot) { game.dirty = false; ui.flashSaved(); }
      if (!quiet) ui.toast(target === ui.activeSlot ? 'Game saved' : `Town saved to Slot ${target.replace('slot', '')}`, 'good');
      return true;
    } catch (e) {
      console.error('[save] failed', e);
      if (!quiet) ui.toast('Could not save the game', 'warn');
      return false;
    }
  };

  ui.actions = {
    saveSlot: async (slot) => { const ok = await saveNow(slot); if (ok && ui.panelKind === 'menu') await ui.showMenu(); },
    loadSlot: async (slot) => {
      if (slot === ui.activeSlot) return;
      if (game.dirty) await saveNow(null, true);
      const r = await Storage.loadSlot(slot);
      if (!r || !r.state) { ui.toast('That slot is empty', 'warn'); return; }
      await Storage.setActiveSlot(slot);
      location.reload();
    },
    deleteSlot: async (slot) => {
      const name = 'Slot ' + slot.replace('slot', '');
      if (!confirm(`Delete ${name}? This cannot be undone.`)) return;
      await Storage.deleteSlot(slot);
      if (slot === ui.activeSlot) {
        await Storage.setActiveSlot('slot1');
        if (slot !== 'slot1') { location.reload(); return; }
        await Storage.deleteSlot('slot1');
        location.reload();
        return;
      }
      ui.showMenu('save');
      ui.toast(`${name} deleted`);
    },
    newTown: async () => {
      if (!confirm('Start a new town in the current slot? The current town will be replaced.')) return;
      await Storage.deleteSlot(ui.activeSlot);
      location.reload();
    },
    exportSave: () => {
      game.state.cam = { x: renderer.cam.x, y: renderer.cam.y, zoom: renderer.cam.zoom };
      const blob = new Blob([JSON.stringify({ game: 'springfield-revival', version: 1, state: game.state }, null, 1)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `springfield-save-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      ui.toast('Save file exported', 'good');
    },
    importSave: async (file) => {
      try {
        const text = await file.text();
        const data = JSON.parse(text);
        const st = data && data.state ? data.state : data;
        if (!st || typeof st !== 'object' || !st.grid || !Array.isArray(st.objects) || st.cash == null) throw new Error('Not a save file');
        if (!confirm('Replace the current town with the imported save?')) return;
        await Storage.deleteSlot(ui.activeSlot);
        await Storage.saveSlot(ui.activeSlot, st);
        await Storage.setActiveSlot(ui.activeSlot);
        location.reload();
      } catch (e) {
        console.error(e);
        ui.toast('That file is not a valid save', 'warn');
      }
    },
  };

  // flush hooks that fired while the game was being constructed
  pending.toasts.forEach(([m, t]) => ui.toast(m, t));
  pending.dialogs.forEach(([l, o]) => ui.queueDialog(l, o));

  if (isNew) {
    ui.queueDialog([
      { who: 'homer', text: "D'oh! I really messed up this time. The whole town is gone!" },
      { who: 'homer', text: 'Tap Build, pick the Simpson House and place it on the grass. Then tap Homer to give him a job.' },
    ], { title: 'Welcome to Springfield' });
    saveNow(null, true);
  }

  // ---------- main loop ----------
  let last = performance.now();
  let uiTimer = 0, slowTimer = 0, saveTimer = performance.now();
  function frame(now) {
    const dt = Math.min(0.06, Math.max(0.001, (now - last) / 1000));
    last = now;
    try {
      game.update(dt, Date.now());
      controls.tick(dt);
      renderer.render(now);
    } catch (e) { console.error('[frame]', e); }
    if (game.dirtyUI && now - uiTimer > 100) { uiTimer = now; game.dirtyUI = false; ui.refreshHUD(); }
    if (now - slowTimer > 1200) { slowTimer = now; ui.refreshHUD(); }
    if (game.dirty && now - saveTimer > 5000) {
      saveTimer = now;
      if (game.state.settings.autosave !== false) saveNow(null, true);
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  // ---------- save on leave ----------
  const flush = () => {
    if (game.state.settings.autosave === false) return;
    if (!game.dirty) return;
    game.state.cam = { x: renderer.cam.x, y: renderer.cam.y, zoom: renderer.cam.zoom };
    game.state.updatedAt = Date.now();
    try { Storage.saveSlot(ui.activeSlot, game.state); } catch { /* ignore */ }
  };
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flush(); });
  window.addEventListener('pagehide', flush);
  window.addEventListener('beforeunload', flush);
  window.addEventListener('resize', () => renderer.resize());
  window.addEventListener('orientationchange', () => setTimeout(() => renderer.resize(), 250));
  window.addEventListener('error', (e) => { console.error('[window error]', e.error || e.message); });

  // ---------- service worker (offline support) ----------
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).catch((e) => console.warn('[sw] registration failed', e));
  }

  // optional real sprite frames (assets/game/<id>/<id>_<anim>_<n>.png); the drawn art is the fallback
  preloadSprites().then(() => { ui._drawAvatar(); }).catch(() => {});

  // expose for debugging / automated tests
  window.__springfield = { game, renderer, controls, ui, sfx, storage: Storage, saveNow, sprites: SPRITE_STORE };

  // hide loader
  const loading = $('loading');
  if (loading) { loading.classList.add('hide'); setTimeout(() => loading.remove(), 700); }
}

boot().catch((e) => {
  console.error('[boot] fatal', e);
  fatal('Could not start the game: ' + (e && e.message ? e.message : e));
});

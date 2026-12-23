// Desktop wrapper for the game.
// It starts a small HTTP server on this computer (127.0.0.1, random port)
// and opens the game in a Chromium window (Electron). This keeps saves,
// IndexedDB and the offline service worker working the same way as in a browser.
'use strict';

const { app, BrowserWindow, shell } = require('electron');
const path = require('path');
const fs = require('fs');
const { startServer } = require('./server');

// Where the game files are.
// Packaged: <app>/app  (build script copies the site there)
// Development (npm start in desktop/): the project folder itself.
const ROOT = app.isPackaged ? path.join(__dirname, 'app') : path.join(__dirname, '..');

let win = null;
let server = null;

function createWindow(port) {
  const iconFile = path.join(ROOT, 'icons', 'icon-512.png');
  win = new BrowserWindow({
    width: 1280,
    height: 820,
    minWidth: 360,
    minHeight: 520,
    backgroundColor: '#7ec8f2',
    title: 'Springfield: Tapped Out Revival',
    icon: fs.existsSync(iconFile) ? iconFile : undefined,
    autoHideMenuBar: true, // Alt shows the menu (zoom, full screen, reload)
    show: false,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      spellcheck: false,
    },
  });

  win.once('ready-to-show', () => win.show());
  win.on('closed', () => { win = null; });

  // Links to other sites open in the normal browser, not inside the game window.
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:\/\//i.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  win.webContents.on('will-navigate', (e, url) => {
    if (!url.startsWith(`http://127.0.0.1:${port}/`)) {
      e.preventDefault();
      if (/^https?:\/\//i.test(url)) shell.openExternal(url);
    }
  });

  win.loadURL(`http://127.0.0.1:${port}/index.html`);

  // Smoke test: SPRINGFIELD_SMOKE=<png path> node/electron saves a screenshot, prints
  // the game state and quits. Used to check a packaged build without a person at the screen.
  if (process.env.SPRINGFIELD_SMOKE) {
    win.webContents.once('did-finish-load', async () => {
      try {
        await new Promise((r) => setTimeout(r, 2500));
        const info = await win.webContents.executeJavaScript(`(() => {
          const s = window.__springfield;
          return JSON.stringify({ title: document.title, game: !!s, level: s && s.game.state.level, cash: s && s.game.state.cash, canvas: !!document.querySelector('canvas') });
        })()`);
        const img = await win.webContents.capturePage();
        fs.writeFileSync(process.env.SPRINGFIELD_SMOKE, img.toPNG());
        console.log('SMOKE_OK ' + info);
      } catch (err) {
        console.error('SMOKE_FAIL', err);
      }
      app.quit();
    });
  }
}

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (win) {
      if (win.isMinimized()) win.restore();
      win.focus();
    }
  });

  app.whenReady().then(async () => {
    try {
      const started = await startServer(ROOT);
      server = started.server;
      createWindow(started.port);
    } catch (err) {
      console.error('Could not start the local server:', err);
      app.quit();
    }
  });

  app.on('window-all-closed', () => {
    app.quit();
  });

  app.on('before-quit', () => {
    if (server) server.close();
  });
}

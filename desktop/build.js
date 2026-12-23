// Build script: makes desktop apps for Windows (x64) and Linux (x64).
// Usage:  cd desktop && npm install && npm run build
// Output: dist/SpringfieldTappedOutRevival-windows-x64.zip
//         dist/SpringfieldTappedOutRevival-linux-x64.tar.gz
'use strict';

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const packager = require('@electron/packager');

const DESKTOP = __dirname;
const PROJECT = path.join(DESKTOP, '..');
const BUILD = path.join(DESKTOP, 'build');
const STAGE = path.join(BUILD, 'stage');
const OUT = path.join(BUILD, 'out');
const DIST = path.join(PROJECT, 'dist');
const APP_ID = 'SpringfieldTappedOutRevival';
const PRODUCT = 'Springfield Tapped Out Revival';
const VERSION = '1.0.0';

// Files from the web game that go into the desktop app.
const SITE_ITEMS = ['index.html', 'styles.css', 'manifest.webmanifest', 'sw.js', 'icons', 'src'];

function copyRecursive(src, dst) {
  const st = fs.statSync(src);
  if (st.isDirectory()) {
    fs.mkdirSync(dst, { recursive: true });
    for (const name of fs.readdirSync(src)) copyRecursive(path.join(src, name), path.join(dst, name));
  } else {
    fs.copyFileSync(src, dst);
  }
}

function stage() {
  fs.rmSync(STAGE, { recursive: true, force: true });
  fs.mkdirSync(path.join(STAGE, 'app'), { recursive: true });
  for (const item of SITE_ITEMS) copyRecursive(path.join(PROJECT, item), path.join(STAGE, 'app', item));
  for (const f of ['main.js', 'server.js']) fs.copyFileSync(path.join(DESKTOP, f), path.join(STAGE, f));
  fs.writeFileSync(path.join(STAGE, 'package.json'), JSON.stringify({
    name: APP_ID.toLowerCase(),
    productName: PRODUCT,
    version: VERSION,
    description: 'Playable fan revival of a town-building mobile game.',
    main: 'main.js',
    author: 'ThatNoisy',
    license: 'MIT',
  }, null, 2));
}

// Make a Windows .ico from the PNG icons (PNG frames inside an ICO file).
async function makeIco() {
  const out = path.join(BUILD, 'icon.ico');
  let sharp;
  try { sharp = require('sharp'); } catch { sharp = null; }
  const sizes = [256, 128, 64, 48, 32, 16];
  const src = path.join(PROJECT, 'icons', 'icon-512.png');
  const frames = [];
  for (const size of sizes) {
    if (sharp) {
      frames.push(await sharp(src).resize(size, size).png().toBuffer());
    } else if (size === 256 || size === 128) {
      const png = path.join(PROJECT, 'icons', `icon-${size === 128 ? 192 : 512}.png`);
      if (size === 128) continue;
      frames.push(fs.readFileSync(png));
    }
  }
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(frames.length, 4);
  let offset = 6 + 16 * frames.length;
  const dir = [];
  for (const png of frames) {
    const w = png.readUInt32BE(16);
    const h = png.readUInt32BE(20);
    const e = Buffer.alloc(16);
    e.writeUInt8(w >= 256 ? 0 : w, 0);
    e.writeUInt8(h >= 256 ? 0 : h, 1);
    e.writeUInt8(0, 2);
    e.writeUInt8(0, 3);
    e.writeUInt16LE(1, 4);
    e.writeUInt16LE(32, 6);
    e.writeUInt32LE(png.length, 8);
    e.writeUInt32LE(offset, 12);
    offset += png.length;
    dir.push(e);
  }
  fs.writeFileSync(out, Buffer.concat([header, ...dir, ...frames]));
  return out;
}

async function main() {
  fs.mkdirSync(BUILD, { recursive: true });
  fs.mkdirSync(DIST, { recursive: true });
  stage();
  const ico = await makeIco();

  const common = {
    dir: STAGE,
    out: OUT,
    overwrite: true,
    asar: true,
    appVersion: VERSION,
    ignore: [/^\/build($|\/)/],
  };

  console.log('== Packaging Windows x64 ==');
  const winOut = await packager({
    ...common,
    platform: 'win32',
    arch: 'x64',
    icon: ico,
    executableName: APP_ID,
    win32metadata: {
      CompanyName: 'ThatNoisy',
      FileDescription: PRODUCT,
      ProductName: PRODUCT,
      InternalName: APP_ID,
      OriginalFilename: APP_ID + '.exe',
    },
  });
  console.log('Windows folder:', winOut[0]);

  console.log('== Packaging Linux x64 ==');
  const linuxOut = await packager({
    ...common,
    platform: 'linux',
    arch: 'x64',
    icon: path.join(PROJECT, 'icons', 'icon-512.png'),
    executableName: APP_ID.toLowerCase(),
  });
  console.log('Linux folder:', linuxOut[0]);

  const winZip = path.join(DIST, `${APP_ID}-windows-x64.zip`);
  const linuxTar = path.join(DIST, `${APP_ID}-linux-x64.tar.gz`);
  fs.rmSync(winZip, { force: true });
  fs.rmSync(linuxTar, { force: true });
  execFileSync('zip', ['-r', '-q', '-9', winZip, path.basename(winOut[0])], { cwd: OUT });
  execFileSync('tar', ['-czf', linuxTar, '-C', OUT, path.basename(linuxOut[0])]);
  console.log('Done:');
  for (const f of [winZip, linuxTar]) {
    console.log(' ', path.relative(PROJECT, f), (fs.statSync(f).size / 1048576).toFixed(1) + ' MB');
  }
}

main().catch((err) => { console.error(err); process.exit(1); });

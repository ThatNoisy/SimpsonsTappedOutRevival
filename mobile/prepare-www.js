// Copies the web game into mobile/www, which Capacitor packs into the Android / iOS app.
// Run from the mobile folder:  node prepare-www.js
'use strict';
const fs = require('fs');
const path = require('path');

const SRC = path.join(__dirname, '..');
const OUT = path.join(__dirname, 'www');
const ITEMS = ['index.html', 'styles.css', 'manifest.webmanifest', 'icons', 'src'];

function copy(src, dst) {
  const st = fs.statSync(src);
  if (st.isDirectory()) {
    fs.mkdirSync(dst, { recursive: true });
    for (const name of fs.readdirSync(src)) copy(path.join(src, name), path.join(dst, name));
  } else {
    fs.copyFileSync(src, dst);
  }
}

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
for (const item of ITEMS) copy(path.join(SRC, item), path.join(OUT, item));
console.log('Copied the game to', path.relative(SRC, OUT));

const fs = require("node:fs");
const path = require("node:path");

const ROOT = __dirname;
const WWW_DIR = path.join(ROOT, "www");

const FILES = [
  "index.html",
  "dashboard.html",
  "multiplication.html",
  "addition.html",
  "duel.html",
  "style.css",
  "shared.js",
  "app.js",
  "addition.js",
  "manifest.json",
  "sw.js",
];

if (fs.existsSync(WWW_DIR)) {
  fs.rmSync(WWW_DIR, { recursive: true, force: true });
}
fs.mkdirSync(WWW_DIR, { recursive: true });
fs.mkdirSync(path.join(WWW_DIR, "icons"), { recursive: true });

for (const file of FILES) {
  const src = path.join(ROOT, file);
  if (fs.existsSync(src)) {
    fs.copyFileSync(src, path.join(WWW_DIR, file));
  }
}

const iconSrc = path.join(ROOT, "icons", "app-icon.svg");
if (fs.existsSync(iconSrc)) {
  fs.copyFileSync(iconSrc, path.join(WWW_DIR, "icons", "app-icon.svg"));
}

console.log("Synced web assets to www/");

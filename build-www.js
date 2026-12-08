const fs = require("node:fs");
const path = require("node:path");

const ROOT = __dirname;
const WWW_DIR = path.join(ROOT, "www");

const STATIC_FILES = [
  "style.css",
  "shared.js",
  "app.js",
  "addition.js",
  "manifest.json",
  "sw.js",
];
const HTML_FILES = fs
  .readdirSync(ROOT)
  .filter((name) => name.endsWith(".html"));
const FILES = [...HTML_FILES, ...STATIC_FILES];

function copyDirRecursive(srcDir, dstDir) {
  if (!fs.existsSync(srcDir)) return;
  fs.mkdirSync(dstDir, { recursive: true });
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    const s = path.join(srcDir, entry.name);
    const d = path.join(dstDir, entry.name);
    if (entry.isDirectory()) copyDirRecursive(s, d);
    else fs.copyFileSync(s, d);
  }
}

if (fs.existsSync(WWW_DIR)) {
  fs.rmSync(WWW_DIR, { recursive: true, force: true });
}
fs.mkdirSync(WWW_DIR, { recursive: true });

for (const file of FILES) {
  const src = path.join(ROOT, file);
  if (fs.existsSync(src)) {
    fs.copyFileSync(src, path.join(WWW_DIR, file));
  }
}

copyDirRecursive(path.join(ROOT, "icons"), path.join(WWW_DIR, "icons"));
console.log("Synced web assets and icons to www/");

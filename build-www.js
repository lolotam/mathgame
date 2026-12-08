const fs = require("node:fs");
const path = require("node:path");

const ROOT = __dirname;
const WWW_DIR = path.join(ROOT, "www");

const FILES = [
  "index.html",
  "dashboard.html",
  "math.html",
  "multiplication.html",
  "addition.html",
  "raindrops.html",
  "chalkboard.html",
  "squares.html",
  "estimation.html",
  "speed.html",
  "speedmatch.html",
  "lowpop.html",
  "crazyfeet.html",
  "mustsort.html",
  "speedpack.html",
  "memory.html",
  "memorymatrix.html",
  "nback.html",
  "pathreverse.html",
  "missing.html",
  "baggage.html",
  "attention.html",
  "unique.html",
  "migration.html",
  "flow.html",
  "safepath.html",
  "flexibility.html",
  "colormatch.html",
  "brainshift.html",
  "ruletiles.html",
  "problem_solving.html",
  "sudoku.html",
  "pinball.html",
  "trail.html",
  "duel.html",
  "style.css",
  "shared.js",
  "app.js",
  "addition.js",
  "manifest.json",
  "sw.js",
];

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

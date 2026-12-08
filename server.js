const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const { DatabaseSync } = require("node:sqlite");

const PORT = Number(process.env.PORT || 3000);
const ROOT_DIR = __dirname;
const DATA_DIR = process.env.QUIZ_DATA_DIR || path.join(ROOT_DIR, "data");
const DB_PATH = path.join(DATA_DIR, "quiz.db");
const GITHUB_APK_URL = "https://github.com/lolotam/mathgame/releases/latest/download/Mathgame-Android.apk";
const GITHUB_EXE_URL = "https://github.com/lolotam/mathgame/releases/latest/download/Mathgame-Desktop.exe";

function getAppVersion() {
  try {
    const pkg = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, "package.json"), "utf8"));
    return String(pkg.version || "1.0.0");
  } catch {
    return "1.0.0";
  }
}

function findLocalDownload(filename) {
  const candidates = [
    path.join(ROOT_DIR, "downloads", filename),
    path.join(ROOT_DIR, "dist", filename),
  ];
  return candidates.find((p) => fs.existsSync(p)) || null;
}

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const db = new DatabaseSync(DB_PATH);
db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA busy_timeout = 5000;
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL UNIQUE COLLATE NOCASE,
    display_name TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    salt TEXT NOT NULL,
    points INTEGER NOT NULL DEFAULT 0,
    gems INTEGER NOT NULL DEFAULT 0,
    selected_avatar TEXT NOT NULL DEFAULT '🧭',
    streak_days INTEGER NOT NULL DEFAULT 0,
    last_active_date TEXT NOT NULL DEFAULT '',
    daily_questions_today INTEGER NOT NULL DEFAULT 0,
    daily_date TEXT NOT NULL DEFAULT '',
    daily_quest_claimed INTEGER NOT NULL DEFAULT 0,
    role TEXT NOT NULL DEFAULT 'student',
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS auth_sessions (
    token TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL,
    created_at TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS quiz_attempts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    quiz_type TEXT NOT NULL,
    mode_label TEXT NOT NULL,
    total INTEGER NOT NULL,
    correct INTEGER NOT NULL,
    wrong INTEGER NOT NULL,
    timeout INTEGER NOT NULL,
    percent INTEGER NOT NULL,
    avg_sec TEXT NOT NULL,
    points_earned INTEGER NOT NULL DEFAULT 0,
    gems_earned INTEGER NOT NULL DEFAULT 0,
    details_json TEXT NOT NULL DEFAULT '[]',
    created_at TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS user_badges (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    badge_id TEXT NOT NULL,
    unlocked_at TEXT NOT NULL,
    UNIQUE(user_id, badge_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS user_inventory (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    item_id TEXT NOT NULL,
    quantity INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    UNIQUE(user_id, item_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS competitions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT NOT NULL UNIQUE,
    creator_id INTEGER NOT NULL,
    player1_id INTEGER NOT NULL,
    player2_id INTEGER NOT NULL,
    quiz_type TEXT NOT NULL,
    settings_json TEXT NOT NULL,
    questions_json TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'waiting',
    p1_ready INTEGER NOT NULL DEFAULT 0,
    p2_ready INTEGER NOT NULL DEFAULT 0,
    p1_score INTEGER NOT NULL DEFAULT 0,
    p2_score INTEGER NOT NULL DEFAULT 0,
    p1_index INTEGER NOT NULL DEFAULT 0,
    p2_index INTEGER NOT NULL DEFAULT 0,
    p1_total_ms INTEGER NOT NULL DEFAULT 0,
    p2_total_ms INTEGER NOT NULL DEFAULT 0,
    winner_id INTEGER,
    created_at TEXT NOT NULL,
    finished_at TEXT NOT NULL DEFAULT '',
    FOREIGN KEY (creator_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (player1_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (player2_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS competition_rounds (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    competition_id INTEGER NOT NULL,
    round_index INTEGER NOT NULL,
    user_id INTEGER NOT NULL,
    user_answer INTEGER,
    is_correct INTEGER NOT NULL DEFAULT 0,
    elapsed_ms INTEGER NOT NULL DEFAULT 0,
    UNIQUE(competition_id, round_index, user_id),
    FOREIGN KEY (competition_id) REFERENCES competitions(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );
`);

// Safe migrations for existing DBs created before streak/role columns
const userCols = db.prepare("PRAGMA table_info(users)").all().map((c) => c.name);
const migrations = [
  ["streak_days", "INTEGER NOT NULL DEFAULT 0"],
  ["last_active_date", "TEXT NOT NULL DEFAULT ''"],
  ["daily_questions_today", "INTEGER NOT NULL DEFAULT 0"],
  ["daily_date", "TEXT NOT NULL DEFAULT ''"],
  ["daily_quest_claimed", "INTEGER NOT NULL DEFAULT 0"],
  ["role", "TEXT NOT NULL DEFAULT 'student'"],
  ["age_group", "TEXT NOT NULL DEFAULT '9-11'"],
];
for (const [col, def] of migrations) {
  if (!userCols.includes(col)) {
    db.exec(`ALTER TABLE users ADD COLUMN ${col} ${def};`);
  }
}

const RANKS = [
  { id: 1, minPoints: 0, avatar: "🧭", ar: "مستكشف الأرقام", en: "Number Explorer" },
  { id: 2, minPoints: 100, avatar: "⭐", ar: "نجم الحساب الصغير", en: "Little Math Star" },
  { id: 3, minPoints: 250, avatar: "⚡", ar: "بطل السرعة", en: "Speed Hero" },
  { id: 4, minPoints: 450, avatar: "💎", ar: "صائد الجواهر", en: "Gem Hunter" },
  { id: 5, minPoints: 700, avatar: "🛡️", ar: "فارس جدول الضرب", en: "Table Knight" },
  { id: 6, minPoints: 1000, avatar: "🧙‍♂️", ar: "ساحر الأعداد", en: "Number Wizard" },
  { id: 7, minPoints: 1400, avatar: "🐯", ar: "نمر الرياضيات", en: "Math Tiger" },
  { id: 8, minPoints: 1900, avatar: "🚀", ar: "رائد فضاء الذكاء", en: "Space Genius" },
  { id: 9, minPoints: 2500, avatar: "🐉", ar: "تنين الحساب الأسطوري", en: "Math Dragon" },
  { id: 10, minPoints: 3200, avatar: "👑", ar: "العبقري الذهبي", en: "Golden Genius" },
];

const SHOP_CATALOG = {
  avatar_unicorn: { id: "avatar_unicorn", type: "avatar", avatar: "🦄", cost: 15 },
  avatar_lion: { id: "avatar_lion", type: "avatar", avatar: "🦁", cost: 20 },
  avatar_robot: { id: "avatar_robot", type: "avatar", avatar: "🤖", cost: 25 },
  avatar_ninja: { id: "avatar_ninja", type: "avatar", avatar: "🥷", cost: 30 },
  freeze_time: { id: "freeze_time", type: "powerup", cost: 5 },
  second_chance: { id: "second_chance", type: "powerup", cost: 6 },
  streak_freeze: { id: "streak_freeze", type: "powerup", cost: 25 },
};

const DAILY_QUEST_TARGET = 20;

function getTodayStr() {
  return new Date().toISOString().slice(0, 10);
}

function getYesterdayStr() {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return d.toISOString().slice(0, 10);
}

function getRankForPoints(points) {
  let current = RANKS[0];
  let next = null;
  for (let i = 0; i < RANKS.length; i++) {
    if (points >= RANKS[i].minPoints) {
      current = RANKS[i];
      next = RANKS[i + 1] || null;
    }
  }
  return { current, next };
}

function hashPassword(password, salt) {
  return crypto.scryptSync(password, salt, 64).toString("hex");
}

function verifyPassword(password, salt, storedHash) {
  try {
    const computed = hashPassword(password, salt);
    const a = Buffer.from(computed, "hex");
    const b = Buffer.from(String(storedHash || ""), "hex");
    return a.length === b.length && a.length > 0 && crypto.timingSafeEqual(a, b);
  } catch {
    return false;
  }
}

const authRateBuckets = new Map();
function checkAuthRateLimit(req) {
  const ip = String(req.headers["x-forwarded-for"] || req.socket.remoteAddress || "local").split(",")[0].trim();
  const now = Date.now();
  const entry = authRateBuckets.get(ip) || { count: 0, resetAt: now + 60000 };
  if (now > entry.resetAt) {
    entry.count = 0;
    entry.resetAt = now + 60000;
  }
  entry.count += 1;
  authRateBuckets.set(ip, entry);
  if (authRateBuckets.size > 2000) {
    for (const [k, v] of authRateBuckets) {
      if (now > v.resetAt) authRateBuckets.delete(k);
    }
  }
  return entry.count <= 30;
}

function sendJson(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
  });
  res.end(body);
}

function parseJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = "";
    req.on("data", (chunk) => {
      raw += chunk;
      if (raw.length > 1e6) {
        req.destroy();
        reject(new Error("Payload too large"));
      }
    });
    req.on("end", () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error("Invalid JSON"));
      }
    });
    req.on("error", reject);
  });
}

function getAuthUser(req) {
  const auth = req.headers.authorization || "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7).trim() : "";
  if (!token) return null;

  const row = db
    .prepare(
      `SELECT u.*
       FROM auth_sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.token = ?`
    )
    .get(token);

  return row ? { ...row, token } : null;
}

function getUserInventory(userId) {
  const rows = db
    .prepare("SELECT item_id, quantity FROM user_inventory WHERE user_id = ?")
    .all(userId);
  const inv = {};
  for (const r of rows) {
    inv[r.item_id] = r.quantity;
  }
  return inv;
}

function buildPublicUser(u) {
  const { current, next } = getRankForPoints(u.points);
  const inv = getUserInventory(u.id);
  const unlockedAvatars = RANKS.filter((r) => u.points >= r.minPoints).map((r) => r.avatar);
  for (const item of Object.values(SHOP_CATALOG)) {
    if (item.type === "avatar" && (inv[item.id] || 0) > 0 && !unlockedAvatars.includes(item.avatar)) {
      unlockedAvatars.push(item.avatar);
    }
  }
  const today = getTodayStr();
  const dailyProgress = u.daily_date === today ? u.daily_questions_today : 0;
  const dailyClaimed = u.daily_date === today ? Boolean(u.daily_quest_claimed) : false;

  return {
    id: u.id,
    username: u.username,
    displayName: u.display_name,
    role: u.role || "student",
    ageGroup: u.age_group || "9-11",
    points: u.points,
    gems: u.gems,
    selectedAvatar: u.selected_avatar,
    rank: current,
    nextRank: next,
    unlockedAvatars,
    inventory: inv,
    streakDays: u.streak_days || 0,
    dailyQuest: {
      progress: dailyProgress,
      target: DAILY_QUEST_TARGET,
      claimed: dailyClaimed,
    },
  };
}

function generateCompetitionQuestions(quizType, settings) {
  const rounds = Math.min(25, Math.max(5, Number(settings.rounds || 10)));
  const questions = [];
  if (quizType === "addition") {
    const level = Math.min(3, Math.max(1, Number(settings.level || 1)));
    const maxVal = level === 1 ? 12 : level === 2 ? 60 : 250;
    const minVal = level === 1 ? 1 : level === 2 ? 10 : 40;
    const opMode = settings.operation || "mix";
    for (let i = 0; i < rounds; i++) {
      let a = Math.floor(Math.random() * (maxVal - minVal + 1)) + minVal;
      let b = Math.floor(Math.random() * (maxVal - minVal + 1)) + minVal;
      const op = opMode === "add" ? "+" : opMode === "sub" ? "-" : Math.random() < 0.5 ? "+" : "-";
      if (op === "-" && a < b) [a, b] = [b, a];
      questions.push({ left: a, op, right: b, answer: op === "+" ? a + b : a - b });
    }
  } else {
    const tables = Array.isArray(settings.tables) && settings.tables.length
      ? settings.tables.map(Number).filter((n) => n >= 1 && n <= 12)
      : [2, 3, 4, 5, 6, 7, 8, 9];
    const opMode = settings.operation || "mul";
    for (let i = 0; i < rounds; i++) {
      const a = tables[Math.floor(Math.random() * tables.length)];
      const b = Math.floor(Math.random() * 12) + 1;
      const useDiv = opMode === "div" || (opMode === "mix" && Math.random() < 0.5);
      if (useDiv) {
        questions.push({ left: a * b, op: "÷", right: a, answer: b });
      } else {
        questions.push({ left: a, op: "×", right: b, answer: a * b });
      }
    }
  }
  return questions;
}

function formatCompetitionRow(row, includeQuestions = false) {
  const getUserBrief = db.prepare("SELECT id, username, display_name, selected_avatar, points FROM users WHERE id = ?");
  const creator = getUserBrief.get(row.creator_id);
  const p1 = getUserBrief.get(row.player1_id);
  const p2 = getUserBrief.get(row.player2_id);
  const settings = JSON.parse(row.settings_json || "{}");
  const questions = JSON.parse(row.questions_json || "[]");

  const roundRows = db
    .prepare("SELECT round_index, user_id, user_answer, is_correct, elapsed_ms FROM competition_rounds WHERE competition_id = ? ORDER BY round_index ASC")
    .all(row.id);

  const roundsDetail = questions.map((q, idx) => {
    const r1 = roundRows.find((r) => r.round_index === idx && r.user_id === row.player1_id);
    const r2 = roundRows.find((r) => r.round_index === idx && r.user_id === row.player2_id);
    return {
      roundIndex: idx,
      eq: `${q.left} ${q.op} ${q.right} = ${q.answer}`,
      p1: r1 ? { answer: r1.user_answer, correct: Boolean(r1.is_correct), elapsedMs: r1.elapsed_ms } : null,
      p2: r2 ? { answer: r2.user_answer, correct: Boolean(r2.is_correct), elapsedMs: r2.elapsed_ms } : null,
    };
  });

  return {
    id: row.id,
    code: row.code,
    quizType: row.quiz_type,
    settings,
    status: row.status,
    creator: creator ? { id: creator.id, username: creator.username, displayName: creator.display_name } : null,
    player1: p1
      ? {
          id: p1.id,
          username: p1.username,
          displayName: p1.display_name,
          avatar: p1.selected_avatar,
          ready: Boolean(row.p1_ready),
          score: row.p1_score,
          index: row.p1_index,
          totalMs: row.p1_total_ms,
        }
      : null,
    player2: p2
      ? {
          id: p2.id,
          username: p2.username,
          displayName: p2.display_name,
          avatar: p2.selected_avatar,
          ready: Boolean(row.p2_ready),
          score: row.p2_score,
          index: row.p2_index,
          totalMs: row.p2_total_ms,
        }
      : null,
    totalRounds: questions.length,
    winnerId: row.winner_id || null,
    createdAt: row.created_at,
    finishedAt: row.finished_at,
    rounds: roundsDetail,
    ...(includeQuestions ? { questions } : {}),
  };
}

// In-memory Live Duel Rooms
const duelRooms = new Map();

function generateDuelQuestions(type) {
  const questions = [];
  for (let i = 0; i < 10; i++) {
    if (type === "addition") {
      const a = Math.floor(Math.random() * 40) + 5;
      const b = Math.floor(Math.random() * 35) + 3;
      const op = Math.random() < 0.5 ? "+" : "-";
      const left = op === "-" && a < b ? b : a;
      const right = op === "-" && a < b ? a : b;
      const answer = op === "+" ? left + right : left - right;
      questions.push({ left, op, right, answer });
    } else {
      const left = Math.floor(Math.random() * 11) + 2;
      const right = Math.floor(Math.random() * 11) + 2;
      questions.push({ left, op: "×", right, answer: left * right });
    }
  }
  return questions;
}

// 1v1 Named Server Lobbies + Invites + WebRTC Signaling (In-memory)
const serverRooms = new Map();
const compVoiceRooms = new Map(); // compCode -> { voiceEnabled, signals, seq, micMuted }
function getCompVoiceRoom(code) {
  let r = compVoiceRooms.get(code);
  if (!r) {
    r = { voiceEnabled: false, signals: [], seq: 0, micMuted: {} };
    compVoiceRooms.set(code, r);
  }
  return r;
}
const serverInvites = new Map(); // username -> [{ code, serverName, hostName, gameType, createdAt }]
const VALID_LOBBY_GAMES = new Set([
  // Math (7)
  "multiplication",
  "addition",
  "raindrops",
  "chalkboard",
  "squares",
  "estimation",
  "pyramid",
  // Speed (6)
  "speedmatch",
  "lowpop",
  "crazyfeet",
  "mustsort",
  "speedpack",
  "express",
  // Memory (6)
  "memorymatrix",
  "nback",
  "pathreverse",
  "missing",
  "baggage",
  "waiter",
  // Attention (6)
  "unique",
  "migration",
  "flow",
  "safepath",
  "ballrush",
  "traintracks",
  // Flexibility (6)
  "colormatch",
  "brainshift",
  "ruletiles",
  "disillusion",
  "wordflip",
  "shapesort",
  // Problem Solving (6)
  "sudoku",
  "pinball",
  "trail",
  "waterpour",
  "scales",
  "patternmatrix",
]);

function hashRoomPassword(pw) {
  const clean = String(pw || "").trim();
  if (!clean) return "";
  return crypto.createHash("sha256").update(`mathgame_room_${clean}`).digest("hex");
}

function shuffleArr(arr) {
  const copy = arr.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

function makeNumericChoices(correct, spread = 8) {
  const set = new Set([correct]);
  let guard = 0;
  while (set.size < 4 && guard < 60) {
    guard++;
    const delta = (1 + Math.floor(Math.random() * spread)) * (Math.random() < 0.5 ? -1 : 1);
    const cand = correct + delta;
    if (cand >= 0) set.add(cand);
  }
  while (set.size < 4) set.add(correct + set.size);
  return shuffleArr(Array.from(set));
}

function generateSingleLobbyQuestion(gameType, roundIdx) {
  // ===== 1. MATH (7) =====
  if (gameType === "multiplication") {
    const isDiv = roundIdx % 3 === 2;
    const a = 2 + Math.floor(Math.random() * 11);
    const b = 2 + Math.floor(Math.random() * 11);
    if (isDiv) {
      return { type: "eq", prompt: `${a * b} ÷ ${a}`, answer: b };
    }
    return { type: "eq", prompt: `${a} × ${b}`, answer: a * b };
  }
  if (gameType === "addition") {
    const a = 6 + Math.floor(Math.random() * 44);
    const b = 3 + Math.floor(Math.random() * 38);
    const op = Math.random() < 0.5 ? "+" : "-";
    const left = op === "-" && a < b ? b : a;
    const right = op === "-" && a < b ? a : b;
    const answer = op === "+" ? left + right : left - right;
    return { type: "eq", prompt: `${left} ${op} ${right}`, answer };
  }
  if (gameType === "raindrops") {
    const ops = ["+", "-", "×"];
    const op = ops[Math.floor(Math.random() * ops.length)];
    if (op === "+") {
      const a = 4 + Math.floor(Math.random() * 25);
      const b = 4 + Math.floor(Math.random() * 25);
      return { type: "eq", subtype: "rain", prompt: `${a} + ${b}`, answer: a + b };
    }
    if (op === "-") {
      const b = 3 + Math.floor(Math.random() * 20);
      const ans = 2 + Math.floor(Math.random() * 24);
      return { type: "eq", subtype: "rain", prompt: `${b + ans} - ${b}`, answer: ans };
    }
    const a = 2 + Math.floor(Math.random() * 9);
    const b = 2 + Math.floor(Math.random() * 9);
    return { type: "eq", subtype: "rain", prompt: `${a} × ${b}`, answer: a * b };
  }
  if (gameType === "chalkboard") {
    const makeExpr = (forceVal = null) => {
      if (forceVal !== null && forceVal >= 4) {
        const a = 1 + Math.floor(Math.random() * (forceVal - 2));
        return { text: `${a} + ${forceVal - a}`, val: forceVal };
      }
      const kind = Math.random();
      if (kind < 0.45) {
        const a = 3 + Math.floor(Math.random() * 22);
        const b = 3 + Math.floor(Math.random() * 22);
        return { text: `${a} + ${b}`, val: a + b };
      }
      if (kind < 0.75) {
        const b = 2 + Math.floor(Math.random() * 16);
        const ans = 4 + Math.floor(Math.random() * 20);
        return { text: `${b + ans} - ${b}`, val: ans };
      }
      const a = 2 + Math.floor(Math.random() * 8);
      const b = 2 + Math.floor(Math.random() * 8);
      return { text: `${a} × ${b}`, val: a * b };
    };
    const L = makeExpr();
    const equal = Math.random() < 0.22;
    let R = equal ? makeExpr(L.val) : makeExpr();
    if (!equal && R.val === L.val) R = makeExpr(L.val + 2);
    const expected = L.val > R.val ? "left" : R.val > L.val ? "right" : "equal";
    return { type: "compare", leftText: L.text, rightText: R.text, expected };
  }
  if (gameType === "squares") {
    const tiles = Array.from({ length: 9 }, () => 2 + Math.floor(Math.random() * 14));
    const pickCount = Math.random() < 0.55 ? 2 : 3;
    const picked = shuffleArr([0, 1, 2, 3, 4, 5, 6, 7, 8]).slice(0, pickCount);
    const targetSum = picked.reduce((s, idx) => s + tiles[idx], 0);
    return { type: "squares", targetSum, tiles, answer: targetSum };
  }
  if (gameType === "estimation") {
    const nums = Array.from({ length: 5 }, () => 18 + Math.floor(Math.random() * 68));
    const exactSum = nums.reduce((s, n) => s + n, 0);
    const minR = Math.max(20, Math.floor((exactSum * 0.58) / 10) * 10);
    const maxR = Math.ceil((exactSum * 1.42) / 10) * 10;
    return { type: "estimate", nums, exactSum, minR, maxR };
  }
  if (gameType === "pyramid") {
    const b1 = 2 + Math.floor(Math.random() * 12);
    const b2 = 2 + Math.floor(Math.random() * 12);
    const b3 = 2 + Math.floor(Math.random() * 12);
    const m1 = b1 + b2;
    const m2 = b2 + b3;
    const top = m1 + m2;
    const slots = [
      { r: 0, c: 0, val: top },
      { r: 1, c: 0, val: m1 },
      { r: 1, c: 1, val: m2 },
      { r: 2, c: 0, val: b1 },
      { r: 2, c: 1, val: b2 },
      { r: 2, c: 2, val: b3 },
    ];
    const hidden = slots[Math.floor(Math.random() * slots.length)];
    const rows = [
      [hidden.r === 0 && hidden.c === 0 ? "?" : top],
      [hidden.r === 1 && hidden.c === 0 ? "?" : m1, hidden.r === 1 && hidden.c === 1 ? "?" : m2],
      [
        hidden.r === 2 && hidden.c === 0 ? "?" : b1,
        hidden.r === 2 && hidden.c === 1 ? "?" : b2,
        hidden.r === 2 && hidden.c === 2 ? "?" : b3,
      ],
    ];
    return { type: "pyramid", rows, options: makeNumericChoices(hidden.val, 6), answer: hidden.val };
  }

  // ===== 2. SPEED (6) =====
  if (gameType === "speedmatch") {
    const shapes = ["🔷", "🔶", "🟣", "🟢", "⭐", "🔺", "💎"];
    const a = shapes[Math.floor(Math.random() * shapes.length)];
    const same = Math.random() < 0.5;
    let b = same ? a : shapes[Math.floor(Math.random() * shapes.length)];
    if (!same && b === a) b = shapes[(shapes.indexOf(a) + 1) % shapes.length];
    return {
      type: "visual_choice",
      ruleAr: "هل الشكل الحالي يطابق الشكل السابق؟",
      ruleEn: "Does the current symbol match the previous one?",
      boardKind: "pair",
      board: { leftLabelAr: "السابق", leftLabelEn: "Previous", leftVal: a, rightLabelAr: "الحالي", rightLabelEn: "Current", rightVal: b },
      options: [
        { val: "yes", ar: "✓ متطابق", en: "✓ Match" },
        { val: "no", ar: "✕ مختلف", en: "✕ Different" },
      ],
      answer: same ? "yes" : "no",
    };
  }
  if (gameType === "lowpop") {
    const pool = new Set();
    while (pool.size < 6) pool.add(1 + Math.floor(Math.random() * 49));
    const bubbles = shuffleArr(Array.from(pool));
    const sorted = bubbles.slice().sort((a, b) => a - b).join(",");
    return { type: "tap_order", bubbles, answer: sorted };
  }
  if (gameType === "crazyfeet") {
    const targetIdx = Math.floor(Math.random() * 9);
    const cells = Array.from({ length: 9 }, (_, idx) => (idx === targetIdx ? "🟦" : Math.random() < 0.35 ? "⬜" : "🟥"));
    return {
      type: "visual_choice",
      ruleAr: "اضغط بسرعة على المربع الأزرق الآمن فقط!",
      ruleEn: "Step quickly on the safe BLUE tile!",
      boardKind: "click_grid",
      board: { cols: 3, cells },
      answer: String(targetIdx),
    };
  }
  if (gameType === "mustsort") {
    const groups = [
      { leftAr: "🍎 فواكه", leftEn: "🍎 Fruit", rightAr: "🚗 مركبات", rightEn: "🚗 Vehicle", L: ["🍎", "🍌", "🍇", "🍓"], R: ["🚗", "🚀", "✈️", "🚓"] },
      { leftAr: "🐾 حيوانات", leftEn: "🐾 Animals", rightAr: "⚽ رياضة", rightEn: "⚽ Sports", L: ["🦁", "🐼", "🦊", "🐯"], R: ["⚽", "🏀", "🎾", "🏐"] },
    ];
    const g = groups[roundIdx % groups.length];
    const isLeft = Math.random() < 0.5;
    const pool = isLeft ? g.L : g.R;
    const item = pool[Math.floor(Math.random() * pool.length)];
    return {
      type: "visual_choice",
      ruleAr: `⬅️ ${g.leftAr}   |   ${g.rightAr} ➡️`,
      ruleEn: `⬅️ ${g.leftEn}   |   ${g.rightEn} ➡️`,
      boardKind: "hero",
      board: { hero: item },
      options: [
        { val: "left", ar: `⬅️ ${g.leftAr}`, en: `⬅️ ${g.leftEn}` },
        { val: "right", ar: `${g.rightAr} ➡️`, en: `${g.rightEn} ➡️` },
      ],
      answer: isLeft ? "left" : "right",
    };
  }
  if (gameType === "speedpack") {
    // 2x3 left half occupied at 4 positions, right half mirrors horizontally (col 0 <-> col 2, col 1 <-> col 1)
    const occupiedLeft = shuffleArr([0, 1, 2, 3, 4, 5]).slice(0, 4);
    const leftGrid = Array.from({ length: 6 }, (_, i) => (occupiedLeft.includes(i) ? "📦" : "·"));
    const blockedRight = new Set(
      occupiedLeft.map((idx) => {
        const r = Math.floor(idx / 3);
        const c = idx % 3;
        return r * 3 + (2 - c);
      })
    );
    const safeSlots = [0, 1, 2, 3, 4, 5].filter((i) => !blockedRight.has(i));
    const validSet = safeSlots.map(String);
    return {
      type: "visual_choice",
      ruleAr: "اختر خانة فارغة في اليمين لا تصطدم بالصناديق عند طي الحقيبة!",
      ruleEn: "Tap a safe slot on the right that won't collide when folded!",
      boardKind: "suitcase",
      board: { leftGrid },
      answer: validSet.join("|"),
      multiValid: true,
    };
  }
  if (gameType === "express") {
    const isGo = Math.random() < 0.6;
    const goIcons = ["🟢 ⚡ انطلق!", "🟢 🚀 تحرّك!"];
    const stopIcons = ["🔴 🛑 فخ توقف!", "🔴 ⚠️ خطر قف!"];
    const sig = isGo ? goIcons[roundIdx % 2] : stopIcons[roundIdx % 2];
    return {
      type: "visual_choice",
      ruleAr: "أخضر = اضغط انطلاق ⚡ | أحمر = اضغط توقف 🛡️",
      ruleEn: "Green = Tap GO ⚡ | Red = Tap STOP 🛡️",
      boardKind: "hero",
      board: { hero: sig },
      options: [
        { val: "go", ar: "⚡ انطلاق!", en: "⚡ GO!" },
        { val: "stop", ar: "🛡️ توقف!", en: "🛡️ STOP!" },
      ],
      answer: isGo ? "go" : "stop",
    };
  }

  // ===== 3. MEMORY (6) =====
  if (gameType === "memorymatrix") {
    const count = roundIdx >= 6 ? 5 : 4;
    const targets = shuffleArr(Array.from({ length: 16 }, (_, i) => i)).slice(0, count).sort((a, b) => a - b);
    return {
      type: "memory_grid",
      mode: "set",
      gridSize: 4,
      flashMs: 1250,
      targets,
      answer: targets.join(","),
    };
  }
  if (gameType === "pathreverse") {
    const count = roundIdx >= 5 ? 4 : 3;
    const targets = shuffleArr(Array.from({ length: 9 }, (_, i) => i)).slice(0, count);
    return {
      type: "memory_grid",
      mode: "reverse",
      gridSize: 3,
      flashMs: 1650,
      targets,
      answer: targets.slice().reverse().join(","),
    };
  }
  if (gameType === "nback") {
    const pool = ["🦊", "🐼", "🦁", "🐸", "🐨", "🐯"];
    const seq = shuffleArr(pool).slice(0, 4);
    // Ask for 2-back from last item (index 1)
    const target = seq[1];
    return {
      type: "memory_choice",
      flashMs: 1700,
      flashTitleAr: "احفظ التسلسل (١ ← ٤):",
      flashTitleEn: "Memorize sequence (1 → 4):",
      flashItems: seq.map((s, idx) => `${idx + 1}: ${s}`),
      questionAr: "ما الرمز الذي ظهر في الخطوة رقم ٢ (قبل خطوتين من النهاية)؟",
      questionEn: "Which symbol appeared at step #2 (2 steps back from the end)?",
      options: shuffleArr(seq).map((s) => ({ val: s, ar: s, en: s })),
      answer: target,
    };
  }
  if (gameType === "missing") {
    const pool = ["🌟", "💎", "🔮", "👑", "🚀", "🧭", "🛡️"];
    const shown = shuffleArr(pool).slice(0, 4);
    const missingItem = shown[Math.floor(Math.random() * shown.length)];
    const remaining = shuffleArr(shown.filter((x) => x !== missingItem));
    return {
      type: "memory_choice",
      flashMs: 1450,
      flashTitleAr: "احفظ الأشكال الأربعة:",
      flashTitleEn: "Memorize all 4 symbols:",
      flashItems: shown,
      questionAr: `المتبقي الآن: [ ${remaining.join("  ")} ] — أي شكل اختفى؟`,
      questionEn: `Remaining: [ ${remaining.join("  ")} ] — Which symbol disappeared?`,
      options: shuffleArr(shown).map((s) => ({ val: s, ar: s, en: s })),
      answer: missingItem,
    };
  }
  if (gameType === "baggage") {
    const pool = ["🏆", "🎸", "📷", "🧸", "🔑", "🎒", "⌚", "🎁"];
    const picked = shuffleArr(pool);
    const shown = picked.slice(0, 3);
    const correct = shown[Math.floor(Math.random() * shown.length)];
    const decoys = picked.slice(3, 6);
    const opts = shuffleArr([correct, ...decoys]);
    return {
      type: "memory_choice",
      flashMs: 1450,
      flashTitleAr: "احفظ كنوز الخزنة:",
      flashTitleEn: "Memorize the vault items:",
      flashItems: shown,
      questionAr: "أي عنصر من هذه كان موجوداً داخل الخزنة؟",
      questionEn: "Which of these items was inside the vault?",
      options: opts.map((s) => ({ val: s, ar: s, en: s })),
      answer: correct,
    };
  }
  if (gameType === "waiter") {
    const guests = ["👦", "👧", "🧔"];
    const foods = shuffleArr(["🍔", "🍕", "🍣", "🧁", "🥤", "🌮"]).slice(0, 4);
    const orders = guests.map((g, idx) => ({ guest: g, food: foods[idx] }));
    const asked = orders[Math.floor(Math.random() * orders.length)];
    return {
      type: "memory_choice",
      flashMs: 1750,
      flashTitleAr: "احفظ طلب كل ضيف:",
      flashTitleEn: "Memorize each guest's order:",
      flashItems: orders.map((o) => `${o.guest} ⬅ ${o.food}`),
      questionAr: `ماذا طلب الضيف ${asked.guest} ؟`,
      questionEn: `What did guest ${asked.guest} order?`,
      options: shuffleArr(foods).map((f) => ({ val: f, ar: f, en: f })),
      answer: asked.food,
    };
  }

  // ===== 4. ATTENTION (6) =====
  if (gameType === "unique") {
    const pairs = [
      ["🔵", "🔷"],
      ["🟡", "⭐"],
      ["🟩", "🟢"],
      ["🔺", "🔻"],
      ["🟣", "🔮"],
      ["🧡", "❤️"],
    ];
    const [common, odd] = pairs[roundIdx % pairs.length];
    const oddIdx = Math.floor(Math.random() * 9);
    const cells = Array.from({ length: 9 }, (_, i) => (i === oddIdx ? odd : common));
    return {
      type: "visual_choice",
      ruleAr: "اضغط على الشكل الفريد المختلف عن البقية!",
      ruleEn: "Tap the unique odd-one-out symbol!",
      boardKind: "click_grid",
      board: { cols: 3, cells },
      answer: String(oddIdx),
    };
  }
  if (gameType === "migration") {
    const dirs = [
      { key: "up", icon: "⬆️", ar: "⬆️ أعلى", en: "⬆️ Up" },
      { key: "down", icon: "⬇️", ar: "⬇️ أسفل", en: "⬇️ Down" },
      { key: "right", icon: "➡️", ar: "➡️ يمين", en: "➡️ Right" },
      { key: "left", icon: "⬅️", ar: "⬅️ يسار", en: "⬅️ Left" },
    ];
    const center = dirs[Math.floor(Math.random() * 4)];
    const flank = dirs[Math.floor(Math.random() * 4)];
    const row = `${flank.icon} ${flank.icon} 【${center.icon}】 ${flank.icon} ${flank.icon}`;
    return {
      type: "visual_choice",
      ruleAr: "حدد اتجاه السهم الأوسط فقط وتجاهل الأسهم المحيطة!",
      ruleEn: "Pick the direction of the CENTER arrow only!",
      boardKind: "hero",
      board: { hero: row },
      options: dirs.map((d) => ({ val: d.key, ar: d.ar, en: d.en })),
      answer: center.key,
    };
  }
  if (gameType === "flow") {
    const dirs = [
      { key: "right", sym: "🐟➡️", ar: "➡️ يمين", en: "➡️ Right" },
      { key: "left", sym: "⬅️🐟", ar: "⬅️ يسار", en: "⬅️ Left" },
      { key: "up", sym: "⬆️🐠", ar: "⬆️ أعلى", en: "⬆️ Up" },
      { key: "down", sym: "⬇️🐠", ar: "⬇️ أسفل", en: "⬇️ Down" },
    ];
    const askCenter = roundIdx % 2 === 0;
    const maj = dirs[Math.floor(Math.random() * 4)];
    const cen = dirs[(dirs.indexOf(maj) + 1 + Math.floor(Math.random() * 3)) % 4];
    return {
      type: "visual_choice",
      ruleAr: askCenter ? "🎯 المطلوب: اتجاه السمكة الوسطى" : "🌊 المطلوب: اتجاه أغلبية السرب",
      ruleEn: askCenter ? "🎯 Target: CENTER fish direction" : "🌊 Target: MAJORITY school direction",
      boardKind: "hero",
      board: { hero: `${maj.sym}   【 ${cen.sym} 】   ${maj.sym}` },
      options: dirs.map((d) => ({ val: d.key, ar: d.ar, en: d.en })),
      answer: askCenter ? cen.key : maj.key,
    };
  }
  if (gameType === "safepath") {
    const routes = [
      { id: "A", cells: "🚩 ➔ ⬜ ➔ ⬜ ➔ 🏁", safe: true },
      { id: "B", cells: "🚩 ➔ ⬜ ➔ 💣 ➔ 🏁", safe: false },
      { id: "C", cells: "🚩 ➔ 💣 ➔ ⬜ ➔ 🏁", safe: false },
    ];
    const shuffled = shuffleArr(routes);
    const labels = ["A", "B", "C"];
    let ans = "A";
    const lines = shuffled.map((r, idx) => {
      if (r.safe) ans = labels[idx];
      return `${labels[idx]}:  ${r.cells}`;
    });
    return {
      type: "visual_choice",
      ruleAr: "اختر المسار الآمن الخالي تماماً من الألغام 💣!",
      ruleEn: "Choose the safe path with ZERO mines 💣!",
      boardKind: "lines",
      board: { lines },
      options: labels.map((l) => ({ val: l, ar: `مسار ${l}`, en: `Path ${l}` })),
      answer: ans,
    };
  }
  if (gameType === "ballrush") {
    // 3 cups/slots shuffle: show golden ball in 1 of 4 slots, apply clear swap instruction, ask final slot
    const startPos = 1 + Math.floor(Math.random() * 4);
    const swapTarget = ((startPos) % 4) + 1;
    const row = [1, 2, 3, 4].map((n) => (n === startPos ? `(${n}:🔮)` : `(${n}:⚪)`)).join("  ");
    return {
      type: "memory_choice",
      flashMs: 1400,
      flashTitleAr: "راقب موقع الكرة البلورية 🔮:",
      flashTitleEn: "Track the crystal orb 🔮:",
      flashItems: [row],
      questionAr: `تبادلت الخانة (${startPos}) مع الخانة (${swapTarget}) — أين الكرة البلورية الآن؟`,
      questionEn: `Slot (${startPos}) swapped with Slot (${swapTarget}) — Where is the crystal orb now?`,
      options: [1, 2, 3, 4].map((n) => ({ val: String(n), ar: `خانة ${n}`, en: `Slot ${n}` })),
      answer: String(swapTarget),
    };
  }
  if (gameType === "traintracks") {
    const stations = [
      { key: "red", trainAr: "🚆 قطار أحمر 🔴", trainEn: "🚆 Red Train 🔴", btnAr: "🔴 مسار ١ (أحمر)", btnEn: "🔴 Track 1 (Red)" },
      { key: "blue", trainAr: "🚆 قطار أزرق 🔵", trainEn: "🚆 Blue Train 🔵", btnAr: "🔵 مسار ٢ (أزرق)", btnEn: "🔵 Track 2 (Blue)" },
      { key: "green", trainAr: "🚆 قطار أخضر 🟢", trainEn: "🚆 Green Train 🟢", btnAr: "🟢 مسار ٣ (أخضر)", btnEn: "🟢 Track 3 (Green)" },
      { key: "gold", trainAr: "🚆 قطار ذهبي 🟡", trainEn: "🚆 Gold Train 🟡", btnAr: "🟡 مسار ٤ (ذهبي)", btnEn: "🟡 Track 4 (Gold)" },
    ];
    const forbidIdx = Math.floor(Math.random() * 4);
    const targetIdx = (forbidIdx + 1 + Math.floor(Math.random() * 3)) % 4;
    const target = stations[targetIdx];
    const closed = stations[forbidIdx];
    return {
      type: "visual_choice",
      ruleAr: `وجّه القطار لمحطته الصحيحة (تنبيه: ${closed.btnAr} مغلق للصيانة 🚧)`,
      ruleEn: `Switch train to its matching station (${closed.btnEn} is closed 🚧)`,
      boardKind: "hero",
      board: { hero: currentTrainHero(target) },
      options: stations.map((s) => ({ val: s.key, ar: s.btnAr, en: s.btnEn })),
      answer: target.key,
    };
  }

  // ===== 5. FLEXIBILITY (6) =====
  if (gameType === "colormatch") {
    const colors = [
      { id: "red", wordAr: "أحمر", wordEn: "RED", dot: "🔴" },
      { id: "blue", wordAr: "أزرق", wordEn: "BLUE", dot: "🔵" },
      { id: "green", wordAr: "أخضر", wordEn: "GREEN", dot: "🟢" },
      { id: "yellow", wordAr: "أصفر", wordEn: "YELLOW", dot: "🟡" },
    ];
    const meaning = colors[Math.floor(Math.random() * 4)];
    const match = Math.random() < 0.5;
    const ink = match ? meaning : colors[(colors.indexOf(meaning) + 1 + Math.floor(Math.random() * 3)) % 4];
    return {
      type: "visual_choice",
      ruleAr: "هل المعنى المكتوب يطابق لون الرمز الفعلي؟",
      ruleEn: "Does the written word match the actual color dot?",
      boardKind: "pair",
      board: {
        leftLabelAr: "المعنى",
        leftLabelEn: "Meaning",
        leftVal: `${meaning.wordAr} / ${meaning.wordEn}`,
        rightLabelAr: "اللون الفعلي",
        rightLabelEn: "Ink Color",
        rightVal: ink.dot,
      },
      options: [
        { val: "yes", ar: "✓ متطابق", en: "✓ Match" },
        { val: "no", ar: "✕ غير متطابق", en: "✕ No Match" },
      ],
      answer: match ? "yes" : "no",
    };
  }
  if (gameType === "brainshift") {
    const num = 1 + Math.floor(Math.random() * 9);
    const vowels = ["A", "E", "I", "U"];
    const cons = ["B", "K", "M", "R"];
    const isVowel = Math.random() < 0.5;
    const letter = isVowel ? vowels[Math.floor(Math.random() * 4)] : cons[Math.floor(Math.random() * 4)];
    const checkEven = roundIdx % 2 === 0;
    const ans = checkEven ? num % 2 === 0 : isVowel;
    return {
      type: "visual_choice",
      ruleAr: checkEven ? "🔢 القاعدة النشطة: هل الرقم زوجي؟" : "🔤 القاعدة النشطة: هل الحرف حرف علّة (A,E,I,U)؟",
      ruleEn: checkEven ? "🔢 Active Rule: Is the number EVEN?" : "🔤 Active Rule: Is the letter a VOWEL (A,E,I,U)?",
      boardKind: "hero",
      board: { hero: `${num}${letter}` },
      options: [
        { val: "yes", ar: "✓ نعم", en: "✓ Yes" },
        { val: "no", ar: "✕ لا", en: "✕ No" },
      ],
      answer: ans ? "yes" : "no",
    };
  }
  if (gameType === "ruletiles") {
    const items = [
      { id: "r_tri", label: "🔺 8", color: "red", shape: "tri", num: 8 },
      { id: "b_cir", label: "🔵 15", color: "blue", shape: "cir", num: 15 },
      { id: "g_sq", label: "🟩 4", color: "green", shape: "sq", num: 4 },
      { id: "y_star", label: "⭐ 21", color: "yellow", shape: "star", num: 21 },
    ];
    const rules = [
      { ar: "اضغط البطاقة الزرقاء!", en: "Tap the BLUE tile!", ans: "b_cir" },
      { ar: "اضغط البطاقة التي تحمل أكبر رقم!", en: "Tap the tile with the LARGEST number!", ans: "y_star" },
      { ar: "اضغط البطاقة التي تحمل أصغر رقم!", en: "Tap the tile with the SMALLEST number!", ans: "g_sq" },
      { ar: "اضغط المثلث الأحمر!", en: "Tap the RED triangle!", ans: "r_tri" },
    ];
    const r = rules[Math.floor(Math.random() * rules.length)];
    return {
      type: "visual_choice",
      ruleAr: r.ar,
      ruleEn: r.en,
      boardKind: "hero",
      board: { hero: "⚡" },
      options: shuffleArr(items).map((it) => ({ val: it.id, ar: it.label, en: it.label })),
      answer: r.ans,
    };
  }
  if (gameType === "disillusion") {
    const byColor = roundIdx % 2 === 0;
    const target = "🔴⭐";
    const opts = [
      { val: "c_match", label: "🔴🔷" }, // same color (red), diff shape
      { val: "s_match", label: "🔵⭐" }, // same shape (star), diff color
      { val: "d1", label: "🟢🟩" },
      { val: "d2", label: "🟡🔺" },
    ];
    return {
      type: "visual_choice",
      ruleAr: byColor ? "🎨 طابق اللون فقط وتجاهل الشكل!" : "💠 طابق الشكل فقط وتجاهل اللون!",
      ruleEn: byColor ? "🎨 Match COLOR only (ignore shape)!" : "💠 Match SHAPE only (ignore color)!",
      boardKind: "hero",
      board: { hero: target },
      options: shuffleArr(opts).map((o) => ({ val: o.val, ar: o.label, en: o.label })),
      answer: byColor ? "c_match" : "s_match",
    };
  }
  if (gameType === "wordflip") {
    const dirs = [
      { key: "up", opp: "down", ar: "فوق ⬆️", en: "UP ⬆️", btnAr: "⬆️ فوق", btnEn: "⬆️ Up" },
      { key: "down", opp: "up", ar: "تحت ⬇️", en: "DOWN ⬇️", btnAr: "⬇️ تحت", btnEn: "⬇️ Down" },
      { key: "right", opp: "left", ar: "يمين ➡️", en: "RIGHT ➡️", btnAr: "➡️ يمين", btnEn: "➡️ Right" },
      { key: "left", opp: "right", ar: "يسار ⬅️", en: "LEFT ⬅️", btnAr: "⬅️ يسار", btnEn: "⬅️ Left" },
    ];
    const d = dirs[Math.floor(Math.random() * 4)];
    const reverse = Math.random() < 0.55;
    return {
      type: "visual_choice",
      ruleAr: reverse ? "🔴 أمر عكسي: اختر عكس الاتجاه تماماً!" : "🟢 أمر مباشر: اختر نفس الاتجاه!",
      ruleEn: reverse ? "🔴 REVERSE Cue: Tap the OPPOSITE direction!" : "🟢 DIRECT Cue: Tap the SAME direction!",
      boardKind: "hero",
      board: { hero: `${reverse ? "🔄" : "✅"}  ${d.ar}` },
      options: dirs.map((x) => ({ val: x.key, ar: x.btnAr, en: x.btnEn })),
      answer: reverse ? d.opp : d.key,
    };
  }
  if (gameType === "shapesort") {
    // Target card: 2 Red Stars ("🔴⭐ ×2")
    const dims = [
      { ar: "صنّف البطاقة حسب: العدد", en: "Sort card by: COUNT", ans: "cnt" },
      { ar: "صنّف البطاقة حسب: اللون", en: "Sort card by: COLOR", ans: "col" },
      { ar: "صنّف البطاقة حسب: الشكل", en: "Sort card by: SHAPE", ans: "shp" },
    ];
    const d = dims[roundIdx % 3];
    const bins = [
      { val: "cnt", label: "🔵🔷 ×2" }, // count = 2
      { val: "col", label: "🔴🔺 ×3" }, // color = red
      { val: "shp", label: "🟢⭐ ×1" }, // shape = star
    ];
    return {
      type: "visual_choice",
      ruleAr: d.ar,
      ruleEn: d.en,
      boardKind: "hero",
      board: { hero: "🔴⭐ ×2" },
      options: shuffleArr(bins).map((b) => ({ val: b.val, ar: b.label, en: b.label })),
      answer: d.ans,
    };
  }

  // ===== 6. PROBLEM SOLVING (6) =====
  if (gameType === "sudoku") {
    const syms = shuffleArr(["⭐", "🌙", "☀️", "⚡"]);
    // Valid 4x4 Latin square / mini-sudoku
    const base = [
      [syms[0], syms[1], syms[2], syms[3]],
      [syms[2], syms[3], syms[0], syms[1]],
      [syms[1], syms[0], syms[3], syms[2]],
      [syms[3], syms[2], syms[1], syms[0]],
    ];
    const hr = Math.floor(Math.random() * 4);
    const hc = Math.floor(Math.random() * 4);
    const ans = base[hr][hc];
    base[hr][hc] = "❓";
    return {
      type: "visual_choice",
      ruleAr: "أكمل الرمز المفقود ❓ بحيث لا يتكرر الرمز في الصف أو العمود!",
      ruleEn: "Find the missing symbol ❓ with no repeats in row or column!",
      boardKind: "static_grid",
      board: { cols: 4, cells: base.flat() },
      options: ["⭐", "🌙", "☀️", "⚡"].map((s) => ({ val: s, ar: s, en: s })),
      answer: ans,
    };
  }
  if (gameType === "pinball") {
    // 2x2 mirror box with top/bottom/right exits
    const puzzles = [
      { lines: ["      [١]     [٢]", "➡️  [ ／ ]   [ · ]  [٣]", "    [ · ]   [ · ]  [٤]"], ans: "١", opt: ["١", "٢", "٣", "٤"] },
      { lines: ["      [١]     [٢]", "➡️  [ ＼ ]   [ · ]  [٣]", "    [ ＼ ]   [ · ]  [٤]"], ans: "٤", opt: ["١", "٢", "٣", "٤"] },
      { lines: ["      [١]     [٢]", "➡️  [ · ]   [ ／ ]  [٣]", "    [ · ]   [ · ]  [٤]"], ans: "٢", opt: ["١", "٢", "٣", "٤"] },
      { lines: ["      [١]     [٢]", "➡️  [ · ]   [ · ]  [٣]", "    [ ／ ]   [ ＼ ]  [٤]"], ans: "٣", opt: ["١", "٢", "٣", "٤"] },
    ];
    const p = puzzles[roundIdx % puzzles.length];
    return {
      type: "visual_choice",
      ruleAr: "تتبّع انعكاس شعاع الليزر ➡️ على المرايا (／ و ＼): من أي مخرج يخرج؟",
      ruleEn: "Trace the laser ➡️ bouncing off mirrors (／ & ＼): Which port does it exit?",
      boardKind: "lines",
      board: { lines: p.lines },
      options: p.opt.map((o, idx) => ({ val: String(idx + 1), ar: `مخرج ${o}`, en: `Exit ${idx + 1}` })),
      answer: String(p.opt.indexOf(p.ans) + 1),
    };
  }
  if (gameType === "trail") {
    let r = 1, c = 1; // center of 3x3 (index 4)
    const moves = [];
    const dirs = [
      { dr: -1, dc: 0, icon: "⬆️" },
      { dr: 1, dc: 0, icon: "⬇️" },
      { dr: 0, dc: 1, icon: "➡️" },
      { dr: 0, dc: -1, icon: "⬅️" },
    ];
    for (let step = 0; step < 3; step++) {
      const valid = dirs.filter((d) => r + d.dr >= 0 && r + d.dr < 3 && c + d.dc >= 0 && c + d.dc < 3);
      const pick = valid[Math.floor(Math.random() * valid.length)];
      r += pick.dr;
      c += pick.dc;
      moves.push(pick.icon);
    }
    const finalIdx = r * 3 + c;
    const cells = Array.from({ length: 9 }, (_, i) => (i === 4 ? "🚩" : "·"));
    return {
      type: "visual_choice",
      ruleAr: `ابدأ من المنتصف 🚩 واتبع الخطوات: ${moves.join(" ➔ ")} — اضغط مربع الوصول!`,
      ruleEn: `Start at center 🚩 and follow: ${moves.join(" ➔ ")} — Tap the landing cell!`,
      boardKind: "click_grid",
      board: { cols: 3, cells },
      answer: String(finalIdx),
    };
  }
  if (gameType === "waterpour") {
    const scenarios = [
      {
        line: "🏺 الكوب الكبير (٥ لتر): ممتلئ [٥]  |  🥛 الكوب الصغير (٣ لتر): فارغ [٠]",
        goalAr: "ما الخطوة الواحدة للحصول على ٢ لتر بالضبط في الكوب الكبير؟",
        goalEn: "Which single step leaves EXACTLY 2L in the 5L jug?",
        ans: "pour5to3",
        opts: [
          { val: "pour5to3", ar: "اسكب من الـ٥ لتر حتى يمتلئ الـ٣ لتر", en: "Pour 5L jug into 3L jug until full" },
          { val: "empty5", ar: "أفرغ الكوب الكبير تماماً", en: "Empty the 5L jug" },
          { val: "fill3", ar: "املأ الكوب الصغير من الصنبور", en: "Fill 3L jug from tap" },
        ],
      },
      {
        line: "🏺 الكوب الكبير (٧ لتر): به [٧]  |  🥛 الكوب الصغير (٤ لتر): فارغ [٠]",
        goalAr: "ما الخطوة الواحدة للحصول على ٣ لتر بالضبط؟",
        goalEn: "Which single action leaves EXACTLY 3L?",
        ans: "pour7to4",
        opts: [
          { val: "pour7to4", ar: "اسكب من الـ٧ لتر لملء الـ٤ لتر", en: "Pour 7L into 4L until full" },
          { val: "fill4", ar: "املأ الـ٤ لتر من الصنبور", en: "Fill 4L from tap" },
          { val: "empty7", ar: "أفرغ الـ٧ لتر", en: "Empty 7L jug" },
        ],
      },
      {
        line: "🏺 كوب (٨ لتر): به [٥]  |  🥛 كوب (٣ لتر): به [٣]",
        goalAr: "كيف تجعل الكوب الكبير يحتوي على ٨ لتر كاملة بخطوة واحدة؟",
        goalEn: "How do you get 8L in the big jug in one move?",
        ans: "pour3to8",
        opts: [
          { val: "pour3to8", ar: "اسكب الـ٣ لتر في الكوب الكبير (٥+٣)", en: "Pour 3L jug into big jug (5+3)" },
          { val: "empty3", ar: "أفرغ الكوب الصغير", en: "Empty 3L jug" },
          { val: "pour8to3", ar: "اسكب من الكبير للصغير", en: "Pour big into small" },
        ],
      },
    ];
    const s = scenarios[roundIdx % scenarios.length];
    return {
      type: "visual_choice",
      ruleAr: s.goalAr,
      ruleEn: s.goalEn,
      boardKind: "lines",
      board: { lines: [s.line] },
      options: shuffleArr(s.opts),
      answer: s.ans,
    };
  }
  if (gameType === "scales") {
    const unit = 2 + Math.floor(Math.random() * 6);
    const mult = 2 + Math.floor(Math.random() * 3);
    const gemVal = unit * mult;
    const stars = "⭐".repeat(mult);
    return {
      type: "visual_choice",
      ruleAr: "احسب وزن الجوهرة 💎 من معادلة الميزان:",
      ruleEn: "Find the value of 💎 from the balance scale:",
      boardKind: "lines",
      board: { lines: [`⚖️  💎  =  ${stars}`, `⚖️  ⭐  =  ${unit}`] },
      options: makeNumericChoices(gemVal, 5).map((n) => ({ val: String(n), ar: String(n), en: String(n) })),
      answer: String(gemVal),
    };
  }
  if (gameType === "patternmatrix") {
    const shapes = ["🔷", "🟣", "⭐"];
    const sRow = shuffleArr(shapes);
    // Row r has shape sRow[r] repeated (c+1) times
    const cells = [];
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        if (r === 2 && c === 2) cells.push("❓");
        else cells.push(sRow[r].repeat(c + 1));
      }
    }
    const correct = sRow[2].repeat(3);
    const opts = shuffleArr([
      correct,
      sRow[2].repeat(2),
      sRow[0].repeat(3),
      sRow[1].repeat(3),
    ]);
    return {
      type: "visual_choice",
      ruleAr: "اكتشف النمط في الصفوف والأعمدة واختر الخانة التاسعة ❓:",
      ruleEn: "Complete the 3×3 IQ Matrix pattern at ❓:",
      boardKind: "static_grid",
      board: { cols: 3, cells },
      options: opts.map((o) => ({ val: o, ar: o, en: o })),
      answer: correct,
    };
  }

  // Fallback
  const left = 2 + Math.floor(Math.random() * 11);
  const right = 2 + Math.floor(Math.random() * 11);
  return { type: "eq", prompt: `${left} × ${right}`, answer: left * right };
}

function currentTrainHero(station) {
  return `${station.trainAr}`;
}

function generateLobbyQuestions(gameType) {
  const list = [];
  for (let i = 0; i < 10; i++) {
    list.push(generateSingleLobbyQuestion(gameType, i));
  }
  return list;
}

function sanitizeLobbyQuestion(q) {
  if (q.type === "compare") {
    return { type: "compare", leftText: q.leftText, rightText: q.rightText };
  }
  if (q.type === "squares") {
    return { type: "squares", targetSum: q.targetSum, tiles: q.tiles };
  }
  if (q.type === "estimate") {
    return { type: "estimate", nums: q.nums, minR: q.minR, maxR: q.maxR };
  }
  if (q.type === "pyramid") {
    return { type: "pyramid", rows: q.rows, options: q.options };
  }
  if (q.type === "tap_order") {
    return { type: "tap_order", bubbles: q.bubbles };
  }
  if (q.type === "memory_grid") {
    return { type: "memory_grid", mode: q.mode, gridSize: q.gridSize, flashMs: q.flashMs, targets: q.targets };
  }
  if (q.type === "memory_choice") {
    return {
      type: "memory_choice",
      flashMs: q.flashMs,
      flashTitleAr: q.flashTitleAr,
      flashTitleEn: q.flashTitleEn,
      flashItems: q.flashItems,
      questionAr: q.questionAr,
      questionEn: q.questionEn,
      options: q.options,
    };
  }
  if (q.type === "visual_choice") {
    return {
      type: "visual_choice",
      ruleAr: q.ruleAr,
      ruleEn: q.ruleEn,
      boardKind: q.boardKind,
      board: q.board,
      options: q.options || [],
    };
  }
  return { type: "eq", subtype: q.subtype || "", prompt: q.prompt, answerLen: String(q.answer).length };
}

function evaluateLobbyAnswer(q, rawAnswer) {
  if (q.type === "compare") {
    const ok = String(rawAnswer) === q.expected;
    return { isRight: ok, gained: ok ? 10 : 0 };
  }
  if (q.type === "estimate") {
    const guess = Number(rawAnswer);
    const errRatio = Math.abs(guess - q.exactSum) / Math.max(1, q.exactSum);
    const acc = Math.max(0, Math.round(100 - errRatio * 150));
    return { isRight: acc >= 75, gained: acc >= 90 ? 12 : acc >= 75 ? 9 : acc >= 50 ? 4 : 0 };
  }
  if (q.type === "pyramid" || q.type === "eq" || q.type === "squares") {
    const ok = Number(rawAnswer) === Number(q.answer);
    return { isRight: ok, gained: ok ? 10 : 0 };
  }
  if (q.type === "visual_choice" && q.multiValid) {
    const allowed = String(q.answer).split("|");
    const ok = allowed.includes(String(rawAnswer));
    return { isRight: ok, gained: ok ? 10 : 0 };
  }
  const ok = String(rawAnswer) === String(q.answer);
  return { isRight: ok, gained: ok ? 10 : 0 };
}

function computeRoomRankings(room) {
  const active = room.players.filter((p) => !p.joinedMidMatch);
  const pool = active.length > 0 ? active : room.players.slice();
  return pool
    .slice()
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return (a.totalMs || 999999) - (b.totalMs || 999999);
    })
    .map((p, idx) => ({
      rank: idx + 1,
      id: p.id,
      name: p.name,
      avatar: p.avatar,
      score: p.score,
      totalMs: p.totalMs,
      finishOrder: p.finishOrder || idx + 1,
    }));
}

function finalizeServerMatchIfDone(room) {
  if (room.status !== "playing") return;
  if (room.players.length === 0) return;
  if (!room.players.every((p) => p.finished)) return;

  room.status = "finished";
  room.finishedAt = Date.now();
  const rankings = computeRoomRankings(room);
  room.rankings = rankings;

  if (rankings.length >= 2 && rankings[0].score === rankings[1].score && rankings[0].totalMs === rankings[1].totalMs) {
    room.winnerId = "tie";
  } else if (rankings.length >= 1) {
    room.winnerId = rankings[0].id;
  } else {
    room.winnerId = null;
  }

  if (!room.rewarded) {
    room.rewarded = true;
    rankings.forEach((rk) => {
      const p = room.players.find((x) => x.id === rk.id);
      if (p && p.userId) {
        const pts = rk.rank === 1 ? 25 : rk.rank === 2 ? 18 : 12;
        const gems = rk.rank === 1 ? 4 : rk.rank === 2 ? 2 : 1;
        db.prepare("UPDATE users SET points = points + ?, gems = gems + ? WHERE id = ?").run(pts, gems, p.userId);
      }
    });
  }
}

function addRoomInvite(username, room) {
  const uname = String(username || "").trim().toLowerCase();
  if (!uname) return;
  room.invitedUsernames.add(uname);
  const existing = (serverInvites.get(uname) || []).filter((it) => it.code !== room.code);
  existing.unshift({
    code: room.code,
    serverName: room.serverName,
    hostName: room.hostName,
    hostUsername: room.hostUsername || "",
    gameType: room.gameType,
    voiceEnabled: room.voiceEnabled,
    createdAt: Date.now(),
  });
  serverInvites.set(uname, existing.slice(0, 10));
}

const PLAYER_HEARTBEAT_TIMEOUT_MS = 14000;

function purgeRoomInvites(code) {
  for (const [uname, list] of serverInvites.entries()) {
    const filtered = list.filter((it) => it.code !== code);
    if (filtered.length) serverInvites.set(uname, filtered);
    else serverInvites.delete(uname);
  }
}

function updateRoomInvitesHost(room) {
  for (const [uname, list] of serverInvites.entries()) {
    let changed = false;
    for (const it of list) {
      if (it.code === room.code) {
        it.hostName = room.hostName;
        it.hostUsername = room.hostUsername || "";
        changed = true;
      }
    }
    if (changed) serverInvites.set(uname, list);
  }
}

function removePlayerFromServerRoom(code, idx) {
  const room = serverRooms.get(code);
  if (!room || idx < 0 || idx >= room.players.length) return;

  const wasHost = idx === 0;
  room.players.splice(idx, 1);

  if (room.players.length === 0) {
    serverRooms.delete(code);
    purgeRoomInvites(code);
    return;
  }

  // Promote players[0] as the active Admin / Owner if previous host left
  const newHost = room.players[0];
  room.hostPlayerId = newHost.id;
  if (wasHost) {
    room.hostUserId = newHost.userId || null;
    room.hostUsername = newHost.username || "";
    room.hostName = newHost.name;
    room.ownerTransferredSeq = (room.ownerTransferredSeq || 0) + 1;
    updateRoomInvitesHost(room);
  }

  if (room.status === "playing") {
    if (room.players.length < 2) {
      // Only 1 player left mid-match -> return cleanly to connected game picker lobby
      room.status = "lobby";
      room.questions = [];
      room.winnerId = null;
      room.rankings = [];
      room.rewarded = false;
      room.finishCounter = 0;
      room.players.forEach((p) => {
        p.score = 0;
        p.combo = 0;
        p.index = 0;
        p.totalMs = 0;
        p.lastResult = null;
        p.finished = false;
        p.finishOrder = 0;
        p.joinedMidMatch = false;
      });
    } else {
      // 2+ players remain -> let active race continue or finalize if all remaining finished
      finalizeServerMatchIfDone(room);
    }
  }
}

function pruneOldServerRooms() {
  const now = Date.now();
  const maxAgeCutoff = now - 60 * 60 * 1000;
  for (const [code, room] of Array.from(serverRooms.entries())) {
    if (Array.isArray(room.pendingRequests)) {
      room.pendingRequests = room.pendingRequests.filter((reqItem) => now - reqItem.requestedAt <= 45000);
    }
    for (let i = room.players.length - 1; i >= 0; i--) {
      const lastSeen = room.players[i].lastSeenAt || room.createdAt;
      if (now - lastSeen > PLAYER_HEARTBEAT_TIMEOUT_MS) {
        removePlayerFromServerRoom(code, i);
      }
    }
    if (!serverRooms.has(code)) continue;
    if (room.players.length === 0 || (room.createdAt < maxAgeCutoff && room.status !== "playing")) {
      serverRooms.delete(code);
      purgeRoomInvites(code);
    }
  }
}

function sanitizeServerRoom(room, viewerToken = "") {
  const me = viewerToken ? room.players.find((p) => p.token === viewerToken) : null;
  const isMember = Boolean(me);
  const isHost = Boolean(room.players[0] && room.players[0].token === viewerToken);
  const inPendingQueue =
    viewerToken && Array.isArray(room.pendingRequests) && room.pendingRequests.some((r) => r.token === viewerToken);
  const pendingState = inPendingQueue
    ? "pending"
    : viewerToken && room.rejectedTokens.has(viewerToken)
    ? "rejected"
    : isMember
    ? "joined"
    : "none";

  const safeQuestions =
    isMember && (room.status === "playing" || room.status === "finished")
      ? room.questions.map(sanitizeLobbyQuestion)
      : [];

  const pendingList =
    isHost && Array.isArray(room.pendingRequests)
      ? room.pendingRequests.map((r) => ({
          reqId: r.reqId,
          name: r.name,
          username: r.username,
          avatar: r.avatar,
        }))
      : [];

  return {
    code: room.code,
    serverName: room.serverName,
    hasPassword: room.hasPassword,
    maxPlayers: room.maxPlayers || 4,
    gameType: room.gameType,
    suggestedGame: room.suggestedGame || null,
    voiceEnabled: room.voiceEnabled,
    status: room.status,
    hostPlayerId: room.players[0] ? room.players[0].id : room.hostPlayerId,
    hostName: room.hostName,
    hostUsername: room.hostUsername,
    ownerTransferredSeq: room.ownerTransferredSeq || 0,
    winnerId: room.winnerId,
    rankings: room.rankings || [],
    rematchRequest: room.rematchRequest
      ? { fromId: room.rematchRequest.fromId, fromName: room.rematchRequest.fromName }
      : null,
    rematchDeclined: Boolean(room.rematchDeclined),
    myPlayerId: me ? me.id : "",
    viewerRole: isHost ? "host" : isMember ? "guest" : "viewer",
    pendingState,
    pendingRequests: pendingList,
    pendingRequest: pendingList[0] || null,
    players: room.players.map((p, idx) => ({
      id: p.id,
      isHost: idx === 0,
      name: p.name,
      username: p.username,
      avatar: p.avatar,
      score: p.score,
      combo: p.combo,
      index: p.index,
      totalMs: p.totalMs,
      lastResult: p.lastResult,
      finished: Boolean(p.finished),
      finishOrder: p.finishOrder || 0,
      joinedMidMatch: Boolean(p.joinedMidMatch),
      micMuted: Boolean(p.micMuted),
    })),
    questions: safeQuestions,
    totalQuestions: room.questions.length || 10,
    startedAt: room.startedAt,
  };
}

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/manifest+json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".ico": "image/x-icon",
};

const PUBLIC_ROOT_FILES = new Set([
  "style.css",
  "shared.js",
  "app.js",
  "addition.js",
  "manifest.json",
  "sw.js",
]);

function serveStatic(req, res, pathname) {
  let cleanPath = "/";
  try {
    cleanPath = pathname === "/" ? "/index.html" : decodeURIComponent(pathname);
  } catch {
    res.writeHead(400);
    res.end("Bad Request");
    return;
  }
  if (cleanPath.includes("..") || cleanPath.includes("\0")) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }
  const rel = cleanPath.replace(/^\/+/, "");
  const isPublicRootHtml = !rel.includes("/") && rel.endsWith(".html");
  const isPublicRootAsset = !rel.includes("/") && PUBLIC_ROOT_FILES.has(rel);
  const isPublicIcon = rel.startsWith("icons/") && /\.(png|jpe?g|svg|ico)$/i.test(rel);
  if (!isPublicRootHtml && !isPublicRootAsset && !isPublicIcon) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }
  const resolved = path.resolve(ROOT_DIR, rel);
  if (!resolved.startsWith(ROOT_DIR + path.sep)) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }

  fs.readFile(resolved, (err, content) => {
    if (err) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Not Found");
      return;
    }
    const ext = path.extname(resolved).toLowerCase();
    res.writeHead(200, {
      "Content-Type": MIME_TYPES[ext] || "application/octet-stream",
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "strict-origin-when-cross-origin",
    });
    res.end(content);
  });
}

const server = http.createServer(async (req, res) => {
  if (req.method === "OPTIONS") {
    res.writeHead(204, {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
    });
    res.end();
    return;
  }

  const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);
  const pathname = url.pathname;

  try {
    // GET /api/health (Docker healthcheck)
    if (req.method === "GET" && pathname === "/api/health") {
      return sendJson(res, 200, { ok: true, status: "healthy", app: "Mathgame", version: getAppVersion() });
    }

    // GET /api/app-version (Android APK & Desktop EXE update check)
    if (req.method === "GET" && pathname === "/api/app-version") {
      const localApk = findLocalDownload("Mathgame-Android.apk");
      const localExe = findLocalDownload("Mathgame-Desktop.exe");
      return sendJson(res, 200, {
        version: getAppVersion(),
        apkUrl: localApk ? "/downloads/Mathgame-Android.apk" : GITHUB_APK_URL,
        exeUrl: localExe ? "/downloads/Mathgame-Desktop.exe" : GITHUB_EXE_URL,
        localHosted: Boolean(localApk),
      });
    }

    // GET /downloads/Mathgame-Android.apk & /downloads/Mathgame-Desktop.exe
    if (req.method === "GET" && (pathname === "/downloads/Mathgame-Android.apk" || pathname === "/downloads/Mathgame-Desktop.exe")) {
      const filename = path.basename(pathname);
      const isApk = filename.endsWith(".apk");
      const localFile = findLocalDownload(filename);
      if (!localFile) {
        res.writeHead(302, { Location: isApk ? GITHUB_APK_URL : GITHUB_EXE_URL });
        res.end();
        return;
      }
      res.writeHead(200, {
        "Content-Type": isApk ? "application/vnd.android.package-archive" : "application/octet-stream",
        "Content-Disposition": `attachment; filename="${filename}"`,
      });
      fs.createReadStream(localFile).pipe(res);
      return;
    }

    // POST /api/register
    if (req.method === "POST" && pathname === "/api/register") {
      if (!checkAuthRateLimit(req)) return sendJson(res, 429, { error: "RATE_LIMITED" });
      const body = await parseJsonBody(req);
      const username = String(body.username || "").trim();
      const displayName = String(body.displayName || username).trim().slice(0, 32);
      const password = String(body.password || "");

      if (!/^[a-zA-Z][a-zA-Z0-9_]{2,19}$/.test(username)) {
        return sendJson(res, 400, {
          error: "INVALID_USERNAME",
          messageAr: "اسم المستخدم يجب أن يكون حروفاً إنجليزية وأرقاماً فقط (٣ إلى ٢٠ حرفاً) ويبدأ بحرف إنجليزي.",
          messageEn: "Username must be 3-20 English letters/numbers/underscores starting with a letter.",
        });
      }

      if (password.length < 4) {
        return sendJson(res, 400, {
          error: "INVALID_PASSWORD",
          messageAr: "كلمة المرور يجب أن تكون ٤ أحرف على الأقل.",
          messageEn: "Password must be at least 4 characters.",
        });
      }

      const existing = db.prepare("SELECT id FROM users WHERE LOWER(username) = LOWER(?)").get(username);
      if (existing) {
        return sendJson(res, 409, {
          error: "USERNAME_EXISTS",
          messageAr: "اسم المستخدم مسجل بالفعل، اختر اسماً آخر أو سجل الدخول.",
          messageEn: "Username already exists. Please choose another or log in.",
        });
      }

      const salt = crypto.randomBytes(16).toString("hex");
      const passwordHash = hashPassword(password, salt);
      const now = new Date().toISOString();

      const role = body.role === "supervisor" ? "supervisor" : "student";
      const ageGroup = ["6-8", "9-11", "12+"].includes(body.ageGroup) ? body.ageGroup : "9-11";
      const info = db
        .prepare(
          `INSERT INTO users (username, display_name, password_hash, salt, points, gems, selected_avatar, role, age_group, created_at)
           VALUES (?, ?, ?, ?, 0, 0, '🧭', ?, ?, ?)`
        )
        .run(username.toLowerCase(), displayName || username, passwordHash, salt, role, ageGroup, now);

      const userId = Number(info.lastInsertRowid);
      const token = crypto.randomBytes(32).toString("hex");
      db.prepare("INSERT INTO auth_sessions (token, user_id, created_at) VALUES (?, ?, ?)").run(
        token,
        userId,
        now
      );

      const userRow = db.prepare("SELECT * FROM users WHERE id = ?").get(userId);
      return sendJson(res, 201, { token, user: buildPublicUser(userRow) });
    }

    // POST /api/login
    if (req.method === "POST" && pathname === "/api/login") {
      if (!checkAuthRateLimit(req)) return sendJson(res, 429, { error: "RATE_LIMITED" });
      const body = await parseJsonBody(req);
      const username = String(body.username || "").trim().toLowerCase();
      const password = String(body.password || "");

      const userRow = db.prepare("SELECT * FROM users WHERE LOWER(username) = ?").get(username);
      if (!userRow || !verifyPassword(password, userRow.salt, userRow.password_hash)) {
        return sendJson(res, 401, {
          error: "INVALID_CREDENTIALS",
          messageAr: "اسم المستخدم أو كلمة المرور غير صحيحة.",
          messageEn: "Invalid username or password.",
        });
      }

      const token = crypto.randomBytes(32).toString("hex");
      db.prepare("INSERT INTO auth_sessions (token, user_id, created_at) VALUES (?, ?, ?)").run(
        token,
        userRow.id,
        new Date().toISOString()
      );

      return sendJson(res, 200, { token, user: buildPublicUser(userRow) });
    }

    // POST /api/logout
    if (req.method === "POST" && pathname === "/api/logout") {
      const user = getAuthUser(req);
      if (user) {
        db.prepare("DELETE FROM auth_sessions WHERE token = ?").run(user.token);
      }
      return sendJson(res, 200, { ok: true });
    }

    // GET /api/me
    if (req.method === "GET" && pathname === "/api/me") {
      const user = getAuthUser(req);
      if (!user) return sendJson(res, 401, { error: "UNAUTHORIZED" });

      const attempts = db
        .prepare(
          `SELECT id, quiz_type, mode_label, total, correct, wrong, timeout, percent, avg_sec, points_earned, gems_earned, details_json, created_at
           FROM quiz_attempts
           WHERE user_id = ?
           ORDER BY id DESC
           LIMIT 50`
        )
        .all(user.id)
        .map((row) => ({
          id: row.id,
          quizType: row.quiz_type,
          modeLabel: row.mode_label,
          total: row.total,
          correct: row.correct,
          wrong: row.wrong,
          timeout: row.timeout,
          percent: row.percent,
          avgSec: row.avg_sec,
          pointsEarned: row.points_earned,
          gemsEarned: row.gems_earned,
          details: (() => {
            try {
              return JSON.parse(row.details_json || "[]");
            } catch {
              return [];
            }
          })(),
          createdAt: row.created_at,
        }));

      const badges = db
        .prepare("SELECT badge_id, unlocked_at FROM user_badges WHERE user_id = ? ORDER BY id ASC")
        .all(user.id)
        .map((b) => ({ badgeId: b.badge_id, unlockedAt: b.unlocked_at }));

      return sendJson(res, 200, {
        user: buildPublicUser(user),
        attempts,
        badges,
      });
    }

    // POST /api/me/avatar
    if (req.method === "POST" && pathname === "/api/me/avatar") {
      const user = getAuthUser(req);
      if (!user) return sendJson(res, 401, { error: "UNAUTHORIZED" });

      const body = await parseJsonBody(req);
      const avatar = String(body.avatar || "");
      const pub = buildPublicUser(user);
      if (!pub.unlockedAvatars.includes(avatar)) {
        return sendJson(res, 403, { error: "AVATAR_LOCKED" });
      }

      db.prepare("UPDATE users SET selected_avatar = ? WHERE id = ?").run(avatar, user.id);
      const updated = db.prepare("SELECT * FROM users WHERE id = ?").get(user.id);
      return sendJson(res, 200, { user: buildPublicUser(updated) });
    }

    // DELETE /api/me (In-App Account Deletion — Apple 5.1.1(v) & Google Play Compliance)
    if (req.method === "DELETE" && pathname === "/api/me") {
      const user = getAuthUser(req);
      if (!user) return sendJson(res, 401, { error: "UNAUTHORIZED" });

      db.prepare("DELETE FROM competitions WHERE creator_id = ? OR player1_id = ? OR player2_id = ?").run(
        user.id,
        user.id,
        user.id
      );
      db.prepare("DELETE FROM users WHERE id = ?").run(user.id);
      return sendJson(res, 200, { ok: true, deletedUserId: user.id });
    }

    // POST /api/account/delete (Public Web Account Deletion via credentials)
    if (req.method === "POST" && pathname === "/api/account/delete") {
      if (!checkAuthRateLimit(req)) return sendJson(res, 429, { error: "RATE_LIMITED" });
      const body = await parseJsonBody(req);
      const username = String(body.username || "").trim().toLowerCase();
      const password = String(body.password || "");
      const userRow = db.prepare("SELECT * FROM users WHERE LOWER(username) = ?").get(username);
      if (!userRow || !verifyPassword(password, userRow.salt, userRow.password_hash)) {
        return sendJson(res, 401, {
          error: "INVALID_CREDENTIALS",
          messageAr: "اسم المستخدم أو كلمة المرور غير صحيحة.",
          messageEn: "Invalid username or password.",
        });
      }
      db.prepare("DELETE FROM competitions WHERE creator_id = ? OR player1_id = ? OR player2_id = ?").run(
        userRow.id,
        userRow.id,
        userRow.id
      );
      db.prepare("DELETE FROM users WHERE id = ?").run(userRow.id);
      return sendJson(res, 200, { ok: true, deletedUsername: userRow.username });
    }

    // POST /api/shop/buy
    if (req.method === "POST" && pathname === "/api/shop/buy") {
      const user = getAuthUser(req);
      if (!user) return sendJson(res, 401, { error: "UNAUTHORIZED" });

      const body = await parseJsonBody(req);
      const itemId = String(body.itemId || "");
      const item = SHOP_CATALOG[itemId];
      if (!item) return sendJson(res, 400, { error: "INVALID_ITEM" });

      const inv = getUserInventory(user.id);
      if (item.type === "avatar" && (inv[itemId] || 0) > 0) {
        return sendJson(res, 409, { error: "ALREADY_OWNED" });
      }
      if (user.gems < item.cost) {
        return sendJson(res, 400, { error: "NOT_ENOUGH_GEMS" });
      }

      const now = new Date().toISOString();
      db.prepare("UPDATE users SET gems = gems - ? WHERE id = ?").run(item.cost, user.id);
      db.prepare(
        `INSERT INTO user_inventory (user_id, item_id, quantity, created_at)
         VALUES (?, ?, 1, ?)
         ON CONFLICT(user_id, item_id) DO UPDATE SET quantity = quantity + 1`
      ).run(user.id, itemId, now);

      if (item.type === "avatar") {
        db.prepare("UPDATE users SET selected_avatar = ? WHERE id = ?").run(item.avatar, user.id);
      }

      const updated = db.prepare("SELECT * FROM users WHERE id = ?").get(user.id);
      return sendJson(res, 200, { user: buildPublicUser(updated) });
    }

    // POST /api/shop/use
    if (req.method === "POST" && pathname === "/api/shop/use") {
      const user = getAuthUser(req);
      if (!user) return sendJson(res, 401, { error: "UNAUTHORIZED" });

      const body = await parseJsonBody(req);
      const itemId = String(body.itemId || "");
      const item = SHOP_CATALOG[itemId];
      if (!item || item.type !== "powerup") {
        return sendJson(res, 400, { error: "INVALID_POWERUP" });
      }

      const row = db
        .prepare("SELECT quantity FROM user_inventory WHERE user_id = ? AND item_id = ?")
        .get(user.id, itemId);
      if (!row || row.quantity <= 0) {
        return sendJson(res, 400, { error: "NONE_LEFT" });
      }

      db.prepare("UPDATE user_inventory SET quantity = quantity - 1 WHERE user_id = ? AND item_id = ?").run(
        user.id,
        itemId
      );
      const updated = db.prepare("SELECT * FROM users WHERE id = ?").get(user.id);
      return sendJson(res, 200, { user: buildPublicUser(updated) });
    }

    // GET /api/leaderboard
    if (req.method === "GET" && pathname === "/api/leaderboard") {
      const rows = db
        .prepare(
          `SELECT u.id, u.username, u.display_name, u.points, u.gems, u.selected_avatar, u.streak_days,
                  COUNT(a.id) AS attempts_count
           FROM users u
           LEFT JOIN quiz_attempts a ON a.user_id = u.id
           GROUP BY u.id
           ORDER BY u.points DESC, u.gems DESC, u.id ASC
           LIMIT 30`
        )
        .all();

      const leaderboard = rows.map((r, index) => {
        const { current } = getRankForPoints(r.points);
        return {
          position: index + 1,
          username: r.username,
          displayName: r.display_name,
          points: r.points,
          gems: r.gems,
          streakDays: r.streak_days || 0,
          selectedAvatar: r.selected_avatar,
          attemptsCount: r.attempts_count,
          rank: current,
        };
      });

      return sendJson(res, 200, { leaderboard });
    }

    // GET /api/insights
    if (req.method === "GET" && pathname === "/api/insights") {
      const user = getAuthUser(req);
      if (!user) return sendJson(res, 401, { error: "UNAUTHORIZED" });

      const rows = db
        .prepare(
          `SELECT quiz_type, total, correct, wrong, timeout, percent, avg_sec, points_earned, details_json, created_at
           FROM quiz_attempts
           WHERE user_id = ?
           ORDER BY id ASC`
        )
        .all(user.id);

      let totalQuestions = 0;
      let totalCorrect = 0;
      const missCounts = new Map();
      const domainBuckets = {
        math: { sessions: 0, sumPct: 0, sumSec: 0 },
        speed: { sessions: 0, sumPct: 0, sumSec: 0 },
        memory: { sessions: 0, sumPct: 0, sumSec: 0 },
        attention: { sessions: 0, sumPct: 0, sumSec: 0 },
        flexibility: { sessions: 0, sumPct: 0, sumSec: 0 },
        problem_solving: { sessions: 0, sumPct: 0, sumSec: 0 },
      };

      const DOMAIN_LOOKUP = {
        multiplication: "math",
        addition: "math",
        raindrops: "math",
        chalkboard: "math",
        squares: "math",
        estimation: "math",
        pyramid: "math",
        speedmatch: "speed",
        lowpop: "speed",
        crazyfeet: "speed",
        mustsort: "speed",
        speedpack: "speed",
        express: "speed",
        memorymatrix: "memory",
        nback: "memory",
        pathreverse: "memory",
        missing: "memory",
        baggage: "memory",
        waiter: "memory",
        unique: "attention",
        migration: "attention",
        flow: "attention",
        safepath: "attention",
        ballrush: "attention",
        traintracks: "attention",
        colormatch: "flexibility",
        brainshift: "flexibility",
        ruletiles: "flexibility",
        disillusion: "flexibility",
        wordflip: "flexibility",
        shapesort: "flexibility",
        sudoku: "problem_solving",
        pinball: "problem_solving",
        trail: "problem_solving",
        waterpour: "problem_solving",
        scales: "problem_solving",
        patternmatrix: "problem_solving",
      };

      function resolveDomain(qt) {
        const s = String(qt || "").toLowerCase();
        if (DOMAIN_LOOKUP[s]) return DOMAIN_LOOKUP[s];
        const prefix = s.split("_")[0];
        if (["attention", "att"].includes(prefix)) return "attention";
        if (["flexibility", "flex"].includes(prefix)) return "flexibility";
        if (["problem", "prob", "logic"].includes(prefix)) return "problem_solving";
        if (["memory", "mem"].includes(prefix)) return "memory";
        if (["speed"].includes(prefix)) return "speed";
        return "math";
      }

      const nowMs = Date.now();
      const cutoff30 = nowMs - 30 * 86400000;
      const cutoff15 = nowMs - 15 * 86400000;
      const dayMap30 = new Map();
      let f15 = { cnt: 0, sumPct: 0, sumSec: 0 };
      let l15 = { cnt: 0, sumPct: 0, sumSec: 0 };

      const recentTrend = rows.slice(-10).map((r, idx) => ({
        index: idx + 1,
        percent: r.percent,
        avgSec: Number(r.avg_sec || 0),
        date: r.created_at,
      }));

      for (const r of rows) {
        totalQuestions += r.total;
        totalCorrect += r.correct;
        const dom = resolveDomain(r.quiz_type);
        const secVal = Number(r.avg_sec || 0);
        if (domainBuckets[dom]) {
          domainBuckets[dom].sessions += 1;
          domainBuckets[dom].sumPct += Number(r.percent || 0);
          domainBuckets[dom].sumSec += secVal;
        }
        const ts = Date.parse(r.created_at);
        if (Number.isFinite(ts) && ts >= cutoff30) {
          const dayKey = new Date(ts).toISOString().slice(0, 10);
          const curDay = dayMap30.get(dayKey) || { date: dayKey, sessions: 0, sumPct: 0, pointsEarned: 0 };
          curDay.sessions += 1;
          curDay.sumPct += Number(r.percent || 0);
          curDay.pointsEarned += Number(r.points_earned || 0);
          dayMap30.set(dayKey, curDay);
          if (ts < cutoff15) {
            f15.cnt += 1;
            f15.sumPct += Number(r.percent || 0);
            f15.sumSec += secVal;
          } else {
            l15.cnt += 1;
            l15.sumPct += Number(r.percent || 0);
            l15.sumSec += secVal;
          }
        }
        try {
          const details = JSON.parse(r.details_json || "[]");
          for (const d of details) {
            if (d.status !== "correct" && d.eq) {
              const expr = String(d.eq).split("=")[0].trim();
              missCounts.set(expr, (missCounts.get(expr) || 0) + 1);
            }
          }
        } catch {}
      }

      const domainStats = {};
      for (const [k, v] of Object.entries(domainBuckets)) {
        domainStats[k] = {
          sessions: v.sessions,
          avgAccuracy: v.sessions > 0 ? Math.round(v.sumPct / v.sessions) : null,
          avgSec: v.sessions > 0 ? Number((v.sumSec / v.sessions).toFixed(2)) : null,
        };
      }

      const days30 = Array.from(dayMap30.values()).map((d) => ({
        date: d.date,
        sessions: d.sessions,
        avgAccuracy: d.sessions > 0 ? Math.round(d.sumPct / d.sessions) : 0,
        pointsEarned: d.pointsEarned,
      }));

      const topMissed = Array.from(missCounts.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 6)
        .map(([expr, count]) => ({ expr, count }));

      const overallAccuracy =
        totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 100) : 0;

      return sendJson(res, 200, {
        totalSessions: rows.length,
        totalQuestions,
        totalCorrect,
        overallAccuracy,
        recentTrend,
        topMissed,
        domainStats,
        report30d: {
          ageGroup: user.age_group || "9-11",
          streakDays: user.streak_days || 0,
          activeDaysLast30: days30.length,
          sessionsLast30: f15.cnt + l15.cnt,
          first15Accuracy: f15.cnt > 0 ? Math.round(f15.sumPct / f15.cnt) : null,
          last15Accuracy: l15.cnt > 0 ? Math.round(l15.sumPct / l15.cnt) : null,
          first15AvgSec: f15.cnt > 0 ? Number((f15.sumSec / f15.cnt).toFixed(2)) : null,
          last15AvgSec: l15.cnt > 0 ? Number((l15.sumSec / l15.cnt).toFixed(2)) : null,
          dailyActivity: days30.slice(-14),
        },
      });
    }

    // POST /api/attempts
    if (req.method === "POST" && pathname === "/api/attempts") {
      const user = getAuthUser(req);
      if (!user) return sendJson(res, 401, { error: "UNAUTHORIZED" });

      const body = await parseJsonBody(req);
      const quizType = String(body.quizType || "multiplication").slice(0, 40);
      const modeLabel = String(body.modeLabel || "").slice(0, 80);
      const total = Math.min(150, Math.max(0, Math.round(Number(body.total || 0))));
      const correct = Math.min(total, Math.max(0, Math.round(Number(body.correct || 0))));
      const wrong = Math.min(total, Math.max(0, Math.round(Number(body.wrong || 0))));
      const timeout = Math.min(total, Math.max(0, Math.round(Number(body.timeout || 0))));
      const percent = Math.min(100, Math.max(0, Math.round(Number(body.percent || 0))));
      const avgSec = String(Math.min(120, Math.max(0, Number(body.avgSec || 0))).toFixed(1));
      const maxValidPts = Math.max(40, correct * 35 + 25);
      const maxValidGems = Math.max(8, Math.ceil(total / 2) + 6);
      let pointsEarned = Math.min(maxValidPts, Math.max(0, Math.round(Number(body.pointsEarned || 0))));
      let gemsEarned = Math.min(maxValidGems, Math.max(0, Math.round(Number(body.gemsEarned || 0))));
      const details = Array.isArray(body.details) ? body.details.slice(0, 150) : [];
      const now = new Date().toISOString();
      const today = getTodayStr();
      const yesterday = getYesterdayStr();

      // Daily Streak & Quest (with automatic 1-day Streak Freeze protection)
      let nextStreak = user.streak_days || 0;
      let streakFrozenSaved = false;
      if (user.last_active_date !== today) {
        if (user.last_active_date === yesterday) {
          nextStreak = nextStreak + 1;
        } else if (user.last_active_date && nextStreak > 0) {
          const prevMs = Date.parse(`${user.last_active_date}T00:00:00Z`);
          const currMs = Date.parse(`${today}T00:00:00Z`);
          const diffDays =
            Number.isFinite(prevMs) && Number.isFinite(currMs)
              ? Math.round((currMs - prevMs) / 86400000)
              : 99;
          const freezeRow = db
            .prepare("SELECT quantity FROM user_inventory WHERE user_id = ? AND item_id = 'streak_freeze'")
            .get(user.id);
          if (diffDays === 2 && freezeRow && freezeRow.quantity > 0) {
            db.prepare("UPDATE user_inventory SET quantity = quantity - 1 WHERE user_id = ? AND item_id = 'streak_freeze'").run(
              user.id
            );
            nextStreak = nextStreak + 1;
            streakFrozenSaved = true;
          } else {
            nextStreak = 1;
          }
        } else {
          nextStreak = 1;
        }
      }

      let dailyCount = user.daily_date === today ? user.daily_questions_today : 0;
      let dailyClaimed = user.daily_date === today ? user.daily_quest_claimed : 0;
      dailyCount += correct;
      let dailyQuestCompleted = false;

      if (!dailyClaimed && dailyCount >= DAILY_QUEST_TARGET) {
        dailyClaimed = 1;
        dailyQuestCompleted = true;
        pointsEarned += 50;
        gemsEarned += 5;
      }

      const prevRank = getRankForPoints(user.points).current;
      const provisionalPoints = user.points + pointsEarned;
      const nextRankObj = getRankForPoints(provisionalPoints).current;
      const rankedUp = nextRankObj.id > prevRank.id;
      const prevMilestones = Math.floor(user.points / 100);
      const nextMilestones = Math.floor(provisionalPoints / 100);
      if (nextMilestones > prevMilestones) {
        gemsEarned += (nextMilestones - prevMilestones) * 5;
      }
      if (rankedUp) {
        gemsEarned += nextRankObj.id * 2 + 2;
      }

      db.prepare(
        `INSERT INTO quiz_attempts
         (user_id, quiz_type, mode_label, total, correct, wrong, timeout, percent, avg_sec, points_earned, gems_earned, details_json, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      ).run(
        user.id,
        quizType,
        modeLabel,
        total,
        correct,
        wrong,
        timeout,
        percent,
        avgSec,
        pointsEarned,
        gemsEarned,
        JSON.stringify(details),
        now
      );

      const newAvatar = rankedUp ? nextRankObj.avatar : user.selected_avatar;
      db.prepare(
        `UPDATE users
         SET points = ?, gems = ?, selected_avatar = ?,
             streak_days = ?, last_active_date = ?,
             daily_questions_today = ?, daily_date = ?, daily_quest_claimed = ?
         WHERE id = ?`
      ).run(
        provisionalPoints,
        user.gems + gemsEarned,
        newAvatar,
        nextStreak,
        today,
        dailyCount,
        today,
        dailyClaimed,
        user.id
      );

      const countRow = db
        .prepare("SELECT COUNT(*) AS cnt FROM quiz_attempts WHERE user_id = ?")
        .get(user.id);
      const totalAttempts = Number(countRow?.cnt || 0);
      const candidateBadges = ["first_quiz"];
      if (percent === 100 && total > 0) candidateBadges.push("perfect_score");
      if (Number(body.secondsPerQuestion || 99) <= 2 && percent >= 80 && total > 0) {
        candidateBadges.push("speed_lightning");
      }
      if (quizType === "multiplication") candidateBadges.push("mul_challenger");
      if (quizType === "addition") candidateBadges.push("add_challenger");
      if (totalAttempts >= 5) candidateBadges.push("streak_5");
      if (totalAttempts >= 10) candidateBadges.push("legend_10");

      const newBadges = [];
      const insertBadge = db.prepare(
        "INSERT OR IGNORE INTO user_badges (user_id, badge_id, unlocked_at) VALUES (?, ?, ?)"
      );
      for (const bId of candidateBadges) {
        const resInsert = insertBadge.run(user.id, bId, now);
        if (resInsert.changes > 0) newBadges.push(bId);
      }

      const updatedUser = db.prepare("SELECT * FROM users WHERE id = ?").get(user.id);
      return sendJson(res, 201, {
        pointsEarned,
        gemsEarned,
        rankedUp,
        newRank: rankedUp ? nextRankObj : null,
        dailyQuestCompleted,
        streakFrozenSaved,
        newBadges,
        user: buildPublicUser(updatedUser),
      });
    }

    // DELETE /api/attempts/:id
    if (req.method === "DELETE" && pathname.startsWith("/api/attempts/")) {
      const user = getAuthUser(req);
      if (!user) return sendJson(res, 401, { error: "UNAUTHORIZED" });

      const attemptId = Number(pathname.split("/").pop());
      const attempt = db
        .prepare("SELECT id, points_earned, gems_earned FROM quiz_attempts WHERE id = ? AND user_id = ?")
        .get(attemptId, user.id);

      if (!attempt) return sendJson(res, 404, { error: "NOT_FOUND" });

      db.prepare("DELETE FROM quiz_attempts WHERE id = ? AND user_id = ?").run(attemptId, user.id);
      db.prepare("UPDATE users SET points = ?, gems = ? WHERE id = ?").run(
        Math.max(0, user.points - attempt.points_earned),
        Math.max(0, user.gems - attempt.gems_earned),
        user.id
      );

      const updatedUser = db.prepare("SELECT * FROM users WHERE id = ?").get(user.id);
      return sendJson(res, 200, { ok: true, user: buildPublicUser(updatedUser) });
    }

    // Live Duel API
    if (req.method === "POST" && pathname === "/api/duel/create") {
      const body = await parseJsonBody(req);
      const name = String(body.name || "Player 1").trim().slice(0, 24);
      const quizType = body.quizType === "addition" ? "addition" : "multiplication";
      const code = String(Math.floor(1000 + Math.random() * 9000));
      const room = {
        code,
        quizType,
        status: "waiting",
        questions: generateDuelQuestions(quizType),
        players: [
          { id: "p1", name, score: 0, index: 0, finished: false },
        ],
        createdAt: Date.now(),
      };
      duelRooms.set(code, room);
      return sendJson(res, 201, { code, playerId: "p1", room });
    }

    if (req.method === "POST" && pathname === "/api/duel/join") {
      const body = await parseJsonBody(req);
      const code = String(body.code || "").trim();
      const name = String(body.name || "Player 2").trim().slice(0, 24);
      const room = duelRooms.get(code);
      if (!room) return sendJson(res, 404, { error: "ROOM_NOT_FOUND" });
      if (room.players.length >= 2) return sendJson(res, 409, { error: "ROOM_FULL" });

      room.players.push({ id: "p2", name, score: 0, index: 0, finished: false });
      room.status = "playing";
      return sendJson(res, 200, { code, playerId: "p2", room });
    }

    if (req.method === "GET" && pathname.startsWith("/api/duel/")) {
      const code = pathname.split("/").pop();
      const room = duelRooms.get(code);
      if (!room) return sendJson(res, 404, { error: "ROOM_NOT_FOUND" });
      return sendJson(res, 200, { room });
    }

    // Supervised Parent / Teacher Competitions API
    if (req.method === "GET" && pathname === "/api/students") {
      const user = getAuthUser(req);
      if (!user) return sendJson(res, 401, { error: "UNAUTHORIZED" });

      const rows = db
        .prepare("SELECT id, username, display_name, selected_avatar, points, role FROM users ORDER BY display_name ASC")
        .all();
      return sendJson(res, 200, {
        students: rows.map((r) => ({
          id: r.id,
          username: r.username,
          displayName: r.display_name,
          avatar: r.selected_avatar,
          points: r.points,
          role: r.role || "student",
        })),
      });
    }

    if (req.method === "POST" && pathname === "/api/competitions") {
      const user = getAuthUser(req);
      if (!user) return sendJson(res, 401, { error: "UNAUTHORIZED" });

      const body = await parseJsonBody(req);
      const p1Username = String(body.player1Username || "").trim();
      const p2Username = String(body.player2Username || "").trim();
      const p1 = db.prepare("SELECT id, username FROM users WHERE username = ?").get(p1Username);
      const p2 = db.prepare("SELECT id, username FROM users WHERE username = ?").get(p2Username);

      if (!p1 || !p2) {
        return sendJson(res, 404, {
          error: "PLAYER_NOT_FOUND",
          messageAr: "تأكد من اختيار حسابين مسجلين صحيحين.",
          messageEn: "Both competitors must be valid registered accounts.",
        });
      }
      if (p1.id === p2.id) {
        return sendJson(res, 400, {
          error: "SAME_PLAYER",
          messageAr: "لا يمكن اختيار نفس المتسابق مرتين!",
          messageEn: "Cannot select the same competitor twice!",
        });
      }

      const quizType = body.quizType === "addition" ? "addition" : "multiplication";
      const settings = {
        rounds: Math.min(25, Math.max(5, Number(body.rounds || 10))),
        secondsPerQuestion: Math.min(15, Math.max(2, Number(body.secondsPerQuestion || 4))),
        operation: String(body.operation || (quizType === "addition" ? "mix" : "mul")),
        tables: Array.isArray(body.tables) ? body.tables : [2, 3, 4, 5, 6, 7, 8, 9],
        level: Number(body.level || 1),
      };
      const questions = generateCompetitionQuestions(quizType, settings);

      let code = String(Math.floor(1000 + Math.random() * 9000));
      while (db.prepare("SELECT id FROM competitions WHERE code = ?").get(code)) {
        code = String(Math.floor(1000 + Math.random() * 9000));
      }

      const now = new Date().toISOString();
      const info = db
        .prepare(
          `INSERT INTO competitions (code, creator_id, player1_id, player2_id, quiz_type, settings_json, questions_json, status, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, 'waiting', ?)`
        )
        .run(code, user.id, p1.id, p2.id, quizType, JSON.stringify(settings), JSON.stringify(questions), now);

      const created = db.prepare("SELECT * FROM competitions WHERE id = ?").get(Number(info.lastInsertRowid));
      return sendJson(res, 201, { competition: formatCompetitionRow(created, false) });
    }

    if (req.method === "GET" && pathname === "/api/competitions/my") {
      const user = getAuthUser(req);
      if (!user) return sendJson(res, 401, { error: "UNAUTHORIZED" });

      const pendingRows = db
        .prepare(
          `SELECT * FROM competitions
           WHERE status IN ('waiting', 'playing') AND (player1_id = ? OR player2_id = ?)
           ORDER BY id DESC`
        )
        .all(user.id, user.id);

      const supervisedRows = db
        .prepare("SELECT * FROM competitions WHERE creator_id = ? ORDER BY id DESC LIMIT 30")
        .all(user.id);

      const myFinishedRows = db
        .prepare(
          `SELECT * FROM competitions
           WHERE status = 'finished' AND (player1_id = ? OR player2_id = ?)
           ORDER BY id DESC LIMIT 30`
        )
        .all(user.id, user.id);

      return sendJson(res, 200, {
        pendingInvites: pendingRows.map((r) => formatCompetitionRow(r, false)),
        supervisedMatches: supervisedRows.map((r) => formatCompetitionRow(r, false)),
        myMatches: myFinishedRows.map((r) => formatCompetitionRow(r, false)),
      });
    }

    if (req.method === "POST" && pathname.endsWith("/voice") && pathname.startsWith("/api/competitions/")) {
      const user = getAuthUser(req);
      if (!user) return sendJson(res, 401, { error: "UNAUTHORIZED" });
      const code = pathname.split("/")[3];
      const row = db.prepare("SELECT * FROM competitions WHERE code = ?").get(code);
      if (!row) return sendJson(res, 404, { error: "COMPETITION_NOT_FOUND" });
      if (![row.creator_id, row.player1_id, row.player2_id].includes(user.id)) {
        return sendJson(res, 403, { error: "FORBIDDEN" });
      }
      const body = await parseJsonBody(req);
      const vr = getCompVoiceRoom(code);
      vr.voiceEnabled = Boolean(body.voiceEnabled);
      return sendJson(res, 200, { voiceEnabled: vr.voiceEnabled });
    }

    if (req.method === "POST" && pathname.endsWith("/signal") && pathname.startsWith("/api/competitions/")) {
      const user = getAuthUser(req);
      if (!user) return sendJson(res, 401, { error: "UNAUTHORIZED" });
      const code = pathname.split("/")[3];
      const row = db.prepare("SELECT * FROM competitions WHERE code = ?").get(code);
      if (!row) return sendJson(res, 404, { error: "COMPETITION_NOT_FOUND" });
      if (![row.creator_id, row.player1_id, row.player2_id].includes(user.id)) {
        return sendJson(res, 403, { error: "FORBIDDEN" });
      }
      const role = user.id === row.player1_id ? "p1" : user.id === row.player2_id ? "p2" : "sup";
      const body = await parseJsonBody(req);
      const vr = getCompVoiceRoom(code);
      if (typeof body.micMuted === "boolean") vr.micMuted[role] = body.micMuted;
      if (body.type && body.payload) {
        vr.seq += 1;
        vr.signals.push({
          seq: vr.seq,
          from: role,
          to: String(body.to || "all").slice(0, 16),
          type: String(body.type).slice(0, 24),
          payload: body.payload,
        });
        if (vr.signals.length > 90) vr.signals = vr.signals.slice(-90);
      }
      return sendJson(res, 200, { ok: true, seq: vr.seq, voiceEnabled: vr.voiceEnabled });
    }

    if (req.method === "GET" && pathname.endsWith("/signal") && pathname.startsWith("/api/competitions/")) {
      const user = getAuthUser(req);
      if (!user) return sendJson(res, 401, { error: "UNAUTHORIZED" });
      const code = pathname.split("/")[3];
      const row = db.prepare("SELECT * FROM competitions WHERE code = ?").get(code);
      if (!row) return sendJson(res, 404, { error: "COMPETITION_NOT_FOUND" });
      if (![row.creator_id, row.player1_id, row.player2_id].includes(user.id)) {
        return sendJson(res, 403, { error: "FORBIDDEN" });
      }
      const role = user.id === row.player1_id ? "p1" : user.id === row.player2_id ? "p2" : "sup";
      const after = Number(url.searchParams.get("after") || 0);
      const vr = getCompVoiceRoom(code);
      const items = vr.signals.filter((s) => s.seq > after && s.from !== role && (s.to === role || s.to === "all"));
      return sendJson(res, 200, { voiceEnabled: vr.voiceEnabled, micMuted: vr.micMuted, signals: items, latestSeq: vr.seq });
    }

    if (req.method === "GET" && pathname.startsWith("/api/competitions/")) {
      const user = getAuthUser(req);
      if (!user) return sendJson(res, 401, { error: "UNAUTHORIZED" });

      const code = pathname.split("/")[3];
      const row = db.prepare("SELECT * FROM competitions WHERE code = ?").get(code);
      if (!row) return sendJson(res, 404, { error: "COMPETITION_NOT_FOUND" });
      if (![row.creator_id, row.player1_id, row.player2_id].includes(user.id)) {
        return sendJson(res, 403, { error: "FORBIDDEN" });
      }
      const isPlayer = row.player1_id === user.id || row.player2_id === user.id;
      const comp = formatCompetitionRow(row, isPlayer);
      comp.voiceEnabled = getCompVoiceRoom(code).voiceEnabled;
      return sendJson(res, 200, { competition: comp });
    }

    if (req.method === "POST" && pathname.endsWith("/ready") && pathname.startsWith("/api/competitions/")) {
      const user = getAuthUser(req);
      if (!user) return sendJson(res, 401, { error: "UNAUTHORIZED" });

      const code = pathname.split("/")[3];
      const row = db.prepare("SELECT * FROM competitions WHERE code = ?").get(code);
      if (!row) return sendJson(res, 404, { error: "COMPETITION_NOT_FOUND" });

      if (row.player1_id === user.id) {
        db.prepare("UPDATE competitions SET p1_ready = 1 WHERE id = ?").run(row.id);
      } else if (row.player2_id === user.id) {
        db.prepare("UPDATE competitions SET p2_ready = 1 WHERE id = ?").run(row.id);
      } else {
        return sendJson(res, 403, { error: "FORBIDDEN" });
      }

      const updated = db.prepare("SELECT * FROM competitions WHERE id = ?").get(row.id);
      if (updated.p1_ready === 1 && updated.p2_ready === 1 && updated.status === "waiting") {
        db.prepare("UPDATE competitions SET status = 'playing' WHERE id = ?").run(row.id);
      }
      const finalRow = db.prepare("SELECT * FROM competitions WHERE id = ?").get(row.id);
      return sendJson(res, 200, { competition: formatCompetitionRow(finalRow, true) });
    }

    if (req.method === "POST" && pathname.endsWith("/answer") && pathname.startsWith("/api/competitions/")) {
      const user = getAuthUser(req);
      if (!user) return sendJson(res, 401, { error: "UNAUTHORIZED" });

      const code = pathname.split("/")[3];
      const row = db.prepare("SELECT * FROM competitions WHERE code = ?").get(code);
      if (!row) return sendJson(res, 404, { error: "COMPETITION_NOT_FOUND" });
      if (row.status !== "playing") {
        return sendJson(res, 400, { error: "NOT_PLAYING" });
      }

      const isP1 = row.player1_id === user.id;
      const isP2 = row.player2_id === user.id;
      if (!isP1 && !isP2) return sendJson(res, 403, { error: "FORBIDDEN" });

      const body = await parseJsonBody(req);
      const roundIndex = Number(body.roundIndex);
      const currentIdx = isP1 ? row.p1_index : row.p2_index;
      const questions = JSON.parse(row.questions_json || "[]");
      const settings = JSON.parse(row.settings_json || "{}");

      if (roundIndex !== currentIdx || roundIndex >= questions.length) {
        return sendJson(res, 200, { competition: formatCompetitionRow(row, true) });
      }

      const q = questions[roundIndex];
      const userAnswer = body.userAnswer === null || body.userAnswer === undefined ? null : Number(body.userAnswer);
      const isCorrect = userAnswer !== null && userAnswer === q.answer ? 1 : 0;
      const maxMs = Number(settings.secondsPerQuestion || 4) * 1000;
      const elapsedMs = Math.min(maxMs, Math.max(50, Math.round(Number(body.elapsedMs || maxMs))));

      db.prepare(
        `INSERT OR IGNORE INTO competition_rounds (competition_id, round_index, user_id, user_answer, is_correct, elapsed_ms)
         VALUES (?, ?, ?, ?, ?, ?)`
      ).run(row.id, roundIndex, user.id, userAnswer, isCorrect, elapsedMs);

      if (isP1) {
        db.prepare(
          "UPDATE competitions SET p1_score = p1_score + ?, p1_index = p1_index + 1, p1_total_ms = p1_total_ms + ? WHERE id = ?"
        ).run(isCorrect, elapsedMs, row.id);
      } else {
        db.prepare(
          "UPDATE competitions SET p2_score = p2_score + ?, p2_index = p2_index + 1, p2_total_ms = p2_total_ms + ? WHERE id = ?"
        ).run(isCorrect, elapsedMs, row.id);
      }

      let updated = db.prepare("SELECT * FROM competitions WHERE id = ?").get(row.id);
      if (updated.p1_index >= questions.length && updated.p2_index >= questions.length && updated.status !== "finished") {
        let winnerId = null;
        if (updated.p1_score > updated.p2_score) {
          winnerId = updated.player1_id;
        } else if (updated.p2_score > updated.p1_score) {
          winnerId = updated.player2_id;
        } else if (updated.p1_total_ms < updated.p2_total_ms) {
          winnerId = updated.player1_id;
        } else if (updated.p2_total_ms < updated.p1_total_ms) {
          winnerId = updated.player2_id;
        }

        const finishedAt = new Date().toISOString();
        db.prepare("UPDATE competitions SET status = 'finished', winner_id = ?, finished_at = ? WHERE id = ?").run(
          winnerId,
          finishedAt,
          row.id
        );

        // Award points & gems to both competitors
        const p1Pts = winnerId === updated.player1_id ? 40 : 15;
        const p1Gems = winnerId === updated.player1_id ? 3 : 1;
        const p2Pts = winnerId === updated.player2_id ? 40 : 15;
        const p2Gems = winnerId === updated.player2_id ? 3 : 1;
        db.prepare("UPDATE users SET points = points + ?, gems = gems + ? WHERE id = ?").run(p1Pts, p1Gems, updated.player1_id);
        db.prepare("UPDATE users SET points = points + ?, gems = gems + ? WHERE id = ?").run(p2Pts, p2Gems, updated.player2_id);

        updated = db.prepare("SELECT * FROM competitions WHERE id = ?").get(row.id);
      }

      return sendJson(res, 200, { competition: formatCompetitionRow(updated, true) });
    }

    if (req.method === "POST" && pathname.endsWith("/answer") && pathname.startsWith("/api/duel/")) {
      const parts = pathname.split("/");
      const code = parts[3];
      const room = duelRooms.get(code);
      if (!room) return sendJson(res, 404, { error: "ROOM_NOT_FOUND" });

      const body = await parseJsonBody(req);
      const player = room.players.find((p) => p.id === body.playerId);
      if (!player) return sendJson(res, 404, { error: "PLAYER_NOT_FOUND" });

      const qIndex = Number(body.qIndex);
      const q = room.questions[qIndex];
      if (q && player.index === qIndex) {
        if (Number(body.answer) === q.answer) {
          player.score += 10;
        }
        player.index++;
        if (player.index >= room.questions.length) {
          player.finished = true;
        }
        if (room.players.length === 2 && room.players.every((p) => p.finished)) {
          room.status = "finished";
        }
      }
      return sendJson(res, 200, { room });
    }

    // Multiplayer Named Server Lobbies (2-10 Players), Invites, 37-Game Picker, Live Voice & Signaling API
    if (req.method === "GET" && pathname === "/api/servers") {
      pruneOldServerRooms();
      const list = [];
      for (const room of serverRooms.values()) {
        if (room.status === "lobby" || room.status === "playing" || room.status === "finished") {
          list.push({
            code: room.code,
            serverName: room.serverName,
            hostName: room.hostName,
            hostUsername: room.hostUsername || "",
            hasPassword: room.hasPassword,
            maxPlayers: room.maxPlayers || 4,
            gameType: room.gameType,
            voiceEnabled: room.voiceEnabled,
            status: room.status,
            playerCount: room.players.length,
            createdAt: room.createdAt,
          });
        }
      }
      list.sort((a, b) => b.createdAt - a.createdAt);
      return sendJson(res, 200, { servers: list });
    }

    if (req.method === "GET" && pathname === "/api/servers/invites") {
      pruneOldServerRooms();
      const user = getAuthUser(req);
      if (!user) return sendJson(res, 200, { invites: [] });
      const uname = user.username.toLowerCase();
      const raw = serverInvites.get(uname) || [];
      const active = raw.filter((inv) => {
        const room = serverRooms.get(inv.code);
        return room && room.players.length < (room.maxPlayers || 4);
      });
      serverInvites.set(uname, active);
      return sendJson(res, 200, { invites: active });
    }

    if (req.method === "POST" && pathname === "/api/servers/create") {
      pruneOldServerRooms();
      const user = getAuthUser(req);
      const body = await parseJsonBody(req);
      const clientToken = String(body.clientToken || "").trim();

      // Only remove a previous seat belonging to this exact clientToken (or stale userId seat >10s old)
      for (const [c, existingRoom] of Array.from(serverRooms.entries())) {
        const staleIdx = existingRoom.players.findIndex(
          (p) =>
            (clientToken && p.token === clientToken) ||
            (user && p.userId === user.id && Date.now() - (p.lastSeenAt || 0) > 10000)
        );
        if (staleIdx !== -1) removePlayerFromServerRoom(c, staleIdx);
      }

      const serverName = String(body.serverName || "").trim().slice(0, 36);
      if (!serverName) return sendJson(res, 400, { error: "SERVER_NAME_REQUIRED" });

      const maxPlayers = Math.min(10, Math.max(2, Math.round(Number(body.maxPlayers || 4))));
      const gameType = VALID_LOBBY_GAMES.has(body.gameType) ? body.gameType : "multiplication";
      const password = String(body.password || "").trim();
      const voiceEnabled = Boolean(body.voiceEnabled);
      const hostName = (String(body.name || "").trim() || (user ? user.display_name : "Host")).slice(0, 24) || "Host";
      const hostAvatar = user ? user.selected_avatar : "🧭";
      const token = clientToken || crypto.randomBytes(16).toString("hex");
      const hostId = "p_" + crypto.randomBytes(4).toString("hex");

      let code = String(Math.floor(1000 + Math.random() * 9000));
      while (serverRooms.has(code)) {
        code = String(Math.floor(1000 + Math.random() * 9000));
      }

      const room = {
        code,
        serverName,
        passwordHash: hashRoomPassword(password),
        hasPassword: Boolean(password),
        maxPlayers,
        gameType,
        suggestedGame: null,
        voiceEnabled,
        status: "lobby",
        hostPlayerId: hostId,
        hostUserId: user ? user.id : null,
        hostUsername: user ? user.username : "",
        hostName,
        invitedUsernames: new Set(),
        pendingRequests: [],
        rejectedTokens: new Set(),
        players: [
          {
            id: hostId,
            token,
            userId: user ? user.id : null,
            username: user ? user.username : "",
            name: hostName,
            avatar: hostAvatar,
            score: 0,
            combo: 0,
            index: 0,
            totalMs: 0,
            lastResult: null,
            finished: false,
            finishOrder: 0,
            joinedMidMatch: false,
            micMuted: false,
            lastSeenAt: Date.now(),
          },
        ],
        questions: [],
        winnerId: null,
        rankings: [],
        finishCounter: 0,
        rewarded: false,
        ownerTransferredSeq: 0,
        signals: [],
        signalSeq: 0,
        createdAt: Date.now(),
        startedAt: 0,
        finishedAt: 0,
      };

      const invitedList = Array.isArray(body.invitedUsernames)
        ? body.invitedUsernames
        : String(body.invitedUsernames || "")
            .split(/[,،\s]+/)
            .filter(Boolean);
      invitedList.forEach((uname) => addRoomInvite(uname, room));

      serverRooms.set(code, room);
      return sendJson(res, 201, { code, playerToken: token, playerId: hostId, room: sanitizeServerRoom(room, token) });
    }

    if (req.method === "POST" && pathname.startsWith("/api/servers/") && pathname.endsWith("/request-join")) {
      pruneOldServerRooms();
      const code = pathname.split("/")[3];
      const room = serverRooms.get(code);
      if (!room) return sendJson(res, 404, { error: "ROOM_NOT_FOUND" });

      const user = getAuthUser(req);
      const body = await parseJsonBody(req);
      const token = String(body.clientToken || body.token || "").trim() || crypto.randomBytes(16).toString("hex");
      const fallbackNum = room.players.length + 1;
      const name =
        (String(body.name || "").trim() || (user ? user.display_name : `Player ${fallbackNum}`)).slice(0, 24) ||
        `Player ${fallbackNum}`;
      const uname = user ? user.username.toLowerCase() : "";
      const avatar = user ? user.selected_avatar : "⭐";

      // 1. Reclaim seat ONLY if this exact clientToken is already seated, OR if this user has a stale disconnected seat (>9s)
      const exactSeat = room.players.find((p) => p.token === token);
      if (exactSeat) {
        exactSeat.name = name;
        exactSeat.avatar = avatar;
        exactSeat.lastSeenAt = Date.now();
        return sendJson(res, 200, {
          status: "joined",
          playerToken: token,
          playerId: exactSeat.id,
          room: sanitizeServerRoom(room, token),
        });
      }
      if (user) {
        const staleUserSeat = room.players.find(
          (p) => p.userId === user.id && Date.now() - (p.lastSeenAt || 0) > 9000
        );
        if (staleUserSeat) {
          staleUserSeat.token = token;
          staleUserSeat.name = name;
          staleUserSeat.avatar = avatar;
          staleUserSeat.lastSeenAt = Date.now();
          return sendJson(res, 200, {
            status: "joined",
            playerToken: token,
            playerId: staleUserSeat.id,
            room: sanitizeServerRoom(room, token),
          });
        }
      }

      // 2. Clean capacity check — never disturbs active players when room is full
      const maxP = room.maxPlayers || 4;
      if (room.players.length >= maxP) {
        return sendJson(res, 409, { error: "ROOM_FULL", maxPlayers: maxP });
      }

      const isInvited = Boolean(uname && room.invitedUsernames.has(uname)) && Boolean(body.fromInvite);
      if (!isInvited && room.hasPassword) {
        if (hashRoomPassword(body.password) !== room.passwordHash) {
          return sendJson(res, 403, { error: "INVALID_ROOM_PASSWORD" });
        }
      }

      room.rejectedTokens.delete(token);

      if (isInvited) {
        const newId = "p_" + crypto.randomBytes(4).toString("hex");
        const midMatch = room.status === "playing";
        room.players.push({
          id: newId,
          token,
          userId: user ? user.id : null,
          username: user ? user.username : "",
          name,
          avatar,
          score: 0,
          combo: 0,
          index: 0,
          totalMs: 0,
          lastResult: null,
          finished: midMatch,
          finishOrder: 0,
          joinedMidMatch: midMatch,
          micMuted: false,
          lastSeenAt: Date.now(),
        });
        room.pendingRequests = room.pendingRequests.filter((r) => r.token !== token);
        return sendJson(res, 200, { status: "joined", playerToken: token, playerId: newId, room: sanitizeServerRoom(room, token) });
      }

      // 3. Queue or refresh in pendingRequests (supports multiple simultaneous requests cleanly)
      const existingReq = room.pendingRequests.find((r) => r.token === token);
      if (existingReq) {
        existingReq.name = name;
        existingReq.avatar = avatar;
        existingReq.requestedAt = Date.now();
      } else {
        if (room.pendingRequests.length >= 15) room.pendingRequests.shift();
        room.pendingRequests.push({
          reqId: crypto.randomBytes(8).toString("hex"),
          token,
          userId: user ? user.id : null,
          username: user ? user.username : "",
          name,
          avatar,
          requestedAt: Date.now(),
        });
      }
      return sendJson(res, 200, { status: "pending_approval", playerToken: token, room: sanitizeServerRoom(room, token) });
    }

    if (req.method === "POST" && pathname.startsWith("/api/servers/") && pathname.endsWith("/approve")) {
      const code = pathname.split("/")[3];
      const room = serverRooms.get(code);
      if (!room) return sendJson(res, 404, { error: "ROOM_NOT_FOUND" });
      const body = await parseJsonBody(req);
      if (!room.players[0] || room.players[0].token !== body.token) {
        return sendJson(res, 403, { error: "HOST_ONLY" });
      }
      room.players[0].lastSeenAt = Date.now();
      if (!room.pendingRequests || room.pendingRequests.length === 0) {
        return sendJson(res, 404, { error: "NO_PENDING_REQUEST" });
      }

      const targetIdx = body.reqId
        ? room.pendingRequests.findIndex((r) => r.reqId === body.reqId)
        : 0;
      if (targetIdx === -1) {
        return sendJson(res, 404, { error: "NO_PENDING_REQUEST" });
      }
      const [pending] = room.pendingRequests.splice(targetIdx, 1);

      if (body.approve) {
        const maxP = room.maxPlayers || 4;
        if (room.players.length >= maxP) return sendJson(res, 409, { error: "ROOM_FULL", maxPlayers: maxP });
        const newId = "p_" + crypto.randomBytes(4).toString("hex");
        const midMatch = room.status === "playing";
        room.players.push({
          id: newId,
          token: pending.token,
          userId: pending.userId,
          username: pending.username,
          name: pending.name,
          avatar: pending.avatar,
          score: 0,
          combo: 0,
          index: 0,
          totalMs: 0,
          lastResult: null,
          finished: midMatch,
          finishOrder: 0,
          joinedMidMatch: midMatch,
          micMuted: false,
          lastSeenAt: Date.now(),
        });
      } else {
        room.rejectedTokens.add(pending.token);
      }
      return sendJson(res, 200, { room: sanitizeServerRoom(room, body.token) });
    }

    if (req.method === "POST" && pathname.startsWith("/api/servers/") && pathname.endsWith("/invite")) {
      const code = pathname.split("/")[3];
      const room = serverRooms.get(code);
      if (!room) return sendJson(res, 404, { error: "ROOM_NOT_FOUND" });
      const body = await parseJsonBody(req);
      if (!room.players[0] || room.players[0].token !== body.token) {
        return sendJson(res, 403, { error: "HOST_ONLY" });
      }
      room.players[0].lastSeenAt = Date.now();
      const targetUsername = String(body.username || "").trim().toLowerCase();
      if (!targetUsername) return sendJson(res, 400, { error: "USERNAME_REQUIRED" });
      const targetUser = db.prepare("SELECT id, username, display_name FROM users WHERE LOWER(username) = ?").get(targetUsername);
      if (!targetUser) return sendJson(res, 404, { error: "USER_NOT_FOUND" });
      addRoomInvite(targetUser.username, room);
      return sendJson(res, 200, { ok: true, invited: targetUser.display_name, room: sanitizeServerRoom(room, body.token) });
    }

    if (req.method === "POST" && pathname.startsWith("/api/servers/") && pathname.endsWith("/config")) {
      const code = pathname.split("/")[3];
      const room = serverRooms.get(code);
      if (!room) return sendJson(res, 404, { error: "ROOM_NOT_FOUND" });
      const body = await parseJsonBody(req);
      const actor = room.players.find((p) => p.token === body.token);
      if (!actor) return sendJson(res, 403, { error: "INVALID_PLAYER" });
      actor.lastSeenAt = Date.now();
      const isHost = room.players[0] && room.players[0].token === body.token;

      // Guests may suggest a game to the host
      if (!isHost && typeof body.suggestedGame === "string" && VALID_LOBBY_GAMES.has(body.suggestedGame)) {
        room.suggestedGame = { gameType: body.suggestedGame, byName: actor.name };
        return sendJson(res, 200, { room: sanitizeServerRoom(room, body.token) });
      }
      if (!isHost) return sendJson(res, 403, { error: "HOST_ONLY" });

      if (typeof body.gameType === "string" && VALID_LOBBY_GAMES.has(body.gameType) && room.status !== "playing") {
        room.gameType = body.gameType;
        if (room.suggestedGame && room.suggestedGame.gameType === body.gameType) {
          room.suggestedGame = null;
        }
      }
      // Live Voice toggle works at ANY time (lobby, playing, finished)
      if (typeof body.voiceEnabled === "boolean") {
        room.voiceEnabled = body.voiceEnabled;
        if (!room.voiceEnabled) {
          room.signals = [];
        }
      }
      if (body.maxPlayers !== undefined) {
        const nextMax = Math.min(10, Math.max(Math.max(2, room.players.length), Math.round(Number(body.maxPlayers || 4))));
        room.maxPlayers = nextMax;
      }
      return sendJson(res, 200, { room: sanitizeServerRoom(room, body.token) });
    }

    if (req.method === "POST" && pathname.startsWith("/api/servers/") && pathname.endsWith("/change-game")) {
      const code = pathname.split("/")[3];
      const room = serverRooms.get(code);
      if (!room) return sendJson(res, 404, { error: "ROOM_NOT_FOUND" });
      const body = await parseJsonBody(req);
      if (!room.players[0] || room.players[0].token !== body.token) {
        return sendJson(res, 403, { error: "HOST_ONLY" });
      }
      room.players[0].lastSeenAt = Date.now();
      if (typeof body.gameType === "string" && VALID_LOBBY_GAMES.has(body.gameType)) {
        room.gameType = body.gameType;
      }
      room.status = "lobby";
      room.questions = [];
      room.winnerId = null;
      room.rankings = [];
      room.finishCounter = 0;
      room.rewarded = false;
      room.rematchRequest = null;
      room.rematchDeclined = false;
      room.players.forEach((p) => {
        p.score = 0;
        p.combo = 0;
        p.index = 0;
        p.totalMs = 0;
        p.lastResult = null;
        p.finished = false;
        p.finishOrder = 0;
        p.joinedMidMatch = false;
      });
      return sendJson(res, 200, { room: sanitizeServerRoom(room, body.token) });
    }

    if (req.method === "POST" && pathname.startsWith("/api/servers/") && pathname.endsWith("/close")) {
      const code = pathname.split("/")[3];
      const room = serverRooms.get(code);
      if (!room) return sendJson(res, 200, { ok: true });
      const body = await parseJsonBody(req).catch(() => ({}));
      if (!room.players[0] || room.players[0].token !== body.token) {
        return sendJson(res, 403, { error: "HOST_ONLY" });
      }
      serverRooms.delete(code);
      purgeRoomInvites(code);
      return sendJson(res, 200, { ok: true, closed: true });
    }

    if (req.method === "POST" && pathname.startsWith("/api/servers/") && pathname.endsWith("/start")) {
      const code = pathname.split("/")[3];
      const room = serverRooms.get(code);
      if (!room) return sendJson(res, 404, { error: "ROOM_NOT_FOUND" });
      const body = await parseJsonBody(req);
      if (!room.players[0] || room.players[0].token !== body.token) {
        return sendJson(res, 403, { error: "HOST_ONLY" });
      }
      room.players[0].lastSeenAt = Date.now();
      if (room.players.length < 2) {
        return sendJson(res, 409, { error: "NEED_TWO_PLAYERS" });
      }
      if (typeof body.gameType === "string" && VALID_LOBBY_GAMES.has(body.gameType)) {
        room.gameType = body.gameType;
      }
      room.suggestedGame = null;
      room.questions = generateLobbyQuestions(room.gameType);
      room.status = "playing";
      room.winnerId = null;
      room.rankings = [];
      room.finishCounter = 0;
      room.rewarded = false;
      room.rematchRequest = null;
      room.rematchDeclined = false;
      room.startedAt = Date.now();
      room.finishedAt = 0;
      room.players.forEach((p) => {
        p.score = 0;
        p.combo = 0;
        p.index = 0;
        p.totalMs = 0;
        p.lastResult = null;
        p.finished = false;
        p.finishOrder = 0;
        p.joinedMidMatch = false;
      });
      return sendJson(res, 200, { room: sanitizeServerRoom(room, body.token) });
    }

    if (req.method === "POST" && pathname.startsWith("/api/servers/") && pathname.endsWith("/answer")) {
      const code = pathname.split("/")[3];
      const room = serverRooms.get(code);
      if (!room) return sendJson(res, 404, { error: "ROOM_NOT_FOUND" });
      const body = await parseJsonBody(req);
      const player = room.players.find((p) => p.token === body.token);
      if (!player) return sendJson(res, 403, { error: "INVALID_PLAYER" });
      player.lastSeenAt = Date.now();
      if (room.status !== "playing") return sendJson(res, 409, { error: "NOT_PLAYING" });

      const qIndex = Number(body.qIndex);
      const q = room.questions[qIndex];
      if (!q || player.index !== qIndex || player.finished) {
        return sendJson(res, 200, { room: sanitizeServerRoom(room, body.token) });
      }

      const elapsedMs = Math.min(45000, Math.max(80, Math.round(Number(body.elapsedMs || 2000))));
      const { isRight, gained } = evaluateLobbyAnswer(q, body.answer);

      if (isRight) {
        player.combo += 1;
        player.score += gained + Math.min(5, Math.max(0, player.combo - 1));
        player.lastResult = "correct";
      } else {
        player.combo = 0;
        player.score += gained;
        player.lastResult = gained > 0 ? "correct" : "wrong";
      }

      player.totalMs += elapsedMs;
      player.index += 1;
      if (player.index >= room.questions.length) {
        player.finished = true;
        room.finishCounter = (room.finishCounter || 0) + 1;
        player.finishOrder = room.finishCounter;
      }

      finalizeServerMatchIfDone(room);

      return sendJson(res, 200, {
        lastCorrect: isRight,
        room: sanitizeServerRoom(room, body.token),
      });
    }

    if (req.method === "POST" && pathname.startsWith("/api/servers/") && pathname.endsWith("/signal")) {
      const code = pathname.split("/")[3];
      const room = serverRooms.get(code);
      if (!room) return sendJson(res, 404, { error: "ROOM_NOT_FOUND" });
      const body = await parseJsonBody(req);
      const sender = room.players.find((p) => p.token === body.token);
      if (!sender) return sendJson(res, 403, { error: "INVALID_PLAYER" });
      sender.lastSeenAt = Date.now();
      if (typeof body.micMuted === "boolean") {
        sender.micMuted = body.micMuted;
      }
      if (body.type && body.payload) {
        room.signalSeq += 1;
        room.signals.push({
          seq: room.signalSeq,
          from: sender.id,
          to: body.to ? String(body.to) : "",
          type: String(body.type).slice(0, 24),
          payload: body.payload,
        });
        if (room.signals.length > 180) room.signals = room.signals.slice(-180);
      }
      return sendJson(res, 200, { ok: true, seq: room.signalSeq });
    }

    if (req.method === "GET" && pathname.startsWith("/api/servers/") && pathname.endsWith("/signal")) {
      const code = pathname.split("/")[3];
      const room = serverRooms.get(code);
      if (!room) return sendJson(res, 404, { error: "ROOM_NOT_FOUND" });
      const token = url.searchParams.get("token") || "";
      const after = Number(url.searchParams.get("after") || 0);
      const me = room.players.find((p) => p.token === token);
      if (!me) return sendJson(res, 403, { error: "INVALID_PLAYER" });
      me.lastSeenAt = Date.now();
      const items = room.signals.filter((s) => s.seq > after && s.from !== me.id && (!s.to || s.to === me.id));
      return sendJson(res, 200, { signals: items, latestSeq: room.signalSeq });
    }

    if (req.method === "POST" && pathname.startsWith("/api/servers/") && pathname.endsWith("/rematch-request")) {
      const code = pathname.split("/")[3];
      const room = serverRooms.get(code);
      if (!room) return sendJson(res, 404, { error: "ROOM_NOT_FOUND" });
      const body = await parseJsonBody(req);
      const player = room.players.find((p) => p.token === body.token);
      if (!player) return sendJson(res, 403, { error: "INVALID_PLAYER" });
      player.lastSeenAt = Date.now();
      if (room.players.length < 2) return sendJson(res, 409, { error: "NEED_TWO_PLAYERS" });
      const isHost = room.players[0] && room.players[0].token === body.token;
      if (isHost) {
        // Admin clicking Rematch immediately launches a new round in the same game for all connected players
        room.rematchRequest = null;
        room.rematchDeclined = false;
        room.questions = generateLobbyQuestions(room.gameType);
        room.status = "playing";
        room.winnerId = null;
        room.rankings = [];
        room.finishCounter = 0;
        room.rewarded = false;
        room.startedAt = Date.now();
        room.finishedAt = 0;
        room.players.forEach((p) => {
          p.score = 0;
          p.combo = 0;
          p.index = 0;
          p.totalMs = 0;
          p.lastResult = null;
          p.finished = false;
          p.finishOrder = 0;
          p.joinedMidMatch = false;
        });
        return sendJson(res, 200, { started: true, room: sanitizeServerRoom(room, body.token) });
      }
      if (body.cancel) {
        if (room.rematchRequest && room.rematchRequest.fromId === player.id) {
          room.rematchRequest = null;
        }
      } else {
        room.rematchDeclined = false;
        room.rematchRequest = {
          fromId: player.id,
          fromName: player.name,
          requestedAt: Date.now(),
        };
      }
      return sendJson(res, 200, { room: sanitizeServerRoom(room, body.token) });
    }

    if (req.method === "POST" && pathname.startsWith("/api/servers/") && pathname.endsWith("/rematch-respond")) {
      const code = pathname.split("/")[3];
      const room = serverRooms.get(code);
      if (!room) return sendJson(res, 404, { error: "ROOM_NOT_FOUND" });
      const body = await parseJsonBody(req);
      const player = room.players.find((p) => p.token === body.token);
      if (!player) return sendJson(res, 403, { error: "INVALID_PLAYER" });
      player.lastSeenAt = Date.now();

      if (body.accept) {
        room.rematchRequest = null;
        room.rematchDeclined = false;
        room.questions = generateLobbyQuestions(room.gameType);
        room.status = "playing";
        room.winnerId = null;
        room.rankings = [];
        room.finishCounter = 0;
        room.rewarded = false;
        room.startedAt = Date.now();
        room.finishedAt = 0;
        room.players.forEach((p) => {
          p.score = 0;
          p.combo = 0;
          p.index = 0;
          p.totalMs = 0;
          p.lastResult = null;
          p.finished = false;
          p.finishOrder = 0;
          p.joinedMidMatch = false;
        });
        return sendJson(res, 200, { accepted: true, room: sanitizeServerRoom(room, body.token) });
      }
      room.rematchRequest = null;
      return sendJson(res, 200, { accepted: false, room: sanitizeServerRoom(room, body.token) });
    }

    if (req.method === "POST" && pathname.startsWith("/api/servers/") && pathname.endsWith("/leave")) {
      const code = pathname.split("/")[3];
      const room = serverRooms.get(code);
      if (!room) return sendJson(res, 200, { ok: true });
      const body = await parseJsonBody(req).catch(() => ({}));
      const token = String(body.token || url.searchParams.get("token") || "").trim();
      const idx = room.players.findIndex((p) => p.token === token);
      if (idx !== -1) {
        removePlayerFromServerRoom(code, idx);
      } else if (Array.isArray(room.pendingRequests)) {
        room.pendingRequests = room.pendingRequests.filter((r) => r.token !== token);
      }
      return sendJson(res, 200, { ok: true, deleted: !serverRooms.has(code) });
    }

    if (req.method === "GET" && pathname.startsWith("/api/servers/")) {
      const code = pathname.split("/")[3];
      const token = url.searchParams.get("token") || "";
      const roomBefore = serverRooms.get(code);
      if (roomBefore && token) {
        const viewer = roomBefore.players.find((p) => p.token === token);
        if (viewer) viewer.lastSeenAt = Date.now();
        else if (Array.isArray(roomBefore.pendingRequests)) {
          const pend = roomBefore.pendingRequests.find((r) => r.token === token);
          if (pend) pend.requestedAt = Date.now();
        }
      }
      pruneOldServerRooms();
      const room = serverRooms.get(code);
      if (!room) return sendJson(res, 404, { error: "ROOM_NOT_FOUND" });
      return sendJson(res, 200, { room: sanitizeServerRoom(room, token) });
    }

    if (req.method === "GET") {
      return serveStatic(req, res, pathname);
    }

    res.writeHead(405);
    res.end("Method Not Allowed");
  } catch (err) {
    console.error(err);
    sendJson(res, 500, { error: "INTERNAL_ERROR" });
  }
});

function startServer(port = PORT) {
  return new Promise((resolve, reject) => {
    server.once("error", (err) => {
      if (err.code === "EADDRINUSE") {
        // Fallback to any free local port if 3000 is already occupied
        server.listen(0, "0.0.0.0", () => {
          const addr = server.address();
          resolve(addr.port);
        });
      } else {
        reject(err);
      }
    });
    server.listen(port, "0.0.0.0", () => {
      const addr = server.address();
      console.log(`Quiz Platform running at http://localhost:${addr.port}`);
      resolve(addr.port);
    });
  });
}

if (require.main === module) {
  startServer(PORT);
}

module.exports = { server, startServer };

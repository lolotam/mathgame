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
`);

// Safe migrations for existing DBs created before streak columns
const userCols = db.prepare("PRAGMA table_info(users)").all().map((c) => c.name);
const migrations = [
  ["streak_days", "INTEGER NOT NULL DEFAULT 0"],
  ["last_active_date", "TEXT NOT NULL DEFAULT ''"],
  ["daily_questions_today", "INTEGER NOT NULL DEFAULT 0"],
  ["daily_date", "TEXT NOT NULL DEFAULT ''"],
  ["daily_quest_claimed", "INTEGER NOT NULL DEFAULT 0"],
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

function sendJson(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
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

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/manifest+json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
};

function serveStatic(req, res, pathname) {
  const cleanPath = pathname === "/" ? "/index.html" : pathname;
  const resolved = path.normalize(path.join(ROOT_DIR, cleanPath));
  if (!resolved.startsWith(ROOT_DIR) || resolved.includes(`${path.sep}data${path.sep}`)) {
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
    res.writeHead(200, { "Content-Type": MIME_TYPES[ext] || "application/octet-stream" });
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

      const existing = db.prepare("SELECT id FROM users WHERE username = ?").get(username);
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

      const info = db
        .prepare(
          `INSERT INTO users (username, display_name, password_hash, salt, points, gems, selected_avatar, created_at)
           VALUES (?, ?, ?, ?, 0, 0, '🧭', ?)`
        )
        .run(username.toLowerCase(), displayName || username, passwordHash, salt, now);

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
      const body = await parseJsonBody(req);
      const username = String(body.username || "").trim();
      const password = String(body.password || "");

      const userRow = db.prepare("SELECT * FROM users WHERE username = ?").get(username);
      if (!userRow || hashPassword(password, userRow.salt) !== userRow.password_hash) {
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
          `SELECT quiz_type, total, correct, wrong, timeout, percent, avg_sec, details_json, created_at
           FROM quiz_attempts
           WHERE user_id = ?
           ORDER BY id ASC`
        )
        .all(user.id);

      let totalQuestions = 0;
      let totalCorrect = 0;
      const missCounts = new Map();

      const recentTrend = rows.slice(-10).map((r, idx) => ({
        index: idx + 1,
        percent: r.percent,
        avgSec: Number(r.avg_sec || 0),
        date: r.created_at,
      }));

      for (const r of rows) {
        totalQuestions += r.total;
        totalCorrect += r.correct;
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
      });
    }

    // POST /api/attempts
    if (req.method === "POST" && pathname === "/api/attempts") {
      const user = getAuthUser(req);
      if (!user) return sendJson(res, 401, { error: "UNAUTHORIZED" });

      const body = await parseJsonBody(req);
      const quizType = String(body.quizType || "multiplication");
      const modeLabel = String(body.modeLabel || "");
      const total = Number(body.total || 0);
      const correct = Number(body.correct || 0);
      const wrong = Number(body.wrong || 0);
      const timeout = Number(body.timeout || 0);
      const percent = Number(body.percent || 0);
      const avgSec = String(body.avgSec || "0.0");
      let pointsEarned = Math.max(0, Math.round(Number(body.pointsEarned || 0)));
      let gemsEarned = Math.max(0, Math.round(Number(body.gemsEarned || 0)));
      const details = Array.isArray(body.details) ? body.details.slice(0, 150) : [];
      const now = new Date().toISOString();
      const today = getTodayStr();
      const yesterday = getYesterdayStr();

      // Daily Streak & Quest
      let nextStreak = user.streak_days || 0;
      if (user.last_active_date !== today) {
        nextStreak = user.last_active_date === yesterday ? nextStreak + 1 : 1;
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
      if (rankedUp) {
        gemsEarned += 2;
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

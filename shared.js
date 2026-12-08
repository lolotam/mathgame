window.QuizPlatform = (() => {
  const ARABIC_DIGITS = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];
  const AUTH_TOKEN_KEY = "quiz_auth_token_v1";
  const AUTH_USER_KEY = "quiz_auth_user_v1";
  const SOUND_MUTED_KEY = "quiz_sound_muted_v1";

  const RANKS = [
    { id: 1, minPoints: 0, avatar: "🧭", ar: "مستكشف الأرقام", en: "Number Explorer", color: "#38bdf8" },
    { id: 2, minPoints: 100, avatar: "⭐", ar: "نجم الحساب الصغير", en: "Little Math Star", color: "#facc15" },
    { id: 3, minPoints: 250, avatar: "⚡", ar: "بطل السرعة", en: "Speed Hero", color: "#fb923c" },
    { id: 4, minPoints: 450, avatar: "💎", ar: "صائد الجواهر", en: "Gem Hunter", color: "#22d3ee" },
    { id: 5, minPoints: 700, avatar: "🛡️", ar: "فارس جدول الضرب", en: "Table Knight", color: "#4ade80" },
    { id: 6, minPoints: 1000, avatar: "🧙‍♂️", ar: "ساحر الأعداد", en: "Number Wizard", color: "#c084fc" },
    { id: 7, minPoints: 1400, avatar: "🐯", ar: "نمر الرياضيات", en: "Math Tiger", color: "#f97316" },
    { id: 8, minPoints: 1900, avatar: "🚀", ar: "رائد فضاء الذكاء", en: "Space Genius", color: "#60a5fa" },
    { id: 9, minPoints: 2500, avatar: "🐉", ar: "تنين الحساب الأسطوري", en: "Math Dragon", color: "#f43f5e" },
    { id: 10, minPoints: 3200, avatar: "👑", ar: "العبقري الذهبي", en: "Golden Genius", color: "#fbbf24" },
  ];

  const BADGES = [
    { id: "first_quiz", icon: "🎯", ar: "بداية موفقة", en: "First Step", descAr: "أكملت أول اختبار بنجاح", descEn: "Completed your first quiz" },
    { id: "perfect_score", icon: "💯", ar: "العلامة الكاملة", en: "Perfect 100%", descAr: "حققت ١٠٠٪ في اختبار", descEn: "Achieved 100% in a quiz" },
    { id: "speed_lightning", icon: "⚡", ar: "برق السرعة", en: "Lightning Fast", descAr: "٨٠٪+ في توقيت ١ أو ٢ ثانية", descEn: "80%+ in 1s or 2s timer mode" },
    { id: "mul_challenger", icon: "✖️", ar: "بطل الضرب والقسمة", en: "Multiply Master", descAr: "أنهيت تحدي جدول الضرب", descEn: "Completed Multiplication quiz" },
    { id: "add_challenger", icon: "➕", ar: "بطل الجمع والطرح", en: "Add & Sub Master", descAr: "أنهيت تحدي الجمع والطرح", descEn: "Completed Addition quiz" },
    { id: "streak_5", icon: "🔥", ar: "مشتعل الحماس", en: "On Fire", descAr: "أكملت ٥ اختبارات", descEn: "Completed 5 quizzes" },
    { id: "legend_10", icon: "🏆", ar: "أسطورة التحديات", en: "Quiz Legend", descAr: "أكملت ١٠ اختبارات", descEn: "Completed 10 quizzes" },
  ];

  const SHOP_ITEMS = [
    { id: "freeze_time", type: "powerup", icon: "❄️", cost: 5, ar: "تجميد الوقت (+٥ ثواني)", en: "Freeze Time (+5s)", descAr: "أضف ٥ ثوانٍ إضافية للسؤال الحالي", descEn: "Add +5s to current question" },
    { id: "second_chance", type: "powerup", icon: "🛡️", cost: 6, ar: "فرصة ثانية", en: "Second Chance", descAr: "تحميك من خطأ واحد وتعيد المحاولة", descEn: "Protects from 1 wrong answer" },
    { id: "avatar_unicorn", type: "avatar", icon: "🦄", avatar: "🦄", cost: 15, ar: "اليونيكورن السحري", en: "Magic Unicorn", descAr: "أفاتار نادر للمتفوقين", descEn: "Rare avatar" },
    { id: "avatar_lion", type: "avatar", icon: "🦁", avatar: "🦁", cost: 20, ar: "الأسد الذهبي", en: "Golden Lion", descAr: "أفاتار نادر للشجعان", descEn: "Rare avatar" },
    { id: "avatar_robot", type: "avatar", icon: "🤖", avatar: "🤖", cost: 25, ar: "الروبوت العبقري", en: "Genius Robot", descAr: "أفاتار نادر لعباقرة الحساب", descEn: "Rare avatar" },
    { id: "avatar_ninja", type: "avatar", icon: "🥷", avatar: "🥷", cost: 30, ar: "نينجا الأرقام", en: "Number Ninja", descAr: "أفاتار نادر للسرعة الفائقة", descEn: "Rare avatar" },
  ];

  // Web Audio Synthesizer (zero external audio files, works offline)
  let audioCtx = null;
  function getAudioCtx() {
    if (!audioCtx && (window.AudioContext || window.webkitAudioContext)) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function isMuted() {
    return localStorage.getItem(SOUND_MUTED_KEY) === "1";
  }

  function toggleMute() {
    const next = !isMuted();
    localStorage.setItem(SOUND_MUTED_KEY, next ? "1" : "0");
    return next;
  }

  function playTone(freq, duration, type = "sine", delay = 0, gainVal = 0.16) {
    if (isMuted()) return;
    const ctx = getAudioCtx();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(gainVal, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playSparkleBurst(delay = 0) {
    if (isMuted()) return;
    const ctx = getAudioCtx();
    if (!ctx) return;
    const dur = 0.35;
    const bufSize = Math.floor(ctx.sampleRate * dur);
    const buffer = ctx.createBuffer(1, bufSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufSize; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufSize * 0.35));
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 3200;
    filter.Q.value = 1.4;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.09, ctx.currentTime + delay);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + dur);
    src.connect(filter);
    filter.connect(g);
    g.connect(ctx.destination);
    src.start(ctx.currentTime + delay);
  }

  const sound = {
    isMuted,
    toggleMute,
    playClick() {
      playTone(420, 0.045, "sine", 0, 0.08);
    },
    playCorrect() {
      playTone(587.33, 0.11, "triangle", 0, 0.16);
      playTone(880, 0.18, "triangle", 0.06, 0.16);
      playTone(1174.66, 0.2, "sine", 0.1, 0.08);
    },
    playCombo(streak = 1) {
      const scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51];
      const idx = Math.min(scale.length - 1, Math.max(0, Number(streak) - 1));
      const base = scale[idx];
      playTone(base, 0.12, "triangle", 0, 0.16);
      playTone(base * 1.25, 0.18, "triangle", 0.05, 0.15);
      if (streak >= 3) playTone(base * 2, 0.22, "sine", 0.08, 0.09);
    },
    playCountdownStep(step = 1) {
      const freq = step >= 3 ? 987.77 : step === 2 ? 739.99 : 554.37;
      playTone(freq, 0.16, "triangle", 0, 0.17);
      playTone(freq * 0.5, 0.16, "sine", 0, 0.1);
    },
    playVictoryFanfare() {
      // Rich triumphant celebration fanfare: C5 - E5 - G5 - C6 + warm harmonic chord + sparkle
      const melody = [
        [523.25, 0.12, 0],
        [659.25, 0.12, 0.1],
        [783.99, 0.14, 0.2],
        [1046.5, 0.55, 0.31],
      ];
      melody.forEach(([f, d, dl]) => {
        playTone(f, d, "triangle", dl, 0.18);
        playTone(f * 0.5, d, "sine", dl, 0.11);
      });
      playTone(1318.51, 0.5, "sine", 0.35, 0.1);
      playTone(1567.98, 0.55, "sine", 0.4, 0.09);
      playSparkleBurst(0.28);
    },
    playGameOver() {
      playTone(392.0, 0.16, "triangle", 0, 0.14);
      playTone(349.23, 0.18, "triangle", 0.14, 0.13);
      playTone(293.66, 0.35, "sine", 0.28, 0.13);
    },
    playStars(stars = 3) {
      const notes = [659.25, 783.99, 1046.5];
      for (let i = 0; i < Math.min(3, Math.max(0, stars)); i++) {
        playTone(notes[i], 0.22, "triangle", i * 0.14, 0.17);
        playTone(notes[i] * 1.5, 0.2, "sine", i * 0.14 + 0.03, 0.08);
      }
      if (stars >= 2) {
        setTimeout(() => sound.playVictoryFanfare(), 380);
      } else {
        setTimeout(() => sound.playGameOver(), 200);
      }
    },
    playWrong() {
      playTone(210, 0.16, "sawtooth", 0, 0.1);
      playTone(155, 0.24, "sawtooth", 0.1, 0.1);
    },
    playPowerUp() {
      playTone(523.25, 0.1, "triangle", 0, 0.16);
      playTone(659.25, 0.1, "triangle", 0.06, 0.16);
      playTone(1046.5, 0.22, "triangle", 0.12, 0.17);
      playSparkleBurst(0.1);
    },
    playRankUp() {
      sound.playVictoryFanfare();
    },
  };

  function formatDigits(value, lang = "ar") {
    if (lang === "ar") {
      return String(value).replace(/\d/g, (d) => ARABIC_DIGITS[Number(d)]);
    }
    return String(value);
  }

  function getAuthToken() {
    return localStorage.getItem(AUTH_TOKEN_KEY) || "";
  }

  function getCachedUser() {
    try {
      const raw = localStorage.getItem(AUTH_USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function setSession(token, user) {
    if (token) localStorage.setItem(AUTH_TOKEN_KEY, token);
    if (user) localStorage.setItem(AUTH_USER_KEY, JSON.stringify(user));
  }

  function clearSession() {
    localStorage.removeItem(AUTH_TOKEN_KEY);
    localStorage.removeItem(AUTH_USER_KEY);
  }

  const APP_VERSION = "1.0.1";
  const PRODUCTION_API_URL = "https://mathgame.walidmohamed.com";
  const SERVER_URL_KEY = "quiz_server_url_v1";
  const OFFLINE_DB_KEY = "quiz_offline_db_v1";

  function isCapacitorApp() {
    return Boolean(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform()) ||
      location.protocol === "capacitor:";
  }

  function getServerUrl() {
    return (localStorage.getItem(SERVER_URL_KEY) || "").replace(/\/+$/, "");
  }

  function setServerUrl(url) {
    const clean = String(url || "").trim().replace(/\/+$/, "");
    if (clean) localStorage.setItem(SERVER_URL_KEY, clean);
    else localStorage.removeItem(SERVER_URL_KEY);
  }

  function getApiBase() {
    const custom = getServerUrl();
    if (custom) return custom;
    // Mobile APK (Capacitor) connects directly to the live production server database
    if (isCapacitorApp()) return PRODUCTION_API_URL;
    if (location.protocol === "file:") return "http://localhost:3000";
    if ((location.hostname === "localhost" || location.hostname === "127.0.0.1") && location.port !== "3000") {
      return "http://localhost:3000";
    }
    return "";
  }

  function loadOfflineDb() {
    try {
      const raw = localStorage.getItem(OFFLINE_DB_KEY);
      if (raw) return JSON.parse(raw);
    } catch {}
    return { users: [], attempts: [], badges: [], sessions: {} };
  }

  function saveOfflineDb(db) {
    localStorage.setItem(OFFLINE_DB_KEY, JSON.stringify(db));
  }

  function buildOfflineUser(u) {
    let current = RANKS[0];
    let next = null;
    for (let i = 0; i < RANKS.length; i++) {
      if (u.points >= RANKS[i].minPoints) {
        current = RANKS[i];
        next = RANKS[i + 1] || null;
      }
    }
    const inv = u.inventory || {};
    const unlockedAvatars = RANKS.filter((r) => u.points >= r.minPoints).map((r) => r.avatar);
    for (const item of SHOP_ITEMS) {
      if (item.type === "avatar" && (inv[item.id] || 0) > 0 && !unlockedAvatars.includes(item.avatar)) {
        unlockedAvatars.push(item.avatar);
      }
    }
    const today = new Date().toISOString().slice(0, 10);
    return {
      id: u.id,
      username: u.username,
      displayName: u.displayName,
      points: u.points,
      gems: u.gems,
      selectedAvatar: u.selectedAvatar || "🧭",
      rank: current,
      nextRank: next,
      unlockedAvatars,
      inventory: inv,
      streakDays: u.streakDays || 0,
      dailyQuest: {
        progress: u.dailyDate === today ? u.dailyQuestionsToday || 0 : 0,
        target: 20,
        claimed: u.dailyDate === today ? Boolean(u.dailyQuestClaimed) : false,
      },
    };
  }

  function throwApiErr(status, data) {
    const err = new Error(data.error || "API_ERROR");
    err.status = status;
    err.data = data;
    throw err;
  }

  function localOfflineApi(pathname, options = {}) {
    const db = loadOfflineDb();
    const method = (options.method || "GET").toUpperCase();
    const body = options.body ? JSON.parse(options.body) : {};
    const token = getAuthToken();
    const userId = db.sessions[token];
    const currentUser = userId ? db.users.find((u) => u.id === userId) : null;

    if (method === "POST" && pathname === "/api/register") {
      const username = String(body.username || "").trim();
      const displayName = String(body.displayName || username).trim().slice(0, 32);
      const password = String(body.password || "");
      if (!/^[a-zA-Z][a-zA-Z0-9_]{2,19}$/.test(username)) {
        throwApiErr(400, {
          error: "INVALID_USERNAME",
          messageAr: "اسم المستخدم يجب أن يكون حروفاً إنجليزية وأرقاماً فقط (٣ إلى ٢٠ حرفاً) ويبدأ بحرف إنجليزي.",
          messageEn: "Username must be 3-20 English letters/numbers starting with a letter.",
        });
      }
      if (password.length < 4) {
        throwApiErr(400, {
          error: "INVALID_PASSWORD",
          messageAr: "كلمة المرور يجب أن تكون ٤ أحرف على الأقل.",
          messageEn: "Password must be at least 4 characters.",
        });
      }
      if (db.users.some((u) => u.username.toLowerCase() === username.toLowerCase())) {
        throwApiErr(409, {
          error: "USERNAME_EXISTS",
          messageAr: "اسم المستخدم مسجل بالفعل.",
          messageEn: "Username already exists.",
        });
      }
      const newUser = {
        id: Date.now(),
        username: username.toLowerCase(),
        displayName: displayName || username,
        password,
        points: 0,
        gems: 0,
        selectedAvatar: "🧭",
        inventory: {},
        streakDays: 0,
        lastActiveDate: "",
        dailyQuestionsToday: 0,
        dailyDate: "",
        dailyQuestClaimed: false,
      };
      db.users.push(newUser);
      const newToken = "off_" + Math.random().toString(36).slice(2) + Date.now();
      db.sessions[newToken] = newUser.id;
      saveOfflineDb(db);
      return { token: newToken, user: buildOfflineUser(newUser) };
    }

    if (method === "POST" && pathname === "/api/login") {
      const username = String(body.username || "").trim().toLowerCase();
      const password = String(body.password || "");
      const u = db.users.find((x) => x.username.toLowerCase() === username && x.password === password);
      if (!u) {
        throwApiErr(401, {
          error: "INVALID_CREDENTIALS",
          messageAr: "اسم المستخدم أو كلمة المرور غير صحيحة.",
          messageEn: "Invalid username or password.",
        });
      }
      const newToken = "off_" + Math.random().toString(36).slice(2) + Date.now();
      db.sessions[newToken] = u.id;
      saveOfflineDb(db);
      return { token: newToken, user: buildOfflineUser(u) };
    }

    if (method === "POST" && pathname === "/api/logout") {
      if (token) delete db.sessions[token];
      saveOfflineDb(db);
      return { ok: true };
    }

    if (method === "GET" && pathname === "/api/leaderboard") {
      const sorted = db.users.slice().sort((a, b) => b.points - a.points || b.gems - a.gems);
      return {
        leaderboard: sorted.map((u, idx) => {
          const pub = buildOfflineUser(u);
          return {
            position: idx + 1,
            username: pub.username,
            displayName: pub.displayName,
            points: pub.points,
            gems: pub.gems,
            streakDays: pub.streakDays,
            selectedAvatar: pub.selectedAvatar,
            rank: pub.rank,
          };
        }),
      };
    }

    if (!currentUser) throwApiErr(401, { error: "UNAUTHORIZED" });

    if (method === "GET" && pathname === "/api/me") {
      return {
        user: buildOfflineUser(currentUser),
        attempts: db.attempts.filter((a) => a.userId === currentUser.id),
        badges: db.badges.filter((b) => b.userId === currentUser.id),
      };
    }

    if (method === "POST" && pathname === "/api/me/avatar") {
      const pub = buildOfflineUser(currentUser);
      if (!pub.unlockedAvatars.includes(body.avatar)) throwApiErr(403, { error: "AVATAR_LOCKED" });
      currentUser.selectedAvatar = body.avatar;
      saveOfflineDb(db);
      return { user: buildOfflineUser(currentUser) };
    }

    if (method === "POST" && pathname === "/api/shop/buy") {
      const item = SHOP_ITEMS.find((i) => i.id === body.itemId);
      if (!item) throwApiErr(400, { error: "INVALID_ITEM" });
      if (currentUser.gems < item.cost) throwApiErr(400, { error: "NOT_ENOUGH_GEMS" });
      currentUser.gems -= item.cost;
      currentUser.inventory = currentUser.inventory || {};
      currentUser.inventory[item.id] = (currentUser.inventory[item.id] || 0) + 1;
      if (item.type === "avatar") currentUser.selectedAvatar = item.avatar;
      saveOfflineDb(db);
      return { user: buildOfflineUser(currentUser) };
    }

    if (method === "POST" && pathname === "/api/shop/use") {
      const inv = currentUser.inventory || {};
      if (!inv[body.itemId] || inv[body.itemId] <= 0) throwApiErr(400, { error: "NONE_LEFT" });
      inv[body.itemId]--;
      saveOfflineDb(db);
      return { user: buildOfflineUser(currentUser) };
    }

    if (method === "GET" && pathname === "/api/insights") {
      const rows = db.attempts.filter((a) => a.userId === currentUser.id).slice().reverse();
      let totalQuestions = 0;
      let totalCorrect = 0;
      const missCounts = new Map();
      const recentTrend = rows.slice(-10).map((r, i) => ({ index: i + 1, percent: r.percent, avgSec: Number(r.avgSec || 0) }));
      for (const r of rows) {
        totalQuestions += r.total;
        totalCorrect += r.correct;
        for (const d of r.details || []) {
          if (d.status !== "correct" && d.eq) {
            const expr = String(d.eq).split("=")[0].trim();
            missCounts.set(expr, (missCounts.get(expr) || 0) + 1);
          }
        }
      }
      return {
        totalSessions: rows.length,
        totalQuestions,
        totalCorrect,
        overallAccuracy: totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 100) : 0,
        recentTrend,
        topMissed: Array.from(missCounts.entries()).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([expr, count]) => ({ expr, count })),
      };
    }

    if (method === "POST" && pathname === "/api/attempts") {
      const today = new Date().toISOString().slice(0, 10);
      const yest = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
      if (currentUser.lastActiveDate !== today) {
        currentUser.streakDays = currentUser.lastActiveDate === yest ? (currentUser.streakDays || 0) + 1 : 1;
        currentUser.lastActiveDate = today;
      }
      if (currentUser.dailyDate !== today) {
        currentUser.dailyDate = today;
        currentUser.dailyQuestionsToday = 0;
        currentUser.dailyQuestClaimed = false;
      }
      currentUser.dailyQuestionsToday += Number(body.correct || 0);
      let pts = Math.max(0, Math.round(Number(body.pointsEarned || 0)));
      let gms = Math.max(0, Math.round(Number(body.gemsEarned || 0)));
      let dailyQuestCompleted = false;
      if (!currentUser.dailyQuestClaimed && currentUser.dailyQuestionsToday >= 20) {
        currentUser.dailyQuestClaimed = true;
        dailyQuestCompleted = true;
        pts += 50;
        gms += 5;
      }
      const prevRank = buildOfflineUser(currentUser).rank;
      currentUser.points += pts;
      const nextRankObj = buildOfflineUser(currentUser).rank;
      const rankedUp = nextRankObj.id > prevRank.id;
      if (rankedUp) {
        gms += 2;
        currentUser.selectedAvatar = nextRankObj.avatar;
      }
      currentUser.gems += gms;

      db.attempts.unshift({
        id: Date.now(),
        userId: currentUser.id,
        quizType: body.quizType || "multiplication",
        modeLabel: body.modeLabel || "",
        total: Number(body.total || 0),
        correct: Number(body.correct || 0),
        wrong: Number(body.wrong || 0),
        timeout: Number(body.timeout || 0),
        percent: Number(body.percent || 0),
        avgSec: String(body.avgSec || "0.0"),
        pointsEarned: pts,
        gemsEarned: gms,
        details: body.details || [],
        createdAt: new Date().toISOString(),
      });

      const userAttCount = db.attempts.filter((a) => a.userId === currentUser.id).length;
      const cand = ["first_quiz"];
      if (body.percent === 100 && body.total > 0) cand.push("perfect_score");
      if (Number(body.secondsPerQuestion || 99) <= 2 && body.percent >= 80) cand.push("speed_lightning");
      if (body.quizType === "multiplication") cand.push("mul_challenger");
      if (body.quizType === "addition") cand.push("add_challenger");
      if (userAttCount >= 5) cand.push("streak_5");
      if (userAttCount >= 10) cand.push("legend_10");
      for (const bId of cand) {
        if (!db.badges.some((b) => b.userId === currentUser.id && b.badgeId === bId)) {
          db.badges.push({ userId: currentUser.id, badgeId: bId, unlockedAt: new Date().toISOString() });
        }
      }
      saveOfflineDb(db);
      return {
        pointsEarned: pts,
        gemsEarned: gms,
        rankedUp,
        newRank: rankedUp ? nextRankObj : null,
        dailyQuestCompleted,
        user: buildOfflineUser(currentUser),
      };
    }

    if (method === "DELETE" && pathname.startsWith("/api/attempts/")) {
      const id = Number(pathname.split("/").pop());
      const idx = db.attempts.findIndex((a) => a.id === id && a.userId === currentUser.id);
      if (idx >= 0) {
        const [removed] = db.attempts.splice(idx, 1);
        currentUser.points = Math.max(0, currentUser.points - removed.pointsEarned);
        currentUser.gems = Math.max(0, currentUser.gems - removed.gemsEarned);
        saveOfflineDb(db);
      }
      return { ok: true, user: buildOfflineUser(currentUser) };
    }

    throwApiErr(404, { error: "NOT_FOUND" });
  }

  async function api(pathname, options = {}) {
    const base = getApiBase();
    const token = getAuthToken();
    const headers = {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    };
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const res = await fetch(`${base}${pathname}`, { ...options, headers });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const err = new Error(data.error || "API_ERROR");
      err.status = res.status;
      err.data = data;
      throw err;
    }
    return data;
  }

  function registerPWA() {
    if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
  }

  function isFullscreen() {
    if (window.ElectronApp && window.ElectronApp.isElectron) {
      return document.body.classList.contains("is-fullscreen");
    }
    return Boolean(document.fullscreenElement || document.webkitFullscreenElement);
  }

  async function toggleFullscreen() {
    if (window.ElectronApp && window.ElectronApp.isElectron) {
      await window.ElectronApp.toggleFullscreen();
      return;
    }
    try {
      if (!isFullscreen()) {
        const el = document.documentElement;
        if (el.requestFullscreen) await el.requestFullscreen();
        else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
      } else {
        if (document.exitFullscreen) await document.exitFullscreen();
        else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
      }
    } catch {}
  }

  function bindFullscreenButton(btnId = "fullscreen-toggle-btn") {
    const btn = document.getElementById(btnId);
    if (!btn) return;
    const sync = (forcedActive = null) => {
      const active =
        typeof forcedActive === "boolean"
          ? forcedActive
          : Boolean(document.fullscreenElement || document.webkitFullscreenElement);
      document.body.classList.toggle("is-fullscreen", active);
      btn.textContent = active ? "🗗" : "⛶";
      btn.classList.toggle("active", active);
    };
    btn.addEventListener("click", toggleFullscreen);
    if (window.ElectronApp && window.ElectronApp.isElectron) {
      window.ElectronApp.getWindowState().then((st) => sync(Boolean(st && st.isFullscreen)));
      window.ElectronApp.onWindowStateChange((st) => sync(Boolean(st && st.isFullscreen)));
    } else {
      document.addEventListener("fullscreenchange", () => sync());
      document.addEventListener("webkitfullscreenchange", () => sync());
      sync();
    }
  }

  function initDesktopTopBar() {
    if (!window.ElectronApp || !window.ElectronApp.isElectron) return;
    if (document.getElementById("electron-titlebar")) return;

    const TOPBAR_HIDDEN_KEY = "electron_topbar_hidden_v1";
    const isAr = (localStorage.getItem("mul_quiz_lang_v1") || "ar") === "ar";

    const bar = document.createElement("div");
    bar.id = "electron-titlebar";
    bar.className = "electron-titlebar";
    bar.innerHTML = `
      <div class="etb-brand">
        <span>🏆</span>
        <span>Mathgame</span>
      </div>
      <div class="etb-controls">
        <button type="button" id="etb-hide" class="etb-btn" title="${isAr ? "إخفاء الشريط العلوي" : "Hide Top Bar"}">▲</button>
        <button type="button" id="etb-full" class="etb-btn" title="${isAr ? "ملء الشاشة (F11)" : "Fullscreen (F11)"}">⛶</button>
        <button type="button" id="etb-min" class="etb-btn" title="${isAr ? "تصغير" : "Minimize"}">—</button>
        <button type="button" id="etb-max" class="etb-btn" title="${isAr ? "تكبير / استعادة" : "Maximize / Restore"}">☐</button>
        <button type="button" id="etb-close" class="etb-btn etb-close" title="${isAr ? "إغلاق" : "Close"}">✕</button>
      </div>
    `;

    const handle = document.createElement("button");
    handle.id = "electron-topbar-handle";
    handle.type = "button";
    handle.className = "electron-topbar-handle hidden";
    handle.textContent = isAr ? "▼ إظهار الشريط" : "▼ Show Bar";

    document.body.prepend(handle);
    document.body.prepend(bar);

    function setTopBarHidden(hidden) {
      bar.classList.toggle("hidden", hidden);
      handle.classList.toggle("hidden", !hidden);
      document.body.classList.toggle("has-etb", !hidden);
      localStorage.setItem(TOPBAR_HIDDEN_KEY, hidden ? "1" : "0");
    }

    setTopBarHidden(localStorage.getItem(TOPBAR_HIDDEN_KEY) === "1");

    document.getElementById("etb-hide").addEventListener("click", () => setTopBarHidden(true));
    handle.addEventListener("click", () => setTopBarHidden(false));
    document.getElementById("etb-min").addEventListener("click", () => window.ElectronApp.minimize());
    document.getElementById("etb-max").addEventListener("click", () => window.ElectronApp.toggleMaximize());
    document.getElementById("etb-full").addEventListener("click", () => window.ElectronApp.toggleFullscreen());
    document.getElementById("etb-close").addEventListener("click", () => window.ElectronApp.close());

    // Keyboard shortcut Alt+T to toggle top bar anytime
    document.addEventListener("keydown", (e) => {
      if (e.altKey && (e.key === "t" || e.key === "T")) {
        e.preventDefault();
        setTopBarHidden(!bar.classList.contains("hidden"));
      }
    });

    const updateMaxBtn = (st) => {
      if (!st) return;
      document.body.classList.toggle("is-fullscreen", Boolean(st.isFullscreen));
      const maxBtn = document.getElementById("etb-max");
      const fullBtn = document.getElementById("etb-full");
      if (maxBtn) maxBtn.textContent = st.isMaximized ? "❐" : "☐";
      if (fullBtn) fullBtn.textContent = st.isFullscreen ? "🗗" : "⛶";
    };

    window.ElectronApp.getWindowState().then(updateMaxBtn);
    window.ElectronApp.onWindowStateChange(updateMaxBtn);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initDesktopTopBar);
  } else {
    initDesktopTopBar();
  }

  function getStage3DSvg(idx, color) {
    const uid = `st3d-${idx}`;
    const icons = [
      // 1: Compass
      `<defs><radialGradient id="${uid}" cx="35%" cy="30%" r="70%"><stop offset="0%" stop-color="#e0f2fe"/><stop offset="65%" stop-color="#38bdf8"/><stop offset="100%" stop-color="#0369a1"/></radialGradient></defs><circle cx="32" cy="32" r="24" fill="url(#${uid})" stroke="#fff" stroke-width="2.5"/><polygon points="32,14 39,32 32,30 25,32" fill="#ef4444"/><polygon points="32,50 39,32 32,34 25,32" fill="#f8fafc"/><circle cx="32" cy="32" r="4" fill="#fde047"/>`,
      // 2: Gold Star
      `<defs><linearGradient id="${uid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef08a"/><stop offset="55%" stop-color="#facc15"/><stop offset="100%" stop-color="#ca8a04"/></linearGradient></defs><polygon points="32,6 39,23 58,24 43,36 48,55 32,45 16,55 21,36 6,24 25,23" fill="url(#${uid})" stroke="#fff" stroke-width="2.2" stroke-linejoin="round"/><polygon points="32,12 36,24 49,25 39,33 42,46 32,39" fill="#ffffff" opacity="0.28"/>`,
      // 3: Lightning Bolt
      `<defs><linearGradient id="${uid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fef08a"/><stop offset="55%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#ea580c"/></linearGradient></defs><polygon points="36,6 14,35 29,35 23,58 50,27 34,27" fill="url(#${uid})" stroke="#fff" stroke-width="2.4" stroke-linejoin="round"/>`,
      // 4: 3D Gem Diamond
      `<defs><linearGradient id="${uid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#a5f3fc"/><stop offset="50%" stop-color="#22d3ee"/><stop offset="100%" stop-color="#0284c7"/></linearGradient></defs><polygon points="18,16 46,16 56,28 32,54 8,28" fill="url(#${uid})" stroke="#fff" stroke-width="2.2" stroke-linejoin="round"/><polygon points="18,16 46,16 32,28" fill="#ffffff" opacity="0.45"/><polygon points="8,28 32,28 32,54" fill="#0369a1" opacity="0.35"/>`,
      // 5: Knight Shield
      `<defs><linearGradient id="${uid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#6ee7b7"/><stop offset="60%" stop-color="#10b981"/><stop offset="100%" stop-color="#047857"/></linearGradient></defs><path d="M32 8 L52 15 V31 C52 44 43 52 32 57 C21 52 12 44 12 31 V15 Z" fill="url(#${uid})" stroke="#fff" stroke-width="2.4"/><path d="M32 13 V51 M17 28 H47" stroke="#fef08a" stroke-width="4" stroke-linecap="round"/>`,
      // 6: Wizard Hat
      `<defs><linearGradient id="${uid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#e9d5ff"/><stop offset="50%" stop-color="#a855f7"/><stop offset="100%" stop-color="#581c87"/></linearGradient></defs><path d="M32 8 L48 44 H16 Z" fill="url(#${uid})" stroke="#fff" stroke-width="2.2" stroke-linejoin="round"/><ellipse cx="32" cy="46" rx="24" ry="7" fill="#7e22ce" stroke="#fde047" stroke-width="2.5"/><polygon points="32,22 34,27 39,27 35,30 36,35 32,32 28,35 29,30 25,27 30,27" fill="#fde047"/>`,
      // 7: Tiger Emblem
      `<defs><radialGradient id="${uid}" cx="40%" cy="35%" r="65%"><stop offset="0%" stop-color="#fed7aa"/><stop offset="60%" stop-color="#fb923c"/><stop offset="100%" stop-color="#c2410c"/></radialGradient></defs><circle cx="32" cy="34" r="21" fill="url(#${uid})" stroke="#fff" stroke-width="2.2"/><circle cx="17" cy="18" r="6" fill="#fb923c" stroke="#fff" stroke-width="2"/><circle cx="47" cy="18" r="6" fill="#fb923c" stroke="#fff" stroke-width="2"/><circle cx="25" cy="31" r="3" fill="#0f172a"/><circle cx="39" cy="31" r="3" fill="#0f172a"/><polygon points="28,39 36,39 32,44" fill="#0f172a"/>`,
      // 8: Rocket Ship
      `<defs><linearGradient id="${uid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fda4af"/><stop offset="55%" stop-color="#f43f5e"/><stop offset="100%" stop-color="#9f1239"/></linearGradient></defs><path d="M32 6 C42 16 44 30 40 42 H24 C20 30 22 16 32 6 Z" fill="url(#${uid})" stroke="#fff" stroke-width="2.2"/><circle cx="32" cy="24" r="5" fill="#bae6fd" stroke="#fff" stroke-width="2"/><polygon points="24,36 14,46 24,42" fill="#facc15"/><polygon points="40,36 50,46 40,42" fill="#facc15"/><polygon points="28,43 36,43 32,56" fill="#fb923c"/>`,
      // 9: Dragon / Flame Orb
      `<defs><radialGradient id="${uid}" cx="35%" cy="30%" r="70%"><stop offset="0%" stop-color="#fef08a"/><stop offset="50%" stop-color="#f97316"/><stop offset="100%" stop-color="#991b1b"/></radialGradient></defs><circle cx="32" cy="32" r="23" fill="url(#${uid})" stroke="#fde047" stroke-width="2.5"/><path d="M32 13 C42 23 43 35 32 49 C21 35 22 23 32 13 Z" fill="#fef08a" opacity="0.9"/><path d="M32 23 C37 29 37 36 32 43 C27 36 27 29 32 23 Z" fill="#ef4444"/>`,
      // 10: Golden Crown
      `<defs><linearGradient id="${uid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fef9c3"/><stop offset="50%" stop-color="#facc15"/><stop offset="100%" stop-color="#b45309"/></linearGradient></defs><path d="M10 44 L14 18 L25 30 L32 14 L39 30 L50 18 L54 44 Z" fill="url(#${uid})" stroke="#fff" stroke-width="2.2" stroke-linejoin="round"/><rect x="10" y="44" width="44" height="8" rx="3" fill="#ca8a04" stroke="#fff" stroke-width="1.8"/><circle cx="32" cy="14" r="3.5" fill="#38bdf8"/><circle cx="14" cy="18" r="3" fill="#f43f5e"/><circle cx="50" cy="18" r="3" fill="#10b981"/>`,
    ];
    return `<svg class="node-3d-svg" viewBox="0 0 64 64" width="38" height="38" aria-hidden="true">${icons[idx % icons.length]}</svg>`;
  }

  function renderVillageMap(containerId, user, lang = "ar") {
    const container = document.getElementById(containerId);
    if (!container) return;

    const isAr = lang === "ar";
    const points = user ? Number(user.points || 0) : 0;
    const avatar = user ? user.selectedAvatar || "🧭" : "🧭";
    const playerName = user ? user.displayName : isAr ? "زائر" : "Guest";

    // 10 scenic waypoints across 1200x440 village landscape
    const baseWaypoints = [
      { x: 90, y: 335 },
      { x: 205, y: 215 },
      { x: 320, y: 325 },
      { x: 445, y: 195 },
      { x: 575, y: 315 },
      { x: 695, y: 185 },
      { x: 820, y: 305 },
      { x: 935, y: 175 },
      { x: 1045, y: 290 },
      { x: 1120, y: 140 },
    ];

    // Flip horizontally in RTL so journey starts on the right side of the Arabic screen
    const waypoints = baseWaypoints.map((pt) => ({
      x: isAr ? 1200 - pt.x : pt.x,
      y: pt.y,
    }));

    // Build smooth cubic Bezier SVG path through all 10 waypoints
    let d = `M ${waypoints[0].x} ${waypoints[0].y}`;
    for (let i = 0; i < waypoints.length - 1; i++) {
      const p0 = waypoints[i];
      const p1 = waypoints[i + 1];
      const midX = (p0.x + p1.x) / 2;
      d += ` C ${midX} ${p0.y}, ${midX} ${p1.y}, ${p1.x} ${p1.y}`;
    }

    // Calculate current rank index & fractional progress between current and next rank
    let rankIdx = 0;
    for (let i = 0; i < RANKS.length; i++) {
      if (points >= RANKS[i].minPoints) rankIdx = i;
    }
    const currRank = RANKS[rankIdx];
    const nextRank = RANKS[rankIdx + 1] || null;
    let segFraction = 0;
    if (nextRank) {
      segFraction = Math.min(
        1,
        Math.max(0, (points - currRank.minPoints) / (nextRank.minPoints - currRank.minPoints))
      );
    }

    const uid = `vm-${Math.random().toString(36).slice(2, 7)}`;

    container.innerHTML = `
      <div class="village-map-header">
        <div class="village-status-pill num-font">
          <span class="village-status-avatar">${avatar}</span>
          <span>
            <b>${playerName}</b> •
            <span style="color:${currRank.color}">${isAr ? currRank.ar : currRank.en}</span>
            (${formatDigits(points, lang)} ${isAr ? "نقطة" : "pts"})
          </span>
        </div>
        ${
          nextRank
            ? `<span class="village-next-hint num-font">${
                isAr
                  ? `التالي: ${nextRank.avatar} ${nextRank.ar} (${formatDigits(nextRank.minPoints, "ar")} نقطة)`
                  : `Next: ${nextRank.avatar} ${nextRank.en} (${nextRank.minPoints} pts)`
              }</span>`
            : `<span class="village-next-hint">${isAr ? "👑 القمة!" : "👑 Max Rank!"}</span>`
        }
      </div>

      <div class="village-scroll-wrap">
        <div class="village-scene">
          <!-- 3D Village Landscape SVG -->
          <svg class="village-svg" viewBox="0 0 1200 440" preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <linearGradient id="${uid}-sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#1e3a8a" stop-opacity="0.55"/>
                <stop offset="55%" stop-color="#0ea5e9" stop-opacity="0.22"/>
                <stop offset="100%" stop-color="#10b981" stop-opacity="0.18"/>
              </linearGradient>
              <linearGradient id="${uid}-hill1" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#15803d" stop-opacity="0.55"/>
                <stop offset="100%" stop-color="#064e3b" stop-opacity="0.85"/>
              </linearGradient>
              <linearGradient id="${uid}-hill2" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#16a34a" stop-opacity="0.45"/>
                <stop offset="100%" stop-color="#065f46" stop-opacity="0.75"/>
              </linearGradient>
              <linearGradient id="${uid}-gold" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stop-color="#38bdf8"/>
                <stop offset="50%" stop-color="#facc15"/>
                <stop offset="100%" stop-color="#fb7185"/>
              </linearGradient>
            </defs>

            <!-- Sky & Sun -->
            <rect width="1200" height="440" fill="url(#${uid}-sky)"/>
            <circle cx="${isAr ? 160 : 1040}" cy="75" r="38" fill="#fde047" opacity="0.85"/>
            <circle cx="${isAr ? 160 : 1040}" cy="75" r="56" fill="#fde047" opacity="0.2"/>

            <!-- Distant Clouds -->
            <g fill="#ffffff" opacity="0.22">
              <ellipse cx="260" cy="68" rx="48" ry="18"/>
              <ellipse cx="290" cy="60" rx="34" ry="16"/>
              <ellipse cx="640" cy="54" rx="58" ry="20"/>
              <ellipse cx="675" cy="48" rx="36" ry="15"/>
              <ellipse cx="920" cy="82" rx="44" ry="16"/>
            </g>

            <!-- Rolling Village Hills -->
            <path d="M0,250 Q220,145 470,220 T920,190 T1200,235 L1200,440 L0,440 Z" fill="url(#${uid}-hill2)"/>
            <path d="M0,310 Q300,220 620,285 T1200,265 L1200,440 L0,440 Z" fill="url(#${uid}-hill1)"/>

            <!-- Winding River -->
            <path d="M355,440 Q380,340 430,275 T490,150" fill="none" stroke="#38bdf8" stroke-width="22" stroke-linecap="round" opacity="0.35"/>

            <!-- Village Scenery Icons (Cottages, Pine Trees, Castle) -->
            <g font-size="34" text-anchor="middle" opacity="0.88">
              <text x="145" y="165">🏡</text>
              <text x="260" y="135">🌲</text>
              <text x="295" y="150">🌳</text>
              <text x="495" y="140">⛺</text>
              <text x="635" y="130">🌲</text>
              <text x="765" y="138">🏡</text>
              <text x="880" y="128">🌴</text>
              <text x="${isAr ? 95 : 1105}" y="105" font-size="44">🏰</text>
              <text x="155" y="395">🌿</text>
              <text x="515" y="405">🪵</text>
              <text x="875" y="395">🪨</text>
            </g>

            <!-- 3D Road Base Shadow -->
            <path d="${d}" fill="none" stroke="rgba(15, 23, 42, 0.55)" stroke-width="34" stroke-linecap="round" transform="translate(0, 8)"/>
            <!-- Road Stone Track -->
            <path d="${d}" fill="none" stroke="#cbd5e1" stroke-width="26" stroke-linecap="round" opacity="0.4"/>
            <path id="${uid}-road" d="${d}" fill="none" stroke="#f59e0b" stroke-width="18" stroke-linecap="round" opacity="0.35"/>
            <!-- Dashed Center Line -->
            <path d="${d}" fill="none" stroke="#ffffff" stroke-width="3" stroke-dasharray="10 12" stroke-linecap="round" opacity="0.55"/>
            <!-- Illuminated Progress Path -->
            <path id="${uid}-prog-road" d="${d}" fill="none" stroke="url(#${uid}-gold)" stroke-width="16" stroke-linecap="round"/>
          </svg>

          <!-- 10 3D Level Nodes -->
          ${RANKS.map((r, idx) => {
            const pt = waypoints[idx];
            const unlocked = points >= r.minPoints;
            const isCurrent = idx === rankIdx;
            const leftPct = (pt.x / 1200) * 100;
            const topPct = (pt.y / 440) * 100;
            return `
              <div
                class="map-node ${unlocked ? "unlocked" : "locked"} ${isCurrent ? "current" : ""}"
                style="left: ${leftPct}%; top: ${topPct}%; --node-color: ${r.color};"
                data-node-idx="${idx}"
                title="${isAr ? r.ar : r.en} — ${formatDigits(r.minPoints, lang)} ${isAr ? "نقطة" : "pts"}"
              >
                <div class="node-pedestal">
                  <span class="node-num num-font">${formatDigits(r.id, lang)}</span>
                  <span class="node-avatar">${getStage3DSvg(idx, r.color)}</span>
                </div>
                <div class="node-label-card">
                  <strong style="color:${unlocked ? r.color : 'var(--text-muted)'}">${isAr ? r.ar : r.en}</strong>
                  <span class="num-font">${formatDigits(r.minPoints, lang)} ${isAr ? "نقطة" : "pts"}</span>
                </div>
              </div>
            `;
          }).join("")}

          <!-- 3D Animated Character standing/moving on the road -->
          <div id="${uid}-hero" class="hero-3d-walker" style="left: ${(waypoints[0].x / 1200) * 100}%; top: ${(waypoints[0].y / 440) * 100}%;">
            <div class="hero-3d-shadow"></div>
            <div class="hero-3d-body">
              <div class="hero-3d-head">${avatar}</div>
              <div class="hero-3d-torso"></div>
            </div>
            <span class="hero-3d-tag num-font">${formatDigits(points, lang)}</span>
          </div>
        </div>
      </div>
    `;

    // Measure SVG path and glide the 3D character along the exact curve!
    requestAnimationFrame(() => {
      const roadEl = document.getElementById(`${uid}-road`);
      const progEl = document.getElementById(`${uid}-prog-road`);
      const heroEl = document.getElementById(`${uid}-hero`);
      if (!roadEl || !progEl || !heroEl) return;

      const totalLen = roadEl.getTotalLength();
      // Approximate exact length along path for each node (evenly spaced segments)
      const segProgress = (rankIdx + segFraction) / (RANKS.length - 1);
      const targetLen = Math.min(totalLen, Math.max(0, totalLen * segProgress));

      progEl.style.strokeDasharray = `${totalLen}`;
      progEl.style.strokeDashoffset = `${totalLen}`;

      // Trigger smooth walk animation on next frame
      requestAnimationFrame(() => {
        progEl.style.transition = "stroke-dashoffset 1.3s cubic-bezier(0.22, 1, 0.36, 1)";
        progEl.style.strokeDashoffset = `${totalLen - targetLen}`;

        const pt = roadEl.getPointAtLength(targetLen);
        heroEl.style.left = `${(pt.x / 1200) * 100}%`;
        heroEl.style.top = `${(pt.y / 440) * 100}%`;
      });

      // Tap any village stage node on mobile/desktop to reveal its points tooltip cleanly
      container.querySelectorAll(".map-node").forEach((node) => {
        node.addEventListener("click", (ev) => {
          ev.stopPropagation();
          const already = node.classList.contains("active-label");
          container.querySelectorAll(".map-node.active-label").forEach((n) => n.classList.remove("active-label"));
          if (!already) node.classList.add("active-label");
        });
      });
      container.addEventListener("click", () => {
        container.querySelectorAll(".map-node.active-label").forEach((n) => n.classList.remove("active-label"));
      });
    });
  }

  function compareVersions(a, b) {
    const pa = String(a || "0").split(".").map((n) => parseInt(n, 10) || 0);
    const pb = String(b || "0").split(".").map((n) => parseInt(n, 10) || 0);
    const len = Math.max(pa.length, pb.length);
    for (let i = 0; i < len; i++) {
      const diff = (pa[i] || 0) - (pb[i] || 0);
      if (diff !== 0) return diff > 0 ? 1 : -1;
    }
    return 0;
  }

  function getStarCount(percent) {
    const p = Number(percent || 0);
    if (p >= 85) return 3;
    if (p >= 60) return 2;
    if (p >= 30) return 1;
    return 0;
  }

  function renderStarsHtml(stars) {
    let out = '<div class="stars-rating-row" aria-label="Rating">';
    for (let i = 1; i <= 3; i++) {
      out += `<span class="star-icon ${i <= stars ? "earned" : "empty"}" style="animation-delay:${(i - 1) * 0.12}s">★</span>`;
    }
    out += "</div>";
    return out;
  }

  function launchConfetti() {
    const existing = document.getElementById("confetti-burst-layer");
    if (existing) existing.remove();
    const layer = document.createElement("div");
    layer.id = "confetti-burst-layer";
    layer.className = "confetti-layer";
    const colors = ["#38bdf8", "#facc15", "#22c55e", "#fb7185", "#a855f7", "#f97316"];
    for (let i = 0; i < 48; i++) {
      const p = document.createElement("span");
      p.className = "confetti-piece";
      p.style.left = `${Math.random() * 100}%`;
      p.style.background = colors[i % colors.length];
      p.style.animationDelay = `${Math.random() * 0.35}s`;
      p.style.animationDuration = `${1.4 + Math.random() * 1.1}s`;
      p.style.setProperty("--drift", `${(Math.random() - 0.5) * 160}px`);
      layer.appendChild(p);
    }
    document.body.appendChild(layer);
    setTimeout(() => layer.remove(), 2900);
  }

  function showTutorial(gameKey, steps, lang = "ar", onStart = null, force = false) {
    const skipKey = `quiz_tut_skip_${gameKey}`;
    if (!force && localStorage.getItem(skipKey) === "1") {
      if (onStart) onStart();
      return;
    }

    const old = document.getElementById("tutorial-modal-overlay");
    if (old) old.remove();

    const isAr = lang === "ar";
    const overlay = document.createElement("div");
    overlay.id = "tutorial-modal-overlay";
    overlay.className = "dialog-overlay";
    overlay.innerHTML = `
      <div class="dialog-card tutorial-card">
        <div class="dialog-header">
          <span class="dialog-kicker">${isAr ? "كيف تلعب؟ (٥ ثوانٍ)" : "How to Play (5s)"}</span>
          <h2 class="dialog-player-name">${isAr ? "خطوات سريعة قبل البدء" : "Quick Steps Before Starting"}</h2>
        </div>
        <div class="tutorial-steps-grid">
          ${steps
            .map(
              (s, idx) => `
            <div class="tutorial-step-box">
              <span class="tut-step-num num-font">${formatDigits(idx + 1, lang)}</span>
              <span class="tut-step-icon">${s.icon}</span>
              <strong>${isAr ? s.titleAr : s.titleEn}</strong>
              <p>${isAr ? s.descAr : s.descEn}</p>
            </div>
          `
            )
            .join("")}
        </div>
        <label class="tut-skip-label">
          <input type="checkbox" id="tut-dont-show" />
          <span>${isAr ? "لا تظهر هذا الشرح مرة أخرى" : "Don't show this tutorial again"}</span>
        </label>
        <button type="button" id="tut-start-btn" class="primary-btn">
          ${isAr ? "فهمت — ابدأ الآن! 🚀" : "Got it — Start Now! 🚀"}
        </button>
      </div>
    `;
    document.body.appendChild(overlay);

    document.getElementById("tut-start-btn").addEventListener("click", () => {
      if (document.getElementById("tut-dont-show").checked) {
        localStorage.setItem(skipKey, "1");
      }
      overlay.remove();
      if (onStart) onStart();
    });
  }

  return {
    APP_VERSION,
    PRODUCTION_API_URL,
    RANKS,
    BADGES,
    SHOP_ITEMS,
    sound,
    formatDigits,
    getAuthToken,
    getCachedUser,
    setSession,
    clearSession,
    getApiBase,
    isCapacitorApp,
    compareVersions,
    getStarCount,
    renderStarsHtml,
    launchConfetti,
    showTutorial,
    api,
    registerPWA,
    isFullscreen,
    toggleFullscreen,
    bindFullscreenButton,
    renderVillageMap,
  };
})();

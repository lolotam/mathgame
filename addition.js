(() => {
  const ARABIC_DIGITS = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];

  const SESSIONS_STORAGE_KEY = "add_quiz_sessions_v1";
  const FONT_STORAGE_KEY = "mul_quiz_font_v1";
  const THEME_STORAGE_KEY = "mul_quiz_theme_v1";
  const CLOCK_STYLE_STORAGE_KEY = "mul_quiz_clock_style_v1";
  const LANG_STORAGE_KEY = "mul_quiz_lang_v1";

  const I18N = {
    ar: {
      pageTitle: "اختبار الجمع والطرح السريع",
      appTitle: "الجمع والطرح السريع",
      appSubtitle: "تدريب ذهني بدرجات صعوبة متعددة بدون الضغط على Enter",
      backHome: "→ ألعاب الحساب",
      themeMidnight: "سماوي",
      themeDaylight: "نهاري",
      themeEmerald: "زمردي",
      themeSunset: "غروب",
      themeViolet: "نيون",
      stepName: "١. اسم المتسابق",
      namePlaceholder: "اكتب اسم المتسابق هنا...",
      stepDiffMethod: "٢. طريقة الصعوبة (اختر أي طريقة)",
      methodFour: "٤ مستويات متدرجة",
      methodThree: "٣ مستويات بسيطة",
      methodAuto: "تدرج تلقائي ذكي",
      stepLevel: "٣. اختر المستوى",
      stepOp: "نوع العملية",
      opMix: "ميكس (+ و -)",
      opAdd: "الجمع فقط (+)",
      opSub: "الطرح فقط (-)",
      stepQuestionStyle: "أسلوب السؤال",
      qStandard: "عادي (١٥ + ٨ = ؟)",
      qMissing: "أكمل الناقص (١٥ + ؟ = ٢٣)",
      qMix: "ميكس",
      stepDuration: "مدة السؤال الواحد",
      sec1: "١ ثانية",
      sec2: "٢ ثانية",
      sec3: "٣ ثواني",
      sec5: "٥ ثواني",
      sec8: "٨ ثواني",
      sec10: "١٠ ثواني",
      stepCount: "عدد الأسئلة",
      count15: "١٥ سؤال",
      count20: "٢٠ سؤال",
      count30: "٣٠ سؤال",
      count40: "٤٠ سؤال",
      stepFont: "خط الأرقام",
      stepClock: "ستايل الساعة (المؤقت)",
      clockClassic: "دائرية كلاسيك",
      clockNeon: "نيون مضيء",
      clockGold: "ذهبي فاخر",
      clockSquircle: "ساعة ذكية مربعة",
      autoAcceptInfo: "الإجابة تُقبل تلقائياً بمجرد كتابة نفس عدد أرقام الناتج بدون الحاجة للضغط على Enter.",
      startBtn: "ابدأ الاختبار الآن",
      savedSessionsTitle: "سجل الجلسات المحفوظة",
      allSessionsTitle: "سجل جميع الجلسات",
      clearHistory: "مسح السجل",
      contestantLabel: "المتسابق",
      quitBtn: "إنهاء",
      secUnit: "ث",
      keyClear: "مسح",
      resCorrectLabel: "إجابة صحيحة",
      resWrongLabel: "إجابة خاطئة",
      resTimeoutLabel: "انتهى الوقت",
      resAvgLabel: "متوسط السرعة",
      retryMistakes: "تدرب على الأخطاء فقط",
      retrySame: "إعادة نفس الاختبار",
      backSetup: "تغيير الإعدادات",
      reviewTitle: "تفاصيل الإجابات",
      filterAll: "الكل",
      filterMistakes: "الأخطاء فقط",
      dialogKicker: "تقرير أداء المتسابق",
      dialogFinalScore: "النتيجة النهائية",
      dialogWrongLabel: "أسئلة خطأ",
      dialogTimeoutLabel: "لم تُجب",
      weaknessesTitle: "🎯 نقاط الضعف",
      adviceTitle: "💡 النصيحة",
      dialogDetails: "عرض التفاصيل الكاملة",
      dialogRetry: "إعادة الاختبار",
      countdownSub: "سيبدأ الاختبار تلقائياً",
      answerPlaceholder: "؟",
      powerFreeze: "تجميد (+٥ث)",
      powerShield: "فرصة ثانية",
    },
    en: {
      pageTitle: "Fast Addition & Subtraction Quiz",
      appTitle: "Fast Addition & Subtraction",
      appSubtitle: "Mental math drills with multiple difficulty modes — no Enter needed",
      backHome: "← Math Games",
      themeMidnight: "Ocean",
      themeDaylight: "Daylight",
      themeEmerald: "Emerald",
      themeSunset: "Sunset",
      themeViolet: "Neon",
      stepName: "1. Contestant Name",
      namePlaceholder: "Enter contestant name...",
      stepDiffMethod: "2. Difficulty Mode (Choose Any)",
      methodFour: "4 Graded Levels",
      methodThree: "3 Simple Levels",
      methodAuto: "Smart Auto-Leveling",
      stepLevel: "3. Select Level",
      stepOp: "Operation Type",
      opMix: "Mix (+ & -)",
      opAdd: "Addition Only (+)",
      opSub: "Subtraction Only (-)",
      stepQuestionStyle: "Question Style",
      qStandard: "Standard (15 + 8 = ?)",
      qMissing: "Missing Number (15 + ? = 23)",
      qMix: "Mix",
      stepDuration: "Time Per Question",
      sec1: "1 sec",
      sec2: "2 sec",
      sec3: "3 sec",
      sec5: "5 sec",
      sec8: "8 sec",
      sec10: "10 sec",
      stepCount: "Question Count",
      count15: "15 Questions",
      count20: "20 Questions",
      count30: "30 Questions",
      count40: "40 Questions",
      stepFont: "Number Font",
      stepClock: "Clock Timer Style",
      clockClassic: "Classic Circle",
      clockNeon: "Neon Glow",
      clockGold: "Royal Gold",
      clockSquircle: "Smart Squircle",
      autoAcceptInfo: "Answers are accepted automatically as soon as you type the digits — no Enter needed.",
      startBtn: "Start Quiz Now",
      savedSessionsTitle: "Saved Sessions",
      allSessionsTitle: "All Sessions History",
      clearHistory: "Clear History",
      contestantLabel: "Contestant",
      quitBtn: "Finish",
      secUnit: "s",
      keyClear: "Clear",
      resCorrectLabel: "Correct",
      resWrongLabel: "Wrong",
      resTimeoutLabel: "Timed Out",
      resAvgLabel: "Avg Speed",
      retryMistakes: "Practice Mistakes Only",
      retrySame: "Retry Same Quiz",
      backSetup: "Change Settings",
      reviewTitle: "Answer Details",
      filterAll: "All",
      filterMistakes: "Mistakes Only",
      dialogKicker: "Contestant Performance Report",
      dialogFinalScore: "Final Score",
      dialogWrongLabel: "Wrong Answers",
      dialogTimeoutLabel: "Unanswered",
      weaknessesTitle: "🎯 Weaknesses",
      adviceTitle: "💡 Advice",
      dialogDetails: "View Full Details",
      dialogRetry: "Retry Quiz",
      countdownSub: "Quiz will start automatically",
      answerPlaceholder: "?",
      powerFreeze: "Freeze (+5s)",
      powerShield: "2nd Chance",
    },
  };

  const LEVEL_OPTIONS = {
    four: [
      { id: 1, ar: "سهل (١–٩)", en: "Easy (1–9)" },
      { id: 2, ar: "متوسط (١٠–٩٩)", en: "Medium (10–99)" },
      { id: 3, ar: "صعب (١٠٠–٩٩٩)", en: "Hard (100–999)" },
      { id: 4, ar: "متقدم (٣ حدود)", en: "Pro (3 Terms)" },
    ],
    three: [
      { id: 1, ar: "سهل (١–١٠)", en: "Easy (1–10)" },
      { id: 2, ar: "متوسط (١–٥٠)", en: "Medium (1–50)" },
      { id: 3, ar: "صعب (١–١٠٠)", en: "Hard (1–100)" },
    ],
  };

  const config = {
    playerName: "",
    diffMethod: "four", // "four" | "three" | "auto"
    level: 1,
    operation: "mix", // "mix" | "add" | "sub"
    questionStyle: "standard", // "standard" | "missing" | "mix"
    secondsPerQuestion: 3,
    questionCount: 15,
    numeralFont: localStorage.getItem(FONT_STORAGE_KEY) || "IBM Plex Sans Arabic",
    theme: localStorage.getItem(THEME_STORAGE_KEY) || "midnight",
    clockStyle: localStorage.getItem(CLOCK_STYLE_STORAGE_KEY) || "classic",
    lang: localStorage.getItem(LANG_STORAGE_KEY) || "ar",
  };

  let quizState = {
    totalQuestions: 15,
    customQuestions: null,
    currentIndex: 0,
    currentQuestion: null,
    autoLevel: 1,
    streakCorrect: 0,
    streakMiss: 0,
    results: [],
    correctCount: 0,
    wrongCount: 0,
    timeoutCount: 0,
    rawInput: "",
    locked: false,
    questionStartTime: 0,
    rafId: null,
    advanceTimeoutId: null,
    countdownTimerId: null,
    activeFilter: "all",
  };

  function formatDigits(value) {
    if (config.lang === "ar") {
      return String(value).replace(/\d/g, (d) => ARABIC_DIGITS[Number(d)]);
    }
    return String(value);
  }

  function normalizeDigits(str) {
    return String(str)
      .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
      .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
      .replace(/\D/g, "");
  }

  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function shuffleArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  // DOM Elements
  const setupScreen = document.getElementById("setup-screen");
  const quizScreen = document.getElementById("quiz-screen");
  const resultsScreen = document.getElementById("results-screen");

  const playerNameInput = document.getElementById("player-name-input");
  const nameHint = document.getElementById("name-hint");
  const methodHint = document.getElementById("method-hint");
  const levelSelectSection = document.getElementById("level-select-section");
  const levelGroup = document.getElementById("level-group");
  const startBtn = document.getElementById("start-btn");
  const setupHistorySection = document.getElementById("setup-history-section");
  const setupHistoryList = document.getElementById("setup-history-list");
  const fontPreviewEl = document.getElementById("font-preview");

  const quizPlayerBadge = document.getElementById("quiz-player-badge");
  const questionCounterEl = document.getElementById("question-counter");
  const liveLevelBadge = document.getElementById("live-level-badge");
  const liveCorrectEl = document.getElementById("live-correct");
  const liveWrongEl = document.getElementById("live-wrong");
  const liveTimeoutEl = document.getElementById("live-timeout");
  const quizProgressBar = document.getElementById("quiz-progress-bar");
  const CLOCK_CIRCUMFERENCE = 2 * Math.PI * 46;
  const clockTimerEl = document.querySelector(".clock-timer");
  const timerTextEl = document.getElementById("timer-text");
  const clockProgressEl = document.getElementById("clock-progress");
  const clockHandEl = document.getElementById("clock-hand");
  const questionStage = document.getElementById("question-stage");
  const questionBoxEl = document.getElementById("question-box");
  const answerInput = document.getElementById("answer-input");
  const feedbackBadge = document.getElementById("feedback-badge");

  const resultsPlayerBadge = document.getElementById("results-player-badge");
  const finalPercentEl = document.getElementById("final-percent");
  const finalFractionEl = document.getElementById("final-fraction");
  const resultsTitleEl = document.getElementById("results-title");
  const resultsSubtitleEl = document.getElementById("results-subtitle");
  const resCorrectEl = document.getElementById("res-correct");
  const resWrongEl = document.getElementById("res-wrong");
  const resTimeoutEl = document.getElementById("res-timeout");
  const resAvgTimeEl = document.getElementById("res-avg-time");
  const retryMistakesBtn = document.getElementById("retry-mistakes-btn");
  const reviewListEl = document.getElementById("review-list");
  const resultsHistoryList = document.getElementById("results-history-list");

  const countdownOverlay = document.getElementById("countdown-overlay");
  const countdownPlayerEl = document.getElementById("countdown-player");
  const countdownNumberEl = document.getElementById("countdown-number");

  const resultDialogOverlay = document.getElementById("result-dialog-overlay");
  const dialogTitleEl = document.getElementById("dialog-title");
  const dialogScoreValueEl = document.getElementById("dialog-score-value");
  const dialogPercentEl = document.getElementById("dialog-percent");
  const dialogPassBadgeEl = document.getElementById("dialog-pass-badge");
  const dialogCorrectEl = document.getElementById("dialog-correct");
  const dialogWrongEl = document.getElementById("dialog-wrong");
  const dialogTimeoutEl = document.getElementById("dialog-timeout");
  const dialogWeaknessesEl = document.getElementById("dialog-weaknesses");
  const dialogAdviceEl = document.getElementById("dialog-advice");
  const dialogRetryMistakesBtn = document.getElementById("dialog-retry-mistakes-btn");

  function showScreen(screen) {
    [setupScreen, quizScreen, resultsScreen].forEach((s) => s.classList.remove("active"));
    screen.classList.add("active");
  }

  function renderLevelPills() {
    const isAr = config.lang === "ar";
    if (config.diffMethod === "auto") {
      levelSelectSection.classList.add("hidden");
      methodHint.textContent = isAr
        ? "يبدأ الاختبار بمستوى سهل ويرتفع تلقائياً كل ٣ إجابات صحيحة متتالية!"
        : "Starts easy and levels up automatically every 3 consecutive correct answers!";
      return;
    }

    levelSelectSection.classList.remove("hidden");
    methodHint.textContent =
      config.diffMethod === "four"
        ? isAr
          ? "اختر من ٤ مستويات (من رقم واحد حتى ٣ حدود مركبة)."
          : "Choose from 4 levels (1-digit up to 3-term expressions)."
        : isAr
          ? "اختر من ٣ مستويات بسيطة (١–١٠، ١–٥٠، ١–١٠٠)."
          : "Choose from 3 simple levels (1–10, 1–50, 1–100).";

    const levels = LEVEL_OPTIONS[config.diffMethod];
    if (!levels.some((l) => l.id === config.level)) {
      config.level = 1;
    }

    levelGroup.innerHTML = levels
      .map(
        (l) => `
        <button type="button" class="pill-btn ${l.id === config.level ? "active" : ""}" data-level="${l.id}">
          ${isAr ? l.ar : l.en}
        </button>
      `
      )
      .join("");

    levelGroup.querySelectorAll(".pill-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        levelGroup.querySelectorAll(".pill-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        config.level = Number(btn.dataset.level);
      });
    });
  }

  function applyLanguage(lang) {
    config.lang = lang === "en" ? "en" : "ar";
    const isAr = config.lang === "ar";
    const dict = I18N[config.lang];

    document.documentElement.lang = config.lang;
    document.documentElement.dir = isAr ? "rtl" : "ltr";
    document.title = dict.pageTitle;
    localStorage.setItem(LANG_STORAGE_KEY, config.lang);

    if (questionBoxEl) {
      questionBoxEl.dir = isAr ? "rtl" : "ltr";
    }

    document.querySelectorAll("#lang-switcher .lang-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.lang === config.lang);
    });

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.dataset.i18n;
      if (dict[key]) el.textContent = dict[key];
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      const key = el.dataset.i18nPlaceholder;
      if (dict[key]) el.placeholder = dict[key];
    });

    answerInput.placeholder = dict.answerPlaceholder;
    fontPreviewEl.textContent = formatDigits("0 1 2 3 4 5 6 7 8 9");

    document.querySelectorAll("#keypad .key-btn[data-key]").forEach((btn) => {
      const k = btn.dataset.key;
      if (/^\d$/.test(k)) {
        btn.textContent = formatDigits(k);
      }
    });

    renderLevelPills();
    validateSetup();
    renderSessionsHistory();
    if (resultsScreen.classList.contains("active")) {
      renderReviewList();
    }
  }

  function applyClockStyle(styleName) {
    config.clockStyle = styleName;
    if (clockTimerEl) clockTimerEl.dataset.clockStyle = styleName;
    localStorage.setItem(CLOCK_STYLE_STORAGE_KEY, styleName);
    document.querySelectorAll("#clock-style-group .pill-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.clockStyle === styleName);
    });
  }

  function applyTheme(themeName) {
    config.theme = themeName;
    document.documentElement.dataset.theme = themeName;
    localStorage.setItem(THEME_STORAGE_KEY, themeName);
    document.querySelectorAll("#theme-switcher .theme-dot").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.theme === themeName);
    });
  }

  function applyNumeralFont(fontName) {
    config.numeralFont = fontName;
    document.documentElement.style.setProperty(
      "--num-font",
      `"${fontName}", "Cairo", sans-serif`
    );
    localStorage.setItem(FONT_STORAGE_KEY, fontName);
    document.querySelectorAll("#font-group .pill-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.font === fontName);
    });
  }

  function loadSessions() {
    try {
      const raw = localStorage.getItem(SESSIONS_STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  function saveSession(session) {
    const sessions = loadSessions();
    sessions.unshift(session);
    localStorage.setItem(SESSIONS_STORAGE_KEY, JSON.stringify(sessions.slice(0, 100)));
  }

  function clearSessions() {
    localStorage.removeItem(SESSIONS_STORAGE_KEY);
    renderSessionsHistory();
  }

  function deleteSessionAt(index) {
    const sessions = loadSessions();
    if (index < 0 || index >= sessions.length) return;
    sessions.splice(index, 1);
    localStorage.setItem(SESSIONS_STORAGE_KEY, JSON.stringify(sessions));
    renderSessionsHistory();
  }

  function formatSessionDate(isoStr) {
    try {
      const d = new Date(isoStr);
      return d.toLocaleString(config.lang === "ar" ? "ar-EG" : "en-US", {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return "";
    }
  }

  function renderSessionsHistory() {
    const sessions = loadSessions();
    const isAr = config.lang === "ar";
    setupHistorySection.classList.toggle("hidden", sessions.length === 0);

    const html =
      sessions.length === 0
        ? `<div class="history-item"><span class="history-sub">${
            isAr ? "لا توجد جلسات محفوظة بعد." : "No saved sessions yet."
          }</span></div>`
        : sessions
            .map((s, idx) => {
              const pctSign = isAr ? "٪" : "%";
              const methodLabel =
                s.diffMethod === "auto"
                  ? isAr
                    ? "تدرج تلقائي"
                    : "Auto-Level"
                  : isAr
                    ? `مستوى ${formatDigits(s.level)}`
                    : `Level ${s.level}`;
              const subText = isAr
                ? `${methodLabel} • ${formatDigits(s.secondsPerQuestion)} ث/سؤال • ${formatSessionDate(s.dateIso)}`
                : `${methodLabel} • ${s.secondsPerQuestion}s/q • ${formatSessionDate(s.dateIso)}`;

              return `
                <div class="history-item">
                  <div class="history-main">
                    <span class="history-name">${escapeHtml(s.playerName)}</span>
                    <span class="history-sub num-font">${subText}</span>
                  </div>
                  <div class="history-score num-font">
                    <span class="history-percent">${formatDigits(s.percent)}${pctSign}</span>
                    <span class="badge-status ${s.percent >= 50 ? "correct" : "wrong"}">
                      ${formatDigits(s.correct)} / ${formatDigits(s.total)}
                    </span>
                    <button
                      type="button"
                      class="history-delete-btn"
                      data-session-index="${idx}"
                      title="${isAr ? "حذف هذه النتيجة" : "Delete this result"}"
                      aria-label="${isAr ? "حذف نتيجة" : "Delete result"} ${escapeHtml(s.playerName)}"
                    >✕</button>
                  </div>
                </div>
              `;
            })
            .join("");

    setupHistoryList.innerHTML = html;
    resultsHistoryList.innerHTML = html;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function validateSetup() {
    const isAr = config.lang === "ar";
    const nameVal = playerNameInput.value.trim();
    config.playerName = nameVal;
    const hasName = nameVal.length > 0;

    if (!hasName) {
      nameHint.textContent = isAr
        ? "من فضلك أدخل اسم المتسابق أولاً للبدء."
        : "Please enter the contestant name first.";
      nameHint.classList.add("error");
    } else {
      nameHint.textContent = isAr
        ? `سيتم حفظ نتيجة الجلسة باسم: ${nameVal}`
        : `Session results will be saved for: ${nameVal}`;
      nameHint.classList.remove("error");
    }
    startBtn.disabled = !hasName;
  }

  function bindPillGroup(containerId, onSelect) {
    const container = document.getElementById(containerId);
    const buttons = container.querySelectorAll(".pill-btn");
    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        buttons.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        onSelect(btn);
      });
    });
  }

  function generateSingleQuestion(levelOverride = null) {
    const activeLevel =
      levelOverride ?? (config.diffMethod === "auto" ? quizState.autoLevel : config.level);
    const op =
      config.operation === "mix"
        ? Math.random() < 0.5
          ? "+"
          : "-"
        : config.operation === "add"
          ? "+"
          : "-";

    const style =
      config.questionStyle === "mix"
        ? Math.random() < 0.5
          ? "standard"
          : "missing"
        : config.questionStyle;

    // Determine number range
    let min = 1;
    let max = 9;
    if (config.diffMethod === "three") {
      if (activeLevel === 1) {
        min = 1;
        max = 10;
      } else if (activeLevel === 2) {
        min = 1;
        max = 50;
      } else {
        min = 1;
        max = 100;
      }
    } else {
      // "four" or "auto"
      if (activeLevel === 1) {
        min = 1;
        max = 9;
      } else if (activeLevel === 2) {
        min = 10;
        max = 99;
      } else if (activeLevel === 3) {
        min = 100;
        max = 999;
      } else {
        // Level 4: 3-term expression (standard)
        const a = randInt(10, 45);
        const b = randInt(5, 35);
        const op1 = config.operation === "sub" ? "-" : "+";
        const op2 = config.operation === "add" ? "+" : "-";
        let x = a;
        let y = b;
        if (op1 === "-" && x < y) [x, y] = [y, x];
        const mid = op1 === "+" ? x + y : x - y;
        let z = randInt(2, Math.max(2, Math.min(25, mid)));
        if (op2 === "-" && mid < z) z = randInt(1, mid);
        const ans = op2 === "+" ? mid + z : mid - z;
        return {
          parts: [x, op1, y, op2, z, "=", null],
          opType: op1 === op2 ? op1 : "mix3",
          style: "standard",
          level: activeLevel,
          answer: ans,
          eqText: (isAr) => {
            const qMark = isAr ? "؟" : "?";
            return `${formatDigits(x)} ${op1} ${formatDigits(y)} ${op2} ${formatDigits(z)} = ${qMark}`;
          },
          solvedText: () =>
            `${formatDigits(x)} ${op1} ${formatDigits(y)} ${op2} ${formatDigits(z)} = ${formatDigits(ans)}`,
        };
      }
    }

    let a = randInt(min, max);
    let b = randInt(min, max);
    if (op === "-" && a < b) {
      [a, b] = [b, a];
    }
    const result = op === "+" ? a + b : a - b;

    if (style === "missing") {
      // Hide either a or b
      const hideFirst = Math.random() < 0.5;
      const answer = hideFirst ? a : b;
      const parts = hideFirst
        ? [null, op, b, "=", result]
        : [a, op, null, "=", result];
      return {
        parts,
        opType: op,
        style: "missing",
        level: activeLevel,
        answer,
        solvedText: () =>
          `${formatDigits(a)} ${op} ${formatDigits(b)} = ${formatDigits(result)}`,
      };
    }

    return {
      parts: [a, op, b, "=", null],
      opType: op,
      style: "standard",
      level: activeLevel,
      answer: result,
      solvedText: () =>
        `${formatDigits(a)} ${op} ${formatDigits(b)} = ${formatDigits(result)}`,
    };
  }

  function renderQuestionBox(q) {
    const qMark = config.lang === "ar" ? "؟" : "?";
    questionBoxEl.innerHTML = q.parts
      .map((part) => {
        if (part === null) {
          return `<span class="factor" style="color: var(--primary);">${qMark}</span>`;
        }
        if (part === "+" || part === "-") {
          return `<span class="operator">${part}</span>`;
        }
        if (part === "=") {
          return `<span class="equals">=</span>`;
        }
        return `<span class="factor">${formatDigits(part)}</span>`;
      })
      .join("");
  }

  function startQuiz(customQuestions = null) {
    const nameVal = playerNameInput.value.trim();
    if (!nameVal) {
      validateSetup();
      playerNameInput.focus();
      return;
    }
    config.playerName = nameVal;

    clearTimers();
    let reviewQuestions = customQuestions;
    if (!reviewQuestions && window.QuizPlatform && window.QuizPlatform.spacedRepetition) {
      const due = window.QuizPlatform.spacedRepetition.getDueQuestions("addition", 3);
      const mappedDue = due
        .filter((d) => (d.op === "+" || d.op === "-") && (config.operation === "mix" || (config.operation === "add" ? d.op === "+" : d.op === "-")))
        .map((d) => ({
          parts: [d.left, d.op, d.right, "=", null],
          opType: d.op,
          style: "standard",
          level: config.level,
          answer: d.answer,
          isReview: true,
          solvedText: () => `${formatDigits(d.left)} ${d.op} ${formatDigits(d.right)} = ${formatDigits(d.answer)}`,
        }));
      if (mappedDue.length) {
        reviewQuestions = [...mappedDue];
        while (reviewQuestions.length < config.questionCount) {
          reviewQuestions.push(generateSingleQuestion());
        }
        reviewQuestions = reviewQuestions.slice(0, config.questionCount);
      }
    }
    const adaptiveStartLvl =
      window.QuizPlatform && window.QuizPlatform.adaptive
        ? window.QuizPlatform.adaptive.getRecommendedLevel("addition")
        : 1;
    const totalQ = reviewQuestions ? reviewQuestions.length : config.questionCount;

    quizPlayerBadge.textContent = config.playerName;

    quizState = {
      totalQuestions: totalQ,
      customQuestions: reviewQuestions,
      currentIndex: 0,
      currentQuestion: null,
      autoLevel: adaptiveStartLvl,
      streakCorrect: 0,
      streakMiss: 0,
      results: [],
      correctCount: 0,
      wrongCount: 0,
      timeoutCount: 0,
      comboStreak: 0,
      rawInput: "",
      locked: true,
      questionStartTime: 0,
      rafId: null,
      advanceTimeoutId: null,
      countdownTimerId: null,
      activeFilter: "all",
    };

    updateLiveStats();
    runPreQuizCountdown(() => {
      showScreen(quizScreen);
      loadQuestion();
    });
  }

  function runPreQuizCountdown(onDone) {
    let step = 1;
    countdownPlayerEl.textContent =
      config.lang === "ar"
        ? `استعد يا ${config.playerName}...`
        : `Get ready, ${config.playerName}...`;
    countdownOverlay.classList.remove("hidden");

    function showStep(num) {
      countdownNumberEl.textContent = formatDigits(num);
      countdownNumberEl.classList.remove("pop");
      void countdownNumberEl.offsetWidth;
      countdownNumberEl.classList.add("pop");
      if (window.QuizPlatform && window.QuizPlatform.sound.playCountdownStep) {
        window.QuizPlatform.sound.playCountdownStep(4 - num);
      }
    }

    showStep(step);

    function nextTick() {
      step++;
      if (step <= 3) {
        showStep(step);
        quizState.countdownTimerId = setTimeout(nextTick, 800);
      } else {
        countdownOverlay.classList.add("hidden");
        quizState.countdownTimerId = null;
        onDone();
      }
    }

    quizState.countdownTimerId = setTimeout(nextTick, 800);
  }

  function clearTimers() {
    if (quizState.rafId !== null) {
      cancelAnimationFrame(quizState.rafId);
      quizState.rafId = null;
    }
    if (quizState.advanceTimeoutId !== null) {
      clearTimeout(quizState.advanceTimeoutId);
      quizState.advanceTimeoutId = null;
    }
    if (quizState.countdownTimerId !== null) {
      clearTimeout(quizState.countdownTimerId);
      quizState.countdownTimerId = null;
    }
    countdownOverlay.classList.add("hidden");
  }

  function updateLiveStats() {
    liveCorrectEl.textContent = formatDigits(quizState.correctCount);
    liveWrongEl.textContent = formatDigits(quizState.wrongCount);
    liveTimeoutEl.textContent = formatDigits(quizState.timeoutCount);
  }

  function loadQuestion() {
    clearTimers();

    if (quizState.currentIndex >= quizState.totalQuestions) {
      finishQuiz();
      return;
    }

    const q = quizState.customQuestions
      ? quizState.customQuestions[quizState.currentIndex]
      : generateSingleQuestion();

    quizState.currentQuestion = q;
    const total = quizState.totalQuestions;

    questionCounterEl.textContent =
      config.lang === "ar"
        ? `السؤال ${formatDigits(quizState.currentIndex + 1)} من ${formatDigits(total)}`
        : `Question ${quizState.currentIndex + 1} of ${total}`;

    liveLevelBadge.textContent =
      config.lang === "ar"
        ? `المستوى ${formatDigits(q.level)}`
        : `Level ${q.level}`;

    quizProgressBar.style.width = `${(quizState.currentIndex / total) * 100}%`;

    renderQuestionBox(q);

    quizState.rawInput = "";
    quizState.locked = false;
    quizState.extraTimeMs = 0;
    quizState.shieldActive = false;
    if (document.getElementById("use-shield-btn")) {
      document.getElementById("use-shield-btn").classList.remove("active");
    }
    answerInput.value = "";
    feedbackBadge.textContent = "";
    feedbackBadge.className = "feedback-badge";
    questionStage.classList.remove("flash-correct", "flash-wrong", "question-pop");
    void questionStage.offsetWidth;
    questionStage.classList.add("question-pop");

    answerInput.focus();

    quizState.questionStartTime = performance.now();

    function tick(now) {
      if (quizState.locked) return;
      const durationMs = config.secondsPerQuestion * 1000 + (quizState.extraTimeMs || 0);
      const elapsed = now - quizState.questionStartTime;
      const remaining = Math.max(0, durationMs - elapsed);
      const ratio = remaining / durationMs;

      const offset = CLOCK_CIRCUMFERENCE * (1 - ratio);
      clockProgressEl.style.strokeDashoffset = String(offset);
      clockProgressEl.classList.remove("warning", "danger");
      if (ratio <= 0.3) {
        clockProgressEl.classList.add("danger");
      } else if (ratio <= 0.6) {
        clockProgressEl.classList.add("warning");
      }

      const angle = (1 - ratio) * 360;
      clockHandEl.style.transform = `rotate(${angle}deg)`;

      const secDisplay = (remaining / 1000).toFixed(1);
      timerTextEl.textContent = formatDigits(secDisplay);

      if (remaining <= 0) {
        handleTimeout();
        return;
      }

      quizState.rafId = requestAnimationFrame(tick);
    }

    quizState.rafId = requestAnimationFrame(tick);
  }

  function updateAutoLevel(isCorrect) {
    if (config.diffMethod !== "auto" || quizState.customQuestions) return;
    if (isCorrect) {
      quizState.streakCorrect++;
      quizState.streakMiss = 0;
      if (quizState.streakCorrect >= 3 && quizState.autoLevel < 4) {
        quizState.autoLevel++;
        quizState.streakCorrect = 0;
      }
    } else {
      quizState.streakMiss++;
      quizState.streakCorrect = 0;
      if (quizState.streakMiss >= 2 && quizState.autoLevel > 1) {
        quizState.autoLevel--;
        quizState.streakMiss = 0;
      }
    }
  }

  function handleTimeout() {
    if (quizState.locked) return;
    quizState.locked = true;
    clearTimers();

    const q = quizState.currentQuestion;
    quizState.timeoutCount++;
    quizState.comboStreak = 0;
    updateAutoLevel(false);
    quizState.results.push({
      ...q,
      userAnswer: null,
      status: "timeout",
      elapsedMs: config.secondsPerQuestion * 1000,
    });

    updateLiveStats();
    quizState.currentIndex++;
    loadQuestion();
  }

  function submitCurrentInput() {
    if (quizState.locked) return;
    const q = quizState.currentQuestion;
    const expectedStr = String(q.answer);

    if (quizState.rawInput.length < expectedStr.length) {
      return;
    }

    quizState.locked = true;
    clearTimers();

    const elapsedMs = Math.min(
      config.secondsPerQuestion * 1000,
      performance.now() - quizState.questionStartTime
    );
    const numericAnswer = Number(quizState.rawInput);
    const isCorrect = numericAnswer === q.answer;
    const isAr = config.lang === "ar";

    if (!isCorrect && quizState.shieldActive) {
      quizState.shieldActive = false;
      quizState.locked = false;
      quizState.rawInput = "";
      answerInput.value = "";
      if (document.getElementById("use-shield-btn")) {
        document.getElementById("use-shield-btn").classList.remove("active");
      }
      if (window.QuizPlatform) window.QuizPlatform.sound.playPowerUp();
      feedbackBadge.textContent = isAr
        ? "🛡️ الفرصة الثانية! حاول مرة أخرى"
        : "🛡️ Second Chance! Try again";
      feedbackBadge.className = "feedback-badge";
      quizState.rafId = requestAnimationFrame((now) => {
        const durationMs = config.secondsPerQuestion * 1000 + (quizState.extraTimeMs || 0);
        const remaining = Math.max(0, durationMs - (now - quizState.questionStartTime));
        if (remaining <= 0) handleTimeout();
        else loadQuestionTimerResume();
      });
      return;
    }

    updateAutoLevel(isCorrect);

    if (isCorrect) {
      quizState.correctCount++;
      quizState.comboStreak = (quizState.comboStreak || 0) + 1;
      if (window.QuizPlatform) {
        if (window.QuizPlatform.sound.playCombo) window.QuizPlatform.sound.playCombo(quizState.comboStreak);
        else window.QuizPlatform.sound.playCorrect();
      }
      questionStage.classList.add("flash-correct");
      feedbackBadge.textContent = isAr ? "صحيح ✓" : "Correct ✓";
      feedbackBadge.className = "feedback-badge correct";
    } else {
      quizState.wrongCount++;
      quizState.comboStreak = 0;
      if (window.QuizPlatform) window.QuizPlatform.sound.playWrong();
      questionStage.classList.add("flash-wrong");
      feedbackBadge.textContent = isAr
        ? `خطأ — الصحيح ${formatDigits(q.answer)}`
        : `Wrong — Answer: ${q.answer}`;
      feedbackBadge.className = "feedback-badge wrong";
    }

    quizState.results.push({
      ...q,
      userAnswer: numericAnswer,
      status: isCorrect ? "correct" : "wrong",
      elapsedMs,
    });

    updateLiveStats();

    const delayMs = isCorrect ? 180 : 350;
    quizState.advanceTimeoutId = setTimeout(() => {
      quizState.currentIndex++;
      loadQuestion();
    }, delayMs);
  }

  function setInputDigits(digits) {
    if (quizState.locked || !quizState.currentQuestion) return;
    const maxLen = String(quizState.currentQuestion.answer).length;
    quizState.rawInput = digits.slice(0, maxLen);
    answerInput.value = formatDigits(quizState.rawInput);

    if (quizState.rawInput.length === maxLen) {
      submitCurrentInput();
    }
  }

  function analyzePerformance(results, percent) {
    const isAr = config.lang === "ar";
    const misses = results.filter((r) => r.status !== "correct");
    const wrongCount = results.filter((r) => r.status === "wrong").length;
    const timeoutCount = results.filter((r) => r.status === "timeout").length;

    if (misses.length === 0) {
      return {
        weaknesses: isAr
          ? "لا توجد نقاط ضعف! أجبت على جميع المسائل بدقة وسرعة عالية."
          : "No weaknesses! Every problem was solved accurately and on time.",
        advice:
          config.secondsPerQuestion > 1
            ? isAr
              ? "أداء ممتاز! جرّب المستوى الأصعب أو قلّل مدة السؤال لرفع التحدي."
              : "Excellent work! Try a higher difficulty level or shorter question timer."
            : isAr
              ? "سرعة خارقة في أسرع توقيت! حافظ على هذا المستوى."
              : "Incredible speed at 1 second per question! Keep it up.",
      };
    }

    const addMisses = misses.filter((m) => m.opType === "+").length;
    const subMisses = misses.filter((m) => m.opType === "-").length;
    const missingMisses = misses.filter((m) => m.style === "missing").length;

    const parts = [];
    if (addMisses > 0) {
      parts.push(isAr ? `الجمع (${formatDigits(addMisses)})` : `Addition (${addMisses})`);
    }
    if (subMisses > 0) {
      parts.push(isAr ? `الطرح (${formatDigits(subMisses)})` : `Subtraction (${subMisses})`);
    }
    if (missingMisses > 0) {
      parts.push(
        isAr
          ? `أكمل العدد الناقص (${formatDigits(missingMisses)})`
          : `Missing Number (${missingMisses})`
      );
    }

    let weaknessText =
      parts.length > 0
        ? isAr
          ? `أكثر الأخطاء كانت في: ${parts.join("، ")}.`
          : `Most misses were in: ${parts.join(", ")}.`
        : isAr
          ? `عدد الأخطاء: ${formatDigits(misses.length)}.`
          : `Total misses: ${misses.length}.`;

    if (timeoutCount > wrongCount) {
      weaknessText += isAr
        ? ` انتهى الوقت في ${formatDigits(timeoutCount)} أسئلة قبل إكمال الحل.`
        : ` Time ran out on ${timeoutCount} questions.`;
    }

    let adviceText = "";
    if (timeoutCount > wrongCount && config.secondsPerQuestion < 10) {
      adviceText = isAr
        ? "دقتك جيدة لكن الوقت ضيق؛ جرّب زيادة مدة السؤال خطوة واحدة ثم التدرج في تسريع الحل."
        : "Your accuracy is good, just tight on time. Try increasing time per question slightly.";
    } else if (subMisses > addMisses) {
      adviceText = isAr
        ? "ركّز على مسائل الطرح فقط في الجلسة القادمة لتثبيت الحساب العكسي بسرعة."
        : "Focus on Subtraction Only in your next session to sharpen reverse calculation speed.";
    } else if (percent >= 75) {
      adviceText = isAr
        ? 'نتيجة قوية! اضغط "تدرب على الأخطاء فقط" للوصول إلى ١٠٠٪.'
        : 'Strong score! Click "Practice Mistakes Only" to reach 100%.';
    } else {
      adviceText = isAr
        ? "ننصح بالبدء بمستوى أسهل أو بطريقة التدرج التلقائي الذكي لبناء الثقة والسرعة."
        : "Try starting at an easier level or using Smart Auto-Leveling to build speed.";
    }

    return { weaknesses: weaknessText, advice: adviceText };
  }

  function openResultDialog({ total, correct, wrong, timeout, percent, hasMistakes }) {
    const isAr = config.lang === "ar";
    const { weaknesses, advice } = analyzePerformance(quizState.results, percent);
    const pctSign = isAr ? "٪" : "%";

    dialogTitleEl.textContent = config.playerName;
    if (window.QuizPlatform) {
      const stars = window.QuizPlatform.getStarCount(percent);
      const starsBox = document.getElementById("dialog-stars");
      if (starsBox) starsBox.innerHTML = window.QuizPlatform.renderStarsHtml(stars);
      window.QuizPlatform.sound.playStars(stars);
      if (percent >= 80 || stars === 3) window.QuizPlatform.launchConfetti();
    }
    dialogScoreValueEl.textContent = `${formatDigits(correct)} / ${formatDigits(total)}`;
    dialogPercentEl.textContent = `${formatDigits(percent)}${pctSign}`;
    dialogPassBadgeEl.textContent = isAr
      ? percent >= 60
        ? "نسبة النجاح: ناجح ✓"
        : "نسبة النجاح: يحتاج لتحسين"
      : percent >= 60
        ? "Status: Passed ✓"
        : "Status: Needs Practice";

    dialogCorrectEl.textContent = formatDigits(correct);
    dialogWrongEl.textContent = formatDigits(wrong);
    dialogTimeoutEl.textContent = formatDigits(timeout);
    dialogWeaknessesEl.textContent = weaknesses;
    dialogAdviceEl.textContent = advice;

    dialogRetryMistakesBtn.classList.toggle("hidden", !hasMistakes);
    resultDialogOverlay.classList.remove("hidden");
  }

  function closeResultDialog() {
    resultDialogOverlay.classList.add("hidden");
  }

  function finishQuiz() {
    clearTimers();
    quizProgressBar.style.width = "100%";

    const isAr = config.lang === "ar";
    const pctSign = isAr ? "٪" : "%";
    const total = quizState.results.length;
    const correct = quizState.correctCount;
    const percent = total > 0 ? Math.round((correct / total) * 100) : 0;

    finalPercentEl.textContent = `${formatDigits(percent)}${pctSign}`;
    finalFractionEl.textContent = `${formatDigits(correct)} / ${formatDigits(total)}`;

    if (percent === 100) {
      resultsTitleEl.textContent = isAr ? "ممتاز! علامة كاملة 🏆" : "Perfect Score! 🏆";
      resultsSubtitleEl.textContent = isAr ? "سرعة ودقة مبهرة." : "Amazing speed and accuracy.";
    } else if (percent >= 80) {
      resultsTitleEl.textContent = isAr ? "أحسنت! نتيجة رائعة 👏" : "Great Job! 👏";
      resultsSubtitleEl.textContent = isAr
        ? "مستوى قوي جداً، استمر في التدريب."
        : "Very strong performance, keep practicing.";
    } else if (percent >= 50) {
      resultsTitleEl.textContent = isAr ? "جيد! يمكنك التحسن أكثر 💪" : "Good! Room to Grow 💪";
      resultsSubtitleEl.textContent = isAr
        ? "راجع الأخطاء وجرب التدرب عليها مرة أخرى."
        : "Review your mistakes and try practicing them again.";
    } else {
      resultsTitleEl.textContent = isAr ? "تحتاج إلى مزيد من التدريب 📚" : "Needs More Practice 📚";
      resultsSubtitleEl.textContent = isAr
        ? "جرب مستوى أسهل أو زيادة مدة السؤال قليلاً."
        : "Try an easier level or increasing time per question.";
    }

    resCorrectEl.textContent = formatDigits(quizState.correctCount);
    resWrongEl.textContent = formatDigits(quizState.wrongCount);
    resTimeoutEl.textContent = formatDigits(quizState.timeoutCount);

    const answered = quizState.results.filter((r) => r.status !== "timeout");
    const avgSec =
      answered.length > 0
        ? (answered.reduce((sum, r) => sum + r.elapsedMs, 0) / answered.length / 1000).toFixed(1)
        : "0.0";
    resAvgTimeEl.textContent = isAr ? `${formatDigits(avgSec)} ث` : `${avgSec} s`;

    resultsPlayerBadge.textContent = isAr
      ? `المتسابق: ${config.playerName}`
      : `Contestant: ${config.playerName}`;

    saveSession({
      id: Date.now(),
      playerName: config.playerName,
      dateIso: new Date().toISOString(),
      diffMethod: config.diffMethod,
      level: config.diffMethod === "auto" ? quizState.autoLevel : config.level,
      secondsPerQuestion: config.secondsPerQuestion,
      total,
      correct,
      wrong: quizState.wrongCount,
      timeout: quizState.timeoutCount,
      percent,
      avgSec,
    });
    renderSessionsHistory();

    const hasMistakes = quizState.wrongCount + quizState.timeoutCount > 0;
    retryMistakesBtn.classList.toggle("hidden", !hasMistakes);

    renderReviewList();
    showScreen(resultsScreen);
    openResultDialog({
      total,
      correct,
      wrong: quizState.wrongCount,
      timeout: quizState.timeoutCount,
      percent,
      hasMistakes,
    });

    // Save to SQLite if logged in
    if (window.QuizPlatform && window.QuizPlatform.getAuthToken()) {
      let pointsEarned = 0;
      const speedBonus =
        config.secondsPerQuestion <= 1 ? 6 : config.secondsPerQuestion <= 2 ? 4 : config.secondsPerQuestion <= 3 ? 2 : 0;
      for (const r of quizState.results) {
        if (r.status === "correct") {
          const lvl = r.level || 1;
          const base = lvl === 1 ? 5 : lvl === 2 ? 10 : lvl === 3 ? 15 : 20;
          const styleBonus = r.style === "missing" ? 3 : 0;
          pointsEarned += base + styleBonus + speedBonus;
        }
      }
      const gemsEarned = Math.floor(correct / 5) + (percent === 100 && total > 0 ? 3 : 0);
      const details = quizState.results.map((r) => ({
        eq: r.solvedText ? r.solvedText() : String(r.answer),
        userAnswer: r.userAnswer,
        status: r.status,
      }));
      window.QuizPlatform.api("/api/attempts", {
        method: "POST",
        body: JSON.stringify({
          quizType: "addition",
          modeLabel: config.diffMethod === "auto" ? "Auto" : `L${config.level}`,
          total,
          correct,
          wrong: quizState.wrongCount,
          timeout: quizState.timeoutCount,
          percent,
          avgSec,
          secondsPerQuestion: config.secondsPerQuestion,
          pointsEarned,
          gemsEarned,
          details,
        }),
      })
        .then((res) => {
          if (res.user) {
            window.QuizPlatform.setSession(window.QuizPlatform.getAuthToken(), res.user);
          }
          const rewardLine = isAr
            ? ` (+${formatDigits(res.pointsEarned)} نقطة، +${formatDigits(res.gemsEarned)} 💎)`
            : ` (+${res.pointsEarned} pts, +${res.gemsEarned} 💎)`;
          dialogPassBadgeEl.textContent += rewardLine;
          if (res.rankedUp && res.newRank) {
            window.QuizPlatform.sound.playRankUp();
            const rankTitle = isAr ? res.newRank.ar : res.newRank.en;
            dialogAdviceEl.textContent =
              (isAr ? `🎉 مبروك! ترقيت إلى لقب: ${res.newRank.avatar} ${rankTitle}! ` : `🎉 Rank Up! Unlocked: ${res.newRank.avatar} ${rankTitle}! `) +
              dialogAdviceEl.textContent;
          }
          if (res.dailyQuestCompleted) {
            dialogWeaknessesEl.textContent =
              (isAr ? "🎯 أنجزت التحدي اليومي (+٥٠ نقطة و +٥ 💎)! " : "🎯 Daily Quest Completed (+50 pts & +5 💎)! ") +
              dialogWeaknessesEl.textContent;
          }
        })
        .catch(() => {});
    }
  }

  function renderReviewList() {
    const isAr = config.lang === "ar";
    const items =
      quizState.activeFilter === "mistakes"
        ? quizState.results.filter((r) => r.status !== "correct")
        : quizState.results;

    if (items.length === 0) {
      reviewListEl.innerHTML = `<div class="review-item"><span>${
        isAr ? "لا توجد أخطاء في هذا الاختبار! 🎉" : "No mistakes in this quiz! 🎉"
      }</span></div>`;
      return;
    }

    reviewListEl.innerHTML = items
      .map((item) => {
        const eq = item.solvedText ? item.solvedText() : String(item.answer);
        let statusLabel = isAr ? "صحيح" : "Correct";
        let detail = "";

        if (item.status === "wrong") {
          statusLabel = isAr ? "خطأ" : "Wrong";
          detail = isAr
            ? `إجابتك: ${formatDigits(item.userAnswer)}`
            : `Your answer: ${item.userAnswer}`;
        } else if (item.status === "timeout") {
          statusLabel = isAr ? "انتهى الوقت" : "Timed Out";
          detail = isAr ? "لم تُجب" : "No answer";
        }

        return `
          <div class="review-item">
            <span class="review-eq" dir="${isAr ? "rtl" : "ltr"}">${eq}</span>
            <div class="review-meta">
              ${detail ? `<span style="color: var(--text-muted); font-size: 0.84rem;">${detail}</span>` : ""}
              <span class="badge-status ${item.status}">${statusLabel}</span>
            </div>
          </div>
        `;
      })
      .join("");
  }

  // Event Listeners
  playerNameInput.addEventListener("input", validateSetup);

  bindPillGroup("diff-method-group", (btn) => {
    config.diffMethod = btn.dataset.method;
    renderLevelPills();
  });

  bindPillGroup("operation-group", (btn) => {
    config.operation = btn.dataset.op;
  });

  bindPillGroup("qstyle-group", (btn) => {
    config.questionStyle = btn.dataset.qstyle;
  });

  bindPillGroup("duration-group", (btn) => {
    config.secondsPerQuestion = Number(btn.dataset.seconds);
  });

  bindPillGroup("count-group", (btn) => {
    config.questionCount = Number(btn.dataset.count);
  });

  bindPillGroup("font-group", (btn) => {
    applyNumeralFont(btn.dataset.font);
  });

  bindPillGroup("clock-style-group", (btn) => {
    applyClockStyle(btn.dataset.clockStyle);
  });

  document.getElementById("lang-switcher").addEventListener("click", (e) => {
    const btn = e.target.closest(".lang-btn");
    if (btn) applyLanguage(btn.dataset.lang);
  });

  document.getElementById("theme-switcher").addEventListener("click", (e) => {
    const btn = e.target.closest(".theme-dot");
    if (btn) applyTheme(btn.dataset.theme);
  });

  document.getElementById("dialog-close-x").addEventListener("click", closeResultDialog);
  document.getElementById("dialog-details-btn").addEventListener("click", closeResultDialog);
  document.getElementById("dialog-retry-btn").addEventListener("click", () => {
    closeResultDialog();
    startQuiz();
  });
  dialogRetryMistakesBtn.addEventListener("click", () => {
    closeResultDialog();
    const mistakes = quizState.results.filter((r) => r.status !== "correct");
    if (mistakes.length > 0) {
      startQuiz(shuffleArray(mistakes));
    }
  });
  resultDialogOverlay.addEventListener("click", (e) => {
    if (e.target === resultDialogOverlay) closeResultDialog();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !resultDialogOverlay.classList.contains("hidden")) {
      closeResultDialog();
    }
  });

  document.getElementById("setup-clear-history-btn").addEventListener("click", clearSessions);
  document.getElementById("clear-history-btn").addEventListener("click", clearSessions);

  function handleHistoryListClick(e) {
    const delBtn = e.target.closest(".history-delete-btn");
    if (!delBtn) return;
    deleteSessionAt(Number(delBtn.dataset.sessionIndex));
  }

  setupHistoryList.addEventListener("click", handleHistoryListClick);
  resultsHistoryList.addEventListener("click", handleHistoryListClick);

  bindPillGroup("review-filter", (btn) => {
    quizState.activeFilter = btn.dataset.filter;
    renderReviewList();
  });

  const ADD_TUTORIAL = [
    { icon: "➕", titleAr: "اختر التدرج والعملية", titleEn: "Pick Level & Style", descAr: "اختر جمع، طرح، أو ميكس مع أسلوب أكمل العدد الناقص.", descEn: "Choose +, -, mix or Missing Number mode." },
    { icon: "⚡", titleAr: "قبول تلقائي سريع", titleEn: "Instant Check", descAr: "تُحسب إجابتك فور كتابتها دون الضغط على Enter.", descEn: "Answers are checked automatically as you type." },
    { icon: "🌟", titleAr: "نجوم وكومبو", titleEn: "Combo & Stars", descAr: "احصل على سلسلة إجابات متتالية لتحصد ٣ نجوم واحتفالاً!", descEn: "Build streaks for ascending audio pitch and 3-star confetti!" }
  ];

  startBtn.addEventListener("click", () => {
    if (window.QuizPlatform && window.QuizPlatform.showTutorial) {
      window.QuizPlatform.showTutorial("addition", ADD_TUTORIAL, config.lang, () => startQuiz(), false);
    } else {
      startQuiz();
    }
  });
  const helpTutBtn = document.getElementById("help-tut-btn");
  if (helpTutBtn) {
    helpTutBtn.addEventListener("click", () => {
      if (window.QuizPlatform && window.QuizPlatform.showTutorial) {
        window.QuizPlatform.showTutorial("addition", ADD_TUTORIAL, config.lang, () => {}, true);
      }
    });
  }

  document.getElementById("quit-btn").addEventListener("click", () => {
    clearTimers();
    if (quizState.results.length > 0) {
      finishQuiz();
    } else {
      showScreen(setupScreen);
    }
  });

  document.getElementById("retry-same-btn").addEventListener("click", () => {
    startQuiz();
  });

  retryMistakesBtn.addEventListener("click", () => {
    const mistakes = quizState.results.filter((r) => r.status !== "correct");
    if (mistakes.length > 0) {
      startQuiz(shuffleArray(mistakes));
    }
  });

  document.getElementById("back-setup-btn").addEventListener("click", () => {
    showScreen(setupScreen);
  });

  answerInput.addEventListener("input", (e) => {
    const cleaned = normalizeDigits(e.target.value);
    setInputDigits(cleaned);
  });

  document.addEventListener("keydown", (e) => {
    if (!quizScreen.classList.contains("active") || quizState.locked) return;
    if (document.activeElement === answerInput) return;

    if (e.key === "Backspace") {
      e.preventDefault();
      setInputDigits(quizState.rawInput.slice(0, -1));
      answerInput.focus();
      return;
    }

    const normalized = normalizeDigits(e.key);
    if (normalized.length === 1) {
      e.preventDefault();
      setInputDigits(quizState.rawInput + normalized);
      answerInput.focus();
    }
  });

  document.getElementById("keypad").addEventListener("click", (e) => {
    const btn = e.target.closest(".key-btn");
    if (!btn || quizState.locked) return;
    const key = btn.dataset.key;

    if (key === "clear") {
      setInputDigits("");
    } else if (key === "back") {
      setInputDigits(quizState.rawInput.slice(0, -1));
    } else {
      setInputDigits(quizState.rawInput + key);
    }
    answerInput.focus();
  });

  function loadQuestionTimerResume() {
    function tick(now) {
      if (quizState.locked) return;
      const durationMs = config.secondsPerQuestion * 1000 + (quizState.extraTimeMs || 0);
      const elapsed = now - quizState.questionStartTime;
      const remaining = Math.max(0, durationMs - elapsed);
      const ratio = remaining / durationMs;
      clockProgressEl.style.strokeDashoffset = String(CLOCK_CIRCUMFERENCE * (1 - ratio));
      clockHandEl.style.transform = `rotate(${(1 - ratio) * 360}deg)`;
      timerTextEl.textContent = formatDigits((remaining / 1000).toFixed(1));
      if (remaining <= 0) {
        handleTimeout();
        return;
      }
      quizState.rafId = requestAnimationFrame(tick);
    }
    quizState.rafId = requestAnimationFrame(tick);
  }

  function refreshPowerUpsUI() {
    const bar = document.getElementById("powerups-bar");
    const freezeBtn = document.getElementById("use-freeze-btn");
    const shieldBtn = document.getElementById("use-shield-btn");
    if (!bar || !window.QuizPlatform || !window.QuizPlatform.getAuthToken()) return;
    const u = window.QuizPlatform.getCachedUser();
    const inv = (u && u.inventory) || {};
    const fQty = inv.freeze_time || 0;
    const sQty = inv.second_chance || 0;
    document.getElementById("freeze-qty").textContent = formatDigits(fQty);
    document.getElementById("shield-qty").textContent = formatDigits(sQty);
    freezeBtn.classList.toggle("hidden", fQty <= 0);
    shieldBtn.classList.toggle("hidden", sQty <= 0);
    bar.classList.toggle("hidden", fQty <= 0 && sQty <= 0);
  }

  const useFreezeBtn = document.getElementById("use-freeze-btn");
  if (useFreezeBtn) {
    useFreezeBtn.addEventListener("click", async () => {
      if (quizState.locked || !window.QuizPlatform) return;
      try {
        const res = await window.QuizPlatform.api("/api/shop/use", {
          method: "POST",
          body: JSON.stringify({ itemId: "freeze_time" }),
        });
        window.QuizPlatform.setSession(window.QuizPlatform.getAuthToken(), res.user);
        quizState.extraTimeMs = (quizState.extraTimeMs || 0) + 5000;
        window.QuizPlatform.sound.playPowerUp();
        refreshPowerUpsUI();
        answerInput.focus();
      } catch {}
    });
  }

  const useShieldBtn = document.getElementById("use-shield-btn");
  if (useShieldBtn) {
    useShieldBtn.addEventListener("click", async () => {
      if (quizState.locked || quizState.shieldActive || !window.QuizPlatform) return;
      try {
        const res = await window.QuizPlatform.api("/api/shop/use", {
          method: "POST",
          body: JSON.stringify({ itemId: "second_chance" }),
        });
        window.QuizPlatform.setSession(window.QuizPlatform.getAuthToken(), res.user);
        quizState.shieldActive = true;
        useShieldBtn.classList.add("active");
        window.QuizPlatform.sound.playPowerUp();
        refreshPowerUpsUI();
        answerInput.focus();
      } catch {}
    });
  }

  const soundToggleBtn = document.getElementById("sound-toggle-btn");
  if (soundToggleBtn && window.QuizPlatform) {
    soundToggleBtn.textContent = window.QuizPlatform.sound.isMuted() ? "🔇" : "🔊";
    soundToggleBtn.addEventListener("click", () => {
      window.QuizPlatform.sound.toggleMute();
      soundToggleBtn.textContent = window.QuizPlatform.sound.isMuted() ? "🔇" : "🔊";
    });
  }

  // Initialize
  if (window.QuizPlatform) {
    window.QuizPlatform.registerPWA();
    window.QuizPlatform.bindFullscreenButton();
    const cachedUser = window.QuizPlatform.getCachedUser();
    const backLink = document.getElementById("back-dash-link");
    if (window.QuizPlatform.getAuthToken() && cachedUser) {
      playerNameInput.value = cachedUser.displayName;
      config.playerName = cachedUser.displayName;
      if (backLink) backLink.href = "dashboard.html";
      refreshPowerUpsUI();
    } else if (backLink) {
      backLink.href = "index.html";
    }
  }
  applyTheme(config.theme);
  applyNumeralFont(config.numeralFont);
  applyClockStyle(config.clockStyle);
  applyLanguage(config.lang);
})();

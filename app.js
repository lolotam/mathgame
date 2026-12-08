(() => {
  const ARABIC_DIGITS = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];

  const SESSIONS_STORAGE_KEY = "mul_quiz_sessions_v1";
  const FONT_STORAGE_KEY = "mul_quiz_font_v1";
  const THEME_STORAGE_KEY = "mul_quiz_theme_v1";
  const CLOCK_STYLE_STORAGE_KEY = "mul_quiz_clock_style_v1";
  const LANG_STORAGE_KEY = "mul_quiz_lang_v1";

  const I18N = {
    ar: {
      pageTitle: "اختبار جدول الضرب السريع",
      appTitle: "اختبار جدول الضرب",
      appSubtitle: "تحدي السرعة والتركيز بدون الضغط على Enter",
      backHome: "→ ألعاب الحساب",
      themeMidnight: "سماوي",
      themeDaylight: "نهاري",
      themeEmerald: "زمردي",
      themeSunset: "غروب",
      themeViolet: "نيون",
      stepName: "١. اسم المتسابق",
      namePlaceholder: "اكتب اسم المتسابق هنا...",
      stepTables: "٢. اختر الجداول",
      btn1to5: "١ إلى ٥",
      btnAll: "الكل (١–١٢)",
      btnClear: "مسح",
      stepOp: "نوع العملية (الضرب / القسمة)",
      opMul: "الضرب فقط (×)",
      opMix: "ميكس (ضرب × وقسمة ÷)",
      opDiv: "القسمة فقط (÷)",
      stepRange: "نطاق الأرقام",
      range012: "من ٠ إلى ١٢",
      range112: "من ١ إلى ١٢",
      stepOrder: "ترتيب الأسئلة",
      orderRandom: "عشوائي",
      orderSeq: "مرتب",
      stepDuration: "مدة السؤال الواحد",
      sec1: "١ ثانية",
      sec2: "٢ ثانية",
      sec3: "٣ ثواني",
      sec4: "٤ ثواني",
      sec5: "٥ ثواني",
      stepCount: "عدد الأسئلة",
      countAll: "كل الأسئلة",
      count10: "١٠ أسئلة",
      count20: "٢٠ سؤال",
      count30: "٣٠ سؤال",
      stepFont: "خط الأرقام",
      stepClock: "ستايل الساعة (المؤقت)",
      clockClassic: "دائرية كلاسيك",
      clockNeon: "نيون مضيء",
      clockGold: "ذهبي فاخر",
      clockSquircle: "ساعة ذكية مربعة",
      autoAcceptInfo: "الإجابة تُقبل تلقائياً بمجرد كتابة الرقم (أو الرقمين) بدون الحاجة للضغط على Enter.",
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
      pageTitle: "Fast Multiplication & Division Quiz",
      appTitle: "Multiplication Quiz",
      appSubtitle: "Speed & focus challenge — no Enter key needed",
      backHome: "← Math Games",
      themeMidnight: "Ocean",
      themeDaylight: "Daylight",
      themeEmerald: "Emerald",
      themeSunset: "Sunset",
      themeViolet: "Neon",
      stepName: "1. Contestant Name",
      namePlaceholder: "Enter contestant name...",
      stepTables: "2. Select Tables",
      btn1to5: "1 to 5",
      btnAll: "All (1–12)",
      btnClear: "Clear",
      stepOp: "Operation Type (Multiply / Divide)",
      opMul: "Multiply Only (×)",
      opMix: "Mix (Multiply × & Divide ÷)",
      opDiv: "Divide Only (÷)",
      stepRange: "Number Range",
      range012: "0 to 12",
      range112: "1 to 12",
      stepOrder: "Question Order",
      orderRandom: "Random",
      orderSeq: "Sequential",
      stepDuration: "Time Per Question",
      sec1: "1 sec",
      sec2: "2 sec",
      sec3: "3 sec",
      sec4: "4 sec",
      sec5: "5 sec",
      stepCount: "Question Count",
      countAll: "All Questions",
      count10: "10 Questions",
      count20: "20 Questions",
      count30: "30 Questions",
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

  // State
  const config = {
    playerName: "",
    selectedTables: new Set([1, 2, 3, 4, 5]),
    operation: "mul",
    range: "0-12",
    order: "random",
    secondsPerQuestion: 3,
    questionCount: "all",
    numeralFont: localStorage.getItem(FONT_STORAGE_KEY) || "IBM Plex Sans Arabic",
    theme: localStorage.getItem(THEME_STORAGE_KEY) || "midnight",
    clockStyle: localStorage.getItem(CLOCK_STYLE_STORAGE_KEY) || "classic",
    lang: localStorage.getItem(LANG_STORAGE_KEY) || "ar",
  };

  let quizState = {
    questions: [],
    currentIndex: 0,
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

  /**
   * Format ASCII digits according to active language (Arabic-Indic in AR, ASCII in EN).
   */
  function formatDigits(value) {
    if (config.lang === "ar") {
      return String(value).replace(/\d/g, (d) => ARABIC_DIGITS[Number(d)]);
    }
    return String(value);
  }

  /**
   * Normalize ASCII, Arabic-Indic (٠-٩), and Extended Arabic-Indic (۰-۹) digits to ASCII 0-9.
   */
  function normalizeDigits(str) {
    return String(str)
      .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
      .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
      .replace(/\D/g, "");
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
  const tablesGrid = document.getElementById("tables-grid");
  const tablesHint = document.getElementById("tables-hint");
  const startBtn = document.getElementById("start-btn");
  const setupHistorySection = document.getElementById("setup-history-section");
  const setupHistoryList = document.getElementById("setup-history-list");
  const fontPreviewEl = document.getElementById("font-preview");

  const quizPlayerBadge = document.getElementById("quiz-player-badge");
  const questionCounterEl = document.getElementById("question-counter");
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
  const factorAEl = document.getElementById("factor-a");
  const questionOpEl = document.getElementById("question-op");
  const factorBEl = document.getElementById("factor-b");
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

  // Dialog elements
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

  function applyLanguage(lang) {
    config.lang = lang === "en" ? "en" : "ar";
    const isAr = config.lang === "ar";
    const dict = I18N[config.lang];

    document.documentElement.lang = config.lang;
    document.documentElement.dir = isAr ? "rtl" : "ltr";
    document.title = dict.pageTitle;
    localStorage.setItem(LANG_STORAGE_KEY, config.lang);

    // Direction of the math equation box follows the active language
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

    // Update keypad digit labels
    document.querySelectorAll("#keypad .key-btn[data-key]").forEach((btn) => {
      const k = btn.dataset.key;
      if (/^\d$/.test(k)) {
        btn.textContent = formatDigits(k);
      }
    });

    renderTablesGrid();
    validateSetup();
    renderSessionsHistory();
    if (resultsScreen.classList.contains("active")) {
      renderReviewList();
    }
  }

  function applyClockStyle(styleName) {
    config.clockStyle = styleName;
    if (clockTimerEl) {
      clockTimerEl.dataset.clockStyle = styleName;
    }
    localStorage.setItem(CLOCK_STYLE_STORAGE_KEY, styleName);

    const styleBtns = document.querySelectorAll("#clock-style-group .pill-btn");
    styleBtns.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.clockStyle === styleName);
    });
  }

  function applyTheme(themeName) {
    config.theme = themeName;
    document.documentElement.dataset.theme = themeName;
    localStorage.setItem(THEME_STORAGE_KEY, themeName);

    const themeBtns = document.querySelectorAll("#theme-switcher .theme-dot");
    themeBtns.forEach((btn) => {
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

    const fontBtns = document.querySelectorAll("#font-group .pill-btn");
    fontBtns.forEach((btn) => {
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
              const tablesText = (s.tables || [])
                .map((t) => formatDigits(t))
                .join(isAr ? "، " : ", ");
              const pctSign = isAr ? "٪" : "%";
              const subText = isAr
                ? `الجداول: ${tablesText} • ${formatDigits(s.secondsPerQuestion)} ث/سؤال • ${formatSessionDate(s.dateIso)}`
                : `Tables: ${tablesText} • ${s.secondsPerQuestion}s/q • ${formatSessionDate(s.dateIso)}`;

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

  // Render table buttons 1..12
  function renderTablesGrid() {
    tablesGrid.innerHTML = "";
    for (let n = 1; n <= 12; n++) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "table-btn" + (config.selectedTables.has(n) ? " selected" : "");
      btn.textContent = formatDigits(n);
      btn.dataset.table = String(n);
      btn.setAttribute("aria-pressed", String(config.selectedTables.has(n)));
      btn.addEventListener("click", () => {
        if (config.selectedTables.has(n)) {
          config.selectedTables.delete(n);
        } else {
          config.selectedTables.add(n);
        }
        renderTablesGrid();
        validateSetup();
      });
      tablesGrid.appendChild(btn);
    }
  }

  function validateSetup() {
    const isAr = config.lang === "ar";
    const nameVal = playerNameInput.value.trim();
    config.playerName = nameVal;
    const hasName = nameVal.length > 0;
    const hasTables = config.selectedTables.size > 0;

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

    startBtn.disabled = !(hasName && hasTables);
    if (!hasTables) {
      tablesHint.textContent = isAr
        ? "اختر جدول ضرب واحد على الأقل للبدء."
        : "Select at least one table to start.";
      tablesHint.classList.add("error");
    } else {
      const sorted = Array.from(config.selectedTables).sort((a, b) => a - b);
      const joined = sorted.map((n) => formatDigits(n)).join(isAr ? "، " : ", ");
      tablesHint.textContent = isAr
        ? `الجداول المختارة: ${joined}`
        : `Selected tables: ${joined}`;
      tablesHint.classList.remove("error");
    }
  }

  // Pill group helper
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

  function buildQuestionPool() {
    const tables = Array.from(config.selectedTables).sort((a, b) => a - b);
    const minFactor = config.range === "0-12" ? 0 : 1;
    let pool = [];

    for (const a of tables) {
      for (let b = minFactor; b <= 12; b++) {
        if (config.operation === "mul" || config.operation === "mix") {
          pool.push({
            a,
            b,
            table: a,
            op: "×",
            left: a,
            right: b,
            answer: a * b,
          });
        }
        if (config.operation === "div" || config.operation === "mix") {
          pool.push({
            a,
            b,
            table: a,
            op: "÷",
            left: a * b,
            right: a,
            answer: b,
          });
        }
      }
    }

    if (config.order === "random") {
      pool = shuffleArray(pool);
    }

    // Spaced Repetition: inject due missed questions at the front for mastery
    if (window.QuizPlatform && window.QuizPlatform.spacedRepetition && config.order === "random") {
      const due = window.QuizPlatform.spacedRepetition.getDueQuestions("multiplication", 3);
      const duePool = due
        .filter((d) => (config.operation === "mul" ? d.op === "×" : config.operation === "div" ? d.op === "÷" : d.op === "×" || d.op === "÷"))
        .map((d) => ({
          a: d.op === "÷" ? d.right : d.left,
          b: d.op === "÷" ? d.answer : d.right,
          table: d.op === "÷" ? d.right : d.left,
          op: d.op,
          left: d.left,
          right: d.right,
          answer: d.answer,
          isReview: true,
        }));
      if (duePool.length) pool = [...duePool, ...pool];
    }

    if (config.questionCount !== "all") {
      const targetCount = Number(config.questionCount);
      if (pool.length >= targetCount) {
        pool = pool.slice(0, targetCount);
      } else {
        const extended = [...pool];
        while (extended.length < targetCount) {
          extended.push(...shuffleArray(pool));
        }
        pool = extended.slice(0, targetCount);
      }
    }

    return pool;
  }

  function startQuiz(customPool = null) {
    const nameVal = playerNameInput.value.trim();
    if (!nameVal) {
      validateSetup();
      playerNameInput.focus();
      return;
    }
    config.playerName = nameVal;

    clearTimers();
    const questions = customPool || buildQuestionPool();
    if (questions.length === 0) return;

    quizPlayerBadge.textContent = config.playerName;

    quizState = {
      questions,
      currentIndex: 0,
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

    if (quizState.currentIndex >= quizState.questions.length) {
      finishQuiz();
      return;
    }

    const q = quizState.questions[quizState.currentIndex];
    const total = quizState.questions.length;

    questionCounterEl.textContent =
      config.lang === "ar"
        ? `السؤال ${formatDigits(quizState.currentIndex + 1)} من ${formatDigits(total)}`
        : `Question ${quizState.currentIndex + 1} of ${total}`;
    quizProgressBar.style.width = `${(quizState.currentIndex / total) * 100}%`;

    factorAEl.textContent = formatDigits(q.left);
    questionOpEl.textContent = q.op;
    factorBEl.textContent = formatDigits(q.right);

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

  function handleTimeout() {
    if (quizState.locked) return;
    quizState.locked = true;
    clearTimers();

    const q = quizState.questions[quizState.currentIndex];
    quizState.timeoutCount++;
    quizState.comboStreak = 0;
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
    const q = quizState.questions[quizState.currentIndex];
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
    if (quizState.locked) return;
    const q = quizState.questions[quizState.currentIndex];
    const maxLen = String(q.answer).length;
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
      const nextSec = Math.max(1, config.secondsPerQuestion - 1);
      return {
        weaknesses: isAr
          ? "لا توجد نقاط ضعف! أجبت على جميع الأسئلة بشكل صحيح وفي الوقت المحدد."
          : "No weaknesses! You answered every question correctly and on time.",
        advice:
          config.secondsPerQuestion > 1
            ? isAr
              ? `أداؤك متقن جداً! جرّب تحدي نفسك بتقليل مدة السؤال إلى ${formatDigits(nextSec)} ثانية أو إضافة جداول أصعب.`
              : `Outstanding accuracy! Challenge yourself by lowering time per question to ${nextSec}s or adding harder tables.`
            : isAr
              ? "سرعة ودقة مذهلة في أسرع توقيت (١ ثانية)! حافظ على هذا المستوى."
              : "Incredible speed and accuracy at the fastest 1-second pace! Keep it up.",
      };
    }

    const tableMisses = new Map();
    for (const item of misses) {
      const tbl = item.table ?? item.a;
      tableMisses.set(tbl, (tableMisses.get(tbl) || 0) + 1);
    }

    const sortedTables = Array.from(tableMisses.entries()).sort((a, b) => b[1] - a[1]);
    const topWeak = sortedTables
      .slice(0, 3)
      .map(([tbl, count]) =>
        isAr
          ? `جدول ${formatDigits(tbl)} (${formatDigits(count)} ${count === 1 ? "سؤال" : "أسئلة"})`
          : `Table ${tbl} (${count} ${count === 1 ? "question" : "questions"})`
      )
      .join(isAr ? "، " : ", ");

    let weaknessText = isAr
      ? `أكثر الجداول التي تحتاج تركيزاً: ${topWeak}.`
      : `Tables needing the most focus: ${topWeak}.`;

    if (timeoutCount > wrongCount) {
      weaknessText += isAr
        ? ` كما انتهى الوقت في ${formatDigits(timeoutCount)} ${timeoutCount === 1 ? "سؤال" : "أسئلة"} قبل إكمال الإجابة.`
        : ` Time also ran out on ${timeoutCount} ${timeoutCount === 1 ? "question" : "questions"}.`;
    }

    let adviceText = "";
    const weakestTable = sortedTables[0][0];
    if (timeoutCount > wrongCount && config.secondsPerQuestion < 5) {
      adviceText = isAr
        ? `يبدو أن الفكرة واضحة لديك لكن الوقت ضيق؛ جرّب زيادة مدة السؤال إلى ${formatDigits(config.secondsPerQuestion + 1)} ثواني ثم ارجع لتقليلها تدريجياً، وتدرّب على جدول ${formatDigits(weakestTable)} بمفرده.`
        : `Your accuracy is solid, just tight on time. Try increasing time to ${config.secondsPerQuestion + 1}s and practicing Table ${weakestTable} on its own.`;
    } else if (percent >= 75) {
      adviceText = isAr
        ? `أداؤك جيد جداً! اضغط على "تدرب على الأخطاء فقط" لتثبيت جدول ${formatDigits(weakestTable)} والوصول إلى ١٠٠٪.`
        : `Great job! Click "Practice Mistakes Only" to master Table ${weakestTable} and reach 100%.`;
    } else {
      adviceText = isAr
        ? `ننصحك باختيار جدول ${formatDigits(weakestTable)} فقط بترتيب منتظم ومدة ${formatDigits(Math.max(4, config.secondsPerQuestion))} ثواني حتى تحفظه، ثم جرب الاختبار العشوائي.`
        : `We recommend practicing Table ${weakestTable} alone in sequential order with ${Math.max(4, config.secondsPerQuestion)}s per question, then switching back to random.`;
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
      resultsSubtitleEl.textContent = isAr
        ? "سرعة ودقة مبهرة."
        : "Amazing speed and accuracy.";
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
        ? "جرب زيادة مدة السؤال قليلاً أو التدرب على جدول واحد في كل مرة."
        : "Try increasing time per question or practicing one table at a time.";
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
      tables: Array.from(config.selectedTables).sort((a, b) => a - b),
      operation: config.operation,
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
          const tbl = r.table ?? r.a;
          const base = tbl <= 5 ? 5 : tbl <= 9 ? 10 : 12;
          const opBonus = r.op === "÷" ? 3 : 0;
          pointsEarned += base + opBonus + speedBonus;
        }
      }
      const gemsEarned = Math.floor(correct / 5) + (percent === 100 && total > 0 ? 3 : 0);
      const details = quizState.results.map((r) => ({
        eq: `${r.left ?? r.a} ${r.op || "×"} ${r.right ?? r.b} = ${r.answer}`,
        userAnswer: r.userAnswer,
        status: r.status,
      }));
      window.QuizPlatform.api("/api/attempts", {
        method: "POST",
        body: JSON.stringify({
          quizType: "multiplication",
          modeLabel: config.operation === "mix" ? "× ÷" : config.operation === "div" ? "÷" : "×",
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
        const left = item.left ?? item.a;
        const right = item.right ?? item.b;
        const op = item.op || "×";
        const eq = `${formatDigits(left)} ${op} ${formatDigits(right)} = ${formatDigits(item.answer)}`;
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

  document.getElementById("select-1-5").addEventListener("click", () => {
    config.selectedTables = new Set([1, 2, 3, 4, 5]);
    renderTablesGrid();
    validateSetup();
  });

  document.getElementById("select-all").addEventListener("click", () => {
    config.selectedTables = new Set([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
    renderTablesGrid();
    validateSetup();
  });

  document.getElementById("clear-all").addEventListener("click", () => {
    config.selectedTables.clear();
    renderTablesGrid();
    validateSetup();
  });

  bindPillGroup("operation-group", (btn) => {
    config.operation = btn.dataset.op;
  });

  bindPillGroup("range-group", (btn) => {
    config.range = btn.dataset.range;
  });

  bindPillGroup("order-group", (btn) => {
    config.order = btn.dataset.order;
  });

  bindPillGroup("duration-group", (btn) => {
    config.secondsPerQuestion = Number(btn.dataset.seconds);
  });

  bindPillGroup("count-group", (btn) => {
    config.questionCount = btn.dataset.count;
  });

  bindPillGroup("font-group", (btn) => {
    applyNumeralFont(btn.dataset.font);
  });

  bindPillGroup("clock-style-group", (btn) => {
    applyClockStyle(btn.dataset.clockStyle);
  });

  document.getElementById("lang-switcher").addEventListener("click", (e) => {
    const btn = e.target.closest(".lang-btn");
    if (!btn) return;
    applyLanguage(btn.dataset.lang);
  });

  document.getElementById("theme-switcher").addEventListener("click", (e) => {
    const btn = e.target.closest(".theme-dot");
    if (!btn) return;
    applyTheme(btn.dataset.theme);
  });

  document.getElementById("dialog-close-x").addEventListener("click", closeResultDialog);
  document.getElementById("dialog-details-btn").addEventListener("click", closeResultDialog);
  document.getElementById("dialog-retry-btn").addEventListener("click", () => {
    closeResultDialog();
    startQuiz();
  });
  dialogRetryMistakesBtn.addEventListener("click", () => {
    closeResultDialog();
    const mistakes = quizState.results
      .filter((r) => r.status !== "correct")
      .map((r) => ({
        a: r.a,
        b: r.b,
        table: r.table ?? r.a,
        op: r.op || "×",
        left: r.left ?? r.a,
        right: r.right ?? r.b,
        answer: r.answer,
      }));
    if (mistakes.length > 0) {
      startQuiz(config.order === "random" ? shuffleArray(mistakes) : mistakes);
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

  const MUL_TUTORIAL = [
    { icon: "🎯", titleAr: "اختر الجداول والنوع", titleEn: "Pick Tables & Mode", descAr: "حدد جداول الضرب أو القسمة وسرعة كل سؤال.", descEn: "Choose tables, multiply/divide mode, and seconds per question." },
    { icon: "⚡", titleAr: "إجابة فورية بدون Enter", titleEn: "Auto-Accept Answer", descAr: "اكتب الرقم وسيتم التحقق منه فوراً عند اكتمال الخانات.", descEn: "Type digits and answers submit automatically with no Enter needed." },
    { icon: "🔥", titleAr: "ارفع الكومبو والنجوم", titleEn: "Combo & Stars", descAr: "كل إجابة متتالية ترفع النغمة وتمنحك ٣ نجوم عند ٨٥٪+.", descEn: "Consecutive hits pitch up your combo sound and earn up to 3 stars!" }
  ];

  startBtn.addEventListener("click", () => {
    if (window.QuizPlatform && window.QuizPlatform.showTutorial) {
      window.QuizPlatform.showTutorial("multiplication", MUL_TUTORIAL, config.lang, () => startQuiz(), false);
    } else {
      startQuiz();
    }
  });
  const helpTutBtn = document.getElementById("help-tut-btn");
  if (helpTutBtn) {
    helpTutBtn.addEventListener("click", () => {
      if (window.QuizPlatform && window.QuizPlatform.showTutorial) {
        window.QuizPlatform.showTutorial("multiplication", MUL_TUTORIAL, config.lang, () => {}, true);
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
    const mistakes = quizState.results
      .filter((r) => r.status !== "correct")
      .map((r) => ({
        a: r.a,
        b: r.b,
        table: r.table ?? r.a,
        op: r.op || "×",
        left: r.left ?? r.a,
        right: r.right ?? r.b,
        answer: r.answer,
      }));
    if (mistakes.length > 0) {
      startQuiz(config.order === "random" ? shuffleArray(mistakes) : mistakes);
    }
  });

  document.getElementById("back-setup-btn").addEventListener("click", () => {
    showScreen(setupScreen);
  });

  // Direct input handling (supports both English 0-9 and Arabic ٠-٩)
  answerInput.addEventListener("input", (e) => {
    const cleaned = normalizeDigits(e.target.value);
    setInputDigits(cleaned);
  });

  // Allow typing anywhere while quiz screen is active even if input loses focus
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

  // On-screen keypad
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

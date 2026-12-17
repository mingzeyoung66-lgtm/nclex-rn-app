(function () {
  "use strict";

  const STORAGE_KEY = "nclex_rn_v6_state_v1";
  const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

  // Anti-scrape / rapid-crawl monitoring state
  let guardActive = false;
  let guardTimer = null;
  let recentViewTimestamps = [];
  let recentViolationTimestamps = [];

  const DOMAINS = [
    { zh: "成人护理", en: "Adult Health" },
    { zh: "妇儿护理", en: "Maternal & Child Health" },
    { zh: "基础护理", en: "Fundamentals" },
    { zh: "委派、法律与管理", en: "Leadership & Management" },
    { zh: "药理学", en: "Pharmacology" },
    { zh: "精神心理", en: "Mental Health" }
  ];

  const DEFAULT_FSRS_SETTINGS = {
    retention: 0.90,
    dailyLimit: 50,
    dailyNewLimit: 20,
    maxInterval: 365,
    w: [0.4, 0.6, 2.4, 5.8, 4.93, 0.94, 0.86, 0.01, 1.49, 0.14, 0.94, 2.18, 0.05, 0.34, 1.26, 0.29, 2.61]
  };

  const questions = (Array.isArray(window.NCLEX_QUESTIONS) ? window.NCLEX_QUESTIONS : []).map((q) => ({
    ...q,
    difficulty: Math.max(1, Math.min(5, Number(q.difficulty) || 3)),
    parts: Array.isArray(q.parts) && q.parts.length
      ? q.parts
      : [{ label: "Response", options: q.options || [], keys: q.correct || [], n: q.type === "single" ? 1 : null }]
  }));
  const questionMap = new Map(questions.map((q) => [q.id, q]));
  const medRootCards = (Array.isArray(window.MED_ROOT_CARDS) ? window.MED_ROOT_CARDS : [])
    .slice()
    .sort((a, b) => a.term.replace(/^-/, "").localeCompare(b.term.replace(/^-/, ""), "en"));
  const ROOT_CAT_LABELS = { all: "全部", prefix: "前缀", root: "词根", suffix: "后缀", abbr: "临床缩写" };
  let studySubTab = "ncjmm";

  const VALID_TABS = ["qbank", "study", "review", "bookmarks", "profile"];

  function createDefaultCheckpoints() {
    return {
      lastTab: "qbank",
      filters: {
        domains: DOMAINS.map((d) => d.zh),
        format: "all",
        scope: "all",
        diff: "all",
        count: 10,
        mode: "practice"
      },
      lastQuestionByModule: {},
      activeSession: null,
      roots: { category: "all", mode: "fsrs", azIndex: 0, lastRootId: null },
      study: { subTab: "ncjmm", catFilters: {} },
      review: { subTab: "fsrs", fsrsDomain: "all", bookmarkDomain: "all" }
    };
  }

  function normalizeCheckpoints(raw) {
    const def = createDefaultCheckpoints();
    if (!raw || typeof raw !== "object") return def;
    const validDomainSet = new Set(DOMAINS.map((d) => d.zh));
    const rawFilters = raw.filters && typeof raw.filters === "object" ? raw.filters : {};
    const parsedDomains = Array.isArray(rawFilters.domains)
      ? rawFilters.domains.filter((d) => validDomainSet.has(d))
      : def.filters.domains;

    const rawRoots = raw.roots && typeof raw.roots === "object" ? raw.roots : {};
    const rawStudy = raw.study && typeof raw.study === "object" ? raw.study : {};
    const rawReview = raw.review && typeof raw.review === "object" ? raw.review : {};

    return {
      lastTab: VALID_TABS.includes(raw.lastTab) ? raw.lastTab : def.lastTab,
      filters: {
        domains: parsedDomains,
        format: typeof rawFilters.format === "string" ? rawFilters.format : def.filters.format,
        scope: typeof rawFilters.scope === "string" ? rawFilters.scope : def.filters.scope,
        diff: rawFilters.diff !== undefined ? String(rawFilters.diff) : def.filters.diff,
        count: Number(rawFilters.count) > 0 ? Number(rawFilters.count) : def.filters.count,
        mode: rawFilters.mode === "exam" ? "exam" : "practice"
      },
      lastQuestionByModule:
        raw.lastQuestionByModule && typeof raw.lastQuestionByModule === "object" && !Array.isArray(raw.lastQuestionByModule)
          ? { ...raw.lastQuestionByModule }
          : {},
      activeSession:
        raw.activeSession && typeof raw.activeSession === "object" && Array.isArray(raw.activeSession.questionIds)
          ? raw.activeSession
          : null,
      roots: {
        category: ["all", "prefix", "root", "suffix", "abbr"].includes(rawRoots.category) ? rawRoots.category : "all",
        mode: ["fsrs", "az", "list"].includes(rawRoots.mode) ? rawRoots.mode : "fsrs",
        azIndex: Math.max(0, Math.floor(Number(rawRoots.azIndex) || 0)),
        lastRootId: typeof rawRoots.lastRootId === "string" ? rawRoots.lastRootId : null
      },
      study: {
        subTab: typeof rawStudy.subTab === "string" && rawStudy.subTab ? rawStudy.subTab : "ncjmm",
        catFilters:
          rawStudy.catFilters && typeof rawStudy.catFilters === "object" && !Array.isArray(rawStudy.catFilters)
            ? { ...rawStudy.catFilters }
            : {}
      },
      review: {
        subTab: rawReview.subTab === "wrong" ? "wrong" : "fsrs",
        fsrsDomain: typeof rawReview.fsrsDomain === "string" && rawReview.fsrsDomain ? rawReview.fsrsDomain : "all",
        bookmarkDomain: typeof rawReview.bookmarkDomain === "string" && rawReview.bookmarkDomain ? rawReview.bookmarkDomain : "all"
      }
    };
  }

  // Persistent user state (strictly progress/bookmarks/FSRS/checkpoints only, no question text)
  let state = {
    progress: {}, // { [id]: { selected: number[], isCorrect: boolean, attempts: number, lastAt: number } }
    bookmarks: [], // string[]
    wrongIds: [], // string[]
    fsrs: {}, // { [id]: { due, stability, difficulty, reps, lapses, state } }
    rootFsrs: {}, // { [rootId]: { due, lastReview, stability, difficulty, reps, lapses, state } }
    fsrsSettings: { ...DEFAULT_FSRS_SETTINGS },
    dailyStats: {}, // { ["YYYY-MM-DD"]: { total: number, correct: number } }
    checkpoints: createDefaultCheckpoints(),
    bookmarksUpdatedAt: 0,
    wrongIdsUpdatedAt: 0,
    clientUpdatedAt: 0,
    uworldOverrides: {} // { [id]: { type, rawType, options, correct, numericAnswer, stemImageSplit, needsSetup, rationaleEn } }
  };

  // Builder filters
  let filters = {
    domains: new Set(DOMAINS.map((d) => d.zh)),
    format: "all",
    scope: "all",
    diff: "all",
    count: 10,
    mode: "practice"
  };

  // Active session state
  let session = null;
  let timerHandle = null;
  let bookmarkFilterDomain = "all";
  let fsrsDomainFilter = "all";
  let fsrsShowOptions = false;
  let fsrsFlipped = false;
  let currentFsrsQuestionId = null;

  // Medical Roots Flashcard state
  let rootsCategory = "all";
  let rootsMode = "fsrs"; // "fsrs" | "az" | "list"
  let rootsAzIndex = 0;
  let rootsFlipped = false;
  let currentRootId = null;

  function getStateStorageKey() {
    return window.RNCloudSync && typeof window.RNCloudSync.getStorageKey === "function"
      ? window.RNCloudSync.getStorageKey(STORAGE_KEY)
      : STORAGE_KEY;
  }

  // --- Persistence ---
  function loadState() {
    try {
      const raw = localStorage.getItem(getStateStorageKey());
      if (raw) {
        const parsed = JSON.parse(raw);
        state.progress = parsed.progress || {};
        state.bookmarks = Array.isArray(parsed.bookmarks) ? parsed.bookmarks : [];
        state.wrongIds = Array.isArray(parsed.wrongIds) ? parsed.wrongIds : [];
        state.fsrs = parsed.fsrs || {};
        state.rootFsrs = parsed.rootFsrs || {};
        state.fsrsSettings = { ...DEFAULT_FSRS_SETTINGS, ...(parsed.fsrsSettings || {}) };
        state.dailyStats = parsed.dailyStats && typeof parsed.dailyStats === "object" && !Array.isArray(parsed.dailyStats) ? parsed.dailyStats : {};
        state.checkpoints = normalizeCheckpoints(parsed.checkpoints);
        state.bookmarksUpdatedAt = Number(parsed.bookmarksUpdatedAt) || 0;
        state.wrongIdsUpdatedAt = Number(parsed.wrongIdsUpdatedAt) || 0;
        state.clientUpdatedAt = Number(parsed.clientUpdatedAt) || 0;
        state.uworldOverrides = parsed.uworldOverrides && typeof parsed.uworldOverrides === "object" ? parsed.uworldOverrides : {};
      } else {
        state.checkpoints = createDefaultCheckpoints();
      }

      const cp = state.checkpoints;
      filters.domains = new Set(cp.filters.domains);
      filters.format = cp.filters.format;
      filters.scope = cp.filters.scope;
      filters.diff = cp.filters.diff;
      filters.count = cp.filters.count;
      filters.mode = cp.filters.mode;

      rootsCategory = cp.roots.category;
      rootsMode = cp.roots.mode;
      rootsAzIndex = cp.roots.azIndex;
      currentRootId = cp.roots.lastRootId;

      studySubTab = cp.study.subTab;
      window.__studyCatFilter = { ...(cp.study.catFilters || {}) };

      fsrsDomainFilter = cp.review.fsrsDomain;
      bookmarkFilterDomain = cp.review.bookmarkDomain;

      applyAllUworldOverrides();
    } catch (e) {
      console.warn("Failed to load state:", e);
    }
  }

  function syncFiltersToCheckpoints() {
    if (!state.checkpoints) state.checkpoints = createDefaultCheckpoints();
    state.checkpoints.filters = {
      domains: Array.from(filters.domains),
      format: filters.format,
      scope: filters.scope,
      diff: String(filters.diff),
      count: Number(filters.count) || 10,
      mode: filters.mode === "exam" ? "exam" : "practice"
    };
  }

  function syncRootsToCheckpoints() {
    if (!state.checkpoints) state.checkpoints = createDefaultCheckpoints();
    state.checkpoints.roots = {
      category: rootsCategory,
      mode: rootsMode,
      azIndex: Math.max(0, Math.floor(Number(rootsAzIndex) || 0)),
      lastRootId: currentRootId || null
    };
  }

  function syncStudyToCheckpoints() {
    if (!state.checkpoints) state.checkpoints = createDefaultCheckpoints();
    state.checkpoints.study = {
      subTab: studySubTab,
      catFilters: window.__studyCatFilter && typeof window.__studyCatFilter === "object" ? { ...window.__studyCatFilter } : {}
    };
  }

  function syncReviewToCheckpoints(subTab) {
    if (!state.checkpoints) state.checkpoints = createDefaultCheckpoints();
    const prevSub = state.checkpoints.review ? state.checkpoints.review.subTab : "fsrs";
    state.checkpoints.review = {
      subTab: subTab || prevSub || "fsrs",
      fsrsDomain: fsrsDomainFilter || "all",
      bookmarkDomain: bookmarkFilterDomain || "all"
    };
  }

  function serializeActiveSession(sess) {
    if (!sess || sess.finished || !Array.isArray(sess.questions) || !sess.questions.length) return null;
    const answersCopy = {};
    Object.entries(sess.answers || {}).forEach(([idxKey, a]) => {
      if (!a || typeof a !== "object") return;
      const entry = {
        selected: Array.isArray(a.selected) ? a.selected.slice() : [],
        submitted: Boolean(a.submitted),
        isCorrect: Boolean(a.isCorrect)
      };
      if (Array.isArray(a.partSelections)) {
        entry.partSelections = a.partSelections.map((arr) => (Array.isArray(arr) ? arr.slice() : []));
      }
      if (a.numericValue !== undefined) entry.numericValue = a.numericValue;
      if (a.selfGraded !== undefined) entry.selfGraded = a.selfGraded;
      if (a.partialText !== undefined) entry.partialText = a.partialText;
      if (typeof a.revealedImgCount === "number") entry.revealedImgCount = a.revealedImgCount;
      answersCopy[idxKey] = entry;
    });

    return {
      isCat: Boolean(sess.isCat),
      mode: sess.mode || "practice",
      label: sess.label || "练习模式",
      questionIds: sess.questions.map((q) => q.id),
      index: Math.max(0, Math.min(sess.questions.length - 1, Number(sess.index) || 0)),
      answers: answersCopy,
      seconds: Math.max(0, Number(sess.seconds) || 0),
      catState: sess.isCat
        ? {
            targetCount: sess.targetCount,
            theta: sess.theta,
            targetDiff: sess.targetDiff,
            usedIds: Array.from(sess.usedIds || []),
            history: Array.isArray(sess.history) ? sess.history.slice() : []
          }
        : null,
      updatedAt: Date.now()
    };
  }

  function saveActiveSessionCheckpoint() {
    if (!state.checkpoints) state.checkpoints = createDefaultCheckpoints();
    if (!session || session.finished) return;
    state.checkpoints.activeSession = serializeActiveSession(session);
    saveState();
  }

  function clearActiveSessionCheckpoint() {
    if (!state.checkpoints) state.checkpoints = createDefaultCheckpoints();
    state.checkpoints.activeSession = null;
    saveState();
  }

  function recordModuleLastQuestion(q) {
    if (!q || !q.id) return;
    if (!state.checkpoints) state.checkpoints = createDefaultCheckpoints();
    if (!state.checkpoints.lastQuestionByModule) state.checkpoints.lastQuestionByModule = {};
    const now = Date.now();
    if (q.domainZh) {
      state.checkpoints.lastQuestionByModule[`domain:${q.domainZh}`] = { questionId: q.id, updatedAt: now };
    }
    if (q.questionType) {
      state.checkpoints.lastQuestionByModule[`format:${q.questionType}`] = { questionId: q.id, updatedAt: now };
    }
    if (q.questionType === "uworld" && q.uworldGroup) {
      state.checkpoints.lastQuestionByModule[`format:uworld-${q.uworldGroup}`] = { questionId: q.id, updatedAt: now };
    }
  }

  function getValidActiveSessionSummary() {
    const saved = state.checkpoints && state.checkpoints.activeSession;
    if (!saved || !Array.isArray(saved.questionIds) || !saved.questionIds.length) return null;
    const resolved = saved.questionIds.map((id) => questionMap.get(id)).filter(Boolean);
    if (!resolved.length) return null;
    const total = saved.isCat && saved.catState && saved.catState.targetCount
      ? Math.min(saved.catState.targetCount, questions.length)
      : resolved.length;
    const idx = Math.max(0, Math.min(resolved.length - 1, Number(saved.index) || 0));
    const answeredCount = Object.values(saved.answers || {}).filter((a) => a && a.submitted).length;
    return {
      label: saved.label || "练习模式",
      mode: saved.mode || "practice",
      isCat: Boolean(saved.isCat),
      currentNum: idx + 1,
      total,
      answeredCount,
      seconds: Math.max(0, Number(saved.seconds) || 0),
      updatedAt: saved.updatedAt || 0
    };
  }

  function resumeActiveSession() {
    const saved = state.checkpoints && state.checkpoints.activeSession;
    if (!saved || !Array.isArray(saved.questionIds) || !saved.questionIds.length) return;
    const resolved = saved.questionIds.map((id) => questionMap.get(id)).filter(Boolean);
    if (!resolved.length) {
      clearActiveSessionCheckpoint();
      renderQbank();
      return;
    }

    const restoredAnswers = {};
    Object.entries(saved.answers || {}).forEach(([k, v]) => {
      if (v && typeof v === "object") restoredAnswers[k] = { ...v };
    });

    if (saved.isCat && saved.catState) {
      session = {
        isCat: true,
        finished: false,
        mode: "cat",
        label: saved.label || "CAT 自适应模考",
        targetCount: saved.catState.targetCount || Math.min(30, questions.length),
        theta: typeof saved.catState.theta === "number" ? saved.catState.theta : 0.0,
        targetDiff: saved.catState.targetDiff || 3,
        usedIds: new Set(Array.isArray(saved.catState.usedIds) ? saved.catState.usedIds : resolved.map((q) => q.id)),
        questions: resolved,
        history: Array.isArray(saved.catState.history) ? saved.catState.history.slice() : [],
        index: Math.max(0, Math.min(resolved.length - 1, Number(saved.index) || 0)),
        answers: restoredAnswers,
        seconds: Math.max(0, Number(saved.seconds) || 0),
        paused: false
      };
    } else {
      session = {
        isCat: false,
        finished: false,
        mode: saved.mode || "practice",
        label: saved.label || (saved.mode === "exam" ? "考试模式" : "练习模式"),
        questions: resolved,
        index: Math.max(0, Math.min(resolved.length - 1, Number(saved.index) || 0)),
        answers: restoredAnswers,
        seconds: Math.max(0, Number(saved.seconds) || 0),
        paused: false
      };
    }
    enterPracticeView();
  }

  function applySingleUworldOverride(q, ov) {
    if (!q || !ov) return;
    if (ov.type) q.type = ov.type;
    if (ov.rawType) q.rawType = ov.rawType;
    if (Array.isArray(ov.options)) q.options = ov.options.slice();
    if (Array.isArray(ov.correct)) q.correct = ov.correct.slice();
    if (ov.numericAnswer !== undefined) q.numericAnswer = ov.numericAnswer;
    if (typeof ov.stemImageSplit === "number") q.stemImageSplit = ov.stemImageSplit;
    if (typeof ov.needsSetup === "boolean") q.needsSetup = ov.needsSetup;
    if (typeof ov.rationaleEn === "string") q.rationaleEn = ov.rationaleEn;
    q.parts = [
      {
        label: "Response",
        options: q.options || [],
        keys: q.correct || [],
        n: q.type === "single" ? 1 : null
      }
    ];
  }

  function applyAllUworldOverrides() {
    Object.entries(state.uworldOverrides || {}).forEach(([id, ov]) => {
      const q = questionMap.get(id);
      // Do not overwrite already-repaired native questions with legacy partial local overrides
      if (q && q.needsSetup) applySingleUworldOverride(q, ov);
    });
  }

  function exportUworldJsFile() {
    const uList = questions
      .filter((q) => q.questionType === "uworld")
      .map((q) => {
        const copy = { ...q };
        delete copy.parts;
        delete copy.index;
        return copy;
      });
    const header = `// U题 · 2026 UWorld 合并题库（共 ${uList.length} 题，含本地补录更新）\n`;
    const body =
      `(function () {\n` +
      `  if (!Array.isArray(window.NCLEX_QUESTIONS)) window.NCLEX_QUESTIONS = [];\n` +
      `  const baseIndex = window.NCLEX_QUESTIONS.length;\n` +
      `  const uworldQuestions = ${JSON.stringify(uList, null, 2)};\n` +
      `  window.UWORLD_BASE_QUESTIONS = uworldQuestions;\n` +
      `  uworldQuestions.forEach((q, idx) => {\n` +
      `    q.index = baseIndex + idx + 1;\n` +
      `    window.NCLEX_QUESTIONS.push(q);\n` +
      `  });\n` +
      `})();\n`;
    const blob = new Blob([header + body], { type: "application/javascript;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "uworld-extra.js";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function saveState() {
    try {
      state.clientUpdatedAt = Date.now();
      localStorage.setItem(getStateStorageKey(), JSON.stringify(state));
      if (window.RNCloudSync && typeof window.RNCloudSync.notifyStateChanged === "function") {
        window.RNCloudSync.notifyStateChanged(state);
      }
    } catch (e) {
      console.warn("Failed to save state:", e);
    }
  }

  // --- Anki FSRS-4.5 Open-Source Spaced Repetition Engine ---
  const FSRS_FACTOR = 19 / 81;
  const FSRS_DECAY = -0.5;

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  function ensureFsrsCard(id) {
    if (!state.fsrs[id]) {
      state.fsrs[id] = {
        due: Date.now(),
        lastReview: 0,
        stability: 0,
        difficulty: 0,
        reps: 0,
        lapses: 0,
        state: "New"
      };
    }
    return state.fsrs[id];
  }

  function fsrsRetrievability(card, nowMs) {
    if (!card || !card.stability || !card.lastReview) return 1.0;
    const elapsedDays = Math.max(0, (nowMs - card.lastReview) / 86400000);
    return Math.pow(1 + FSRS_FACTOR * (elapsedDays / card.stability), FSRS_DECAY);
  }

  function fsrsNextInterval(stability, retention, maxInt) {
    const r = clamp(retention || 0.9, 0.7, 0.97);
    const ivl = (stability / FSRS_FACTOR) * (Math.pow(r, 1 / FSRS_DECAY) - 1);
    return clamp(Math.round(ivl), 1, maxInt || 365);
  }

  function calcFsrsNext(card, rating) {
    // rating: 1=Again, 2=Hard, 3=Good, 4=Easy (Anki FSRS-4.5)
    const w = Array.isArray(state.fsrsSettings.w) && state.fsrsSettings.w.length >= 17
      ? state.fsrsSettings.w
      : DEFAULT_FSRS_SETTINGS.w;
    const retention = state.fsrsSettings.retention || 0.90;
    const maxInt = state.fsrsSettings.maxInterval || 365;
    const now = Date.now();

    let s = card.stability || 0;
    let d = card.difficulty || 0;
    let reps = card.reps || 0;
    let lapses = card.lapses || 0;
    let nextState = card.state || "New";
    let intervalDays = 1;

    if (reps === 0 || s <= 0) {
      // Initial learning step (New card)
      s = Math.max(0.1, w[rating - 1]);
      d = clamp(w[4] - (rating - 3) * w[5], 1, 10);
      reps = 1;
      if (rating === 1) {
        lapses += 1;
        nextState = "Learning";
        intervalDays = 0.007; // ~10 min
      } else if (rating === 2) {
        nextState = "Learning";
        intervalDays = 0.5; // 12 hours
      } else {
        nextState = "Review";
        intervalDays = fsrsNextInterval(s, retention, maxInt);
      }
    } else {
      const r = fsrsRetrievability(card, now);
      // Mean-reversion difficulty update
      const d0Easy = clamp(w[4] - (3 - 3) * w[5], 1, 10);
      const nextD = d - w[6] * (rating - 3);
      d = clamp(w[7] * d0Easy + (1 - w[7]) * nextD, 1, 10);
      reps += 1;

      if (rating === 1) {
        // Forget stability
        lapses += 1;
        s = Math.max(
          0.1,
          w[11] *
            Math.pow(d, -w[12]) *
            (Math.pow(s + 1, w[13]) - 1) *
            Math.exp(w[14] * (1 - r))
        );
        nextState = "Relearning";
        intervalDays = 0.007; // ~10 min
      } else {
        // Recall stability
        const hardPenalty = rating === 2 ? w[15] : 1;
        const easyBonus = rating === 4 ? w[16] : 1;
        s =
          s *
          (1 +
            Math.exp(w[8]) *
              (11 - d) *
              Math.pow(s, -w[9]) *
              (Math.exp((1 - r) * w[10]) - 1) *
              hardPenalty *
              easyBonus);
        nextState = "Review";
        intervalDays = fsrsNextInterval(s, retention, maxInt);
        if (rating === 2) intervalDays = Math.max(1, Math.min(intervalDays, Math.round(s)));
        if (rating === 4) intervalDays = Math.max(intervalDays, 2);
      }
    }

    return {
      due: now + intervalDays * 86400000,
      lastReview: now,
      stability: Number(s.toFixed(2)),
      difficulty: Number(d.toFixed(2)),
      reps,
      lapses,
      state: nextState,
      intervalDays
    };
  }

  function formatInterval(days) {
    if (days < 0.05) return "10 分钟后";
    if (days < 1) return `${Math.round(days * 24)} 小时后`;
    if (days < 30) return `${Math.round(days)} 天后`;
    return `${(days / 30).toFixed(1)} 个月后`;
  }

  // --- Navigation ---
  function switchTab(tabName) {
    stopTimer();
    if (VALID_TABS.includes(tabName)) {
      if (!state.checkpoints) state.checkpoints = createDefaultCheckpoints();
      if (state.checkpoints.lastTab !== tabName) {
        state.checkpoints.lastTab = tabName;
        saveState();
      }
    }
    document.querySelectorAll(".view").forEach((v) => v.classList.remove("active"));
    const target = document.getElementById(`view-${tabName}`);
    if (target) target.classList.add("active");

    document.querySelectorAll(".nav-item").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.tab === tabName);
    });

    if (tabName === "qbank") renderQbank();
    if (tabName === "study") renderStudyHub();
    if (tabName === "review") renderReview();
    if (tabName === "bookmarks") renderBookmarks();
    if (tabName === "profile") renderProfile();
  }

  // --- QBank Builder ---
  function getMatchingQuestions() {
    return questions.filter((q) => {
      if (!filters.domains.has(q.domainZh)) return false;
      if (filters.format === "uworld-sa") {
        if (q.questionType !== "uworld" || q.uworldGroup !== "sa") return false;
      } else if (filters.format === "uworld-ngn") {
        if (q.questionType !== "uworld" || q.uworldGroup !== "ngn") return false;
      } else if (filters.format !== "all" && q.questionType !== filters.format) {
        return false;
      }
      if (filters.diff !== "all" && String(q.difficulty) !== String(filters.diff)) return false;
      if (filters.scope === "unanswered" && state.progress[q.id]) return false;
      if (filters.scope === "wrong" && !state.wrongIds.includes(q.id)) return false;
      if (filters.scope === "bookmarked" && !state.bookmarks.includes(q.id)) return false;
      if (filters.scope === "needs-setup" && !q.needsSetup) return false;
      if (filters.scope === "ready" && q.needsSetup) return false;
      return true;
    });
  }

  function renderResumeBanner() {
    const banner = document.getElementById("resumeSessionBanner");
    if (!banner) return;
    const summary = getValidActiveSessionSummary();
    if (!summary) {
      banner.style.display = "none";
      banner.innerHTML = "";
      return;
    }
    const mm = String(Math.floor(summary.seconds / 60)).padStart(2, "0");
    const ss = String(summary.seconds % 60).padStart(2, "0");
    banner.style.display = "flex";
    banner.innerHTML = `
      <div class="resume-banner-info">
        <div class="resume-banner-title">
          <span class="badge-soft">断点续做</span>
          <strong>${escapeHtml(summary.label)}</strong>
        </div>
        <div class="resume-banner-sub">
          上次停留在第 <strong>${summary.currentNum} / ${summary.total}</strong> 题 · 已提交 ${summary.answeredCount} 题 · 已用时 ${mm}:${ss}
        </div>
      </div>
      <div class="resume-banner-actions">
        <button type="button" class="btn btn-primary" id="resumeSessionBtn">继续上次练习（第 ${summary.currentNum} / ${summary.total} 题）</button>
        <button type="button" class="btn btn-sm" id="discardSessionBtn">放弃进度</button>
      </div>
    `;
    const resumeBtn = banner.querySelector("#resumeSessionBtn");
    if (resumeBtn) resumeBtn.addEventListener("click", resumeActiveSession);
    const discardBtn = banner.querySelector("#discardSessionBtn");
    if (discardBtn) {
      discardBtn.addEventListener("click", () => {
        clearActiveSessionCheckpoint();
        renderQbank();
      });
    }
  }

  function renderQbank() {
    renderResumeBanner();
    const grid = document.getElementById("domainGrid");
    grid.innerHTML = "";

    DOMAINS.forEach((d) => {
      const domainQs = questions.filter((q) => q.domainZh === d.zh);
      const answered = domainQs.filter((q) => state.progress[q.id]).length;
      const pct = domainQs.length ? Math.round((answered / domainQs.length) * 100) : 0;

      const card = document.createElement("button");
      card.type = "button";
      card.className = `domain-card ${filters.domains.has(d.zh) ? "selected" : ""}`;
      card.innerHTML = `
        <div class="domain-top">
          <span class="domain-name">${d.zh}</span>
          <span class="domain-count">${answered} / ${domainQs.length}</span>
        </div>
        <div class="domain-en">${d.en}</div>
        <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
      `;
      card.addEventListener("click", () => {
        if (filters.domains.has(d.zh)) filters.domains.delete(d.zh);
        else filters.domains.add(d.zh);
        syncFiltersToCheckpoints();
        saveState();
        renderQbank();
      });
      grid.appendChild(card);
    });

    const matched = getMatchingQuestions();
    document.getElementById("matchCountText").textContent = matched.length;
    document.getElementById("startPracticeBtn").disabled = matched.length === 0;

    const uBar = document.getElementById("uworldManageBar");
    if (uBar) {
      const uAll = questions.filter((q) => q.questionType === "uworld");
      const uPending = uAll.filter((q) => q.needsSetup).length;
      if (uAll.length > 0 && uPending > 0 && (String(filters.format).startsWith("uworld") || filters.scope === "needs-setup")) {
        const uReady = uAll.length - uPending;
        uBar.style.display = "flex";
        document.getElementById("uworldProgressText").textContent =
          `U题选项进度：${uReady} / ${uAll.length} 已就绪（待补 ${uPending} 题）`;
      } else {
        uBar.style.display = "none";
      }
    }
  }

  function bindPillGroup(containerId, onChange) {
    const el = document.getElementById(containerId);
    if (!el) return;
    el.querySelectorAll(".pill").forEach((pill) => {
      pill.addEventListener("click", () => {
        el.querySelectorAll(".pill").forEach((p) => p.classList.remove("active"));
        pill.classList.add("active");
        onChange(pill.dataset.val);
        syncFiltersToCheckpoints();
        saveState();
        renderQbank();
      });
    });
  }

  // --- Practice & CAT Session ---
  function startStandardSession(list, mode, titleLabel) {
    if (!list.length) return;
    session = {
      isCat: false,
      finished: false,
      mode: mode || "practice",
      label: titleLabel || (mode === "exam" ? "考试模式" : "练习模式"),
      questions: list.slice(),
      index: 0,
      answers: {}, // { [idx]: { selected: number[], submitted: boolean, isCorrect: boolean } }
      seconds: 0,
      paused: false
    };
    saveActiveSessionCheckpoint();
    enterPracticeView();
  }

  function startCatSession(targetCount) {
    if (!questions.length) return;
    const maxLen = Math.min(targetCount, questions.length);
    const firstQ = pickCatQuestion(3, new Set());
    session = {
      isCat: true,
      finished: false,
      mode: "cat",
      label: `CAT 自适应模考 (${maxLen} 题)`,
      targetCount: maxLen,
      theta: 0.0, // -2.0 to +2.0
      targetDiff: 3,
      usedIds: new Set([firstQ.id]),
      questions: [firstQ],
      history: [], // { diff: number, isCorrect: boolean, theta: number }
      index: 0,
      answers: {},
      seconds: 0,
      paused: false
    };
    saveActiveSessionCheckpoint();
    enterPracticeView();
  }

  function pickCatQuestion(targetDiff, usedIds) {
    const pool = questions.filter((q) => !usedIds.has(q.id) && !q.needsSetup);
    if (!pool.length) return null;
    pool.sort((a, b) => Math.abs(a.difficulty - targetDiff) - Math.abs(b.difficulty - targetDiff));
    const bestDist = Math.abs(pool[0].difficulty - targetDiff);
    const topCandidates = pool.filter((q) => Math.abs(q.difficulty - targetDiff) === bestDist);
    return topCandidates[Math.floor(Math.random() * topCandidates.length)];
  }

  function enterPracticeView() {
    document.querySelectorAll(".view").forEach((v) => v.classList.remove("active"));
    document.getElementById("view-practice").classList.add("active");
    document.getElementById("questionCard").style.display = "block";
    document.getElementById("summaryCard").style.display = "none";
    document.getElementById("pauseOverlay").classList.remove("active");
    startTimer();
    renderCurrentQuestion();
  }

  function startTimer() {
    stopTimer();
    updateTimerText();
    timerHandle = setInterval(() => {
      if (session && !session.paused && !session.finished) {
        session.seconds += 1;
        updateTimerText();
        if (session.seconds % 5 === 0) {
          saveActiveSessionCheckpoint();
        }
      }
    }, 1000);
  }

  function stopTimer() {
    if (timerHandle) {
      clearInterval(timerHandle);
      timerHandle = null;
    }
  }

  function updateTimerText() {
    const s = session ? session.seconds : 0;
    const mm = String(Math.floor(s / 60)).padStart(2, "0");
    const ss = String(s % 60).padStart(2, "0");
    document.getElementById("timerDisplay").textContent = `${mm}:${ss}`;
  }

  let uworldEditorOpen = false;

  function renderUworldEditor(q, ans) {
    const panel = document.getElementById("uworldEditorPanel");
    if (!panel) return;
    if (!uworldEditorOpen || q.questionType !== "uworld") {
      panel.style.display = "none";
      panel.innerHTML = "";
      return;
    }
    panel.style.display = "block";
    const curType = q.type || "single";
    const curOpts = Array.isArray(q.options) && q.options.length ? q.options.slice() : ["选项 A（对照原图）", "选项 B（对照原图）", "选项 C（对照原图）", "选项 D（对照原图）"];
    const curCorrect = Array.isArray(q.correct) ? q.correct.slice() : [];
    const totalImgs = Array.isArray(q.stemImages) ? q.stemImages.length : 0;
    const curSplit = typeof q.stemImageSplit === "number" ? q.stemImageSplit : Math.min(1, totalImgs);

    panel.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
        <strong style="font-size:14px;">✏️ 补录 / 编辑本题（${escapeHtml(q.id)}）</strong>
        <button type="button" class="btn btn-sm" id="uwEdCloseBtn">收起</button>
      </div>
      <div class="uworld-editor-row">
        <div class="uworld-editor-label">1. 题型</div>
        <div class="uworld-key-pills" id="uwEdTypePills">
          <button type="button" class="uworld-key-pill ${curType === "single" ? "active" : ""}" data-t="single">单选</button>
          <button type="button" class="uworld-key-pill ${curType === "sata" ? "active" : ""}" data-t="sata">多选 SATA</button>
          <button type="button" class="uworld-key-pill ${curType === "numeric" ? "active" : ""}" data-t="numeric">数值填空</button>
        </div>
      </div>
      ${curType === "numeric" ? `
      <div class="uworld-editor-row">
        <div class="uworld-editor-label">2. 正确数值答案</div>
        <input type="text" id="uwEdNumericInput" class="numeric-answer-input" value="${escapeHtml(q.numericAnswer || "")}" placeholder="如 4.6" />
      </div>` : `
      <div class="uworld-editor-row">
        <div class="uworld-editor-label">2. 极速设置选项个数（不打字直接生成 A/B/C/D…）</div>
        <div class="uworld-key-pills" id="uwEdCountPills">
          ${[2, 3, 4, 5, 6, 7, 8, 10, 12].map((n) => `<button type="button" class="uworld-key-pill ${curOpts.length === n ? "active" : ""}" data-n="${n}">${n} 项</button>`).join("")}
        </div>
      </div>
      <div class="uworld-editor-row">
        <div class="uworld-editor-label">3. 点击勾选正确答案（${curType === "single" ? "单选" : "可多选"}）</div>
        <div class="uworld-key-pills" id="uwEdKeyPills">
          ${curOpts.map((_, idx) => `<button type="button" class="uworld-key-pill ${curCorrect.includes(idx) ? "active" : ""}" data-k="${idx}">${LETTERS[idx] || idx + 1}</button>`).join("")}
        </div>
      </div>
      <div class="uworld-editor-row">
        <div class="uworld-editor-label">4. 选项文字（选填，每行一个选项；保持默认字母即可直接对照原图作答）</div>
        <textarea id="uwEdOptsText" class="uworld-editor-textarea">${escapeHtml(curOpts.join("\n"))}</textarea>
      </div>`}
      ${totalImgs > 0 ? `
      <div class="uworld-editor-row">
        <div class="uworld-editor-label">5. 防剧透分界：前 <strong id="uwEdSplitVal">${curSplit}</strong> 张为题目图，其余 ${Math.max(0, totalImgs - curSplit)} 张为提交后显示的解析图（共 ${totalImgs} 张）</div>
        <div style="display:flex;gap:8px;align-items:center;">
          <button type="button" class="btn btn-sm" id="uwEdSplitDec">-1 张</button>
          <button type="button" class="btn btn-sm" id="uwEdSplitInc">+1 张</button>
        </div>
      </div>` : ""}
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;">
        <button type="button" class="btn btn-primary btn-sm" id="uwEdSaveBtn">💾 保存本题</button>
        <button type="button" class="btn btn-sm" id="uwEdExportBtn">📤 导出最新 uworld-extra.js</button>
      </div>
    `;

    let draftType = curType;
    let draftOpts = curOpts.slice();
    let draftCorrect = curCorrect.slice();
    let draftSplit = curSplit;

    panel.querySelector("#uwEdCloseBtn").addEventListener("click", () => {
      uworldEditorOpen = false;
      renderUworldEditor(q, ans);
    });
    panel.querySelectorAll("#uwEdTypePills button").forEach((b) => {
      b.addEventListener("click", () => {
        q.type = b.dataset.t;
        if (q.type === "single" && Array.isArray(q.correct) && q.correct.length > 1) q.correct = [q.correct[0]];
        renderUworldEditor(q, ans);
      });
    });
    panel.querySelectorAll("#uwEdCountPills button").forEach((b) => {
      b.addEventListener("click", () => {
        const n = Number(b.dataset.n);
        const nextOpts = [];
        for (let i = 0; i < n; i++) {
          nextOpts.push(draftOpts[i] || `选项 ${LETTERS[i] || i + 1}（对照原图）`);
        }
        q.options = nextOpts;
        q.correct = (q.correct || []).filter((k) => k < n);
        renderUworldEditor(q, ans);
      });
    });
    panel.querySelectorAll("#uwEdKeyPills button").forEach((b) => {
      b.addEventListener("click", () => {
        const k = Number(b.dataset.k);
        if (draftType === "single") {
          draftCorrect = [k];
        } else {
          const i = draftCorrect.indexOf(k);
          if (i >= 0) draftCorrect.splice(i, 1);
          else draftCorrect.push(k);
          draftCorrect.sort((a, b2) => a - b2);
        }
        q.correct = draftCorrect.slice();
        panel.querySelectorAll("#uwEdKeyPills button").forEach((btn) => {
          btn.classList.toggle("active", draftCorrect.includes(Number(btn.dataset.k)));
        });
      });
    });
    const decBtn = panel.querySelector("#uwEdSplitDec");
    const incBtn = panel.querySelector("#uwEdSplitInc");
    if (decBtn && incBtn) {
      decBtn.addEventListener("click", () => {
        draftSplit = Math.max(0, draftSplit - 1);
        q.stemImageSplit = draftSplit;
        renderUworldEditor(q, ans);
      });
      incBtn.addEventListener("click", () => {
        draftSplit = Math.min(totalImgs, draftSplit + 1);
        q.stemImageSplit = draftSplit;
        renderUworldEditor(q, ans);
      });
    }
    panel.querySelector("#uwEdSaveBtn").addEventListener("click", () => {
      const ov = {
        type: draftType,
        stemImageSplit: draftSplit
      };
      if (draftType === "numeric") {
        const val = (panel.querySelector("#uwEdNumericInput")?.value || "").trim();
        ov.numericAnswer = val;
        ov.options = [];
        ov.correct = [];
        ov.needsSetup = !val;
        ov.rawType = "NGN · 计算填空";
      } else {
        const rawLines = (panel.querySelector("#uwEdOptsText")?.value || "")
          .split(/\r?\n/)
          .map((s) => s.trim())
          .filter(Boolean);
        ov.options = rawLines.length ? rawLines : draftOpts;
        ov.correct = draftCorrect.filter((k) => k < ov.options.length);
        ov.needsSetup = ov.correct.length === 0;
        ov.rawType = ov.needsSetup
          ? "NGN 图片题（待补答案）"
          : `NGN · ${draftType === "sata" ? "多选 SATA" : "单选"}`;
      }
      state.uworldOverrides[q.id] = { ...(state.uworldOverrides[q.id] || {}), ...ov };
      applySingleUworldOverride(q, state.uworldOverrides[q.id]);
      saveState();
      if (ans) {
        ans.revealedImgCount = draftSplit;
      }
      uworldEditorOpen = false;
      renderCurrentQuestion();
    });
    panel.querySelector("#uwEdExportBtn").addEventListener("click", exportUworldJsFile);
  }

  function renderCurrentQuestion() {
    if (!session || guardActive) return;
    const q = session.questions[session.index];
    const accessKey = `${session.index}:${q.id}`;
    if (session._lastRecordedKey !== accessKey) {
      session._lastRecordedKey = accessKey;
      uworldEditorOpen = false;
      recordModuleLastQuestion(q);
      saveActiveSessionCheckpoint();
      recordQuestionAccess();
      if (guardActive) return;
    }
    const total = session.isCat ? session.targetCount : session.questions.length;
    const ans = session.answers[session.index] || { selected: [], submitted: false, isCorrect: false };
    session.answers[session.index] = ans;

    document.getElementById("practiceModeBadge").textContent = session.label;
    document.getElementById("qCounterText").textContent = `${session.index + 1} / ${total}`;

    const diffBadge = document.getElementById("qDiffBadge");
    diffBadge.textContent = `Lv.${q.difficulty}`;
    diffBadge.className = `lv-badge lv-${q.difficulty}`;

    const starBtn = document.getElementById("starBtn");
    const isStarred = state.bookmarks.includes(q.id);
    starBtn.classList.toggle("starred", isStarred);
    starBtn.querySelector("svg").setAttribute("fill", isStarred ? "currentColor" : "none");

    document.getElementById("qDomainTag").textContent = q.domainZh;
    document.getElementById("qChapterTag").textContent = q.chapter || q.subject;
    document.getElementById("qTypeTag").textContent =
      q.questionType === "ngn"
        ? `NGN · ${q.rawType || "新题型"}`
        : q.questionType === "uworld"
        ? `U题 · ${q.rawType || (q.type === "sata" ? "多选" : "单选")}`
        : q.type === "sata"
        ? "多选 SATA"
        : "单选 MCQ";

    const editBtn = document.getElementById("toggleUworldEditorBtn");
    if (editBtn) {
      editBtn.style.display = q.questionType === "uworld" && q.needsSetup ? "inline-flex" : "none";
      editBtn.textContent = "✏️ 补录选项与答案";
    }
    renderUworldEditor(q, ans);

    // Render stem + clinical records (excluding Source metadata)
    const clinicalRecords = Array.isArray(q.records)
      ? q.records.filter((r) => Array.isArray(r) && r.length >= 2 && String(r[0]).toLowerCase() !== "source")
      : [];
    const stemEl = document.getElementById("qStemText");
    const stageBarHtml = q.caseStage
      ? `<div class="ngn-stage-bar">${[1, 2, 3, 4, 5, 6]
          .map((s) => `<span class="ngn-stage-dot ${s === q.caseStage ? "current" : s < q.caseStage ? "done" : ""}">Step ${s}</span>`)
          .join("")}</div>`
      : "";
    const mediaParts = [];
    const totalStemImgs = Array.isArray(q.stemImages) ? q.stemImages.length : 0;
    const defaultSplit = typeof q.stemImageSplit === "number" ? Math.min(q.stemImageSplit, totalStemImgs) : totalStemImgs;
    if (typeof ans.revealedImgCount !== "number") {
      ans.revealedImgCount = defaultSplit;
    }
    if (q.ecgSvg) {
      mediaParts.push(`<div class="exhibit-box" style="padding:10px;background:#fff8f8;border:1px solid #f0c8c8;"><div class="exhibit-title" style="margin-bottom:6px;">ECG Rhythm Strip</div><div style="overflow-x:auto;">${q.ecgSvg}</div></div>`);
    } else if (totalStemImgs > 0) {
      const desc = escapeHtml(q.stemImageDesc || "临床配图加载失败");
      const showCount = q.questionType === "uworld" ? Math.min(ans.revealedImgCount, totalStemImgs) : totalStemImgs;
      const visibleImgs = q.stemImages.slice(0, showCount);
      const imgsHtml = visibleImgs
        .map(
          (url, idx) =>
            `<div style="margin-top:8px;"><div style="font-size:11px;color:var(--text-muted);margin-bottom:3px;">题目图 ${idx + 1} / ${totalStemImgs}</div><img src="${escapeHtml(url)}" alt="${desc}" referrerpolicy="no-referrer" loading="lazy" style="max-width:100%;height:auto;border-radius:8px;border:1px solid var(--border);display:block;" onerror="this.outerHTML='<div class=\\'exhibit-box\\'>[图片暂不可用] ${desc}</div>'" /></div>`
        )
        .join("");
      let ctrlHtml = "";
      if (q.questionType === "uworld") {
        const remain = totalStemImgs - showCount;
        ctrlHtml = `<div class="uworld-img-controls">
          <span>已显示 <strong>${showCount}</strong> / ${totalStemImgs} 张（其余 ${remain} 张提交后在解析区显示）</span>
          ${remain > 0 ? `<button type="button" class="btn btn-sm" id="uwRevealNextImgBtn">➕ 展开下一张图</button>` : ""}
          ${remain > 0 ? `<button type="button" class="btn btn-sm" id="uwRevealAllImgBtn">👁️ 展开全部</button>` : ""}
          ${showCount !== defaultSplit ? `<button type="button" class="btn btn-sm" id="uwSaveSplitBtn">✂️ 设前 ${showCount} 张为题目图</button>` : ""}
        </div>`;
      }
      mediaParts.push(`<div class="stem-media-wrap" style="margin-top:10px;">${imgsHtml}${ctrlHtml}</div>`);
    }
    const mediaHtml = mediaParts.join("");

    const stemBodyHtml = q.isMarkdown
      ? `<div class="md-content">${renderSimpleMarkdown(q.stem)}</div>` +
        (q.stemZh
          ? `<details class="md-zh-toggle"><summary>🌐 查看题干中文翻译</summary><div class="md-content">${renderSimpleMarkdown(ans.submitted ? q.stemZh : stripSpoilerMarks(q.stemZh))}</div></details>`
          : "")
      : `<div>${escapeHtml(q.stem)}</div>`;

    if (clinicalRecords.length > 0) {
      const exhibitHtml = clinicalRecords
        .map(
          ([title, body]) =>
            `<div class="exhibit-box"><div class="exhibit-title">${escapeHtml(title)}</div><div class="exhibit-body">${escapeHtml(body)}</div></div>`
        )
        .join("");
      stemEl.innerHTML = `${stageBarHtml}${stemBodyHtml}${mediaHtml}${exhibitHtml}`;
    } else {
      stemEl.innerHTML = `${stageBarHtml}${stemBodyHtml}${mediaHtml}`;
    }

    const revealNextBtn = stemEl.querySelector("#uwRevealNextImgBtn");
    if (revealNextBtn) {
      revealNextBtn.addEventListener("click", () => {
        ans.revealedImgCount = Math.min(totalStemImgs, (ans.revealedImgCount || 1) + 1);
        saveActiveSessionCheckpoint();
        renderCurrentQuestion();
      });
    }
    const revealAllBtn = stemEl.querySelector("#uwRevealAllImgBtn");
    if (revealAllBtn) {
      revealAllBtn.addEventListener("click", () => {
        ans.revealedImgCount = totalStemImgs;
        saveActiveSessionCheckpoint();
        renderCurrentQuestion();
      });
    }
    const saveSplitBtn = stemEl.querySelector("#uwSaveSplitBtn");
    if (saveSplitBtn) {
      saveSplitBtn.addEventListener("click", () => {
        const newSplit = ans.revealedImgCount;
        state.uworldOverrides[q.id] = { ...(state.uworldOverrides[q.id] || {}), stemImageSplit: newSplit };
        applySingleUworldOverride(q, state.uworldOverrides[q.id]);
        saveState();
        renderCurrentQuestion();
      });
    }

    const optionsList = document.getElementById("qOptionsList");
    optionsList.innerHTML = "";

    const showFeedback = ans.submitted && session.mode === "practice";
    const isMultiPart = q.parts.length > 1;
    if (!ans.partSelections) {
      ans.partSelections = q.parts.map((_, idx) => (idx === 0 && Array.isArray(ans.selected) ? ans.selected.slice() : []));
    }

    const isNumericQ = q.type === "numeric";
    const isNgnCase = q.type === "ngn-case";
    const isBowtie = !isNumericQ && !isNgnCase && Boolean(q.bowtie && q.parts.length === 3);
    const bowtieGrid = isBowtie ? document.createElement("div") : null;
    if (bowtieGrid) {
      bowtieGrid.className = "bowtie-grid";
      optionsList.appendChild(bowtieGrid);
    }

    if (isNgnCase) {
      const hintBox = document.createElement("div");
      hintBox.className = "ngn-case-hint";
      hintBox.textContent = "本题为 NGN 综合互动题型（Markdown 文字版），请结合上方病历/表格思考作答，点击下方「查看解析与标答」核对答案并自评。";
      optionsList.appendChild(hintBox);
    } else if (isNumericQ) {
      const box = document.createElement("div");
      box.className = "numeric-answer-box";
      box.innerHTML = `<span style="font-size:13px;font-weight:600;">请输入数值答案：</span><input type="text" class="numeric-answer-input" id="qNumericInput" placeholder="如 4.6" value="${escapeHtml(ans.numericValue || "")}" ${ans.submitted ? "disabled" : ""} />`;
      optionsList.appendChild(box);
      const inp = box.querySelector("#qNumericInput");
      inp.addEventListener("input", () => {
        ans.numericValue = inp.value;
        document.getElementById("submitQBtn").disabled = !inp.value.trim();
        saveActiveSessionCheckpoint();
      });
    } else {
      q.parts.forEach((part, pIdx) => {
      let targetContainer = optionsList;
      if (bowtieGrid) {
        const col = document.createElement("div");
        col.className = `bowtie-col ${pIdx === 1 ? "bowtie-col-center" : ""}`;
        const colTitle = document.createElement("div");
        colTitle.className = "bowtie-col-title";
        colTitle.textContent = part.label || `Part ${pIdx + 1}`;
        col.appendChild(colTitle);
        bowtieGrid.appendChild(col);
        targetContainer = col;
      } else if (isMultiPart) {
        const partHead = document.createElement("div");
        partHead.className = "ngn-part-title";
        partHead.textContent = `${pIdx + 1}. ${part.label || "Part " + (pIdx + 1)}${part.n === 1 ? "（单选）" : "（多选）"}`;
        optionsList.appendChild(partHead);
      }

      const pSel = ans.partSelections[pIdx] || [];
      const isSinglePart = part.n === 1 || (!isMultiPart && q.type === "single");

      (part.options || []).forEach((optText, i) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "option-item";
        const isSelected = pSel.includes(i);
        const isCorrectOpt = (part.keys || []).includes(i);

        if (showFeedback) {
          if (isCorrectOpt) btn.classList.add("correct");
          else if (isSelected && !isCorrectOpt) btn.classList.add("wrong");
        } else if (isSelected) {
          btn.classList.add("selected");
        }

        btn.disabled = ans.submitted;
        btn.innerHTML = `<span class="option-key">${LETTERS[i] || i + 1}</span><span>${escapeHtml(optText)}</span>`;
        btn.addEventListener("click", () => {
          if (ans.submitted) return;
          if (isSinglePart) {
            ans.partSelections[pIdx] = [i];
          } else {
            const idx = pSel.indexOf(i);
            if (idx >= 0) {
              pSel.splice(idx, 1);
            } else {
              if (part.n && pSel.length >= part.n) pSel.shift();
              pSel.push(i);
            }
            ans.partSelections[pIdx] = pSel;
          }
          ans.selected = ans.partSelections[0] || [];
          saveActiveSessionCheckpoint();
          renderCurrentQuestion();
        });
        targetContainer.appendChild(btn);
      });
    });
    }

    const hasAnySelection = isNgnCase
      ? true
      : isNumericQ
      ? Boolean((ans.numericValue || "").trim())
      : ans.partSelections.every((arr) => arr && arr.length > 0);
    document.getElementById("prevQBtn").disabled = session.index === 0 || session.isCat;
    const submitQBtn = document.getElementById("submitQBtn");
    submitQBtn.style.display = ans.submitted ? "none" : "inline-flex";
    submitQBtn.disabled = !hasAnySelection;
    submitQBtn.textContent = isNgnCase ? "查看解析与标答" : "提交答案";

    const nextBtn = document.getElementById("nextQBtn");
    nextBtn.style.display = ans.submitted ? "inline-flex" : "none";
    const isLast = session.index + 1 >= total;
    nextBtn.textContent = isLast ? "查看报告" : "下一题";

    const rationalePanel = document.getElementById("rationalePanel");
    if (showFeedback) {
      rationalePanel.style.display = "block";
      const pill = document.getElementById("resultPill");
      if (q.needsSetup) {
        pill.textContent = "已作答（待补标准答案）";
        pill.className = "result-pill";
      } else if (isNgnCase) {
        if (ans.selfGraded === "wrong") {
          pill.textContent = "自评：答错（已记入错题）";
          pill.className = "result-pill fail";
        } else if (ans.selfGraded === "correct") {
          pill.textContent = "自评：回答正确";
          pill.className = "result-pill pass";
        } else {
          pill.textContent = "已查看解析（请下方自评）";
          pill.className = "result-pill";
        }
      } else {
        pill.textContent = ans.isCorrect
          ? "回答正确"
          : ans.partialText
          ? ans.partialText
          : "回答错误";
        pill.className = `result-pill ${ans.isCorrect ? "pass" : "fail"}`;
      }
      const keySummary = isNgnCase
        ? "见下方解析与中文标答对照"
        : isNumericQ
        ? (q.numericAnswer || "未录入")
        : q.needsSetup
        ? "未录入（请对照下方解析图一键补录）"
        : isMultiPart
        ? q.parts.map((p, idx) => `${idx + 1}: ${(p.keys || []).map((k) => LETTERS[k] || k + 1).join(",")}`).join(" | ")
        : (q.correct || []).map((k) => LETTERS[k] || k + 1).join(", ");
      document.getElementById("correctKeysText").textContent = "正确答案：" + keySummary;
      const rationaleEl = document.getElementById("rationaleText");
      if (q.isMarkdown) {
        const ratParts = [];
        if (isNgnCase && q.stemZh && /[√✓]/.test(q.stemZh)) {
          ratParts.push(`<div class="md-rat-section"><div class="md-rat-heading">📋 中文题干与标答对照</div><div class="md-content">${renderSimpleMarkdown(q.stemZh)}</div></div>`);
        }
        if (q.rationaleZh) {
          ratParts.push(`<div class="md-rat-section"><div class="md-rat-heading">💡 UWorld 逐项精析与考场要点</div><div class="md-content">${renderSimpleMarkdown(q.rationaleZh)}</div></div>`);
        }
        if (q.rationaleEn) {
          ratParts.push(`<div class="md-rat-section"><div class="md-rat-heading">📖 English Rationale</div><div class="md-content">${renderSimpleMarkdown(q.rationaleEn)}</div></div>`);
        }
        rationaleEl.innerHTML = ratParts.length ? ratParts.join("") : "暂无解析";
      } else {
        rationaleEl.textContent = q.rationaleEn || "暂无解析";
      }

      const quickBar = document.getElementById("uworldQuickKeyBar");
      if (quickBar) {
        if (isNgnCase) {
          quickBar.style.display = "block";
          quickBar.innerHTML = `
            <div class="self-grade-bar">
              <span style="font-size:12.5px;font-weight:600;">自我核对结果：</span>
              <button type="button" class="btn btn-sm ${ans.selfGraded === "correct" ? "btn-primary" : ""}" id="ngnSelfCorrectBtn">✅ 我答对了</button>
              <button type="button" class="btn btn-sm ${ans.selfGraded === "wrong" ? "btn-danger" : ""}" id="ngnSelfWrongBtn">❌ 答错了（加入错题本）</button>
            </div>
          `;
          quickBar.querySelector("#ngnSelfCorrectBtn").addEventListener("click", () => {
            ans.selfGraded = "correct";
            ans.isCorrect = true;
            if (!state.progress[q.id]) state.progress[q.id] = { selected: [], isCorrect: true, attempts: 1, lastAt: Date.now() };
            else state.progress[q.id].isCorrect = true;
            if (state.wrongIds.includes(q.id)) {
              state.wrongIds = state.wrongIds.filter((id) => id !== q.id);
              state.wrongIdsUpdatedAt = Date.now();
            }
            saveActiveSessionCheckpoint();
            renderCurrentQuestion();
          });
          quickBar.querySelector("#ngnSelfWrongBtn").addEventListener("click", () => {
            ans.selfGraded = "wrong";
            ans.isCorrect = false;
            if (!state.progress[q.id]) state.progress[q.id] = { selected: [], isCorrect: false, attempts: 1, lastAt: Date.now() };
            else state.progress[q.id].isCorrect = false;
            if (!state.wrongIds.includes(q.id)) {
              state.wrongIds.push(q.id);
              state.wrongIdsUpdatedAt = Date.now();
            }
            ensureFsrsCard(q.id);
            saveActiveSessionCheckpoint();
            renderCurrentQuestion();
          });
        } else if (q.questionType === "uworld" && q.needsSetup) {
          const optsLen = Math.max(4, (q.options || []).length);
          quickBar.style.display = "block";
          quickBar.innerHTML = `
            <div style="font-size:12px;font-weight:600;margin-bottom:6px;">⚡ 看完解析图后顺手录入本题答案（单选直接点字母，多选/改选项数点右侧高级编辑）：</div>
            <div class="uworld-key-pills">
              ${Array.from({ length: optsLen }, (_, idx) => `<button type="button" class="uworld-key-pill" data-quick-k="${idx}">答案是 ${LETTERS[idx]}</button>`).join("")}
              <button type="button" class="btn btn-sm" id="uwQuickOpenAdvBtn">✏️ 多选 / 改选项数</button>
            </div>
          `;
          quickBar.querySelectorAll("[data-quick-k]").forEach((b) => {
            b.addEventListener("click", () => {
              const k = Number(b.dataset.quickK);
              const ov = {
                type: "single",
                rawType: "NGN · 单选",
                correct: [k],
                needsSetup: false
              };
              state.uworldOverrides[q.id] = { ...(state.uworldOverrides[q.id] || {}), ...ov };
              applySingleUworldOverride(q, state.uworldOverrides[q.id]);
              ans.isCorrect = (ans.partSelections?.[0] || []).length === 1 && ans.partSelections[0][0] === k;
              saveState();
              renderCurrentQuestion();
            });
          });
          quickBar.querySelector("#uwQuickOpenAdvBtn").addEventListener("click", () => {
            uworldEditorOpen = true;
            renderUworldEditor(q, ans);
            document.getElementById("uworldEditorPanel")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
          });
        } else {
          quickBar.style.display = "none";
          quickBar.innerHTML = "";
        }
      }

      const ratImgsWrap = document.getElementById("rationaleImagesWrap");
      if (ratImgsWrap) {
        const splitIdx = typeof q.stemImageSplit === "number" ? q.stemImageSplit : totalStemImgs;
        const restImgs = q.questionType === "uworld" && Array.isArray(q.stemImages) ? q.stemImages.slice(splitIdx) : [];
        if (restImgs.length > 0) {
          const desc = escapeHtml(q.stemImageDesc || "解析配图");
          ratImgsWrap.innerHTML =
            `<div style="font-size:12px;font-weight:600;color:var(--text-muted);margin-bottom:6px;">📸 解析原图（第 ${splitIdx + 1}–${totalStemImgs} 张）：</div>` +
            restImgs
              .map(
                (url) =>
                  `<img src="${escapeHtml(url)}" alt="${desc}" referrerpolicy="no-referrer" loading="lazy" style="max-width:100%;height:auto;border-radius:8px;border:1px solid var(--border);margin-top:8px;display:block;" onerror="this.outerHTML='<div class=\\'exhibit-box\\'>[解析图片暂不可用] ${desc}</div>'" />`
              )
              .join("");
        } else {
          ratImgsWrap.innerHTML = "";
        }
      }

      const inFsrs = Boolean(state.fsrs[q.id]);
      const fsrsBtn = document.getElementById("addToFsrsBtn");
      fsrsBtn.textContent = inFsrs ? "已在 FSRS 队列" : "加入 FSRS 复习";
      fsrsBtn.disabled = inFsrs;
    } else {
      rationalePanel.style.display = "none";
    }
  }

  function submitCurrentQuestion() {
    if (!session) return;
    const q = session.questions[session.index];
    const ans = session.answers[session.index];
    if (!ans || ans.submitted) return;
    const isNumericQ = q.type === "numeric";
    const isNgnCase = q.type === "ngn-case";
    const pSels = ans.partSelections || [ans.selected || []];
    if (isNgnCase) {
      // No option selection required for Markdown NGN self-check items
    } else if (isNumericQ) {
      if (!(ans.numericValue || "").trim()) return;
    } else {
      if (!pSels.every((arr) => arr && arr.length > 0)) return;
    }

    let isCorrect = false;
    if (isNgnCase) {
      isCorrect = true;
    } else if (q.needsSetup) {
      isCorrect = false;
    } else if (isNumericQ) {
      const uVal = (ans.numericValue || "").trim();
      const cVal = String(q.numericAnswer || "").trim();
      const uNum = parseFloat(uVal);
      const cNum = parseFloat(cVal);
      isCorrect = uVal === cVal || (!Number.isNaN(uNum) && !Number.isNaN(cNum) && Math.abs(uNum - cNum) < 1e-6);
    } else {
      let partsCorrect = 0;
      q.parts.forEach((part, idx) => {
        const selSorted = [...(pSels[idx] || [])].sort((a, b) => a - b);
        const corSorted = [...(part.keys || [])].sort((a, b) => a - b);
        if (selSorted.length === corSorted.length && selSorted.every((v, i) => v === corSorted[i])) {
          partsCorrect += 1;
        }
      });
      isCorrect = partsCorrect === q.parts.length;
      if (q.parts.length > 1 && !isCorrect && partsCorrect > 0) {
        ans.partialText = `部分正确 (${partsCorrect}/${q.parts.length})`;
      }
    }
    ans.submitted = true;
    ans.isCorrect = isCorrect;

    // Record persistent progress
    const prev = state.progress[q.id] || { attempts: 0 };
    state.progress[q.id] = {
      selected: (pSels[0] || []).slice().sort((a, b) => a - b),
      isCorrect,
      attempts: (prev.attempts || 0) + 1,
      lastAt: Date.now()
    };

    // Record daily stats for 7d/30d curve & 5-correct daily streak
    if (!state.dailyStats) state.dailyStats = {};
    const nowDate = new Date();
    const todayKey = `${nowDate.getFullYear()}-${String(nowDate.getMonth() + 1).padStart(2, "0")}-${String(nowDate.getDate()).padStart(2, "0")}`;
    if (!state.dailyStats[todayKey]) state.dailyStats[todayKey] = { total: 0, correct: 0 };
    state.dailyStats[todayKey].total += 1;
    if (isCorrect) state.dailyStats[todayKey].correct += 1;

    if (!isCorrect) {
      if (!state.wrongIds.includes(q.id)) {
        state.wrongIds.push(q.id);
        state.wrongIdsUpdatedAt = Date.now();
      }
      ensureFsrsCard(q.id);
    }
    saveActiveSessionCheckpoint();

    if (session.isCat) {
      session.theta = Math.max(-2.0, Math.min(2.0, session.theta + (isCorrect ? 0.35 : -0.35)));
      session.targetDiff = Math.max(1, Math.min(5, Math.round(3 + session.theta)));
      session.history.push({ diff: q.difficulty, isCorrect, theta: session.theta });

      if (session.questions.length < session.targetCount) {
        const nextQ = pickCatQuestion(session.targetDiff, session.usedIds);
        if (nextQ) {
          session.usedIds.add(nextQ.id);
          session.questions.push(nextQ);
        }
      }
      saveActiveSessionCheckpoint();
      goNextOrFinish();
      return;
    }

    if (session.mode === "exam") {
      goNextOrFinish();
      return;
    }

    renderCurrentQuestion();
  }

  function goNextOrFinish() {
    const total = session.isCat ? session.targetCount : session.questions.length;
    if (session.index + 1 < total && session.index + 1 < session.questions.length) {
      session.index += 1;
      saveActiveSessionCheckpoint();
      renderCurrentQuestion();
    } else {
      showSessionSummary();
    }
  }

  function showSessionSummary() {
    stopTimer();
    const curSession = session;
    if (curSession) curSession.finished = true;
    clearActiveSessionCheckpoint();
    session = null;

    document.getElementById("questionCard").style.display = "none";
    document.getElementById("summaryCard").style.display = "block";

    const answersArr = Object.values((curSession && curSession.answers) || {}).filter((a) => a.submitted);
    const total = answersArr.length;
    const correct = answersArr.filter((a) => a.isCorrect).length;
    const acc = total ? Math.round((correct / total) * 100) : 0;

    document.getElementById("summaryTitle").textContent = curSession && curSession.isCat ? "CAT 自适应模考报告" : "本次练习报告";
    const passProb = curSession && curSession.isCat
      ? Math.round((1 / (1 + Math.exp(-curSession.theta * 1.6))) * 100)
      : acc;
    document.getElementById("summarySub").textContent = curSession && curSession.isCat
      ? `最终能力估值 θ = ${curSession.theta.toFixed(2)} · 预估通过概率 ${passProb}%`
      : `共作答 ${total} 题，正确率 ${acc}%`;

    const statsEl = document.getElementById("summaryStats");
    statsEl.innerHTML = `
      <div class="stat-card"><div class="stat-label">作答题数</div><div class="stat-value">${total}</div></div>
      <div class="stat-card"><div class="stat-label">答对题数</div><div class="stat-value" style="color:var(--success)">${correct}</div></div>
      <div class="stat-card"><div class="stat-label">正确率</div><div class="stat-value" style="color:var(--brand)">${acc}%</div></div>
      <div class="stat-card"><div class="stat-label">${curSession && curSession.isCat ? "预估通过率" : "用时"}</div><div class="stat-value">${curSession && curSession.isCat ? passProb + "%" : document.getElementById("timerDisplay").textContent}</div></div>
    `;

    const chartWrap = document.getElementById("catChartWrap");
    if (curSession && curSession.isCat && curSession.history.length > 0) {
      chartWrap.style.display = "block";
      renderCatChart(curSession.history);
    } else {
      chartWrap.style.display = "none";
    }
  }

  function renderCatChart(history) {
    const svg = document.getElementById("catChartSvg");
    const w = 600, h = 180, pad = 24;
    const stepX = history.length > 1 ? (w - pad * 2) / (history.length - 1) : 0;
    const yFor = (diff) => h - pad - ((diff - 1) / 4) * (h - pad * 2);

    let gridLines = "";
    for (let lv = 1; lv <= 5; lv++) {
      const y = yFor(lv);
      gridLines += `<line x1="${pad}" y1="${y}" x2="${w - pad}" y2="${y}" stroke="#E2E8F0" stroke-width="1"/>`;
    }

    const pts = history.map((item, i) => `${pad + i * stepX},${yFor(item.diff)}`).join(" ");
    const dots = history
      .map((item, i) => {
        const cx = pad + i * stepX;
        const cy = yFor(item.diff);
        const color = item.isCorrect ? "#16A34A" : "#DC2626";
        return `<circle cx="${cx}" cy="${cy}" r="4.5" fill="${color}" stroke="#FFFFFF" stroke-width="1.5"/>`;
      })
      .join("");

    svg.innerHTML = `${gridLines}<polyline fill="none" stroke="#3898EC" stroke-width="2.5" points="${pts}"/>${dots}`;
  }

  // --- Review View (FSRS + Wrong Questions) ---
  function renderReview() {
    renderFsrsCard();
    renderWrongList();
  }

  function getFsrsDeckStats(domainZh) {
    const now = Date.now();
    const pool = domainZh === "all" ? questions : questions.filter((q) => q.domainZh === domainZh);
    const dueReview = [];
    const learning = [];
    const newCards = [];

    pool.forEach((q) => {
      const c = state.fsrs[q.id];
      if (!c || c.state === "New" || c.reps === 0) {
        if (!q.needsSetup) newCards.push(q);
      } else if (c.state === "Learning" || c.state === "Relearning") {
        if (c.due <= now) learning.push(q);
      } else if (c.due <= now) {
        dueReview.push(q);
      }
    });

    dueReview.sort((a, b) => state.fsrs[a.id].due - state.fsrs[b.id].due);
    learning.sort((a, b) => state.fsrs[a.id].due - state.fsrs[b.id].due);

    // Priority: Learning/Relearning -> Due Review -> New Cards (every question is a flashcard!)
    const queue = [
      ...learning,
      ...dueReview.slice(0, state.fsrsSettings.dailyLimit || 50),
      ...newCards.slice(0, state.fsrsSettings.dailyNewLimit || 20)
    ];

    return { poolCount: pool.length, learningCount: learning.length, dueCount: dueReview.length, newCount: newCards.length, queue };
  }

  function rateCurrentFsrsCard(rating) {
    if (!currentFsrsQuestionId || !fsrsFlipped) return;
    const card = ensureFsrsCard(currentFsrsQuestionId);
    const next = calcFsrsNext(card, rating);
    state.fsrs[currentFsrsQuestionId] = {
      due: next.due,
      lastReview: next.lastReview,
      stability: next.stability,
      difficulty: next.difficulty,
      reps: next.reps,
      lapses: next.lapses,
      state: next.state
    };
    saveState();
    fsrsFlipped = false;
    fsrsShowOptions = false;
    renderFsrsCard();
  }

  function renderFsrsCard() {
    const container = document.getElementById("fsrsCardContainer");
    const deck = getFsrsDeckStats(fsrsDomainFilter);

    const domainPillsHtml = ["all", ...DOMAINS.map((d) => d.zh)]
      .map(
        (d) =>
          `<button class="pill ${fsrsDomainFilter === d ? "active" : ""}" data-fsrs-dom="${d}">${d === "all" ? "全库闪卡" : d}</button>`
      )
      .join("");

    const deckHeaderHtml = `
      <div class="card-header" style="margin-bottom:12px;">
        <div>
          <div class="card-title">Anki FSRS 记忆曲线闪卡</div>
          <div class="card-sub">
            全库 <strong>${deck.poolCount}</strong> 题均已闪卡化 ·
            <span style="color:var(--brand);font-weight:600;">新卡 ${deck.newCount}</span> ·
            <span style="color:var(--hard);font-weight:600;">学习中 ${deck.learningCount}</span> ·
            <span style="color:var(--success);font-weight:600;">待复习 ${deck.dueCount}</span>
          </div>
        </div>
        <button class="btn btn-sm" id="fsrsToggleOptBtn">${fsrsShowOptions ? "隐藏选项" : "显示选项"}</button>
      </div>
      <div class="pill-group" id="fsrsDomainPills" style="margin-bottom:16px;">${domainPillsHtml}</div>
    `;

    if (!deck.queue.length) {
      currentFsrsQuestionId = null;
      container.innerHTML = `
        ${deckHeaderHtml}
        <div class="empty-state">
          <h3>当前板块今日闪卡已全部完成</h3>
          <p>你可以切换其他板块继续学习，或明天按 FSRS 记忆曲线回来复习。</p>
        </div>
      `;
      bindFsrsDomainPills(container);
      return;
    }

    const q = deck.queue[0];
    currentFsrsQuestionId = q.id;
    const card = state.fsrs[q.id] || { state: "New", stability: 0, difficulty: 0, reps: 0, lapses: 0, lastReview: 0 };
    const now = Date.now();
    const rPct = card.reps > 0 ? Math.round(fsrsRetrievability(card, now) * 100) : 100;

    const previewAgain = calcFsrsNext(card, 1);
    const previewHard = calcFsrsNext(card, 2);
    const previewGood = calcFsrsNext(card, 3);
    const previewEasy = calcFsrsNext(card, 4);

    let optionsHtml = "";
    if (fsrsShowOptions) {
      if (q.parts && q.parts.length > 1) {
        optionsHtml = q.parts
          .map(
            (pt, pIdx) =>
              `<div class="ngn-part-title" style="margin-top:12px;">${pIdx + 1}. ${escapeHtml(pt.label || "Part " + (pIdx + 1))}</div>` +
              `<div class="options-list" style="margin-top:6px;">` +
              (pt.options || []).map((o, i) => `<div class="option-item"><span class="option-key">${LETTERS[i] || i + 1}</span><span>${escapeHtml(o)}</span></div>`).join("") +
              `</div>`
          )
          .join("");
      } else {
        optionsHtml = `<div class="options-list" style="margin-top:12px;">` +
          (q.options || []).map((o, i) => `<div class="option-item"><span class="option-key">${LETTERS[i] || i + 1}</span><span>${escapeHtml(o)}</span></div>`).join("") +
          `</div>`;
      }
    }

    let backHtml = "";
    if (fsrsFlipped) {
      const answerSummary =
        q.type === "ngn-case"
          ? "见下方中文题干标答与解析"
          : q.parts.length > 1
          ? q.parts.map((p, idx) => `${idx + 1}. ${p.label}: ${(p.keys || []).map((k) => LETTERS[k] || k + 1).join(",")}`).join(" | ")
          : (q.correct || []).map((k) => `${LETTERS[k] || k + 1}. ${(q.options || [])[k] || ""}`).join(" / ");

      const fsrsRatHtml = q.isMarkdown
        ? (q.type === "ngn-case" && q.stemZh && /[√✓]/.test(q.stemZh) ? `<div class="md-rat-section"><div class="md-rat-heading">📋 中文题干与标答对照</div><div class="md-content">${renderSimpleMarkdown(q.stemZh)}</div></div>` : "") +
          (q.rationaleZh ? `<div class="md-rat-section"><div class="md-rat-heading">💡 UWorld 逐项精析与考场要点</div><div class="md-content">${renderSimpleMarkdown(q.rationaleZh)}</div></div>` : "") +
          (q.rationaleEn ? `<div class="md-rat-section"><div class="md-rat-heading">📖 English Rationale</div><div class="md-content">${renderSimpleMarkdown(q.rationaleEn)}</div></div>` : "")
        : escapeHtml(q.rationaleEn || "");

      backHtml = `
        <div class="rationale-panel" style="margin-top:14px;">
          <div style="font-weight:700; color:var(--success); margin-bottom:8px;">
            正确答案：${escapeHtml(answerSummary)}
          </div>
          <div class="rationale-body">${fsrsRatHtml}</div>
        </div>
        <div class="fsrs-bar">
          <button class="fsrs-btn again" data-rate="1"><strong>1 · 重来</strong><span>${formatInterval(previewAgain.intervalDays)}</span></button>
          <button class="fsrs-btn hard" data-rate="2"><strong>2 · 困难</strong><span>${formatInterval(previewHard.intervalDays)}</span></button>
          <button class="fsrs-btn good" data-rate="3"><strong>3 · 良好</strong><span>${formatInterval(previewGood.intervalDays)}</span></button>
          <button class="fsrs-btn easy" data-rate="4"><strong>4 · 简单</strong><span>${formatInterval(previewEasy.intervalDays)}</span></button>
        </div>
        <div style="text-align:center; font-size:12px; color:var(--text-muted); margin-top:8px;">快捷键：数字键 1 / 2 / 3 / 4 快速评分</div>
      `;
    } else {
      backHtml = `
        <div style="margin-top:16px; display:flex; flex-direction:column; align-items:center; gap:6px;">
          <button class="btn btn-primary btn-lg" id="fsrsFlipBtn">显示答案与解析（空格）</button>
        </div>
      `;
    }

    container.innerHTML = `
      ${deckHeaderHtml}
      <div class="question-meta">
        <span class="meta-tag">${q.domainZh}</span>
        <span class="meta-tag">Lv.${q.difficulty}</span>
        <span class="meta-tag">状态：${card.state}</span>
        ${card.reps > 0 ? `<span class="meta-tag">稳定性 S=${card.stability}天 · 保留率 ${rPct}%</span>` : `<span class="meta-tag sata">首次学习新卡</span>`}
      </div>
      <div class="stem-text">${q.isMarkdown ? `<div class="md-content">${renderSimpleMarkdown(q.stem)}</div>` : escapeHtml(q.stem)}</div>
      ${optionsHtml}
      ${backHtml}
    `;

    bindFsrsDomainPills(container);

    document.getElementById("fsrsToggleOptBtn").addEventListener("click", () => {
      fsrsShowOptions = !fsrsShowOptions;
      renderFsrsCard();
    });

    const flipBtn = document.getElementById("fsrsFlipBtn");
    if (flipBtn) {
      flipBtn.addEventListener("click", () => {
        fsrsFlipped = true;
        renderFsrsCard();
      });
    }

    container.querySelectorAll(".fsrs-btn").forEach((btn) => {
      btn.addEventListener("click", () => rateCurrentFsrsCard(Number(btn.dataset.rate)));
    });
  }

  function bindFsrsDomainPills(container) {
    container.querySelectorAll("[data-fsrs-dom]").forEach((p) => {
      p.addEventListener("click", () => {
        fsrsDomainFilter = p.dataset.fsrsDom;
        fsrsFlipped = false;
        fsrsShowOptions = false;
        syncReviewToCheckpoints();
        saveState();
        renderFsrsCard();
      });
    });
  }

  function renderWrongList() {
    const listEl = document.getElementById("wrongList");
    const wrongQs = state.wrongIds.map((id) => questionMap.get(id)).filter(Boolean);
    document.getElementById("practiceWrongBtn").disabled = wrongQs.length === 0;

    if (!wrongQs.length) {
      listEl.innerHTML = `<div class="empty-state"><h3>暂无错题</h3><p>做题时答错的题目会自动汇总到这里。</p></div>`;
      return;
    }

    listEl.innerHTML = wrongQs
      .map(
        (q) => `
      <div class="q-list-item">
        <div>
          <div class="question-meta" style="margin-bottom:4px;">
            <span class="meta-tag">${q.domainZh}</span>
            <span class="meta-tag">Lv.${q.difficulty}</span>
          </div>
          <div class="q-list-stem">${escapeHtml(q.stem)}</div>
        </div>
        <button class="btn btn-sm" data-practice-id="${q.id}">重练</button>
      </div>
    `
      )
      .join("");

    listEl.querySelectorAll("[data-practice-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const q = questionMap.get(btn.dataset.practiceId);
        if (q) startStandardSession([q], "practice", "错题重练");
      });
    });
  }

  // --- Per-Domain Wrong Question Overview (modal, lazy-rendered & delegated so it never freezes) ---
  function openWrongOverview(domainName, wrongQs) {
    let overlay = document.getElementById("wrongOverviewModal");
    if (overlay) overlay.remove();
    overlay = document.createElement("div");
    overlay.id = "wrongOverviewModal";
    overlay.className = "wo-overlay";

    const fmtAns = (q, keys) =>
      (keys || []).map((k) => `${LETTERS[k] || k + 1}. ${(q.options || [])[k] || ""}`).join(" / ") || "—";

    const PAGE_SIZE = 25;
    let renderedCount = 0;

    overlay.innerHTML = `
      <div class="wo-panel" role="dialog" aria-label="${escapeHtml(domainName)} 错题总览">
        <div class="wo-head">
          <div>
            <div class="card-title">${escapeHtml(domainName)} · 错题总览</div>
            <div class="card-sub">共 <span id="woTotalCount">${wrongQs.length}</span> 题 · 点击题干看解析，点右侧「重练」直接做题</div>
          </div>
          <div style="display:flex;gap:6px;flex-shrink:0;">
            <button type="button" class="btn btn-primary btn-sm" id="woPracticeAll">全部重练</button>
            <button type="button" class="btn btn-sm" id="woClose">关闭</button>
          </div>
        </div>
        <div class="wo-list" id="woList"></div>
        <div id="woMoreWrap" style="padding:0 14px 14px;text-align:center;display:none;">
          <button type="button" class="btn btn-sm" id="woLoadMore">加载更多错题</button>
        </div>
      </div>`;
    document.body.appendChild(overlay);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const listEl = overlay.querySelector("#woList");
    const moreWrap = overlay.querySelector("#woMoreWrap");
    const moreBtn = overlay.querySelector("#woLoadMore");

    function renderChunk() {
      const end = Math.min(renderedCount + PAGE_SIZE, wrongQs.length);
      const frag = document.createDocumentFragment();
      for (let i = renderedCount; i < end; i++) {
        const q = wrongQs[i];
        const plainStemPreview = String(q.stem || "")
          .split(/\r?\n/)
          .map((ln) => ln.trim())
          .filter((ln) => ln && !ln.startsWith("|") && !ln.startsWith("#"))
          .join(" ")
          .slice(0, 220);
        const div = document.createElement("div");
        div.className = "wo-item";
        div.dataset.idx = String(i);
        div.innerHTML = `
          <div class="wo-item-head">
            <span class="wo-num">${i + 1}</span>
            <div class="wo-stem">${escapeHtml(plainStemPreview || q.stem)}</div>
            <div style="display:flex;align-items:center;gap:6px;flex-shrink:0;">
              <span class="meta-tag">Lv.${q.difficulty}</span>
              <button type="button" class="btn btn-primary btn-sm" data-wo-practice="${i}">重练</button>
            </div>
          </div>
          <div class="wo-detail" hidden></div>`;
        frag.appendChild(div);
      }
      listEl.appendChild(frag);
      renderedCount = end;
      if (renderedCount < wrongQs.length) {
        moreWrap.style.display = "block";
        moreBtn.textContent = `加载更多错题（已显示 ${renderedCount} / ${wrongQs.length}）`;
      } else {
        moreWrap.style.display = "none";
      }
    }

    renderChunk();

    const close = () => {
      document.body.style.overflow = prevOverflow;
      overlay.remove();
    };

    // Single delegated click listener for instant performance
    overlay.addEventListener("click", (e) => {
      if (e.target === overlay || e.target.closest("#woClose")) {
        close();
        return;
      }
      if (e.target.closest("#woPracticeAll")) {
        const remaining = wrongQs.filter((q) => state.wrongIds.includes(q.id));
        close();
        if (remaining.length) startStandardSession(remaining, "practice", `${domainName} · 错题专项`);
        return;
      }
      if (e.target.closest("#woLoadMore")) {
        renderChunk();
        return;
      }
      const pracBtn = e.target.closest("[data-wo-practice]");
      if (pracBtn) {
        e.stopPropagation();
        const q = wrongQs[Number(pracBtn.dataset.woPractice)];
        close();
        if (q) startStandardSession([q], "practice", `${domainName} · 错题重练`);
        return;
      }
      const remBtn = e.target.closest("[data-wo-remove]");
      if (remBtn) {
        e.stopPropagation();
        const q = wrongQs[Number(remBtn.dataset.woRemove)];
        if (q) {
          state.wrongIds = state.wrongIds.filter((id) => id !== q.id);
          state.wrongIdsUpdatedAt = Date.now();
          saveState();
        }
        const item = remBtn.closest(".wo-item");
        if (item) item.remove();
        const cntEl = overlay.querySelector("#woTotalCount");
        if (cntEl) cntEl.textContent = String(wrongQs.filter((x) => state.wrongIds.includes(x.id)).length);
        renderProfile();
        return;
      }
      const head = e.target.closest(".wo-item-head");
      if (head) {
        const item = head.parentElement;
        const det = item.querySelector(".wo-detail");
        const idx = Number(item.dataset.idx);
        const q = wrongQs[idx];
        if (!det.dataset.loaded && q) {
          const p = state.progress[q.id] || {};
          const isSimple = !q.parts || q.parts.length <= 1;
          const multiKeyText = !isSimple
            ? q.parts.map((pt, idx2) => `${idx2 + 1}. ${pt.label}: ${(pt.keys || []).map((k) => LETTERS[k] || k + 1).join(",")}`).join(" | ")
            : "";
          const woRatHtml = q.isMarkdown
            ? `<div class="rationale-body wo-rat md-content">${renderSimpleMarkdown(q.rationaleZh || q.rationaleEn || "")}</div>`
            : q.rationaleEn
            ? `<div class="rationale-body wo-rat">${escapeHtml(q.rationaleEn)}</div>`
            : "";
          det.innerHTML = `
            ${isSimple ? `<div class="wo-ans wrong"><strong>我的作答：</strong>${escapeHtml(fmtAns(q, p.selected))}</div>
            <div class="wo-ans right"><strong>正确答案：</strong>${escapeHtml(fmtAns(q, q.correct))}</div>` : `<div class="wo-ans right"><strong>正确答案：</strong>${escapeHtml(multiKeyText)}</div>`}
            ${woRatHtml}
            <div style="display:flex;gap:6px;margin-top:8px;">
              <button type="button" class="btn btn-primary btn-sm" data-wo-practice="${idx}">重练本题</button>
              <button type="button" class="btn btn-sm" data-wo-remove="${idx}">已掌握，移出错题</button>
            </div>`;
          det.dataset.loaded = "1";
        }
        det.hidden = !det.hidden;
        item.classList.toggle("open", !det.hidden);
      }
    });
  }

  // --- Bookmarks View ---
  function renderBookmarks() {
    const allBookmarked = state.bookmarks.map((id) => questionMap.get(id)).filter(Boolean);
    const filterWrap = document.getElementById("bookmarkDomainFilter");
    const domainsPresent = ["all", ...new Set(allBookmarked.map((q) => q.domainZh))];

    filterWrap.innerHTML = domainsPresent
      .map((d) => `<button class="pill ${bookmarkFilterDomain === d ? "active" : ""}" data-bdom="${d}">${d === "all" ? "全部板块" : d}</button>`)
      .join("");

    filterWrap.querySelectorAll(".pill").forEach((p) => {
      p.addEventListener("click", () => {
        bookmarkFilterDomain = p.dataset.bdom;
        syncReviewToCheckpoints();
        saveState();
        renderBookmarks();
      });
    });

    const filtered = bookmarkFilterDomain === "all"
      ? allBookmarked
      : allBookmarked.filter((q) => q.domainZh === bookmarkFilterDomain);

    document.getElementById("practiceBookmarksBtn").disabled = filtered.length === 0;
    const listEl = document.getElementById("bookmarkList");

    if (!filtered.length) {
      listEl.innerHTML = `<div class="empty-state"><h3>暂无收藏题目</h3><p>做题时点击右上角五角星即可收藏。</p></div>`;
      return;
    }

    listEl.innerHTML = filtered
      .map(
        (q) => `
      <div class="q-list-item">
        <div>
          <div class="question-meta" style="margin-bottom:4px;">
            <span class="meta-tag">${q.domainZh}</span>
            <span class="meta-tag">Lv.${q.difficulty}</span>
          </div>
          <div class="q-list-stem">${escapeHtml(q.stem)}</div>
        </div>
        <div style="display:flex; gap:6px; flex-shrink:0;">
          <button class="btn btn-sm" data-b-practice="${q.id}">练习</button>
          <button class="btn btn-sm" data-b-remove="${q.id}">取消收藏</button>
        </div>
      </div>
    `
      )
      .join("");

    listEl.querySelectorAll("[data-b-practice]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const q = questionMap.get(btn.dataset.bPractice);
        if (q) startStandardSession([q], "practice", "收藏练习");
      });
    });

    listEl.querySelectorAll("[data-b-remove]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.bookmarks = state.bookmarks.filter((id) => id !== btn.dataset.bRemove);
        state.bookmarksUpdatedAt = Date.now();
        saveState();
        renderBookmarks();
      });
    });
  }

  // --- Profile & Analytics ---
  function renderProfile() {
    const entries = Object.entries(state.progress).filter(([id]) => questionMap.has(id));
    const answered = entries.length;
    const correct = entries.filter(([, p]) => p.isCorrect).length;
    const wrong = answered - correct;
    const acc = answered ? Math.round((correct / answered) * 100) : 0;
    const total = questions.length;
    const cov = total ? Math.round((answered / total) * 100) : 0;

    document.getElementById("pStatTotal").textContent = total;
    document.getElementById("pStatAnswered").textContent = answered;
    document.getElementById("pStatCoverage").textContent = `${cov}%`;
    document.getElementById("pStatAccuracy").textContent = `${acc}%`;
    document.getElementById("pGaugeAccuracy").textContent = `${acc}%`;
    document.getElementById("pStatCorrect").textContent = correct;
    document.getElementById("pStatWrong").textContent = wrong;

    // Update circular SVG gauge (circumference = 2 * pi * 56 = 351.86)
    const ring = document.getElementById("profileGaugeRing");
    if (ring) {
      const circ = 351.86;
      ring.style.strokeDashoffset = String(circ * (1 - acc / 100));
    }

    renderPracticeCurveAndStreak();

    const listEl = document.getElementById("domainAnalyticsList");
    listEl.innerHTML = "";
    DOMAINS.forEach((d) => {
      const qs = questions.filter((q) => q.domainZh === d.zh);
      const done = qs.filter((q) => state.progress[q.id]);
      const wrongQs = qs.filter((q) => state.wrongIds.includes(q.id));
      const accD = done.length ? Math.round((done.filter((q) => state.progress[q.id].isCorrect).length / done.length) * 100) : 0;

      const row = document.createElement("div");
      row.className = "bar-row";
      row.innerHTML = `
        <div class="bar-head">
          <span><strong>${d.zh}</strong> (${done.length}/${qs.length} 已做)</span>
          <span style="color:${wrongQs.length ? "var(--danger)" : "var(--text-muted)"}">错题 ${wrongQs.length} · 正确率 ${accD}%</span>
        </div>
        <div class="progress-track"><div class="progress-fill" style="width:${accD}%"></div></div>
      `;
      row.style.cursor = wrongQs.length ? "pointer" : "default";
      row.addEventListener("click", () => {
        if (wrongQs.length) openWrongOverview(d.zh, wrongQs);
      });
      listEl.appendChild(row);
    });

    document.getElementById("fsrsRetentionInput").value = state.fsrsSettings.retention;
    document.getElementById("fsrsRetentionVal").textContent = Number(state.fsrsSettings.retention).toFixed(2);
    document.getElementById("fsrsDailyLimitInput").value = state.fsrsSettings.dailyLimit;
    document.getElementById("fsrsMaxIntervalInput").value = state.fsrsSettings.maxInterval;
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function stripSpoilerMarks(md) {
    return String(md || "").replace(/[√✓×]/g, "");
  }

  function formatInlineMd(escapedText) {
    return escapedText
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
      .replace(/\*([^*\n]+)\*/g, "<em>$1</em>");
  }

  function renderSimpleMarkdown(md) {
    const lines = String(md || "").replace(/\r\n/g, "\n").split("\n");
    const out = [];
    let i = 0;

    while (i < lines.length) {
      const trimmed = lines[i].trim();
      if (!trimmed) {
        i++;
        continue;
      }

      if (/^<!--.*-->$/.test(trimmed)) {
        i++;
        continue;
      }

      // GFM Table
      if (trimmed.startsWith("|") && i + 1 < lines.length && /^\|?\s*:?-{2,}/.test(lines[i + 1].trim())) {
        const splitRow = (rowLine) => {
          let s = rowLine.trim();
          if (s.startsWith("|")) s = s.slice(1);
          if (s.endsWith("|")) s = s.slice(0, -1);
          return s.split("|").map((c) => formatInlineMd(escapeHtml(c.trim())));
        };
        const headers = splitRow(trimmed);
        i += 2;
        const rows = [];
        while (i < lines.length && lines[i].trim().startsWith("|")) {
          rows.push(splitRow(lines[i].trim()));
          i++;
        }
        const ths = headers.map((h) => `<th>${h}</th>`).join("");
        const trs = rows
          .map((r) => `<tr>${headers.map((_, idx) => `<td>${r[idx] !== undefined ? r[idx] : ""}</td>`).join("")}</tr>`)
          .join("");
        out.push(`<div class="md-table-wrap"><table class="md-table"><thead><tr>${ths}</tr></thead><tbody>${trs}</tbody></table></div>`);
        continue;
      }

      // Headings
      const hMatch = trimmed.match(/^(#{1,4})\s+(.+)$/);
      if (hMatch) {
        const tag = hMatch[1].length <= 2 ? "h3" : "h4";
        out.push(`<${tag}>${formatInlineMd(escapeHtml(hMatch[2]))}</${tag}>`);
        i++;
        continue;
      }

      // Blockquote
      if (trimmed.startsWith(">")) {
        const bqLines = [];
        while (i < lines.length && lines[i].trim().startsWith(">")) {
          bqLines.push(formatInlineMd(escapeHtml(lines[i].trim().replace(/^>\s?/, ""))));
          i++;
        }
        out.push(`<blockquote>${bqLines.join("<br>")}</blockquote>`);
        continue;
      }

      // Unordered list
      if (/^[-*]\s+/.test(trimmed)) {
        const items = [];
        while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
          items.push(`<li>${formatInlineMd(escapeHtml(lines[i].trim().replace(/^[-*]\s+/, "")))}</li>`);
          i++;
        }
        out.push(`<ul>${items.join("")}</ul>`);
        continue;
      }

      // Ordered list
      if (/^\d+\.\s+/.test(trimmed)) {
        const items = [];
        while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
          items.push(`<li>${formatInlineMd(escapeHtml(lines[i].trim().replace(/^\d+\.\s+/, "")))}</li>`);
          i++;
        }
        out.push(`<ol>${items.join("")}</ol>`);
        continue;
      }

      // Paragraph
      const pLines = [];
      while (
        i < lines.length &&
        lines[i].trim() &&
        !/^(#{1,4}\s+|[-*]\s+|\d+\.\s+|>|\|)/.test(lines[i].trim())
      ) {
        pLines.push(formatInlineMd(escapeHtml(lines[i].trim())));
        i++;
      }
      out.push(`<p>${pLines.join("<br>")}</p>`);
    }

    return out.join("");
  }

  // --- Medical Roots Flashcard Studio (Anki FSRS 3-Tier: 困难 / 一般 / 简单) ---
  function openRootsStudio() {
    stopTimer();
    document.querySelectorAll(".view").forEach((v) => v.classList.remove("active"));
    document.getElementById("view-roots").classList.add("active");
    document.querySelectorAll("[data-roots-mode]").forEach((b) => {
      b.classList.toggle("active", b.dataset.rootsMode === rootsMode);
    });
    rootsFlipped = false;
    renderRootsStudio();
  }

  function getFilteredRoots() {
    return rootsCategory === "all"
      ? medRootCards
      : medRootCards.filter((c) => c.category === rootsCategory);
  }

  function getNextRootCard(pool) {
    if (!pool.length) return null;
    if (rootsMode === "az") {
      rootsAzIndex = ((rootsAzIndex % pool.length) + pool.length) % pool.length;
      return pool[rootsAzIndex];
    }
    const now = Date.now();
    const hardDue = [];
    const reviewDue = [];
    const newList = [];
    const upcoming = [];

    pool.forEach((c) => {
      const st = state.rootFsrs[c.id];
      if (!st || st.reps === 0) {
        newList.push(c);
      } else if (st.state === "Learning" || st.state === "Relearning") {
        if (st.due <= now) hardDue.push(c);
        else upcoming.push(c);
      } else if (st.due <= now) {
        reviewDue.push(c);
      } else {
        upcoming.push(c);
      }
    });

    // Priority: Hard/Relearning -> Due Review -> New (A-Z) -> Earliest upcoming
    hardDue.sort((a, b) => state.rootFsrs[a.id].due - state.rootFsrs[b.id].due);
    reviewDue.sort((a, b) => state.rootFsrs[a.id].due - state.rootFsrs[b.id].due);
    upcoming.sort((a, b) => state.rootFsrs[a.id].due - state.rootFsrs[b.id].due);

    return hardDue[0] || reviewDue[0] || newList[0] || upcoming[0];
  }

  function rateCurrentRootCard(tier) {
    // tier: 1=困难(FSRS 1), 2=一般(FSRS 3), 3=简单(FSRS 4)
    if (!currentRootId || !rootsFlipped) return;
    const prev = state.rootFsrs[currentRootId] || {
      due: Date.now(),
      lastReview: 0,
      stability: 0,
      difficulty: 0,
      reps: 0,
      lapses: 0,
      state: "New"
    };
    const fsrsRating = tier === 1 ? 1 : tier === 2 ? 3 : 4;
    const next = calcFsrsNext(prev, fsrsRating);
    state.rootFsrs[currentRootId] = {
      due: next.due,
      lastReview: next.lastReview,
      stability: next.stability,
      difficulty: next.difficulty,
      reps: next.reps,
      lapses: next.lapses,
      state: next.state
    };
    rootsFlipped = false;
    if (rootsMode === "az") rootsAzIndex += 1;
    syncRootsToCheckpoints();
    saveState();
    renderRootsStudio();
  }

  function renderRootsStudio() {
    const container = document.getElementById("rootsStudioContainer");
    if (!container) return;
    const pool = getFilteredRoots();
    const now = Date.now();
    const dueCount = pool.filter((c) => state.rootFsrs[c.id] && state.rootFsrs[c.id].due <= now).length;
    const masteredCount = pool.filter((c) => state.rootFsrs[c.id] && state.rootFsrs[c.id].stability >= 5).length;

    const catPillsHtml = ["all", "prefix", "root", "suffix", "abbr"]
      .map((cat) => {
        const cnt = cat === "all" ? medRootCards.length : medRootCards.filter((c) => c.category === cat).length;
        return `<button class="pill ${rootsCategory === cat ? "active" : ""}" data-rcat="${cat}">${ROOT_CAT_LABELS[cat]} (${cnt})</button>`;
      })
      .join("");

    // Overview List Mode (A-Z directory of all 350 roots/affixes)
    if (rootsMode === "list") {
      currentRootId = null;
      const itemsHtml = pool
        .map((c, idx) => {
          const st = state.rootFsrs[c.id];
          const statusLabel = !st || st.reps === 0 ? "新词" : st.stability >= 5 ? "已熟练" : "复习中";
          const statusColor = !st || st.reps === 0 ? "var(--text-muted)" : st.stability >= 5 ? "var(--success)" : "var(--brand)";
          return `
            <button type="button" class="roots-overview-item" data-jump-idx="${idx}">
              <div class="roi-top">
                <span class="roi-term">${escapeHtml(c.term)}</span>
                <span class="meta-tag" style="color:${statusColor};">${ROOT_CAT_LABELS[c.category]} · ${statusLabel}</span>
              </div>
              <div class="roi-meaning">${escapeHtml(c.meaning)}</div>
              <div class="roi-examples">${escapeHtml(c.examples)}</div>
            </button>
          `;
        })
        .join("");

      container.innerHTML = `
        <div class="card-header" style="margin-bottom:12px;">
          <div>
            <div class="card-title">医学英语词根词缀 · A–Z 总览列表</div>
            <div class="card-sub">共 ${pool.length} 条（按首字母 A–Z 排序）· 点击任意词条可直接进入闪卡背诵</div>
          </div>
          <span class="badge-soft">已熟练 ${masteredCount} / ${pool.length}</span>
        </div>
        <div class="pill-group" style="margin-bottom:12px;">${catPillsHtml}</div>
        <div class="roots-overview-grid">${itemsHtml}</div>
      `;

      container.querySelectorAll("[data-rcat]").forEach((p) => {
        p.addEventListener("click", () => {
          rootsCategory = p.dataset.rcat;
          rootsAzIndex = 0;
          syncRootsToCheckpoints();
          saveState();
          renderRootsStudio();
        });
      });

      container.querySelectorAll("[data-jump-idx]").forEach((btn) => {
        btn.addEventListener("click", () => {
          rootsAzIndex = Number(btn.dataset.jumpIdx) || 0;
          rootsMode = "az";
          rootsFlipped = false;
          document.querySelectorAll("[data-roots-mode]").forEach((b) => {
            b.classList.toggle("active", b.dataset.rootsMode === "az");
          });
          syncRootsToCheckpoints();
          saveState();
          renderRootsStudio();
        });
      });
      return;
    }

    const card = getNextRootCard(pool);
    if (!card) {
      currentRootId = null;
      container.innerHTML = `<div class="empty-state"><h3>暂无词根闪卡</h3></div>`;
      return;
    }

    currentRootId = card.id;
    if (state.checkpoints && state.checkpoints.roots && state.checkpoints.roots.lastRootId !== currentRootId) {
      syncRootsToCheckpoints();
      saveState();
    }
    const st = state.rootFsrs[card.id] || { state: "New", stability: 0, difficulty: 0, reps: 0, lapses: 0, lastReview: 0 };
    const pHard = calcFsrsNext(st, 1);
    const pNorm = calcFsrsNext(st, 3);
    const pEasy = calcFsrsNext(st, 4);

    const catTag = ROOT_CAT_LABELS[card.category] || "词根";
    const initialLetter = card.term.replace(/^-/, "").charAt(0).toUpperCase();

    const answerHtml = rootsFlipped
      ? `
        <div class="roots-answer-box">
          <div class="roots-meaning">${escapeHtml(card.meaning)}</div>
          <div class="roots-examples"><strong>高频临床词例：</strong>${escapeHtml(card.examples)}</div>
          <div class="roots-note">${escapeHtml(card.note)}</div>
        </div>
        <div class="roots-rating-3">
          <button class="roots-rate-btn hard" data-rtier="1">
            <strong>1 · 困难</strong>
            <span>${formatInterval(pHard.intervalDays)} · 高频优先</span>
          </button>
          <button class="roots-rate-btn normal" data-rtier="2">
            <strong>2 · 一般</strong>
            <span>${formatInterval(pNorm.intervalDays)} · 曲线复习</span>
          </button>
          <button class="roots-rate-btn easy" data-rtier="3">
            <strong>3 · 简单</strong>
            <span>${formatInterval(pEasy.intervalDays)} · 拉长间隔</span>
          </button>
        </div>
        <div style="text-align:center; font-size:12px; color:var(--text-muted); margin-top:10px;">快捷键：1 困难 · 2 一般 · 3 简单</div>
      `
      : `
        <div style="margin-top:24px;">
          <button class="btn btn-primary btn-lg" id="rootsFlipBtn">显示释义与词例（空格）</button>
        </div>
      `;

    container.innerHTML = `
      <div class="card-header" style="margin-bottom:12px;">
        <div>
          <div class="card-title">医学英语词根词缀 · 智能闪卡</div>
          <div class="card-sub">
            当前分类 ${pool.length} 词 · 待复习 <strong>${dueCount}</strong> · 已熟练 <strong style="color:var(--success);">${masteredCount}</strong> · 记忆曲线可在「个人」页调节
          </div>
        </div>
        ${rootsMode === "az" ? `<span class="badge-soft">${rootsAzIndex + 1} / ${pool.length}</span>` : `<span class="badge-soft">A–Z 首字母 ${initialLetter}</span>`}
      </div>
      <div class="pill-group" style="margin-bottom:12px;">${catPillsHtml}</div>

      <div class="roots-stage">
        <div class="question-meta" style="justify-content:center;">
          <span class="meta-tag sata">${catTag}</span>
          <span class="meta-tag">首字母 ${initialLetter}</span>
          ${st.reps > 0 ? `<span class="meta-tag">稳定性 S=${st.stability}天</span>` : `<span class="meta-tag">新词卡</span>`}
        </div>
        <div class="roots-term">${escapeHtml(card.term)}</div>
        <div class="roots-sub-hint">先尝试回忆中文含义与临床衍生词</div>
        ${answerHtml}
      </div>

      ${rootsMode === "az" ? `
        <div class="practice-actions">
          <button class="btn" id="rootsPrevAzBtn">上一张</button>
          <button class="btn" id="rootsNextAzBtn">下一张</button>
        </div>
      ` : ""}
    `;

    container.querySelectorAll("[data-rcat]").forEach((p) => {
      p.addEventListener("click", () => {
        rootsCategory = p.dataset.rcat;
        rootsAzIndex = 0;
        rootsFlipped = false;
        syncRootsToCheckpoints();
        saveState();
        renderRootsStudio();
      });
    });

    const flipBtn = document.getElementById("rootsFlipBtn");
    if (flipBtn) {
      flipBtn.addEventListener("click", () => {
        rootsFlipped = true;
        renderRootsStudio();
      });
    }

    container.querySelectorAll("[data-rtier]").forEach((btn) => {
      btn.addEventListener("click", () => rateCurrentRootCard(Number(btn.dataset.rtier)));
    });

    const prevAz = document.getElementById("rootsPrevAzBtn");
    const nextAz = document.getElementById("rootsNextAzBtn");
    if (prevAz) prevAz.addEventListener("click", () => { rootsAzIndex = Math.max(0, rootsAzIndex - 1); rootsFlipped = false; syncRootsToCheckpoints(); saveState(); renderRootsStudio(); });
    if (nextAz) nextAz.addEventListener("click", () => { rootsAzIndex += 1; rootsFlipped = false; syncRootsToCheckpoints(); saveState(); renderRootsStudio(); });
  }

  // --- Study Hub Auto-Highlight (Study section only; never applied to Qbank questions) ---
  function highlightStudyText(raw) {
    let html = escapeHtml(raw);
    if (!html) return "";
    // Protect existing HTML entities & tags by splitting on tags
    const applyOutsideTags = (str, regex, replacer) =>
      str
        .split(/(<[^>]+>)/g)
        .map((part, idx) => (idx % 2 === 1 ? part : part.replace(regex, replacer)))
        .join("");

    // 1. Red-flag / priority / contraindication keywords
    html = applyOutsideTags(
      html,
      /(严禁|禁止|禁忌|绝对不可|切忌|危及生命|第一时间|立即停药|立即|首选|优先|红旗|中毒|毒性|休克|窒息|室颤|大出血|栓塞|猝死|\b(?:PRIORITY|FIRST|IMMEDIATELY|NEVER|CONTRAINDICATED|STAT|EMERGENCY|TOXICITY)\b)/g,
      '<mark class="auto-hl-red">$1</mark>'
    );

    // 2. Clinical lab values, thresholds & ranges (e.g. 3.5-5.0, >=38.5℃, <1,000, 135–145 mEq/L)
    html = applyOutsideTags(
      html,
      /((?:≥|≤|&gt;=|&lt;=|&gt;|&lt;)\s*\d+(?:[.,]\d+)?(?:\s*(?:%|℃|°C|mmHg|mEq\/L|mg\/dL|g\/dL|mL\/h|mL|L|bpm|次\/分|小时|分钟|天|周|\/mm³))?|\b\d+(?:\.\d+)?\s*[–—\-~]\s*\d+(?:\.\d+)?(?:\s*(?:%|℃|°C|mmHg|mEq\/L|mg\/dL|g\/dL|mL\/h|mL|L|bpm|\/mm³))?)/g,
      '<mark class="auto-hl-amber">$1</mark>'
    );

    // 3. Key English medical terms / abbreviations (3+ uppercase or 5+ letter clinical words)
    html = applyOutsideTags(
      html,
      /\b([A-Z]{2,6}(?:-[A-Z0-9]{1,4})?|[A-Z][a-z]{4,}(?:-[A-Za-z]{2,})?)\b/g,
      '<mark class="auto-hl-blue">$1</mark>'
    );

    return html;
  }

  // --- Event Bindings ---
  function renderStudyHub() {
    const container = document.getElementById("studyContentContainer");
    const data = window.STUDY_HUB_DATA;
    const sData = window.SAUNDERS_STUDY_DATA || {};
    if (!container || !data) return;

    const searchInput = document.getElementById("studySearchInput");
    const query = searchInput ? searchInput.value.trim().toLowerCase() : "";
    const clearBtn = document.getElementById("studySearchClearBtn");
    if (clearBtn) clearBtn.style.display = query ? "inline-flex" : "none";

    // Global cross-module search mode
    if (query) {
      const allCards = [];
      (data.ncjmm || []).forEach((x) =>
        allCards.push({ badge: `NGN 6步 · ${x.step}`, title: `${x.zh} (${x.en})`, sub: x.question, items: x.rules, tip: x.tip })
      );
      (data.scoring || []).forEach((x) =>
        allCards.push({ badge: `NGN 题型 · ${x.badge}`, title: x.name, sub: x.types, items: [`计分方式：${x.rule}`], tip: x.strategy })
      );
      (sData.ngnDecisions || []).forEach((x) =>
        allCards.push({ badge: x.badge, title: x.title, items: x.points })
      );
      (sData.strategies || []).forEach((x) =>
        allCards.push({ badge: `解题策略 · ${x.badge}`, title: x.title, items: x.points })
      );
      (sData.pharmacology || []).forEach((x) =>
        allCards.push({ badge: `药理总表 · ${x.badge}`, title: x.group, items: x.items })
      );
      (sData.systems || []).forEach((x) =>
        allCards.push({ badge: `系统精讲`, title: x.domain, items: x.points })
      );
      (data.klimek || []).forEach((x) =>
        allCards.push({ badge: `高频口诀 · ${x.lec}`, title: x.title, items: x.points })
      );
      (window.ARCHER_STUDY_DATA || []).forEach((x) =>
        allCards.push({ badge: x.badge, title: x.title, sub: x.sub, items: x.points, tip: x.tip })
      );
      (window.SAUNDERS9_STUDY_DATA || []).forEach((x) =>
        allCards.push({ badge: x.badge, title: x.title, sub: x.sub, items: x.points })
      );
      (window.SIMPLE_NURSING_STUDY_DATA || []).forEach((x) =>
        allCards.push({ badge: x.badge, title: x.title, sub: x.sub, items: x.points })
      );
      (window.NURSING_SCHOOL_STUDY_DATA || []).forEach((x) =>
        allCards.push({ badge: x.badge, title: x.title, sub: x.sub, items: x.points })
      );
      (window.OET_STUDY_DATA || []).forEach((x) =>
        allCards.push({ badge: x.badge, title: x.title, sub: x.sub, items: x.points })
      );
      (window.ANATOMY_STUDY_DATA || []).forEach((x) =>
        allCards.push({ badge: x.badge, title: x.title, sub: x.sub, items: x.points })
      );
      (data.labs || []).forEach((x) =>
        allCards.push({ badge: `化验/解毒 · ${x.badge}`, title: x.group, items: x.items })
      );

      const matched = allCards.filter((c) => {
        const hay = [c.badge, c.title, c.sub || "", ...(c.items || []), c.tip || ""].join(" ").toLowerCase();
        return hay.includes(query);
      });

      if (matched.length === 0) {
        container.innerHTML = `<div class="card" style="text-align:center; padding:36px; color:var(--text-muted);">未找到包含「${escapeHtml(query)}」的知识点，试试其他中英文关键词（如 DKA、血钾、胎心、digoxin）。</div>`;
        return;
      }

      container.innerHTML = `<div class="study-search-meta">全库共匹配 <strong>${matched.length}</strong> 张知识点卡片</div><div class="study-grid">${matched
        .map(
          (c) => `
          <div class="study-card">
            <div class="study-card-head"><span class="study-step-badge">${escapeHtml(c.badge)}</span></div>
            <div class="study-card-title">${escapeHtml(c.title)}</div>
            ${c.sub ? `<div class="study-card-sub">${escapeHtml(c.sub)}</div>` : ""}
            <ul class="study-list">${(c.items || []).map((p) => `<li>${highlightStudyText(p)}</li>`).join("")}</ul>
            ${c.tip ? `<div class="study-tip-box"><strong>实战提示：</strong>${highlightStudyText(c.tip)}</div>` : ""}
          </div>`
        )
        .join("")}</div>`;
      return;
    }

    if (studySubTab === "ncjmm") {
      container.innerHTML = `<div class="study-grid">${data.ncjmm
        .map(
          (item) => `
          <div class="study-card">
            <div class="study-card-head"><span class="study-step-badge">${escapeHtml(item.step)} · ${escapeHtml(item.en)}</span></div>
            <div class="study-card-title">${escapeHtml(item.zh)}</div>
            <div class="study-card-sub">${escapeHtml(item.question)}</div>
            <ul class="study-list">${item.rules.map((r) => `<li>${highlightStudyText(r)}</li>`).join("")}</ul>
            <div class="study-tip-box"><strong>实战提示：</strong>${highlightStudyText(item.tip)}</div>
          </div>`
        )
        .join("")}</div>`;
      return;
    }

    if (studySubTab === "scoring") {
      container.innerHTML = `<div class="study-grid">${data.scoring
        .map(
          (item) => `
          <div class="study-card">
            <div class="study-card-head"><span class="study-step-badge">${escapeHtml(item.badge)}</span></div>
            <div class="study-card-title">${escapeHtml(item.name)}</div>
            <div class="study-card-sub">适用题型：${escapeHtml(item.types)}</div>
            <ul class="study-list"><li><strong>计分方式：</strong>${highlightStudyText(item.rule)}</li></ul>
            <div class="study-tip-box"><strong>防丢分策略：</strong>${highlightStudyText(item.strategy)}</div>
          </div>`
        )
        .join("")}</div>`;
      return;
    }

    if (studySubTab === "ngnDecisions") {
      container.innerHTML = `<div class="study-grid">${(sData.ngnDecisions || [])
        .map(
          (item) => `
          <div class="study-card">
            <div class="study-card-head"><span class="study-step-badge">${escapeHtml(item.badge)}</span></div>
            <div class="study-card-title">${escapeHtml(item.title)}</div>
            <ul class="study-list">${item.points.map((p) => `<li>${highlightStudyText(p)}</li>`).join("")}</ul>
          </div>`
        )
        .join("")}</div>`;
      return;
    }

    if (studySubTab === "strategies") {
      container.innerHTML = `<div class="study-grid">${(sData.strategies || [])
        .map(
          (item) => `
          <div class="study-card">
            <div class="study-card-head"><span class="study-step-badge">${escapeHtml(item.badge)}</span></div>
            <div class="study-card-title">${escapeHtml(item.title)}</div>
            <ul class="study-list">${item.points.map((p) => `<li>${highlightStudyText(p)}</li>`).join("")}</ul>
          </div>`
        )
        .join("")}</div>`;
      return;
    }

    if (studySubTab === "pharmacology") {
      container.innerHTML = `<div class="study-grid">${(sData.pharmacology || [])
        .map(
          (item) => `
          <div class="study-card">
            <div class="study-card-head"><span class="study-step-badge">${escapeHtml(item.badge)}</span></div>
            <div class="study-card-title">${escapeHtml(item.group)}</div>
            <ul class="study-list">${item.items.map((p) => `<li>${highlightStudyText(p)}</li>`).join("")}</ul>
          </div>`
        )
        .join("")}</div>`;
      return;
    }

    if (studySubTab === "systems") {
      container.innerHTML = `<div class="study-grid">${(sData.systems || [])
        .map(
          (item) => `
          <div class="study-card">
            <div class="study-card-head"><span class="study-step-badge">${escapeHtml(item.badge)}</span></div>
            <div class="study-card-title">${escapeHtml(item.domain)}</div>
            <ul class="study-list">${item.points.map((p) => `<li>${highlightStudyText(p)}</li>`).join("")}</ul>
          </div>`
        )
        .join("")}</div>`;
      return;
    }

    if (studySubTab === "archer") {
      container.innerHTML = `<div class="study-grid">${(window.ARCHER_STUDY_DATA || [])
        .map(
          (item) => `
          <div class="study-card">
            <div class="study-card-head"><span class="study-step-badge">${escapeHtml(item.badge)}</span></div>
            <div class="study-card-title">${escapeHtml(item.title)}</div>
            ${item.sub ? `<div class="study-card-sub">${escapeHtml(item.sub)}</div>` : ""}
            <ul class="study-list">${item.points.map((p) => `<li>${highlightStudyText(p)}</li>`).join("")}</ul>
            ${item.tip ? `<div class="study-tip-box"><strong>实战提示：</strong>${highlightStudyText(item.tip)}</div>` : ""}
          </div>`
        )
        .join("")}</div>`;
      return;
    }

    if (studySubTab === "saunders9") {
      container.innerHTML = `<div class="study-grid">${(window.SAUNDERS9_STUDY_DATA || [])
        .map(
          (item) => `
          <div class="study-card">
            <div class="study-card-head"><span class="study-step-badge">${escapeHtml(item.badge)}</span></div>
            <div class="study-card-title">${escapeHtml(item.title)}</div>
            ${item.sub ? `<div class="study-card-sub">${escapeHtml(item.sub)}</div>` : ""}
            <ul class="study-list">${item.points.map((p) => `<li>${highlightStudyText(p)}</li>`).join("")}</ul>
          </div>`
        )
        .join("")}</div>`;
      return;
    }

    if (studySubTab === "simplenursing" || studySubTab === "nursingschool" || studySubTab === "oet" || studySubTab === "anatomy") {
      const mapData = {
        simplenursing: window.SIMPLE_NURSING_STUDY_DATA || [],
        nursingschool: window.NURSING_SCHOOL_STUDY_DATA || [],
        oet: window.OET_STUDY_DATA || [],
        anatomy: window.ANATOMY_STUDY_DATA || []
      };
      const subFilters = {
        simplenursing: [
          { id: "all", label: "全部" },
          { id: "pharm", label: "药理" },
          { id: "fundamentals", label: "基础护理与电解质" },
          { id: "medsurg", label: "内外科" },
          { id: "patho", label: "病理生理" },
          { id: "maternity", label: "产科" },
          { id: "peds", label: "儿科" }
        ],
        oet: [
          { id: "all", label: "全部 OET" },
          { id: "writing", label: "Writing 转诊单模板" },
          { id: "speaking", label: "Speaking 口语与交接班" },
          { id: "listening", label: "Listening 听力" },
          { id: "reading", label: "Reading 阅读" },
          { id: "vocab", label: "真题与护理英语" }
        ],
        anatomy: [
          { id: "all", label: "全部 100 张图谱" },
          { id: "head", label: "头部与神经 (12)" },
          { id: "sensory", label: "眼耳口鼻舌 (10)" },
          { id: "thorax", label: "心肺与胸腔 (16)" },
          { id: "abdomen", label: "肝胆胰脾胃肠 (12)" },
          { id: "renal", label: "肾脏与泌尿 (10)" },
          { id: "msk", label: "皮肤肌肉骨骼 (10)" },
          { id: "endo", label: "内分泌与生殖 (10)" },
          { id: "physio", label: "细胞·酸碱·电解质 (20)" }
        ]
      };
      const activeSub = window.__studyCatFilter?.[studySubTab] || "all";
      const allList = mapData[studySubTab] || [];
      const list = activeSub === "all" ? allList : allList.filter((x) => x.cat === activeSub);
      const pillsHtml = subFilters[studySubTab]
        ? `<div class="pill-group" style="margin-bottom:14px;flex-wrap:wrap;" id="studySubCatPills">${subFilters[studySubTab]
            .map(
              (f) => `<button class="pill ${activeSub === f.id ? "active" : ""}" data-subcat="${f.id}">${escapeHtml(f.label)}</button>`
            )
            .join("")}</div>`
        : "";
      container.innerHTML = `${pillsHtml}<div class="study-grid">${list
        .map(
          (item) => `
          <div class="study-card">
            <div class="study-card-head"><span class="study-step-badge">${escapeHtml(item.badge)}</span></div>
            <div class="study-card-title">${escapeHtml(item.title)}</div>
            ${item.sub ? `<div class="study-card-sub">${escapeHtml(item.sub)}</div>` : ""}
            ${item.img ? `<div style="margin:10px 0;"><img src="${escapeHtml(item.img)}" alt="${escapeHtml(item.title)}" class="anatomy-zoom-img" style="width:100%;border-radius:10px;border:1px solid var(--border);display:block;cursor:zoom-in;background:#fff;" loading="lazy" /></div>` : ""}
            <ul class="study-list">${(item.points || []).map((p) => `<li>${highlightStudyText(p)}</li>`).join("")}</ul>
          </div>`
        )
        .join("")}</div>`;

      const pillsEl = document.getElementById("studySubCatPills");
      if (pillsEl) {
        pillsEl.querySelectorAll("button[data-subcat]").forEach((btn) => {
          btn.addEventListener("click", () => {
            window.__studyCatFilter = window.__studyCatFilter || {};
            window.__studyCatFilter[studySubTab] = btn.dataset.subcat;
            syncStudyToCheckpoints();
            saveState();
            renderStudyHub();
          });
        });
      }
      container.querySelectorAll(".anatomy-zoom-img").forEach((imgEl) => {
        imgEl.addEventListener("click", () => {
          let overlay = document.getElementById("anatomyLightbox");
          if (!overlay) {
            overlay = document.createElement("div");
            overlay.id = "anatomyLightbox";
            overlay.style.cssText = "position:fixed;inset:0;z-index:9999;background:rgba(15,23,42,0.88);display:flex;align-items:center;justify-content:center;padding:24px;cursor:zoom-out;";
            overlay.addEventListener("click", () => overlay.remove());
            document.body.appendChild(overlay);
          }
          overlay.innerHTML = `<img src="${escapeHtml(imgEl.getAttribute("src"))}" alt="${escapeHtml(imgEl.getAttribute("alt") || "")}" style="max-width:96vw;max-height:92vh;border-radius:12px;background:#fff;box-shadow:0 20px 60px rgba(0,0,0,0.5);" />`;
        });
      });
      return;
    }

    if (studySubTab === "labs") {
      container.innerHTML = `<div class="study-grid">${(data.labs || [])
        .map(
          (item) => `
          <div class="study-card">
            <div class="study-card-head"><span class="study-step-badge">${escapeHtml(item.badge)}</span></div>
            <div class="study-card-title">${escapeHtml(item.group)}</div>
            <ul class="study-list">${item.items.map((p) => `<li>${highlightStudyText(p)}</li>`).join("")}</ul>
          </div>`
        )
        .join("")}</div>`;
      return;
    }

    container.innerHTML = `<div class="study-grid">${data.klimek
      .map(
        (item) => `
        <div class="study-card">
          <div class="study-card-head"><span class="study-step-badge">${escapeHtml(item.lec)}</span></div>
          <div class="study-card-title">${escapeHtml(item.title)}</div>
          <ul class="study-list">${item.points.map((p) => `<li>${escapeHtml(p)}</li>`).join("")}</ul>
        </div>`
      )
      .join("")}</div>`;
  }

  function initEvents() {
    // Study Hub global search + sub-tabs & quick launchers
    const studySearchInput = document.getElementById("studySearchInput");
    const studySearchClearBtn = document.getElementById("studySearchClearBtn");
    if (studySearchInput) {
      studySearchInput.addEventListener("input", renderStudyHub);
    }
    if (studySearchClearBtn) {
      studySearchClearBtn.addEventListener("click", () => {
        if (studySearchInput) studySearchInput.value = "";
        renderStudyHub();
      });
    }
    document.querySelectorAll("[data-study]").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("[data-study]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        studySubTab = btn.dataset.study;
        syncStudyToCheckpoints();
        saveState();
        renderStudyHub();
      });
    });

    const startNgnCasesBtn = document.getElementById("startNgnCasesBtn");
    if (startNgnCasesBtn) {
      startNgnCasesBtn.addEventListener("click", () => {
        const ngnPool = questions.filter((q) => String(q.id).startsWith("NGN-CASE-") || String(q.id).startsWith("NGN-BOWTIE-"));
        if (ngnPool.length > 0) startStandardSession(ngnPool, "practice");
      });
    }

    const openAbbrFlashcardBtn = document.getElementById("openAbbrFlashcardBtn");
    if (openAbbrFlashcardBtn) {
      openAbbrFlashcardBtn.addEventListener("click", () => {
        rootsCategory = "abbr";
        rootsMode = "fsrs";
        syncRootsToCheckpoints();
        saveState();
        openRootsStudio();
      });
    }
    document.querySelectorAll(".nav-item").forEach((btn) => {
      btn.addEventListener("click", () => switchTab(btn.dataset.tab));
    });
    document.getElementById("brandHomeBtn").addEventListener("click", () => switchTab("qbank"));

    document.getElementById("selectAllDomainsBtn").addEventListener("click", () => {
      if (filters.domains.size === DOMAINS.length) filters.domains.clear();
      else filters.domains = new Set(DOMAINS.map((d) => d.zh));
      syncFiltersToCheckpoints();
      saveState();
      renderQbank();
    });

    bindPillGroup("filterFormatPills", (v) => (filters.format = v));
    bindPillGroup("filterScopePills", (v) => (filters.scope = v));
    bindPillGroup("filterDiffPills", (v) => (filters.diff = v));
    bindPillGroup("filterCountPills", (v) => (filters.count = Number(v)));
    bindPillGroup("filterModePills", (v) => (filters.mode = v));

    document.getElementById("startPracticeBtn").addEventListener("click", () => {
      const matched = getMatchingQuestions().slice(0, filters.count);
      startStandardSession(matched, filters.mode);
    });
    const exportUwBtn = document.getElementById("exportUworldJsBtn");
    if (exportUwBtn) exportUwBtn.addEventListener("click", exportUworldJsFile);
    const toggleUwEdBtn = document.getElementById("toggleUworldEditorBtn");
    if (toggleUwEdBtn) {
      toggleUwEdBtn.addEventListener("click", () => {
        if (!session) return;
        uworldEditorOpen = !uworldEditorOpen;
        renderUworldEditor(session.questions[session.index], session.answers[session.index]);
      });
    }

    document.getElementById("startCat30Btn").addEventListener("click", () => startCatSession(30));
    document.getElementById("startCat60Btn").addEventListener("click", () => startCatSession(60));

    // Medical Roots Flashcard entry & controls
    const openRootsBtn = document.getElementById("openRootsFlashcardBtn");
    if (openRootsBtn) openRootsBtn.addEventListener("click", openRootsStudio);
    const exitRootsBtn = document.getElementById("exitRootsBtn");
    if (exitRootsBtn) exitRootsBtn.addEventListener("click", () => switchTab("qbank"));
    document.querySelectorAll("[data-roots-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("[data-roots-mode]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        rootsMode = btn.dataset.rootsMode;
        rootsFlipped = false;
        syncRootsToCheckpoints();
        saveState();
        renderRootsStudio();
      });
    });

    // Practice toolbar & controls
    document.getElementById("exitPracticeBtn").addEventListener("click", () => {
      if (session && !session.finished) {
        saveActiveSessionCheckpoint();
      }
      session = null;
      switchTab("qbank");
    });
    document.getElementById("summaryBackBtn").addEventListener("click", () => switchTab("qbank"));

    document.getElementById("pauseBtn").addEventListener("click", () => {
      if (!session) return;
      session.paused = true;
      saveActiveSessionCheckpoint();
      document.getElementById("pauseOverlay").classList.add("active");
    });

    document.getElementById("resumeBtn").addEventListener("click", () => {
      if (!session) return;
      session.paused = false;
      document.getElementById("pauseOverlay").classList.remove("active");
    });

    document.getElementById("starBtn").addEventListener("click", () => {
      if (!session) return;
      const q = session.questions[session.index];
      const idx = state.bookmarks.indexOf(q.id);
      if (idx >= 0) state.bookmarks.splice(idx, 1);
      else state.bookmarks.push(q.id);
      state.bookmarksUpdatedAt = Date.now();
      saveState();
      renderCurrentQuestion();
    });

    document.getElementById("prevQBtn").addEventListener("click", () => {
      if (session && session.index > 0 && !session.isCat) {
        session.index -= 1;
        saveActiveSessionCheckpoint();
        renderCurrentQuestion();
      }
    });

    document.getElementById("submitQBtn").addEventListener("click", submitCurrentQuestion);
    document.getElementById("nextQBtn").addEventListener("click", goNextOrFinish);

    document.getElementById("addToFsrsBtn").addEventListener("click", () => {
      if (!session) return;
      const q = session.questions[session.index];
      ensureFsrsCard(q.id);
      saveState();
      renderCurrentQuestion();
    });

    // Review segmented control
    document.querySelectorAll("#view-review .seg-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("#view-review .seg-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        const isFsrs = btn.dataset.sub === "fsrs";
        document.getElementById("review-fsrs-panel").style.display = isFsrs ? "block" : "none";
        document.getElementById("review-wrong-panel").style.display = isFsrs ? "none" : "block";
        syncReviewToCheckpoints(btn.dataset.sub || "fsrs");
        saveState();
      });
    });

    document.getElementById("practiceWrongBtn").addEventListener("click", () => {
      const wrongQs = state.wrongIds.map((id) => questionMap.get(id)).filter(Boolean);
      startStandardSession(wrongQs, "practice", "错题集专项重练");
    });

    document.getElementById("practiceBookmarksBtn").addEventListener("click", () => {
      const allB = state.bookmarks.map((id) => questionMap.get(id)).filter(Boolean);
      const list = bookmarkFilterDomain === "all" ? allB : allB.filter((q) => q.domainZh === bookmarkFilterDomain);
      startStandardSession(list, "practice", "收藏夹专项练习");
    });

    // FSRS Settings
    document.getElementById("fsrsRetentionInput").addEventListener("input", (e) => {
      state.fsrsSettings.retention = Number(e.target.value);
      document.getElementById("fsrsRetentionVal").textContent = state.fsrsSettings.retention.toFixed(2);
      saveState();
    });
    document.getElementById("fsrsDailyLimitInput").addEventListener("change", (e) => {
      state.fsrsSettings.dailyLimit = Math.max(5, Number(e.target.value) || 50);
      saveState();
    });
    document.getElementById("fsrsMaxIntervalInput").addEventListener("change", (e) => {
      state.fsrsSettings.maxInterval = Math.max(30, Number(e.target.value) || 365);
      saveState();
    });
    document.getElementById("resetFsrsSettingsBtn").addEventListener("click", () => {
      state.fsrsSettings = { ...DEFAULT_FSRS_SETTINGS };
      saveState();
      renderProfile();
    });

    document.getElementById("clearProgressBtn").addEventListener("click", () => {
      if (!confirm("确定要清空当前账号的本地与云端做题记录、收藏与 FSRS 状态吗？")) return;
      const now = Date.now();
      state.progress = {};
      state.bookmarks = [];
      state.wrongIds = [];
      state.fsrs = {};
      state.rootFsrs = {};
      state.dailyStats = {};
      state.bookmarksUpdatedAt = now;
      state.wrongIdsUpdatedAt = now;
      if (!state.checkpoints) state.checkpoints = createDefaultCheckpoints();
      state.checkpoints.activeSession = null;
      state.checkpoints.lastQuestionByModule = {};
      state.checkpoints.roots.azIndex = 0;
      state.checkpoints.roots.lastRootId = null;
      rootsAzIndex = 0;
      currentRootId = null;
      session = null;
      saveState();
      if (window.RNCloudSync && typeof window.RNCloudSync.syncNow === "function") {
        window.RNCloudSync.syncNow();
      }
      renderProfile();
    });
    // Anki FSRS keyboard shortcuts (Space to flip, 1-4 to rate; also supports Roots Flashcards 1-3)
    document.addEventListener("keydown", (e) => {
      if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) return;

      const rootsView = document.getElementById("view-roots");
      if (rootsView && rootsView.classList.contains("active")) {
        if (e.code === "Space" && !rootsFlipped && currentRootId) {
          e.preventDefault();
          rootsFlipped = true;
          renderRootsStudio();
        } else if (rootsFlipped && ["1", "2", "3"].includes(e.key)) {
          e.preventDefault();
          rateCurrentRootCard(Number(e.key));
        }
        return;
      }

      const reviewView = document.getElementById("view-review");
      const fsrsPanel = document.getElementById("review-fsrs-panel");
      if (!reviewView || !reviewView.classList.contains("active")) return;
      if (!fsrsPanel || fsrsPanel.style.display === "none") return;
      if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) return;

      if (e.code === "Space" && !fsrsFlipped && currentFsrsQuestionId) {
        e.preventDefault();
        fsrsFlipped = true;
        renderFsrsCard();
      } else if (fsrsFlipped && ["1", "2", "3", "4"].includes(e.key)) {
        e.preventDefault();
        rateCurrentFsrsCard(Number(e.key));
      }
    });
  }

  // --- Anti-Copy & Anti-Scraper Guard (Tolerate <=10s human bursts; expel >10s sustained/steady bots) ---
  const EXPEL_TARGETS = [
    "https://www.baidu.com/",
    "https://www.bing.com/",
    "https://www.wikipedia.org/",
    "https://www.who.int/",
    "about:blank"
  ];

  function expelToRandomPage() {
    if (guardActive) return;
    guardActive = true;
    if (session) session.paused = true;

    const target = EXPEL_TARGETS[Math.floor(Math.random() * EXPEL_TARGETS.length)];
    try {
      window.location.replace(target);
    } catch (e) {
      window.location.href = target;
    }
  }

  function isSteadyBotRhythm(timestamps) {
    if (timestamps.length < 10) return false;
    const recent = timestamps.slice(-10);
    const span = recent[recent.length - 1] - recent[0];
    if (span <= 10000) return false; // Ignore <=10s short bursts
    const gaps = [];
    for (let i = 1; i < recent.length; i++) {
      gaps.push(recent[i] - recent[i - 1]);
    }
    const mean = gaps.reduce((a, b) => a + b, 0) / gaps.length;
    if (mean < 300) return false;
    const variance = gaps.reduce((a, g) => a + Math.pow(g - mean, 2), 0) / gaps.length;
    const std = Math.sqrt(variance);
    const cv = std / mean;
    // Coefficient of variation < 0.15 across >10s indicates steady automated pacing
    return cv < 0.15;
  }

  let recentMouseMoves = 0;
  let recentAnsweredCount = 0;

  function recordQuestionAccess() {
    const now = Date.now();
    // 120-second rolling window for medium/long-term & variable-speed bot detection
    recentViewTimestamps = recentViewTimestamps.filter((t) => now - t < 120000);
    recentViewTimestamps.push(now);

    if (recentViewTimestamps.length < 2) return;
    const span = recentViewTimestamps[recentViewTimestamps.length - 1] - recentViewTimestamps[0];

    // Tolerate <=10s short-term bursts (e.g., angry/impatient human clicking during lag)
    if (span <= 10000) return;

    // 1. High-volume sustained flipping (>10s span, >=25 in 60s)
    const in60s = recentViewTimestamps.filter((t) => now - t < 60000);
    if (in60s.length >= 25) {
      recentViewTimestamps = [];
      expelToRandomPage();
      return;
    }

    // 2. Variable-speed scraper trap: >15s span, >=18 flips in 2 min with ZERO answers AND ZERO human input
    if (span > 15000 && recentViewTimestamps.length >= 18 && recentAnsweredCount === 0 && recentMouseMoves === 0) {
      recentViewTimestamps = [];
      expelToRandomPage();
      return;
    }

    // 3. Zero pointer movement trap: >=12 flips across >10s with no mouse/touch movement
    if (recentViewTimestamps.length >= 12 && recentMouseMoves === 0) {
      recentViewTimestamps = [];
      expelToRandomPage();
      return;
    }

    // 4. Steady-rhythm bot detection
    if (isSteadyBotRhythm(recentViewTimestamps)) {
      recentViewTimestamps = [];
      expelToRandomPage();
    }
  }

  function recordCopyViolation() {
    const now = Date.now();
    // 180-second rolling window catches both fast and slow variable-speed copy bots
    recentViolationTimestamps = recentViolationTimestamps.filter((t) => now - t < 180000);
    recentViolationTimestamps.push(now);

    if (recentViolationTimestamps.length < 2) return;
    const span = recentViolationTimestamps[recentViolationTimestamps.length - 1] - recentViolationTimestamps[0];

    // Tolerate <=10s short-term human attempts; only expel if persisting beyond 10s
    if (span <= 10000) return;

    const in60s = recentViolationTimestamps.filter((t) => now - t < 60000);
    if (in60s.length >= 6 || (span > 30000 && recentViolationTimestamps.length >= 10)) {
      recentViolationTimestamps = [];
      expelToRandomPage();
    }
  }

  function initSecurityGuard() {
    // Track genuine pointer movement & answer submissions to distinguish humans from variable-speed bots
    // Any genuine human input counts (taps on mobile don't fire mousemove/touchmove)
    ["mousemove", "touchmove", "touchstart", "pointerdown", "wheel", "scroll", "keydown"].forEach((evt) => {
      document.addEventListener(evt, () => { recentMouseMoves++; }, { passive: true, capture: true });
    });
    const submitBtn = document.getElementById("submitAnswerBtn");
    if (submitBtn) {
      submitBtn.addEventListener("click", () => {
        recentAnsweredCount++;
      });
    }
    setInterval(() => {
      recentMouseMoves = 0;
      recentAnsweredCount = 0;
    }, 120000);

    // Detect automated headless/webdriver crawlers immediately
    if (navigator.webdriver) {
      expelToRandomPage();
      return;
    }

    const isInput = (el) => el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || (el.closest && el.closest("#authGateOverlay")));
    document.addEventListener("contextmenu", (e) => {
      e.preventDefault();
      recordCopyViolation();
    });
    document.addEventListener("copy", (e) => {
      if (!isInput(e.target)) {
        e.preventDefault();
        recordCopyViolation();
      }
    });
    document.addEventListener("cut", (e) => {
      if (!isInput(e.target)) {
        e.preventDefault();
        recordCopyViolation();
      }
    });
    document.addEventListener("selectstart", (e) => {
      if (!isInput(e.target)) e.preventDefault();
    });
    document.addEventListener("dragstart", (e) => e.preventDefault());
    document.addEventListener("keydown", (e) => {
      const k = (e.key || "").toLowerCase();
      const ctrl = e.ctrlKey || e.metaKey;
      if (
        k === "f12" ||
        (ctrl && ["c", "a", "s", "u", "p", "x"].includes(k) && !isInput(e.target)) ||
        (ctrl && e.shiftKey && ["i", "j", "c"].includes(k))
      ) {
        e.preventDefault();
        recordCopyViolation();
      }
    });
  }

  // --- Universal 7-Color Highlighter & Paperless Handwritten Notes (Per-Page Auto-Cache) ---
  function initPaperlessAnnotator() {
    const STORAGE_KEY = "nclex_paperless_notes_v1";
    const PEN_COLORS = {
      red: "#FF5A5F",
      orange: "#FF9F1C",
      yellow: "#EAB308",
      green: "#10B981",
      cyan: "#0EA5E9",
      blue: "#4F46E5",
      purple: "#A855F7"
    };

    const dock = document.getElementById("annotatorDock");
    const toggleBtn = document.getElementById("dockToggleBtn");
    const canvas = document.getElementById("paperlessNoteCanvas");
    if (!dock || !canvas) return;
    const ctx = canvas.getContext("2d");

    let mode = "off"; // 'off' | 'highlight' | 'pen' | 'eraser'
    let activeColor = "yellow";
    let penSize = 4;
    let isPointerDown = false;
    let currentStroke = null;
    let lastPageKey = "";
    let lastToggledToken = null;
    let paintAction = "add"; // 'add' | 'remove'

    let store = {};
    const getNotesStorageKey = () =>
      window.RNCloudSync && typeof window.RNCloudSync.getStorageKey === "function"
        ? window.RNCloudSync.getStorageKey(STORAGE_KEY)
        : STORAGE_KEY;
    try {
      store = JSON.parse(localStorage.getItem(getNotesStorageKey()) || "{}");
    } catch (e) {
      store = {};
    }

    function saveStore() {
      try {
        localStorage.setItem(getNotesStorageKey(), JSON.stringify(store));
        if (window.RNCloudSync && typeof window.RNCloudSync.notifyNotesChanged === "function") {
          window.RNCloudSync.notifyNotesChanged(store);
        }
      } catch (e) {
        // Ignore quota errors
      }
    }

    function getCurrentPageKey() {
      const activeView = document.querySelector(".view.active");
      const viewId = activeView ? activeView.id : "view-qbank";
      if (viewId === "view-practice") {
        if (session && session.questions && session.questions[session.index]) {
          return `qbank:q:${session.questions[session.index].id}`;
        }
        return "practice:empty";
      }
      if (viewId === "view-qbank") {
        return "qbank:home";
      }
      if (viewId === "view-study") {
        const activeStudyBtn = document.querySelector("#studySubNav .seg-btn.active");
        const sub = activeStudyBtn ? activeStudyBtn.dataset.study : "ncjmm";
        return `study:${sub}`;
      }
      if (viewId === "view-review") {
        const activeRevBtn = document.querySelector("#view-review .seg-btn.active");
        const sub = activeRevBtn ? activeRevBtn.dataset.sub : "fsrs";
        return `review:${sub}`;
      }
      return viewId;
    }

    function getPageData(key) {
      if (!store[key]) store[key] = { highlights: {}, strokes: [] };
      return store[key];
    }

    function tokenizeActiveView() {
      const activeView = document.querySelector(".view.active");
      if (!activeView) return [];
      const skipTags = new Set(["SCRIPT", "STYLE", "INPUT", "TEXTAREA", "SELECT", "SVG", "CANVAS", "IMG", "OPTION"]);
      const walker = document.createTreeWalker(activeView, NodeFilter.SHOW_TEXT, {
        acceptNode(node) {
          if (!node.nodeValue || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
          let p = node.parentElement;
          while (p && p !== activeView) {
            if (skipTags.has(p.tagName) || p.classList.contains("hl-token") || p.closest(".annotator-dock")) {
              return NodeFilter.FILTER_REJECT;
            }
            p = p.parentElement;
          }
          return NodeFilter.FILTER_ACCEPT;
        }
      });

      const textNodes = [];
      let n;
      while ((n = walker.nextNode())) textNodes.push(n);

      textNodes.forEach((textNode) => {
        const text = textNode.nodeValue;
        // Split into English words, numbers, individual CJK chars, and whitespace/punctuation
        const parts = text.match(/[A-Za-z0-9]+(?:['’-][A-Za-z0-9]+)*|[\u4e00-\u9fff]|\s+|[^\sA-Za-z0-9\u4e00-\u9fff]+/g);
        if (!parts || parts.length === 0) return;
        const frag = document.createDocumentFragment();
        parts.forEach((part) => {
          if (/^\s+$/.test(part)) {
            frag.appendChild(document.createTextNode(part));
          } else {
            const span = document.createElement("span");
            span.className = "hl-token";
            span.textContent = part;
            frag.appendChild(span);
          }
        });
        textNode.parentNode.replaceChild(frag, textNode);
      });

      const tokens = Array.from(activeView.querySelectorAll(".hl-token"));
      tokens.forEach((el, idx) => {
        el.dataset.hlIdx = String(idx);
      });
      return tokens;
    }

    function resizeCanvas() {
      const w = Math.max(document.documentElement.scrollWidth, window.innerWidth);
      const h = Math.max(document.documentElement.scrollHeight, window.innerHeight);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      redrawStrokes();
    }

    function redrawStrokes() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const key = getCurrentPageKey();
      const data = store[key];
      if (!data || !data.strokes || data.strokes.length === 0) return;

      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      data.strokes.forEach((stroke) => {
        if (!stroke.points || stroke.points.length === 0) return;
        ctx.strokeStyle = PEN_COLORS[stroke.color] || stroke.color || "#EAB308";
        ctx.lineWidth = stroke.size || 4;
        ctx.beginPath();
        ctx.moveTo(stroke.points[0][0], stroke.points[0][1]);
        for (let i = 1; i < stroke.points.length; i++) {
          ctx.lineTo(stroke.points[i][0], stroke.points[i][1]);
        }
        if (stroke.points.length === 1) {
          ctx.lineTo(stroke.points[0][0] + 0.1, stroke.points[0][1] + 0.1);
        }
        ctx.stroke();
      });
    }

    function restoreCurrentPage() {
      const key = getCurrentPageKey();
      lastPageKey = key;
      const data = store[key];
      const hasHighlights = data && data.highlights && Object.keys(data.highlights).length > 0;
      if (hasHighlights || mode === "highlight" || mode === "eraser") {
        const tokens = tokenizeActiveView();
        if (hasHighlights) {
          tokens.forEach((el) => {
            const c = data.highlights[el.dataset.hlIdx];
            if (c) el.dataset.hl = c;
          });
        }
      }
      resizeCanvas();
    }

    function setMode(newMode) {
      mode = newMode;
      document.body.classList.toggle("annotator-highlight-mode", mode === "highlight");
      document.body.classList.toggle("annotator-pen-mode", mode === "pen");
      document.body.classList.toggle("annotator-eraser-mode", mode === "eraser");
      dock.querySelectorAll(".dock-tool-btn").forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.tool === mode);
      });
      if (mode === "highlight" || mode === "eraser") {
        restoreCurrentPage();
      }
      if (mode === "pen") {
        resizeCanvas();
      }
    }

    // Dock UI bindings
    if (toggleBtn) {
      toggleBtn.addEventListener("click", () => {
        dock.classList.toggle("collapsed");
      });
    }

    dock.querySelectorAll(".dock-tool-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        setMode(btn.dataset.tool);
      });
    });

    dock.querySelectorAll(".color-dot").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeColor = btn.dataset.color;
        dock.querySelectorAll(".color-dot").forEach((b) => b.classList.toggle("active", b === btn));
        if (mode === "off" || mode === "eraser") {
          setMode("highlight");
        }
      });
    });

    dock.querySelectorAll(".size-dot").forEach((btn) => {
      btn.addEventListener("click", () => {
        penSize = Number(btn.dataset.size) || 4;
        dock.querySelectorAll(".size-dot").forEach((b) => b.classList.toggle("active", b === btn));
      });
    });

    const undoBtn = document.getElementById("dockUndoBtn");
    if (undoBtn) {
      undoBtn.addEventListener("click", () => {
        const key = getCurrentPageKey();
        const data = store[key];
        if (data && data.strokes && data.strokes.length > 0) {
          data.strokes.pop();
          saveStore();
          redrawStrokes();
        }
      });
    }

    const clearBtn = document.getElementById("dockClearBtn");
    if (clearBtn) {
      clearBtn.addEventListener("click", () => {
        const key = getCurrentPageKey();
        delete store[key];
        saveStore();
        const activeView = document.querySelector(".view.active");
        if (activeView) {
          activeView.querySelectorAll(".hl-token[data-hl]").forEach((el) => {
            delete el.dataset.hl;
          });
        }
        redrawStrokes();
      });
    }

    // Highlight & Eraser pointer handlers on document
    function applyTokenPaint(el) {
      if (!el || !el.classList || !el.classList.contains("hl-token")) return;
      if (el === lastToggledToken) return;
      lastToggledToken = el;
      const key = getCurrentPageKey();
      const data = getPageData(key);
      const idx = el.dataset.hlIdx;
      if (!idx) return;

      if (mode === "eraser" || paintAction === "remove") {
        delete el.dataset.hl;
        delete data.highlights[idx];
      } else {
        el.dataset.hl = activeColor;
        data.highlights[idx] = activeColor;
      }
      saveStore();
    }

    function eraseStrokesAt(pageX, pageY) {
      const key = getCurrentPageKey();
      const data = store[key];
      if (!data || !data.strokes || data.strokes.length === 0) return;
      const radiusSq = 22 * 22;
      const before = data.strokes.length;
      data.strokes = data.strokes.filter((stroke) =>
        !stroke.points.some((pt) => {
          const dx = pt[0] - pageX;
          const dy = pt[1] - pageY;
          return dx * dx + dy * dy <= radiusSq;
        })
      );
      if (data.strokes.length !== before) {
        saveStore();
        redrawStrokes();
      }
    }

    document.addEventListener("pointerdown", (e) => {
      if (e.target.closest && e.target.closest(".annotator-dock")) return;
      if (mode === "highlight" || mode === "eraser") {
        const token = e.target.closest ? e.target.closest(".hl-token") : null;
        isPointerDown = true;
        lastToggledToken = null;
        if (token) {
          e.preventDefault();
          if (mode === "highlight" && token.dataset.hl === activeColor) {
            paintAction = "remove";
          } else {
            paintAction = mode === "eraser" ? "remove" : "add";
          }
          applyTokenPaint(token);
        } else if (mode === "eraser") {
          eraseStrokesAt(e.pageX, e.pageY);
        }
      }
    });

    document.addEventListener("pointermove", (e) => {
      if (!isPointerDown) return;
      if (mode === "highlight" || mode === "eraser") {
        const el = document.elementFromPoint(e.clientX, e.clientY);
        const token = el && el.closest ? el.closest(".hl-token") : null;
        if (token) applyTokenPaint(token);
        if (mode === "eraser") eraseStrokesAt(e.pageX, e.pageY);
      }
    });

    document.addEventListener("pointerup", () => {
      isPointerDown = false;
      lastToggledToken = null;
    });

    // Paperless Pen Canvas pointer handlers
    canvas.addEventListener("pointerdown", (e) => {
      if (mode !== "pen") return;
      e.preventDefault();
      canvas.setPointerCapture(e.pointerId);
      isPointerDown = true;
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      currentStroke = { color: activeColor, size: penSize, points: [[Math.round(x), Math.round(y)]] };
      const data = getPageData(getCurrentPageKey());
      data.strokes.push(currentStroke);
      redrawStrokes();
    });

    canvas.addEventListener("pointermove", (e) => {
      if (!isPointerDown || mode !== "pen" || !currentStroke) return;
      e.preventDefault();
      const rect = canvas.getBoundingClientRect();
      const x = Math.round(e.clientX - rect.left);
      const y = Math.round(e.clientY - rect.top);
      const pts = currentStroke.points;
      const last = pts[pts.length - 1];
      if (!last || Math.abs(last[0] - x) > 1 || Math.abs(last[1] - y) > 1) {
        pts.push([x, y]);
        redrawStrokes();
      }
    });

    canvas.addEventListener("pointerup", () => {
      if (mode === "pen" && currentStroke) {
        saveStore();
        currentStroke = null;
      }
      isPointerDown = false;
    });

    // Auto-restore highlights & canvas notes whenever page/tab/question changes
    let syncTimer = null;
    function scheduleSync() {
      if (syncTimer) clearTimeout(syncTimer);
      syncTimer = setTimeout(() => {
        restoreCurrentPage();
      }, 60);
    }

    const mainEl = document.querySelector("main") || document.body;
    const observer = new MutationObserver(() => {
      const key = getCurrentPageKey();
      if (key !== lastPageKey) {
        scheduleSync();
      } else {
        resizeCanvas();
      }
    });
    observer.observe(mainEl, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "style"] });
    window.addEventListener("resize", resizeCanvas);

    // Initial restore
    scheduleSync();
  }

  let curveRangeDays = 7;

  function formatDateKey(d) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }

  function renderPracticeCurveAndStreak() {
    const chartEl = document.getElementById("practiceCurveChart");
    if (!chartEl) return;
    const daily = state.dailyStats || {};

    // Also backfill from state.progress.lastAt if dailyStats is empty for older sessions
    const merged = {};
    Object.entries(daily).forEach(([k, v]) => {
      merged[k] = { total: v.total || 0, correct: v.correct || 0 };
    });
    if (Object.keys(merged).length === 0) {
      Object.values(state.progress || {}).forEach((p) => {
        if (!p || !p.lastAt) return;
        const k = formatDateKey(new Date(p.lastAt));
        if (!merged[k]) merged[k] = { total: 0, correct: 0 };
        merged[k].total += 1;
        if (p.isCorrect) merged[k].correct += 1;
      });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayKey = formatDateKey(today);
    const todayCorrect = (merged[todayKey] && merged[todayKey].correct) || 0;

    // Calculate current streak & best streak (>= 5 correct answers per day)
    let currentStreak = 0;
    const cursor = new Date(today);
    if (todayCorrect < 5) {
      cursor.setDate(cursor.getDate() - 1);
    }
    while (true) {
      const k = formatDateKey(cursor);
      if (merged[k] && merged[k].correct >= 5) {
        currentStreak++;
        cursor.setDate(cursor.getDate() - 1);
      } else {
        break;
      }
    }

    // Best streak across all recorded days
    const qualifiedKeys = Object.keys(merged)
      .filter((k) => merged[k].correct >= 5)
      .sort();
    let bestStreak = 0;
    let run = 0;
    let prevDate = null;
    qualifiedKeys.forEach((k) => {
      const d = new Date(k + "T00:00:00");
      if (prevDate && Math.round((d - prevDate) / 86400000) === 1) {
        run++;
      } else {
        run = 1;
      }
      if (run > bestStreak) bestStreak = run;
      prevDate = d;
    });
    if (currentStreak > bestStreak) bestStreak = currentStreak;

    const curEl = document.getElementById("streakCurrentVal");
    const bestEl = document.getElementById("streakBestVal");
    const todayEl = document.getElementById("streakTodayVal");
    if (curEl) curEl.textContent = `${currentStreak} 天`;
    if (bestEl) bestEl.textContent = `${bestStreak} 天`;
    if (todayEl) {
      todayEl.textContent = todayCorrect >= 5 ? `${todayCorrect} / 5 题 ✓ 已打卡` : `${todayCorrect} / 5 题`;
      todayEl.classList.toggle("done", todayCorrect >= 5);
    }

    // Build series for 7d or 30d
    const days = [];
    for (let i = curveRangeDays - 1; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const k = formatDateKey(d);
      const rec = merged[k] || { total: 0, correct: 0 };
      days.push({
        key: k,
        label: `${d.getMonth() + 1}/${d.getDate()}`,
        total: rec.total,
        correct: rec.correct
      });
    }

    const maxVal = Math.max(5, ...days.map((d) => d.total));
    const W = 640;
    const H = 180;
    const padL = 32;
    const padR = 16;
    const padT = 18;
    const padB = 28;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const stepX = days.length > 1 ? plotW / (days.length - 1) : plotW;
    const yOf = (v) => padT + plotH - (v / maxVal) * plotH;
    const goalY = yOf(5);

    const totalPts = days.map((d, i) => `${(padL + i * stepX).toFixed(1)},${yOf(d.total).toFixed(1)}`).join(" ");
    const correctPts = days.map((d, i) => `${(padL + i * stepX).toFixed(1)},${yOf(d.correct).toFixed(1)}`).join(" ");

    const barW = curveRangeDays === 7 ? 20 : 8;
    const barsSvg = days
      .map((d, i) => {
        const cx = padL + i * stepX;
        const y = yOf(d.total);
        const h = padT + plotH - y;
        return `<rect x="${(cx - barW / 2).toFixed(1)}" y="${y.toFixed(1)}" width="${barW}" height="${Math.max(0, h).toFixed(1)}" rx="3" fill="rgba(37,99,235,0.14)"><title>${d.label}: 做题 ${d.total}，做对 ${d.correct}</title></rect>`;
      })
      .join("");

    const dotsSvg = days
      .map((d, i) => {
        const cx = padL + i * stepX;
        const cy = yOf(d.correct);
        const hit = d.correct >= 5;
        return `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${hit ? 4.5 : 3}" fill="${hit ? "#10B981" : "#2563EB"}" stroke="#fff" stroke-width="1.5"><title>${d.label}: 做题 ${d.total}，做对 ${d.correct}${hit ? "（已打卡）" : ""}</title></circle>`;
      })
      .join("");

    const labelStep = curveRangeDays === 7 ? 1 : 5;
    const xLabelsSvg = days
      .map((d, i) => {
        if (i % labelStep !== 0 && i !== days.length - 1) return "";
        const cx = padL + i * stepX;
        return `<text x="${cx.toFixed(1)}" y="${H - 6}" text-anchor="middle" font-size="10.5" fill="#64748B">${d.label}</text>`;
      })
      .join("");

    chartEl.innerHTML = `
      <svg class="curve-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="做题曲线">
        <line x1="${padL}" y1="${padT + plotH}" x2="${W - padR}" y2="${padT + plotH}" stroke="#E2E8F0" stroke-width="1" />
        <line x1="${padL}" y1="${goalY.toFixed(1)}" x2="${W - padR}" y2="${goalY.toFixed(1)}" stroke="#10B981" stroke-dasharray="4 4" stroke-width="1.2" opacity="0.7" />
        <text x="${padL - 4}" y="${(goalY + 3).toFixed(1)}" text-anchor="end" font-size="10" fill="#10B981">5</text>
        <text x="${padL - 4}" y="${padT + 4}" text-anchor="end" font-size="10" fill="#94A3B8">${maxVal}</text>
        ${barsSvg}
        <polyline fill="none" stroke="#93C5FD" stroke-width="1.5" points="${totalPts}" />
        <polyline fill="none" stroke="#2563EB" stroke-width="2.2" points="${correctPts}" />
        ${dotsSvg}
        ${xLabelsSvg}
      </svg>
      <div class="curve-legend">
        <span><i class="curve-legend-dot" style="background:rgba(37,99,235,0.28);"></i>每日做题数</span>
        <span><i class="curve-legend-dot" style="background:#2563EB;"></i>每日做对数</span>
        <span><i class="curve-legend-dot" style="background:#10B981;"></i>绿点/虚线：达到 5 题正确打卡线</span>
      </div>
    `;
  }

  function initCurveRangeTabs() {
    const nav = document.getElementById("curveRangeNav");
    if (!nav) return;
    nav.querySelectorAll(".seg-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        curveRangeDays = Number(btn.dataset.range) || 7;
        nav.querySelectorAll(".seg-btn").forEach((b) => b.classList.toggle("active", b === btn));
        renderPracticeCurveAndStreak();
      });
    });
  }

  function syncPillGroupActive(containerId, val) {
    const el = document.getElementById(containerId);
    if (!el) return;
    const strVal = String(val);
    el.querySelectorAll(".pill").forEach((pill) => {
      pill.classList.toggle("active", pill.dataset.val === strVal);
    });
  }

  function applyCheckpointsToDom() {
    syncPillGroupActive("filterFormatPills", filters.format);
    syncPillGroupActive("filterScopePills", filters.scope);
    syncPillGroupActive("filterDiffPills", filters.diff);
    syncPillGroupActive("filterCountPills", filters.count);
    syncPillGroupActive("filterModePills", filters.mode);

    document.querySelectorAll("[data-study]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.study === studySubTab);
    });

    document.querySelectorAll("[data-roots-mode]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.rootsMode === rootsMode);
    });

    const revSub = state.checkpoints && state.checkpoints.review ? state.checkpoints.review.subTab : "fsrs";
    const isFsrs = revSub !== "wrong";
    document.querySelectorAll("#view-review .seg-btn[data-sub]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.sub === (isFsrs ? "fsrs" : "wrong"));
    });
    const fsrsPanel = document.getElementById("review-fsrs-panel");
    const wrongPanel = document.getElementById("review-wrong-panel");
    if (fsrsPanel) fsrsPanel.style.display = isFsrs ? "block" : "none";
    if (wrongPanel) wrongPanel.style.display = isFsrs ? "none" : "block";
  }

  function registerPwaServiceWorker() {
    if (
      "serviceWorker" in navigator &&
      (location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1")
    ) {
      window.addEventListener("load", () => {
        navigator.serviceWorker.register("./sw.js", { scope: "./" }).catch((err) => {
          console.warn("SW registration failed:", err);
        });
      });
    }
  }

  function initSessionFlushListeners() {
    const flush = () => {
      if (session && !session.finished) {
        saveActiveSessionCheckpoint();
      }
    };
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) flush();
    });
    window.addEventListener("pagehide", flush);
  }

  let booted = false;

  function bootApp() {
    if (booted) return;
    booted = true;
    loadState();
    initSecurityGuard();
    initEvents();
    initCurveRangeTabs();
    applyCheckpointsToDom();
    initSessionFlushListeners();
    if (typeof window.initStudyPlanner === "function") window.initStudyPlanner();
    const hasResumeSession = Boolean(getValidActiveSessionSummary());
    const initialTab = hasResumeSession
      ? "qbank"
      : state.checkpoints && VALID_TABS.includes(state.checkpoints.lastTab)
      ? state.checkpoints.lastTab
      : "qbank";
    if (initialTab !== "qbank") {
      switchTab(initialTab);
    } else {
      renderQbank();
    }
    initPaperlessAnnotator();
  }

  registerPwaServiceWorker();
  if (window.RNCloudSync && typeof window.RNCloudSync.initGate === "function") {
    window.RNCloudSync.initGate(bootApp);
  } else {
    bootApp();
  }
})();

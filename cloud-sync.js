/* ============================================================================
 * NCLEX-RN Cloud Sync & Auth Gate (Zero-Cost Supabase Free Tier)
 * - Strict login-only gate (NO signup, NO password-reset links, NO OAuth)
 * - Per-user localStorage isolation (<baseKey>:<userId>) to prevent cross-account leaks
 * - Dirty-column debounced sync + visibilitychange/online flush
 * - Timestamp-authoritative conflict merge (bookmarks/wrongIds newer-side-wins, NO union)
 * ============================================================================ */
(function () {
  "use strict";

  const BASE_STATE_KEY = "nclex_rn_v6_state_v1";
  const BASE_PLANNER_KEY = "nclex_rn_planner_v1";
  const BASE_NOTES_KEY = "nclex_paperless_notes_v1";
  const BASE_NOTES_META_KEY = "nclex_paperless_notes_meta_v1";
  const SYNC_DEBOUNCE_MS = 2500;

  const cfg = window.RN_SUPABASE_CONFIG || {};
  const sdk = window.supabase;

  let client = null;
  let currentUser = null;
  let appBooted = false;
  let bootCallback = null;
  let syncTimer = null;
  let syncInFlight = false;
  let syncStatus = "idle"; // "idle" | "syncing" | "synced" | "offline" | "error"
  let syncErrorMsg = "";
  let dirty = { core: false, notes: false, planner: false };
  let latestCoreState = null;
  let latestNotes = null;
  let latestPlanner = null;

  function safeJsonParse(raw, fallback) {
    try {
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function getStorageKey(baseKey) {
    if (currentUser && currentUser.id) {
      return `${baseKey}:${currentUser.id}`;
    }
    return baseKey;
  }

  function getNotesUpdatedAt() {
    const raw = localStorage.getItem(getStorageKey(BASE_NOTES_META_KEY));
    const parsed = safeJsonParse(raw, null);
    return parsed && typeof parsed.updatedAt === "number" ? parsed.updatedAt : 0;
  }

  function setNotesUpdatedAt(ts) {
    try {
      localStorage.setItem(getStorageKey(BASE_NOTES_META_KEY), JSON.stringify({ updatedAt: ts || Date.now() }));
    } catch (_) {}
  }

  function setSyncStatus(nextStatus, errMsg) {
    syncStatus = nextStatus;
    syncErrorMsg = errMsg || "";
    renderTopbarAccountBar();
    updateAccountCardStatus();
  }

  function getStatusLabel() {
    if (syncStatus === "syncing") return { text: "云端同步中…", cls: "syncing" };
    if (syncStatus === "offline") return { text: "离线待同步", cls: "offline" };
    if (syncStatus === "error") return { text: "同步重试", cls: "error" };
    return { text: "云端已同步", cls: "synced" };
  }

  function renderTopbarAccountBar() {
    const meta = document.querySelector(".topbar-meta");
    if (!meta || !currentUser) return;

    let bar = document.getElementById("cloudAccountBar");
    if (!bar) {
      bar = document.createElement("div");
      bar.id = "cloudAccountBar";
      bar.className = "topbar-account-bar";
      meta.prepend(bar);
    }

    const st = getStatusLabel();
    const emailShort = currentUser.email || "已登录";
    bar.innerHTML = `
      <button type="button" class="sync-pill ${st.cls}" id="topbarSyncBtn" title="${escapeHtml(syncErrorMsg || "点击立即同步云端进度")}">
        <span class="sync-dot"></span>
        <span>${st.text}</span>
      </button>
      <span class="account-email-chip" title="${escapeHtml(emailShort)}">${escapeHtml(emailShort)}</span>
      <button type="button" class="btn btn-sm topbar-logout-btn" id="topbarLogoutBtn">退出</button>
    `;

    const syncBtn = bar.querySelector("#topbarSyncBtn");
    if (syncBtn) syncBtn.addEventListener("click", () => syncNow());
    const logoutBtn = bar.querySelector("#topbarLogoutBtn");
    if (logoutBtn) logoutBtn.addEventListener("click", () => signOut());
  }

  function updateAccountCardStatus() {
    const el = document.getElementById("accountSyncBadge");
    if (!el) return;
    const st = getStatusLabel();
    el.className = `sync-pill ${st.cls}`;
    el.innerHTML = `<span class="sync-dot"></span><span>${st.text}</span>`;
    el.title = syncErrorMsg || "";
  }

  function renderProfileAccountCard() {
    const card = document.getElementById("accountCard");
    if (!card || !currentUser) return;
    card.style.display = "block";
    const st = getStatusLabel();
    card.innerHTML = `
      <div class="card-header">
        <div>
          <div class="card-title">云端账号与同步</div>
          <div class="card-sub">当前登录：<strong>${escapeHtml(currentUser.email || currentUser.id)}</strong>（数据按账号完全隔离）</div>
        </div>
        <span class="sync-pill ${st.cls}" id="accountSyncBadge"><span class="sync-dot"></span><span>${st.text}</span></span>
      </div>
      <div class="account-actions-row">
        <button type="button" class="btn btn-sm" id="manualSyncNowBtn">立即同步云端</button>
        <button type="button" class="btn btn-sm" id="toggleChangePwdBtn">修改密码</button>
        <button type="button" class="btn btn-danger-soft btn-sm" id="profileLogoutBtn">退出登录</button>
      </div>
      <form id="changePwdForm" class="change-pwd-form" style="display:none;" autocomplete="off">
        <div class="change-pwd-row">
          <input type="password" id="newPwdInput" class="auth-input" minlength="6" placeholder="输入新密码（至少 6 位）" required />
          <input type="password" id="confirmPwdInput" class="auth-input" minlength="6" placeholder="再次输入新密码" required />
          <button type="submit" class="btn btn-primary btn-sm" id="savePwdBtn">确认修改</button>
        </div>
        <div class="change-pwd-msg" id="changePwdMsg"></div>
      </form>
    `;

    card.querySelector("#manualSyncNowBtn")?.addEventListener("click", () => syncNow());
    card.querySelector("#profileLogoutBtn")?.addEventListener("click", () => signOut());

    const form = card.querySelector("#changePwdForm");
    const toggleBtn = card.querySelector("#toggleChangePwdBtn");
    const msgEl = card.querySelector("#changePwdMsg");

    toggleBtn?.addEventListener("click", () => {
      const open = form.style.display === "none";
      form.style.display = open ? "block" : "none";
      if (msgEl) {
        msgEl.textContent = "";
        msgEl.className = "change-pwd-msg";
      }
    });

    form?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const p1 = card.querySelector("#newPwdInput").value;
      const p2 = card.querySelector("#confirmPwdInput").value;
      const saveBtn = card.querySelector("#savePwdBtn");
      if (p1.length < 6) {
        msgEl.textContent = "新密码至少需要 6 位。";
        msgEl.className = "change-pwd-msg err";
        return;
      }
      if (p1 !== p2) {
        msgEl.textContent = "两次输入的密码不一致。";
        msgEl.className = "change-pwd-msg err";
        return;
      }
      saveBtn.disabled = true;
      saveBtn.textContent = "保存中…";
      try {
        const { error } = await client.auth.updateUser({ password: p1 });
        if (error) throw error;
        card.querySelector("#newPwdInput").value = "";
        card.querySelector("#confirmPwdInput").value = "";
        msgEl.textContent = "密码已更新，下次请使用新密码登录。";
        msgEl.className = "change-pwd-msg ok";
      } catch (err) {
        msgEl.textContent = err && err.message ? `修改失败：${err.message}` : "修改失败，请重试。";
        msgEl.className = "change-pwd-msg err";
      } finally {
        saveBtn.disabled = false;
        saveBtn.textContent = "确认修改";
      }
    });
  }

  function isRemoteRowEmpty(row) {
    if (!row) return true;
    const hasObj = (o) => o && typeof o === "object" && Object.keys(o).length > 0;
    const hasArr = (a) => Array.isArray(a) && a.length > 0;
    return !(
      hasObj(row.progress) ||
      hasArr(row.bookmarks) ||
      hasArr(row.wrong_ids) ||
      hasObj(row.fsrs) ||
      hasObj(row.root_fsrs) ||
      hasObj(row.daily_stats) ||
      hasObj(row.planner) ||
      hasObj(row.notes) ||
      (row.checkpoints && typeof row.checkpoints === "object" && row.checkpoints.activeSession)
    );
  }

  function hasLegacyLocalData(legacyState, legacyPlanner, legacyNotes) {
    if (legacyState && typeof legacyState === "object") {
      if (legacyState.progress && Object.keys(legacyState.progress).length > 0) return true;
      if (Array.isArray(legacyState.bookmarks) && legacyState.bookmarks.length > 0) return true;
      if (Array.isArray(legacyState.wrongIds) && legacyState.wrongIds.length > 0) return true;
      if (legacyState.fsrs && Object.keys(legacyState.fsrs).length > 0) return true;
      if (legacyState.rootFsrs && Object.keys(legacyState.rootFsrs).length > 0) return true;
      if (legacyState.checkpoints && legacyState.checkpoints.activeSession) return true;
    }
    if (legacyPlanner && legacyPlanner.plan) return true;
    if (legacyNotes && Object.keys(legacyNotes).length > 0) return true;
    return false;
  }

  function mergeRecordMapsByTimestamp(remoteMap, localMap, tsKey, tieKey) {
    const out = {};
    const r = remoteMap && typeof remoteMap === "object" ? remoteMap : {};
    const l = localMap && typeof localMap === "object" ? localMap : {};
    const keys = new Set([...Object.keys(r), ...Object.keys(l)]);
    keys.forEach((k) => {
      const rv = r[k];
      const lv = l[k];
      if (!rv) {
        out[k] = lv;
      } else if (!lv) {
        out[k] = rv;
      } else {
        const rTs = Number(rv[tsKey]) || 0;
        const lTs = Number(lv[tsKey]) || 0;
        if (lTs > rTs) out[k] = lv;
        else if (rTs > lTs) out[k] = rv;
        else out[k] = (Number(lv[tieKey]) || 0) > (Number(rv[tieKey]) || 0) ? lv : rv;
      }
    });
    return out;
  }

  function mergeDailyStats(remoteDaily, localDaily) {
    const out = {};
    const r = remoteDaily && typeof remoteDaily === "object" ? remoteDaily : {};
    const l = localDaily && typeof localDaily === "object" ? localDaily : {};
    const keys = new Set([...Object.keys(r), ...Object.keys(l)]);
    keys.forEach((k) => {
      const rv = r[k] || { total: 0, correct: 0 };
      const lv = l[k] || { total: 0, correct: 0 };
      out[k] = {
        total: Math.max(Number(rv.total) || 0, Number(lv.total) || 0),
        correct: Math.max(Number(rv.correct) || 0, Number(lv.correct) || 0)
      };
    });
    return out;
  }

  function getCheckpointsTimestamp(cp, fallbackTs) {
    if (!cp || typeof cp !== "object" || Object.keys(cp).length === 0) return 0;
    const sessTs = cp.activeSession && typeof cp.activeSession.updatedAt === "number" ? cp.activeSession.updatedAt : 0;
    let modTs = 0;
    if (cp.lastQuestionByModule && typeof cp.lastQuestionByModule === "object") {
      Object.values(cp.lastQuestionByModule).forEach((v) => {
        if (v && typeof v.updatedAt === "number" && v.updatedAt > modTs) modTs = v.updatedAt;
      });
    }
    return Math.max(sessTs, modTs, fallbackTs || 0);
  }

  function mergeUserData(row, localState, localPlanner, localNotes) {
    const r = row || {};
    const remoteUpdatedMs = r.updated_at ? Date.parse(r.updated_at) || 0 : 0;
    const localUpdatedMs = localState && typeof localState.clientUpdatedAt === "number" ? localState.clientUpdatedAt : 0;

    const mergedProgress = mergeRecordMapsByTimestamp(r.progress, localState?.progress, "lastAt", "attempts");
    const mergedFsrs = mergeRecordMapsByTimestamp(r.fsrs, localState?.fsrs, "lastReview", "reps");
    const mergedRootFsrs = mergeRecordMapsByTimestamp(r.root_fsrs, localState?.rootFsrs, "lastReview", "reps");
    const mergedDaily = mergeDailyStats(r.daily_stats, localState?.dailyStats);

    // Bookmarks & wrongIds: strictly newer-side-wins (NO union merge so deletions do not resurrect)
    const remoteBmTs = Number(r.bookmarks_updated_at) || (Array.isArray(r.bookmarks) && r.bookmarks.length > 0 ? remoteUpdatedMs : 0);
    const localBmTs = Number(localState?.bookmarksUpdatedAt) || (Array.isArray(localState?.bookmarks) && localState.bookmarks.length > 0 ? localUpdatedMs : 0);
    let mergedBookmarks = [];
    let mergedBookmarksUpdatedAt = 0;
    if (localBmTs > remoteBmTs) {
      mergedBookmarks = Array.isArray(localState?.bookmarks) ? localState.bookmarks.slice() : [];
      mergedBookmarksUpdatedAt = localBmTs;
    } else {
      mergedBookmarks = Array.isArray(r.bookmarks) ? r.bookmarks.slice() : [];
      mergedBookmarksUpdatedAt = remoteBmTs;
    }

    const remoteWrongTs = Number(r.wrong_ids_updated_at) || (Array.isArray(r.wrong_ids) && r.wrong_ids.length > 0 ? remoteUpdatedMs : 0);
    const localWrongTs = Number(localState?.wrongIdsUpdatedAt) || (Array.isArray(localState?.wrongIds) && localState.wrongIds.length > 0 ? localUpdatedMs : 0);
    let mergedWrongIds = [];
    let mergedWrongIdsUpdatedAt = 0;
    if (localWrongTs > remoteWrongTs) {
      mergedWrongIds = Array.isArray(localState?.wrongIds) ? localState.wrongIds.slice() : [];
      mergedWrongIdsUpdatedAt = localWrongTs;
    } else {
      mergedWrongIds = Array.isArray(r.wrong_ids) ? r.wrong_ids.slice() : [];
      mergedWrongIdsUpdatedAt = remoteWrongTs;
    }

    const hasRemoteSettings = r.fsrs_settings && typeof r.fsrs_settings === "object" && Object.keys(r.fsrs_settings).length > 0;
    const mergedFsrsSettings =
      localUpdatedMs > remoteUpdatedMs && localState?.fsrsSettings
        ? localState.fsrsSettings
        : hasRemoteSettings
        ? r.fsrs_settings
        : localState?.fsrsSettings || undefined;

    const remoteCpFallback = r.checkpoints && typeof r.checkpoints === "object" && Object.keys(r.checkpoints).length > 0 ? remoteUpdatedMs : 0;
    const remoteCpTs = getCheckpointsTimestamp(r.checkpoints, remoteCpFallback);
    const localCpTs = getCheckpointsTimestamp(localState?.checkpoints, localUpdatedMs);
    const mergedCheckpoints =
      localCpTs > remoteCpTs && localState?.checkpoints
        ? localState.checkpoints
        : r.checkpoints && Object.keys(r.checkpoints).length > 0
        ? r.checkpoints
        : localState?.checkpoints || undefined;

    const mergedState = {
      progress: mergedProgress,
      bookmarks: mergedBookmarks,
      wrongIds: mergedWrongIds,
      fsrs: mergedFsrs,
      rootFsrs: mergedRootFsrs,
      dailyStats: mergedDaily,
      bookmarksUpdatedAt: mergedBookmarksUpdatedAt,
      wrongIdsUpdatedAt: mergedWrongIdsUpdatedAt,
      clientUpdatedAt: Math.max(localUpdatedMs, remoteUpdatedMs),
      uworldOverrides: localState?.uworldOverrides || {}
    };
    if (mergedFsrsSettings) mergedState.fsrsSettings = mergedFsrsSettings;
    if (mergedCheckpoints) mergedState.checkpoints = mergedCheckpoints;

    // Planner merge by plan.updatedAt
    const rPlanTs = r.planner && r.planner.plan && typeof r.planner.plan.updatedAt === "number"
      ? r.planner.plan.updatedAt
      : r.planner && Object.keys(r.planner).length > 0
      ? remoteUpdatedMs
      : 0;
    const lPlanTs = localPlanner && localPlanner.plan && typeof localPlanner.plan.updatedAt === "number"
      ? localPlanner.plan.updatedAt
      : 0;
    const mergedPlanner = lPlanTs > rPlanTs ? localPlanner : rPlanTs > 0 ? r.planner : localPlanner;

    // Notes merge by notesUpdatedAt vs remote updated_at
    const localNotesTs = getNotesUpdatedAt();
    const hasRemoteNotes = r.notes && typeof r.notes === "object" && Object.keys(r.notes).length > 0;
    const mergedNotes =
      localNotesTs > remoteUpdatedMs && localNotes
        ? localNotes
        : hasRemoteNotes
        ? r.notes
        : localNotes || {};

    const needPushCore = localUpdatedMs > remoteUpdatedMs || localBmTs > remoteBmTs || localWrongTs > remoteWrongTs;
    const needPushPlanner = lPlanTs > rPlanTs && Boolean(mergedPlanner);
    const needPushNotes = localNotesTs > remoteUpdatedMs && Boolean(localNotes && Object.keys(localNotes).length > 0);

    return {
      mergedState,
      mergedPlanner,
      mergedNotes,
      needPushCore,
      needPushPlanner,
      needPushNotes
    };
  }

  async function hydrateAndUnlock(user) {
    currentUser = user;
    const stateKey = getStorageKey(BASE_STATE_KEY);
    const plannerKey = getStorageKey(BASE_PLANNER_KEY);
    const notesKey = getStorageKey(BASE_NOTES_KEY);

    let localState = safeJsonParse(localStorage.getItem(stateKey), null);
    let localPlanner = safeJsonParse(localStorage.getItem(plannerKey), null);
    let localNotes = safeJsonParse(localStorage.getItem(notesKey), null);

    let remoteRow = null;
    try {
      const { data, error } = await client
        .from("user_progress")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle();

      if (error) throw error;
      remoteRow = data;

      if (!remoteRow) {
        const { data: inserted, error: insErr } = await client
          .from("user_progress")
          .upsert({ user_id: user.id }, { onConflict: "user_id" })
          .select("*")
          .single();
        if (!insErr && inserted) remoteRow = inserted;
      }

      // One-time legacy local progress migration (only when remote is empty AND this user has no namespaced cache yet)
      if (!localState && isRemoteRowEmpty(remoteRow)) {
        const legState = safeJsonParse(localStorage.getItem(BASE_STATE_KEY), null);
        const legPlanner = safeJsonParse(localStorage.getItem(BASE_PLANNER_KEY), null);
        const legNotes = safeJsonParse(localStorage.getItem(BASE_NOTES_KEY), null);
        if (hasLegacyLocalData(legState, legPlanner, legNotes)) {
          const ok = window.confirm(
            "检测到当前浏览器中存在未绑定账号的本地刷题历史，是否导入到当前登录的云端账号？\n（若此为新测试账号或不想混入旧数据，请点「取消」）"
          );
          if (ok) {
            const now = Date.now();
            localState = legState ? { ...legState, clientUpdatedAt: now, bookmarksUpdatedAt: now, wrongIdsUpdatedAt: now } : null;
            localPlanner = legPlanner;
            localNotes = legNotes;
            if (legNotes && Object.keys(legNotes).length > 0) setNotesUpdatedAt(now);
          }
        }
      }

      const merged = mergeUserData(remoteRow, localState, localPlanner, localNotes);
      localStorage.setItem(stateKey, JSON.stringify(merged.mergedState));
      if (merged.mergedPlanner) {
        localStorage.setItem(plannerKey, JSON.stringify(merged.mergedPlanner));
      } else {
        localStorage.removeItem(plannerKey);
      }
      localStorage.setItem(notesKey, JSON.stringify(merged.mergedNotes || {}));

      latestCoreState = merged.mergedState;
      latestPlanner = merged.mergedPlanner;
      latestNotes = merged.mergedNotes || {};

      if (merged.needPushCore) dirty.core = true;
      if (merged.needPushPlanner) dirty.planner = true;
      if (merged.needPushNotes) dirty.notes = true;

      setSyncStatus(navigator.onLine ? "synced" : "offline");
    } catch (err) {
      console.warn("Initial cloud pull failed, using per-user local cache:", err);
      setSyncStatus(navigator.onLine ? "error" : "offline", err && err.message ? err.message : "");
    }

    // Unlock UI and render app
    document.body.classList.remove("auth-locked");
    const gate = document.getElementById("authGateOverlay");
    if (gate) gate.classList.add("hidden");

    renderTopbarAccountBar();
    renderProfileAccountCard();

    if (!appBooted && typeof bootCallback === "function") {
      appBooted = true;
      bootCallback();
    }

    window.requestAnimationFrame(() => {
      window.dispatchEvent(new Event("resize"));
    });

    if (dirty.core || dirty.planner || dirty.notes) {
      syncNow();
    }
  }

  function scheduleSync() {
    if (!currentUser || !client) return;
    if (!navigator.onLine) {
      setSyncStatus("offline");
      return;
    }
    if (syncTimer) clearTimeout(syncTimer);
    syncTimer = setTimeout(() => {
      syncTimer = null;
      syncNow();
    }, SYNC_DEBOUNCE_MS);
  }

  function notifyStateChanged(stateObj) {
    if (!currentUser) return;
    latestCoreState = stateObj;
    dirty.core = true;
    scheduleSync();
  }

  function notifyNotesChanged(notesObj) {
    if (!currentUser) return;
    latestNotes = notesObj || {};
    setNotesUpdatedAt(Date.now());
    dirty.notes = true;
    scheduleSync();
  }

  function notifyPlannerChanged(plannerObj) {
    if (!currentUser) return;
    latestPlanner = plannerObj || {};
    dirty.planner = true;
    scheduleSync();
  }

  async function syncNow() {
    if (!currentUser || !client) return;
    if (syncTimer) {
      clearTimeout(syncTimer);
      syncTimer = null;
    }
    if (!dirty.core && !dirty.notes && !dirty.planner) {
      setSyncStatus(navigator.onLine ? "synced" : "offline");
      return;
    }
    if (!navigator.onLine) {
      setSyncStatus("offline");
      return;
    }
    if (syncInFlight) return;

    syncInFlight = true;
    setSyncStatus("syncing");

    const sending = { ...dirty };
    const payload = { user_id: currentUser.id };

    if (sending.core) {
      const s = latestCoreState || safeJsonParse(localStorage.getItem(getStorageKey(BASE_STATE_KEY)), {});
      payload.progress = s.progress || {};
      payload.bookmarks = Array.isArray(s.bookmarks) ? s.bookmarks : [];
      payload.wrong_ids = Array.isArray(s.wrongIds) ? s.wrongIds : [];
      payload.fsrs = s.fsrs || {};
      payload.root_fsrs = s.rootFsrs || {};
      payload.fsrs_settings = s.fsrsSettings || {};
      payload.daily_stats = s.dailyStats || {};
      payload.checkpoints = s.checkpoints || {};
      payload.bookmarks_updated_at = Number(s.bookmarksUpdatedAt) || Date.now();
      payload.wrong_ids_updated_at = Number(s.wrongIdsUpdatedAt) || Date.now();
    }
    if (sending.notes) {
      payload.notes = latestNotes || safeJsonParse(localStorage.getItem(getStorageKey(BASE_NOTES_KEY)), {});
    }
    if (sending.planner) {
      payload.planner = latestPlanner || safeJsonParse(localStorage.getItem(getStorageKey(BASE_PLANNER_KEY)), {});
    }

    try {
      const { error } = await client
        .from("user_progress")
        .upsert(payload, { onConflict: "user_id" });
      if (error) throw error;

      if (sending.core) dirty.core = false;
      if (sending.notes) dirty.notes = false;
      if (sending.planner) dirty.planner = false;

      setSyncStatus("synced");
    } catch (err) {
      console.warn("Cloud sync failed:", err);
      setSyncStatus(navigator.onLine ? "error" : "offline", err && err.message ? err.message : "");
    } finally {
      syncInFlight = false;
      if (dirty.core || dirty.notes || dirty.planner) {
        scheduleSync();
      }
    }
  }

  async function signOut() {
    try {
      if (dirty.core || dirty.notes || dirty.planner) {
        await Promise.race([
          syncNow(),
          new Promise((resolve) => setTimeout(resolve, 1500))
        ]);
      }
      if (client) await client.auth.signOut();
    } catch (_) {
    } finally {
      currentUser = null;
      window.location.reload();
    }
  }

  function showLoginGate(message) {
    document.body.classList.add("auth-locked");
    const gate = document.getElementById("authGateOverlay");
    if (gate) gate.classList.remove("hidden");
    const errEl = document.getElementById("authErrorText");
    if (errEl) errEl.textContent = message || "";
  }

  function bindAuthForms() {
    const loginForm = document.getElementById("authLoginForm");
    const registerForm = document.getElementById("authRegisterForm");
    const titleEl = document.getElementById("authGateTitle");
    const subEl = document.getElementById("authGateSub");
    const showRegisterBtn = document.getElementById("showRegisterBtn");
    const showLoginBtn = document.getElementById("showLoginBtn");

    const emailInput = document.getElementById("authEmailInput");
    const pwdInput = document.getElementById("authPasswordInput");
    const submitBtn = document.getElementById("authSubmitBtn");
    const errEl = document.getElementById("authErrorText");

    const regCodeInput = document.getElementById("regCodeInput");
    const regEmailInput = document.getElementById("regEmailInput");
    const regPwdInput = document.getElementById("regPasswordInput");
    const regConfirmInput = document.getElementById("regConfirmPasswordInput");
    const regSubmitBtn = document.getElementById("regSubmitBtn");
    const regErrEl = document.getElementById("regErrorText");

    function switchAuthMode(toRegister) {
      if (loginForm) loginForm.style.display = toRegister ? "none" : "block";
      if (registerForm) registerForm.style.display = toRegister ? "block" : "none";
      if (titleEl) titleEl.textContent = toRegister ? "国际护士练习题 · 邀请码注册" : "国际护士练习题 · 登录";
      if (subEl) {
        subEl.textContent = toRegister
          ? "输入管理员发放的一次性邀请码即可开通专属云端账号"
          : "请登录账号以同步做题进度、错题本、收藏与 FSRS 复习曲线";
      }
      if (errEl) {
        errEl.textContent = "";
        errEl.classList.remove("auth-success");
      }
      if (regErrEl) {
        regErrEl.textContent = "";
        regErrEl.classList.remove("auth-success");
      }
    }

    if (showRegisterBtn) {
      showRegisterBtn.addEventListener("click", () => switchAuthMode(true));
    }
    if (showLoginBtn) {
      showLoginBtn.addEventListener("click", () => switchAuthMode(false));
    }

    if (loginForm) {
      loginForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        if (!client) {
          if (errEl) errEl.textContent = "云端配置未加载，请检查网络或配置。";
          return;
        }
        const email = (emailInput.value || "").trim();
        const password = pwdInput.value || "";
        if (!email || !password) {
          if (errEl) errEl.textContent = "请输入账号邮箱和密码。";
          return;
        }
        if (errEl) {
          errEl.textContent = "";
          errEl.classList.remove("auth-success");
        }
        submitBtn.disabled = true;
        submitBtn.textContent = "登录中…";

        try {
          const { data, error } = await client.auth.signInWithPassword({ email, password });
          if (error) throw error;
          if (!data || !data.user) throw new Error("未获取到用户信息");
          pwdInput.value = "";
          await hydrateAndUnlock(data.user);
        } catch (err) {
          const msg = err && err.message ? err.message : "登录失败";
          if (/invalid login credentials/i.test(msg)) {
            errEl.textContent = "账号或密码错误，请核对后重试。";
          } else if (/banned/i.test(msg)) {
            errEl.textContent = "该账号已被停用，请联系管理员。";
          } else {
            errEl.textContent = `登录失败：${msg}`;
          }
          submitBtn.disabled = false;
          submitBtn.textContent = "登录";
        }
      });
    }

    if (registerForm) {
      registerForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        if (!client || !cfg.url || !cfg.anonKey) {
          if (regErrEl) regErrEl.textContent = "云端配置未加载，请检查网络或配置。";
          return;
        }
        const code = (regCodeInput.value || "").trim();
        const email = (regEmailInput.value || "").trim().toLowerCase();
        const password = regPwdInput.value || "";
        const confirmPwd = regConfirmInput.value || "";

        if (regErrEl) {
          regErrEl.textContent = "";
          regErrEl.classList.remove("auth-success");
        }
        if (code.length < 4) {
          regErrEl.textContent = "请输入有效的邀请码。";
          return;
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          regErrEl.textContent = "请输入有效的邮箱地址。";
          return;
        }
        if (password.length < 6) {
          regErrEl.textContent = "密码至少需要 6 位字符。";
          return;
        }
        if (password !== confirmPwd) {
          regErrEl.textContent = "两次输入的密码不一致。";
          return;
        }

        regSubmitBtn.disabled = true;
        regSubmitBtn.textContent = "验证并注册中…";

        try {
          const resp = await fetch(`${cfg.url.replace(/\/+$/, "")}/functions/v1/register-with-invite`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              apikey: cfg.anonKey
            },
            body: JSON.stringify({ code, email, password })
          });

          const data = await resp.json().catch(() => ({}));
          if (!resp.ok) {
            throw new Error(data.error || "注册失败，请检查邀请码或稍后重试");
          }

          regSubmitBtn.textContent = "注册成功，正在登录…";
          const { data: loginData, error: loginErr } = await client.auth.signInWithPassword({
            email,
            password
          });

          regCodeInput.value = "";
          regPwdInput.value = "";
          regConfirmInput.value = "";

          if (loginErr || !loginData || !loginData.user) {
            switchAuthMode(false);
            if (emailInput) emailInput.value = email;
            if (errEl) {
              errEl.textContent = "注册成功！请使用刚才设置的邮箱和密码登录。";
              errEl.classList.add("auth-success");
            }
            regSubmitBtn.disabled = false;
            regSubmitBtn.textContent = "使用邀请码注册";
            return;
          }

          await hydrateAndUnlock(loginData.user);
        } catch (err) {
          if (regErrEl) {
            regErrEl.textContent = err && err.message ? err.message : "注册失败，请稍后重试。";
          }
          regSubmitBtn.disabled = false;
          regSubmitBtn.textContent = "使用邀请码注册";
        }
      });
    }
  }

  async function initGate(onReady) {
    bootCallback = onReady;
    bindAuthForms();

    if (!sdk || typeof sdk.createClient !== "function" || !cfg.url || !cfg.anonKey) {
      showLoginGate("Supabase SDK 或配置缺失，无法初始化登录。");
      return;
    }

    client = sdk.createClient(cfg.url, cfg.anonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: false
      }
    });

    document.addEventListener("visibilitychange", () => {
      if (document.hidden && currentUser && (dirty.core || dirty.notes || dirty.planner)) {
        syncNow();
      }
    });
    window.addEventListener("online", () => {
      if (currentUser) syncNow();
    });
    window.addEventListener("offline", () => {
      if (currentUser) setSyncStatus("offline");
    });

    try {
      const { data, error } = await client.auth.getSession();
      if (error || !data || !data.session || !data.session.user) {
        showLoginGate("");
        return;
      }
      await hydrateAndUnlock(data.session.user);
    } catch (err) {
      console.warn("Session check failed:", err);
      showLoginGate("");
    }
  }

  window.RNCloudSync = {
    initGate,
    getStorageKey,
    notifyStateChanged,
    notifyNotesChanged,
    notifyPlannerChanged,
    syncNow,
    signOut,
    getCurrentUser: () => currentUser
  };
})();

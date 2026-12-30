import { auth, db, doc, getDoc, setDoc, collection, getDocs, serverTimestamp, signOut } from './firebase.js';
import { state, sp2, STUDYPREP_API, isAdmin, app } from './state.js';
import { lsGet, lsSet, normalizeGlossary } from './utils.js';

function hydrateFromLocalCache() {
  try {
    const rawCat = lsGet('studyprep_catalog_cache');
    if (rawCat) {
      const parsed = JSON.parse(rawCat);
      if (Array.isArray(parsed.subjects) && parsed.subjects.length) {
        state.subjects = parsed.subjects;
        state.topicMetas = Array.isArray(parsed.topicMetas) ? parsed.topicMetas : [];
        state.loading = false;
        document.getElementById('loading-banner').classList.add('hidden');
      }
    }
  } catch (e) {}
  try {
    const activeTgId = window.Telegram?.WebApp?.initDataUnsafe?.user?.id;
    let tgMismatch = false;
    if (activeTgId) {
      const rawProf = lsGet('studyprep_profile_v2_cache');
      if (rawProf) {
        const p = JSON.parse(rawProf);
        if (p?.tg_chat_id && String(p.tg_chat_id) !== String(activeTgId)) {
          tgMismatch = true;
        }
      }
    }
    const rawUser = lsGet('studyprep_user_cache');
    if (rawUser && !tgMismatch) {
      const u = JSON.parse(rawUser);
      if (u && u.uid) {
        state.user = u;
        state.authResolved = true;
        state.progressByTopic = loadLocalProgress(u.uid);
      }
    }
  } catch (e) {}
  if (!state.loading || state.user) app.renderAll();
}

async function syncCatalogStats(metas = state.topicMetas) {
  if (!isAdmin()) return;
  const totalQuestions = (metas || []).reduce((sum, t) => sum + (t.questionCount || 0), 0);
  try {
    await setDoc(doc(db, 'stats', 'catalog'), {
      totalQuestions,
      maxScore: totalQuestions * 2,
      updatedAt: serverTimestamp()
    }, { merge: true });
  } catch (e) {}
}

async function loadCatalogMeta() {
  if (!state.subjects.length) state.loading = true;
  try {
    const [subjSnap, metaSnap] = await Promise.all([
      getDocs(collection(db, 'subjects')),
      getDocs(collection(db, 'topic_meta'))
    ]);
    const slist = [];
    subjSnap.forEach((d) => slist.push({ id: d.id, ...d.data() }));
    slist.sort((a, b) => (a.order || 99) - (b.order || 99));
    state.subjects = slist;

    const mlist = [];
    metaSnap.forEach((d) => mlist.push({ id: d.id, ...d.data() }));
    mlist.sort((a, b) => (a.order || 99) - (b.order || 99));
    state.topicMetas = mlist;

    lsSet('studyprep_catalog_cache', JSON.stringify({ subjects: slist, topicMetas: mlist }));
    if (typeof updateAuthOnboardingStats === 'function') app.updateAuthOnboardingStats();
    if (isAdmin()) syncCatalogStats(mlist);
  } catch (e) {
    if (!state.subjects.length) {
      state.subjects = [];
      state.topicMetas = [];
    }
  }
  state.loading = false;
  document.getElementById('loading-banner').classList.add('hidden');
  app.renderAll();
}

async function loadTopicData(topicId) {
  if (state.topicDataCache[topicId]) return state.topicDataCache[topicId];
  const snap = await getDoc(doc(db, 'topic_data', topicId));
  const data = snap.exists() ? snap.data() : { questions: [], glossary: [] };
  data.questions = data.questions || [];
  data.glossary = normalizeGlossary(data.glossary);
  state.topicDataCache[topicId] = data;
  return data;
}

function loadLocalProgress(uid) {
  const raw = lsGet('studyprep_progress_' + uid);
  if (!raw) return {};
  try { return JSON.parse(raw) || {}; } catch (e) { return {}; }
}
function saveLocalProgress(uid) {
  lsSet('studyprep_progress_' + uid, JSON.stringify(state.progressByTopic));
}

async function loadLeaderboard(forceRefresh = false) { return app.loadLeaderboardV2(forceRefresh); }

async function loadUserData(userObj) {
  // Barcha foydalanuvchi progressi va ballari Supabase Postgres (/api/profile) dan yuklanadi;
  // kirishda bir zumda ko'rinishi uchun avval lokal keshdan o'qiymiz.
  state.progressByTopic = loadLocalProgress(userObj.uid);
  lsSet('studyprep_user_cache', JSON.stringify(userObj));
  if (isAdmin()) syncCatalogStats();
  app.renderAll();
}

async function persistTopicProgress(topicId, syncNow = false) {
  if (!state.user) return;
  const prog = state.progressByTopic[topicId];
  if (!prog) return;
  prog.updatedAt = Date.now();
  saveLocalProgress(state.user.uid);
  const finSyncEl = document.getElementById('finish-sync-status');
  const setStatus = (msg, cls = 'text-slate-500 dark:text-slate-400') => {
    if (finSyncEl) {
      finSyncEl.className = 'mt-2 text-xs font-semibold ' + cls;
      finSyncEl.textContent = msg;
    }
  };
  // Local-first: har savolda localStorage'ga yoziladi (0 DB write);
  // faqat sessiya yakunida (syncNow=true) Vercel -> Supabase Postgres'ga yuboriladi.
  if (!syncNow) {
    setStatus('Qurilmada saqlandi ✓', 'text-slate-500 dark:text-slate-400');
    return;
  }
  setStatus('Natija saqlanmoqda...');
  try {
    const isSp = Boolean(sp2.sprintSession && sp2.sprintSession.topicId === topicId);
    const srcAnswers = isSp ? (sp2.sprintSession.answers || {}) : (prog.answers || {});
    const entries = Object.entries(srcAnswers);
    const answeredCount = entries.length;
    const correctCount = entries.filter(([, v]) => v && v.isCorrect).length;
    const answeredIds = entries.map(([k]) => Number(k)).filter(Number.isFinite);
    const wrongIds = entries.filter(([, v]) => v && !v.isCorrect).map(([k]) => Number(k)).filter(Number.isFinite);
    if (answeredCount > 0) {
      const res = await sp2Fetch('/api/submit', {
        method: 'POST',
        authRequired: true,
        body: { topicId, mode: isSp ? 'sprint' : 'topic', correctCount, answeredCount, answeredIds, wrongIds }
      });
      if (res.user) {
        sp2.profile = res.user;
        lsSet('studyprep_profile_v2_cache', JSON.stringify(sp2.profile));
        sp2.rankingsAt = 0;
        app.updateDailyBarUI();
      }
    }
    setStatus('Bazaga saqlandi ✓', 'text-emerald-600 dark:text-emerald-400');
  } catch (e) {
    setStatus('Saqlashda xatolik: ' + (e.message || 'internetni tekshiring'), 'text-rose-600 dark:text-rose-400');
  }
}


async function sp2Fetch(path, { method = 'GET', body, authRequired = false } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (authRequired) {
    if (!auth.currentUser) throw new Error('Tizimga kirilmagan');
    const token = await auth.currentUser.getIdToken();
    headers['Authorization'] = 'Bearer ' + token;
  }
  const res = await fetch(STUDYPREP_API + path, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.ok === false) {
    if (res.status === 403 && data.code === 'TG_VERIFY_REQUIRED') {
      if (sp2.profile) {
        sp2.profile.tg_verified = false;
        lsSet('studyprep_profile_v2_cache', JSON.stringify(sp2.profile));
      }
      app.renderAll?.();
      app.syncTgGateModal?.();
    }
    throw new Error(data.error || ('Server xatoligi: ' + res.status));
  }
  return data;
}

async function requestEmailOtp(payload, authRequired = false) {
  const headers = { 'Content-Type': 'application/json' };
  if (authRequired) {
    if (!auth.currentUser) throw new Error('Tizimga kirilmagan');
    const token = await auth.currentUser.getIdToken();
    headers['Authorization'] = 'Bearer ' + token;
  }
  let res;
  try {
    res = await fetch(STUDYPREP_API + '/api/email-otp', {
      method: 'POST',
      headers,
      body: JSON.stringify(payload)
    });
  } catch {
    throw new Error('Network error. Please check your connection and try again.');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.ok === false) {
    const err = new Error(data.error || 'Verification request failed. Please try again.');
    if (typeof data.retryAfter === 'number') err.retryAfter = data.retryAfter;
    throw err;
  }
  return data;
}

export function sendEmailOtp(email, firstName = '') {
  return requestEmailOtp({ action: 'send', email, firstName }, false);
}

export function verifyEmailOtp(email, code) {
  return requestEmailOtp({ action: 'verify', email, code }, false);
}

export function sendSoftEmailOtp() {
  return requestEmailOtp({ action: 'soft_send' }, true);
}

export function verifySoftEmailOtp(code) {
  return requestEmailOtp({ action: 'soft_verify', code }, true);
}

export function createTgVerifyLink() {
  return sp2Fetch('/api/tg-verify', { method: 'POST', authRequired: true });
}

export function checkTgVerifyStatus() {
  return sp2Fetch('/api/tg-verify', { method: 'GET', authRequired: true });
}

async function loadUniversityConfig() {
  try {
    const cached = lsGet('studyprep_uni_cfg_v2');
    if (cached) {
      const parsed = JSON.parse(cached);
      if (parsed && parsed.ts && Date.now() - parsed.ts < 300000 && parsed.data?.faculties?.length) {
        sp2.config = parsed.data;
        app.populateEditProfileSelects();
        app.renderAll?.();
        return;
      }
    }
    const data = await sp2Fetch('/api/config');
    if (data.faculties?.length) {
      sp2.config = data;
      lsSet('studyprep_uni_cfg_v2', JSON.stringify({ ts: Date.now(), data }));
      app.populateEditProfileSelects();
      app.renderAll?.();
    }
  } catch (e) {
    app.populateEditProfileSelects();
  }
}


async function syncProfileV2() {
  if (!state.user || !auth.currentUser) return;
  try {
    const data = await sp2Fetch('/api/profile', { authRequired: true });
    if (typeof data.tgBotEnabled === 'boolean') {
      sp2.config = { ...(sp2.config || {}), tgBotEnabled: data.tgBotEnabled };
    }
    sp2.profile = data.user || null;
    if (sp2.profile) lsSet('studyprep_profile_v2_cache', JSON.stringify(sp2.profile));
    if (sp2.profile) {
      state.lifetimeAnswered = Number(sp2.profile.lifetime_answered || 0);
      state.lifetimeCorrect = Number(sp2.profile.lifetime_correct || 0);
    }
    // Supabase topic_progress'ni lokal progress bilan birlashtirish (yangi qurilmada ham progress 100% saqlanadi)
    if (Array.isArray(data.progress) && data.progress.length) {
      const merged = { ...(state.progressByTopic || {}) };
      for (const row of data.progress) {
        const tid = row.topic_id;
        const local = merged[tid] || {};
        const localAnswers = { ...(local.answers || {}) };
        const wrongSet = new Set((row.wrong_ids || []).map(String));
        for (const qid of (row.answered_ids || [])) {
          const key = String(qid);
          if (!localAnswers[key]) {
            localAnswers[key] = { isCorrect: !wrongSet.has(key), fromServer: true };
          }
        }
        merged[tid] = {
          ...local,
          answers: localAnswers,
          bestScore: Math.max(Number(local.bestScore || 0), Number(row.best_score || 0)),
          sessionsDone: Math.max(Number(local.sessionsDone || 0), Number(row.sessions_done || 0))
        };
      }
      state.progressByTopic = merged;
      saveLocalProgress(state.user.uid);
    }
    const tgId = window.Telegram?.WebApp?.initDataUnsafe?.user?.id ? String(window.Telegram.WebApp.initDataUnsafe.user.id) : null;
    // Agar foydalanuvchi Telegramda boshqa akkauntga o'tib Mini App ochgan bo'lsa,
    // umumiy WebView sessiyasidagi eski StudyPrep akkauntini ustidan yozmasdan xavfsiz chiqarib yuboramiz.
    if (tgId && sp2.profile?.tg_chat_id && String(sp2.profile.tg_chat_id) !== tgId) {
      try {
        localStorage.removeItem('studyprep_user_cache');
        localStorage.removeItem('studyprep_profile_v2_cache');
        localStorage.removeItem('studyprep_ann_last_seen');
      } catch (e) {}
      sp2.profile = null; sp2.myRanks = null; sp2.rankings = null; sp2.rankingsAt = 0; sp2.sprintSession = null;
      document.getElementById('onboarding-modal')?.classList.add('hidden');
      document.getElementById('tg-gate-modal')?.classList.add('hidden');
      await signOut(auth);
      return;
    }
    if (sp2.profile && sp2.profile.profile_v >= 2) {
      state.user.group = sp2.profile.group_code;
      state.user.faculty = sp2.profile.faculty_code;
      lsSet('studyprep_user_cache', JSON.stringify(state.user));
      // Faqat hali Telegramga ulanmagan yoki aynan shu tgId tasdiqlanmagan bo'lsa fonda bog'laydi
      if (tgId && (!sp2.profile.tg_chat_id || (String(sp2.profile.tg_chat_id) === tgId && !sp2.profile.tg_verified))) {
        sp2Fetch('/api/profile', {
          method: 'POST',
          authRequired: true,
          body: { tgInitData: window.Telegram?.WebApp?.initData || '' }
        }).then((r) => {
          if (r?.user) {
            sp2.profile = r.user;
            lsSet('studyprep_profile_v2_cache', JSON.stringify(sp2.profile));
            app.renderAll?.();
            app.syncTgGateModal?.();
          }
        }).catch(() => {});
      }
      document.getElementById('onboarding-modal')?.classList.add('hidden');
      if (sp2.profile.unseen_reward) app.maybeShowRewardCelebration(sp2.profile.unseen_reward);
    } else {
      // Eski noto'g'ri guruhlarni ko'rsatmasdan majburiy 2 bosqichli tanlovni ochamiz
      app.openOnboardingModal();
    }
    app.populateEditProfileSelects();
    app.updateDailyBarUI();
    app.renderAll?.();
    app.syncTgGateModal?.();
  } catch (e) {
    console.warn('Profile v2 sync:', e.message);
  }
}


export function initApi() {
  Object.assign(app, {
    hydrateFromLocalCache, syncCatalogStats, loadCatalogMeta, loadTopicData,
    loadLocalProgress, saveLocalProgress, loadLeaderboard, loadUserData,
    persistTopicProgress, sp2Fetch, loadUniversityConfig, syncProfileV2
  });
}

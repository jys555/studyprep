import { auth, trackEvent, onAuthStateChanged } from './firebase.js';
import { state, sp2, isAdmin, app } from './state.js';
import { applyTheme, lsGet, lsSet } from './utils.js';

let _adminLoadPromise = null;
export async function ensureAdminLoaded() {
  if (!isAdmin()) return;
  if (!_adminLoadPromise) {
    _adminLoadPromise = import('../admin/index.js').then((mod) => mod.mountAdminPanel());
  }
  return _adminLoadPromise;
}

function updateNavbar() {
  const backBtn = document.getElementById('btn-back');
  const backLbl = document.getElementById('btn-back-label');
  const brandTxt = document.getElementById('brand-title-text');

  const topLevelTitles = {
    subjects: 'StudyPrep',
    'brain-games': 'Brain Games',
    leaderboard: 'Reyting',
    profile: 'Profil'
  };

  if (backBtn) {
    const isTopLevel = !state.user || Object.prototype.hasOwnProperty.call(topLevelTitles, state.view);
    if (isTopLevel) {
      backBtn.classList.add('hidden');
      backBtn.classList.remove('inline-flex');
      if (brandTxt) {
        brandTxt.textContent = topLevelTitles[state.view] || 'StudyPrep';
        brandTxt.classList.remove('hidden');
      }
    } else {
      backBtn.classList.remove('hidden');
      backBtn.classList.add('inline-flex');
      if (brandTxt) brandTxt.classList.add('hidden');
      if (backLbl) {
        if (state.view === 'topics') backLbl.textContent = 'Fanlar';
        else if (state.view === 'admin') backLbl.textContent = state.prevView === 'profile' ? 'Profil' : 'Orqaga';
        else backLbl.textContent = 'Mavzular';
      }
    }
  }

}



export function updateAppShell() {
  const tgLocked = Boolean(app.isTgGateBlocked?.() || app.isTgGatePending?.());
  const isQuizFocus = Boolean(state.user && !tgLocked && state.view === 'quiz');
  const isBrainFocus = Boolean(state.user && !tgLocked && state.view === 'brain-games' && state.brainArenaActive);
  const showShell = Boolean(state.user && !tgLocked && !isQuizFocus && !isBrainFocus);

  document.body.classList.toggle('sp-focus-mode', isQuizFocus);
  document.body.classList.toggle('sp-brain-focus', isBrainFocus);

  const quizFocusHdr = document.getElementById('quiz-focus-header');
  if (quizFocusHdr) {
    quizFocusHdr.classList.toggle('hidden', !isQuizFocus);
    quizFocusHdr.classList.toggle('flex', isQuizFocus);
  }
  const brainFocusHdr = document.getElementById('brain-focus-header');
  if (brainFocusHdr) {
    brainFocusHdr.classList.toggle('hidden', !isBrainFocus);
    brainFocusHdr.classList.toggle('flex', isBrainFocus);
  }

  app.updateActiveShell?.(showShell);
}

export function goBack() {
  if (app.isTgGateBlocked?.() || app.isTgGatePending?.()) return;
  app.stopTimer?.();
  if (state.view === 'quiz') {
    state.view = state.activeSubjectId ? 'topics' : 'subjects';
  } else if (state.view === 'admin') {
    state.view = (state.prevView && state.prevView !== 'admin') ? state.prevView : 'profile';
  } else {
    state.view = 'subjects';
  }
  renderAll();
}

function navigateAppView(targetView) {
  if (!state.user || !targetView) return;
  if (app.isTgGateBlocked?.() || app.isTgGatePending?.()) return;
  if (targetView === 'admin' && !isAdmin()) return;
  app.stopTimer();

  if (state.view && state.view !== targetView) state.prevView = state.view;
  state.view = targetView;
  if (targetView === 'brain-games') {
    trackEvent('brain_hub_open', { source: 'app_shell' });
  } else if (targetView === 'leaderboard') {
    trackEvent('leaderboard_view', { source: 'app_shell' });
  } else if (targetView === 'profile') {
    trackEvent('profile_view', { source: 'app_shell' });
  }
  renderAll();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function openBrainGame(gameId) {
  if (!gameId) {
    navigateAppView('brain-games');
    return;
  }
  state.view = 'brain-games';
  state.pendingBrainGameId = gameId;
  trackEvent('brain_games_view', { source: 'direct_game', game_id: gameId });
  renderAll();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}


function syncUrlHash() {
  if (!state.user) return;
  let targetHash = '#subjects';
  if (state.view === 'topics' && state.activeSubjectId) {
    targetHash = '#topics/' + encodeURIComponent(state.activeSubjectId);
  } else if (state.view === 'leaderboard') {
    targetHash = '#leaderboard';
  } else if (state.view === 'brain-games') {
    targetHash = '#brain-games';
  } else if (state.view === 'profile') {
    targetHash = '#profile';
  } else if (state.view === 'admin' && isAdmin()) {
    targetHash = '#admin';
  } else if (state.view === 'quiz') {
    targetHash = state.activeSubjectId ? ('#topics/' + encodeURIComponent(state.activeSubjectId)) : '#subjects';
  }
  if (window.location.hash !== targetHash) {
    try {
      window.history.replaceState(null, '', targetHash);
    } catch (e) {
      window.location.hash = targetHash;
    }
  }
}

function parseHashToState() {
  const h = (window.location.hash || '').replace(/^#/, '');
  if (h === 'leaderboard') {
    state.view = 'leaderboard';
  } else if (h === 'brain-games') {
    state.view = 'brain-games';
  } else if (h.startsWith('brain-games/')) {
    const gid = decodeURIComponent(h.slice(12));
    state.view = 'brain-games';
    if (gid) state.pendingBrainGameId = gid;
  } else if (h === 'profile') {
    state.view = 'profile';
  } else if (h === 'admin') {
    state.view = 'admin';
  } else if (h.startsWith('topics/')) {
    const sid = decodeURIComponent(h.slice(7));
    if (sid) {
      state.activeSubjectId = sid;
      state.view = 'topics';
    } else {
      state.view = 'subjects';
    }
  } else if (h === 'subjects' || h === '') {
    state.view = 'subjects';
  }
}

function renderAll() {
  syncUrlHash();
  updateNavbar();
  updateAppShell();
  ['view-subjects', 'view-topics', 'view-leaderboard', 'view-quiz', 'view-admin', 'view-brain-games', 'view-profile'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.classList.add('hidden');
  });

  const closeAuthBtn = document.getElementById('btn-close-auth');
  if (!state.user) {
    if (state.authResolved) {
      document.getElementById('loading-banner').classList.add('hidden');
      closeAuthBtn.classList.add('hidden');
    }
    return;
  }
  closeAuthBtn.classList.remove('hidden');

  if (app.isTgGateBlocked?.() || app.isTgGatePending?.()) {
    app.syncTgGateModal?.();
    return;
  }

  if (state.loading) return;
  if (state.view === 'subjects') {
    document.getElementById('view-subjects').classList.remove('hidden');
    app.renderSubjects();
  } else if (state.view === 'topics') {
    document.getElementById('view-topics').classList.remove('hidden');
    app.renderTopics();
  } else if (state.view === 'leaderboard') {
    document.getElementById('view-leaderboard').classList.remove('hidden');
    if (!sp2.rankings && !state.leaderboardLoading) app.loadLeaderboardV2(false);
    else app.renderLeaderboardV2();
  } else if (state.view === 'quiz') {
    document.getElementById('view-quiz').classList.remove('hidden');
    app.renderQuiz();
  } else if (state.view === 'admin') {
    if (!isAdmin()) { state.view = 'subjects'; renderAll(); return; }
    ensureAdminLoaded().then(() => {
      const admEl = document.getElementById('view-admin');
      if (admEl && state.view === 'admin') {
        admEl.classList.remove('hidden');
        app.renderAdminPage?.();
      }
    });
  } else if (state.view === 'brain-games') {
    document.getElementById('view-brain-games').classList.remove('hidden');
    if (window.SPBrain) {
      if (state.pendingBrainGameId) {
        const gid = state.pendingBrainGameId;
        state.pendingBrainGameId = null;
        window.SPBrain.openGame?.(gid);
      } else {
        window.SPBrain.openView();
      }
    }
  } else if (state.view === 'profile') {
    document.getElementById('view-profile').classList.remove('hidden');
    app.renderProfileView();
  }
}


function syncFullscreenIcon() {
  const icon = document.getElementById('icon-toggle-fullscreen');
  if (!icon) return;
  const tgApp = window.Telegram?.WebApp;
  const isFs = Boolean(document.fullscreenElement || document.webkitFullscreenElement || tgApp?.isFullscreen);
  icon.textContent = isFs ? 'fullscreen_exit' : 'fullscreen';
}

function toggleFullscreen() {
  const tgApp = window.Telegram?.WebApp;
  if (tgApp?.initData && typeof tgApp.requestFullscreen === 'function') {
    try {
      if (tgApp.isFullscreen && typeof tgApp.exitFullscreen === 'function') tgApp.exitFullscreen();
      else tgApp.requestFullscreen();
      setTimeout(syncFullscreenIcon, 150);
      return;
    } catch (e) {}
  }
  const docEl = document.documentElement;
  if (!document.fullscreenElement && !document.webkitFullscreenElement) {
    const req = docEl.requestFullscreen || docEl.webkitRequestFullscreen;
    if (req) req.call(docEl).catch?.(() => {});
  } else {
    const exit = document.exitFullscreen || document.webkitExitFullscreen;
    if (exit) exit.call(document).catch?.(() => {});
  }
}

export function initRouter() {
  Object.assign(app, {
    updateNavbar, updateAppShell, navigateAppView, openBrainGame, toggleFullscreen, renderAll, goBack, ensureAdminLoaded
  });

  // Expand Telegram Mini App viewport automatically
  try {
    const tgApp = window.Telegram?.WebApp;
    if (tgApp?.initData) {
      tgApp.expand?.();
    }
  } catch (e) {}

  document.addEventListener('fullscreenchange', syncFullscreenIcon);
  document.addEventListener('webkitfullscreenchange', syncFullscreenIcon);

  // Delegated navigation works identically for dynamically mounted Desktop OR Mobile shells
  document.addEventListener('click', (e) => {
    if (e.target.closest('#btn-back') || e.target.closest('#btn-quiz-focus-back')) {
      goBack();
      return;
    }
    const navBtn = e.target.closest('[data-nav-view]');
    if (navBtn) {
      navigateAppView(navBtn.dataset.navView);
      return;
    }
    if (e.target.closest('#btn-open-hof')) {
      app.renderWeeklyCupHof?.();
      document.getElementById('hof-modal')?.classList.remove('hidden');
      return;
    }
    if (e.target.closest('#btn-cup-rules')) {
      document.getElementById('cup-rules-modal')?.classList.remove('hidden');
      return;
    }
    if (e.target.closest('#btn-brain-random')) {
      window.SPBrain?.openRandom?.();
      return;
    }
    if (e.target.closest('#btn-toggle-fullscreen')) {
      toggleFullscreen();
      return;
    }
    if (e.target.closest('#btn-open-admin')) {
      if (isAdmin()) navigateAppView('admin');
      return;
    }
  });


  app.loadUniversityConfig();
  applyTheme(lsGet('studyprep_theme') || 'dark');

  // Restore target view from URL hash BEFORE hydrateFromLocalCache calls renderAll()
  parseHashToState();

  app.hydrateFromLocalCache();
  app.updateDailyBarUI();

  window.addEventListener('hashchange', () => {
    if (!state.user) return;
    parseHashToState();
    renderAll();
  });

  app.loadCatalogMeta();
  app.subscribeAnnouncements();

  const authModal = document.getElementById('auth-modal');
  onAuthStateChanged(auth, async (fbUser) => {
    state.authResolved = true;
    if (fbUser) {
      state.user = {
        uid: fbUser.uid,
        name: fbUser.displayName || fbUser.email,
        email: fbUser.email,
        emailVerified: Boolean(fbUser.emailVerified),
        photoURL: fbUser.photoURL || null
      };
      lsSet('studyprep_user_cache', JSON.stringify(state.user));
      document.documentElement.classList.add('sp-boot-signed-in');
      authModal?.classList.add('hidden');
      renderAll();
      if (typeof window.__spResolveBootSplash === 'function') window.__spResolveBootSplash(true);
      await app.loadUserData(state.user);
      await app.syncProfileV2();
    } else {
      state.user = null;
      try { localStorage.removeItem('studyprep_user_cache'); } catch (e) {}
      document.documentElement.classList.remove('sp-boot-signed-in');
      state.progressByTopic = {};
      state.view = 'subjects';
      renderAll();
      authModal?.classList.remove('hidden');
      if (typeof window.__spResolveBootSplash === 'function') window.__spResolveBootSplash(false);
    }
  });
}
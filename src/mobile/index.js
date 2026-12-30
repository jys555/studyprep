import { state, sp2, isAdmin, app } from '../shared/state.js';
import { toggleTheme } from '../shared/utils.js';
import { MOBILE_HEADER_HTML, MOBILE_QUIZ_HEADER_HTML, MOBILE_BRAIN_HEADER_HTML, MOBILE_BOTTOM_HTML } from './template.js';
import { mountMobileOnboarding, unmountMobileOnboarding, syncMobileAuthCloseBtn } from './onboarding.js';
import { mountMobileHome, unmountMobileHome } from './home.js';
import { mountMobileTopics, unmountMobileTopics } from './topics.js';
import { mountMobileQuiz, unmountMobileQuiz } from './quiz.js';
import { mountMobileLeaderboard, unmountMobileLeaderboard } from './leaderboard.js';
import { mountMobileBrainHub, unmountMobileBrainHub } from './brain-games.js';
import { mountMobileProfile, unmountMobileProfile } from './profile.js';

let mounted = false;

export function updateMobileShell(showShell) {
  const mobHeader = document.getElementById('sp-mobile-header');
  if (mobHeader) {
    mobHeader.classList.toggle('hidden', !showShell);
  }

  const showLbAct = showShell && state.view === 'leaderboard' && sp2.lbMode !== 'brain';
  const mobLbActions = document.getElementById('mob-lb-actions');
  if (mobLbActions) {
    mobLbActions.classList.toggle('hidden', !showLbAct);
    mobLbActions.classList.toggle('flex', showLbAct);
  }

  const showBrainScore = showShell && state.view === 'brain-games';
  const mobBrainScore = document.getElementById('mob-brain-score');
  if (mobBrainScore) {
    mobBrainScore.classList.toggle('hidden', !showBrainScore);
    mobBrainScore.classList.toggle('inline-flex', showBrainScore);
  }

  const showMobAdminAct = showShell && state.view === 'admin' && isAdmin();
  const mobAdminActions = document.getElementById('mob-admin-actions');
  if (mobAdminActions) {
    mobAdminActions.classList.toggle('hidden', !showMobAdminAct);
    mobAdminActions.classList.toggle('flex', showMobAdminAct);
  }

  const showProfAdmin = showShell && state.view === 'profile' && isAdmin();
  const adminBtn = document.getElementById('btn-open-admin');
  if (adminBtn) {
    adminBtn.classList.toggle('hidden', !showProfAdmin);
    adminBtn.classList.toggle('inline-flex', showProfAdmin);
  }

  const showHomeCoffee = showShell && (state.view === 'subjects' || state.view === 'topics');
  const coffeeBtn = document.getElementById('btn-open-coffee-mobile');
  if (coffeeBtn) {
    coffeeBtn.classList.toggle('hidden', !showHomeCoffee);
    coffeeBtn.classList.toggle('flex', showHomeCoffee);
  }

  const showProfileTheme = showShell && state.view === 'profile';
  const themeBtn = document.getElementById('btn-theme');
  if (themeBtn) {
    themeBtn.classList.toggle('hidden', !showProfileTheme);
    themeBtn.classList.toggle('flex', showProfileTheme);
  }

  const bottomNav = document.getElementById('sp-bottom-nav');
  if (bottomNav) {
    bottomNav.classList.toggle('hidden', !showShell);
    bottomNav.classList.toggle('grid', showShell);
  }

  const activeTab = (state.view === 'topics') ? 'subjects' : state.view;
  document.querySelectorAll('#sp-bottom-nav [data-nav-view]').forEach((el) => {
    if (el.classList.contains('sp-bottom-tab')) {
      el.classList.toggle('active', el.dataset.navView === activeTab);
    }
  });

  syncMobileAuthCloseBtn();
  app.syncInstallUI?.();
}

export function mountMobileShell() {
  if (mounted) return;
  mounted = true;

  const slot = document.getElementById('sp-shell-mount');
  if (slot) slot.innerHTML = MOBILE_HEADER_HTML + MOBILE_QUIZ_HEADER_HTML + MOBILE_BRAIN_HEADER_HTML + MOBILE_BOTTOM_HTML;

  document.getElementById('btn-theme')?.addEventListener('click', toggleTheme);
  document.getElementById('btn-quiz-theme')?.addEventListener('click', toggleTheme);
  document.getElementById('btn-finish-quiz')?.addEventListener('click', () => app.finishActiveQuiz?.());

  document.getElementById('btn-home')?.addEventListener('click', () => {
    if (!state.user) return;
    app.stopTimer?.();
    state.view = 'subjects';
    app.renderAll?.();
  });
  document.getElementById('btn-open-coffee-mobile')?.addEventListener('click', () => app.openCoffeeModal?.('home_mobile'));
  document.getElementById('btn-open-announcements')?.addEventListener('click', () => app.openAnnouncementsModal?.());

  mountMobileOnboarding();
  mountMobileHome();
  mountMobileTopics();
  mountMobileQuiz();
  mountMobileLeaderboard();
  mountMobileBrainHub();
  mountMobileProfile();

  app.updateActiveShell = updateMobileShell;
  app.updateNavbar?.();
  app.updateAnnBadge?.();
  app.updateAppShell?.();
}

export function unmountMobileShell() {
  if (!mounted) return;
  mounted = false;
  unmountMobileProfile();
  unmountMobileBrainHub();
  unmountMobileLeaderboard();
  unmountMobileQuiz();
  unmountMobileTopics();
  unmountMobileHome();
  unmountMobileOnboarding();
  const slot = document.getElementById('sp-shell-mount');
  if (slot) slot.innerHTML = '';
}
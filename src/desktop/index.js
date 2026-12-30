import { state, sp2, isAdmin, app } from '../shared/state.js';
import { getInitials, toggleTheme } from '../shared/utils.js';
import { DESKTOP_SIDEBAR_HTML, DESKTOP_HEADER_HTML, DESKTOP_QUIZ_HEADER_HTML, DESKTOP_BRAIN_HEADER_HTML } from './template.js';
import { DESKTOP_HOME_HTML, DESKTOP_TOPICS_HTML, DESKTOP_QUIZ_HTML, DESKTOP_LEADERBOARD_HTML, DESKTOP_BRAIN_HUB_HTML, DESKTOP_BRAIN_STAGE_HTML, DESKTOP_PROFILE_HTML } from './views.js';
import { initHubKineticHeader, destroyHubKineticHeader } from './kinetic-header.js';

let mounted = false;

export function updateDesktopShell(showShell) {
  const sidebar = document.getElementById('sp-sidebar');
  const deskHeader = document.getElementById('sp-desktop-header');
  const deskSearchWrap = document.getElementById('desk-search-wrap');

  if (showShell) {
    document.body.classList.add('sp-has-sidebar');
    if (sidebar) { sidebar.classList.remove('hidden'); sidebar.classList.add('flex'); }
    if (deskHeader) { deskHeader.classList.remove('hidden'); deskHeader.classList.add('flex'); }
  } else {
    document.body.classList.remove('sp-has-sidebar');
    if (sidebar) { sidebar.classList.add('hidden'); sidebar.classList.remove('flex'); }
    if (deskHeader) { deskHeader.classList.add('hidden'); deskHeader.classList.remove('flex'); }
  }

  if (deskSearchWrap) {
    deskSearchWrap.classList.toggle('hidden', state.view !== 'subjects');
    deskSearchWrap.classList.toggle('flex', state.view === 'subjects');
  }

  const deskLbActions = document.getElementById('desk-lb-actions');
  if (deskLbActions) {
    const showLbAct = state.view === 'leaderboard' && sp2.lbMode !== 'brain';
    deskLbActions.classList.toggle('hidden', !showLbAct);
    deskLbActions.classList.toggle('flex', showLbAct);
  }

  const deskBrainActions = document.getElementById('desk-brain-actions');
  if (deskBrainActions) {
    const showBrainAct = state.view === 'brain-games';
    deskBrainActions.classList.toggle('hidden', !showBrainAct);
    deskBrainActions.classList.toggle('flex', showBrainAct);
  }

  const deskAdminActions = document.getElementById('desk-admin-actions');
  if (deskAdminActions) {
    const showAdmAct = state.view === 'admin';
    deskAdminActions.classList.toggle('hidden', !showAdmAct);
    deskAdminActions.classList.toggle('flex', showAdmAct);
  }

  const deskAdminBadge = document.getElementById('desk-admin-badge');
  if (deskAdminBadge) {
    deskAdminBadge.classList.toggle('hidden', state.view !== 'admin');
  }

  const deskTitle = document.getElementById('hub-greeting');
  const deskTitleText = document.getElementById('hub-greeting-text');
  const deskCrumb = document.getElementById('desk-topics-crumb');
  const deskCrumbTitle = document.getElementById('desk-crumb-title');
  const isTopicsView = state.view === 'topics';

  if (deskTitle) {
    deskTitle.classList.toggle('hidden', isTopicsView);
    deskTitle.classList.toggle('inline-flex', !isTopicsView);
  }
  if (deskCrumb) {
    deskCrumb.classList.toggle('hidden', !isTopicsView);
    deskCrumb.classList.toggle('flex', isTopicsView);
  }
  if (isTopicsView && deskCrumbTitle) {
    deskCrumbTitle.textContent = app.getActiveSubject?.()?.title || 'Mavzular';
  }

  if (deskTitleText && state.user && !isTopicsView) {
    const firstName = String(state.user.name || 'Talaba').trim().split(/\s+/)[0] || 'Talaba';
    if (state.view === 'subjects') {
      if (deskTitleText.dataset.kineticView !== 'subjects') {
        deskTitleText.dataset.kineticView = 'subjects';
        if (typeof window.__spRenderHubGreeting === 'function') window.__spRenderHubGreeting(true);
        else deskTitleText.textContent = `Salom, ${firstName}`;
      }
    } else {
      deskTitleText.dataset.kineticView = state.view;
      deskTitleText.classList.remove('is-settled', 'is-leaving');
      if (state.view === 'brain-games') deskTitleText.textContent = 'Brain Games';
      else if (state.view === 'leaderboard') deskTitleText.textContent = 'Reyting';
      else if (state.view === 'profile') deskTitleText.textContent = 'Natijalarim va Profil';
      else if (state.view === 'admin') deskTitleText.textContent = 'Platforma Boshqaruvi';
    }
  }

  const activeTab = (state.view === 'topics') ? 'subjects' : state.view;
  document.querySelectorAll('#sp-sidebar [data-nav-view]').forEach((el) => {
    if (el.classList.contains('sp-nav-item')) {
      el.classList.toggle('active', el.dataset.navView === activeTab);
    }
  });

  const sbAdmin = document.getElementById('sb-nav-admin');
  if (sbAdmin) {
    sbAdmin.classList.toggle('hidden', !isAdmin());
    sbAdmin.classList.toggle('flex', isAdmin());
  }

  const u = state.user || window.__spBootUser;
  if (u) {
    const sbName = document.getElementById('sb-user-name');
    const sbGroup = document.getElementById('sb-user-group');
    const sbRank = document.getElementById('sb-user-rank');
    const sbImg = document.getElementById('sb-avatar-img');
    const sbInit = document.getElementById('sb-avatar-init');
    const initials = getInitials(u.name, u.email);

    if (sbName) sbName.textContent = u.name || 'Talaba';
    if (sbGroup) sbGroup.textContent = u.group || sp2.profile?.group_code || 'Cyber University';
    if (sbRank) {
      const R = window.SPRewards || null;
      const cr = (R && sp2.profile) ? R.getCyberRank(sp2.profile.trophy_power || 0) : null;
      sbRank.textContent = cr ? cr.label : 'Cyber Talaba';
    }
    if (sbImg && sbInit) {
      if (u.photoURL) {
        sbImg.src = u.photoURL;
        sbImg.classList.remove('hidden');
        sbInit.classList.add('hidden');
      } else {
        sbImg.classList.add('hidden');
        sbInit.classList.remove('hidden');
        sbInit.textContent = initials;
      }
    }
  }
  app.syncInstallUI?.();
}

export function mountDesktopShell() {
  if (mounted) return;
  mounted = true;

  const slot = document.getElementById('sp-shell-mount');
  if (slot) slot.innerHTML = DESKTOP_SIDEBAR_HTML + DESKTOP_HEADER_HTML + DESKTOP_QUIZ_HEADER_HTML + DESKTOP_BRAIN_HEADER_HTML;

  const subjView = document.getElementById('view-subjects');
  if (subjView) subjView.innerHTML = DESKTOP_HOME_HTML;
  const topicsView = document.getElementById('view-topics');
  if (topicsView) topicsView.innerHTML = DESKTOP_TOPICS_HTML;
  const quizView = document.getElementById('view-quiz');
  if (quizView) quizView.innerHTML = DESKTOP_QUIZ_HTML;
  const lbView = document.getElementById('view-leaderboard');
  if (lbView) lbView.innerHTML = DESKTOP_LEADERBOARD_HTML;
  const brainHub = document.getElementById('brain-hub');
  if (brainHub) brainHub.innerHTML = DESKTOP_BRAIN_HUB_HTML;
  const brainStage = document.getElementById('brain-stage');
  if (brainStage) brainStage.innerHTML = DESKTOP_BRAIN_STAGE_HTML;
  const profView = document.getElementById('view-profile');
  if (profView) profView.innerHTML = DESKTOP_PROFILE_HTML;

  document.getElementById('sb-install-btn')?.addEventListener('click', () => app.openInstallFlow?.('sidebar'));
  document.getElementById('sb-theme-btn')?.addEventListener('click', toggleTheme);
  document.getElementById('btn-quiz-theme')?.addEventListener('click', toggleTheme);
  document.getElementById('btn-glossary')?.addEventListener('click', () => app.openGlossaryModal?.());
  document.getElementById('btn-finish-quiz')?.addEventListener('click', () => app.finishActiveQuiz?.());
  document.getElementById('sb-btn-announcements')?.addEventListener('click', () => app.openAnnouncementsModal?.());
  document.getElementById('btn-open-coffee-sidebar')?.addEventListener('click', () => app.openCoffeeModal?.('sidebar'));

  const searchInp = document.getElementById('hub-search-input');
  const searchClear = document.getElementById('hub-search-clear');
  if (searchInp) {
    searchInp.value = state.hubSearchQuery || '';
    searchInp.addEventListener('input', () => {
      state.hubSearchQuery = searchInp.value || '';
      if (searchClear) {
        searchClear.classList.toggle('hidden', !state.hubSearchQuery.trim());
        searchClear.classList.toggle('flex', Boolean(state.hubSearchQuery.trim()));
      }
      app.renderSubjects?.();
    });
  }
  if (searchClear && searchInp) {
    searchClear.addEventListener('click', () => {
      searchInp.value = '';
      state.hubSearchQuery = '';
      searchClear.classList.add('hidden');
      searchClear.classList.remove('flex');
      app.renderSubjects?.();
      searchInp.focus();
    });
  }

  initHubKineticHeader();
  app.updateActiveShell = updateDesktopShell;
  app.updateAnnBadge?.();
  app.updateAppShell?.();
  app.syncInstallUI?.();
  if (state.view === 'subjects' && state.subjects.length) app.renderSubjects?.();
  if (state.view === 'topics' && state.activeSubjectId) app.renderTopics?.();
  if (state.view === 'quiz' && state.activeTopicId) app.renderQuiz?.();
  if (state.view === 'leaderboard') app.renderLeaderboardV2?.();
  if (state.view === 'brain-games') window.SPBrain?.openView?.();
  if (state.view === 'profile') app.renderProfileView?.();
}

export function unmountDesktopShell() {
  if (!mounted) return;
  mounted = false;
  destroyHubKineticHeader();
  document.body.classList.remove('sp-has-sidebar');
  const slot = document.getElementById('sp-shell-mount');
  if (slot) slot.innerHTML = '';
  const subjView = document.getElementById('view-subjects');
  if (subjView) subjView.innerHTML = '';
  const topicsView = document.getElementById('view-topics');
  if (topicsView) topicsView.innerHTML = '';
  const quizView = document.getElementById('view-quiz');
  if (quizView) quizView.innerHTML = '';
  const lbView = document.getElementById('view-leaderboard');
  if (lbView) lbView.innerHTML = '';
  const brainHub = document.getElementById('brain-hub');
  if (brainHub) brainHub.innerHTML = '';
  const brainStage = document.getElementById('brain-stage');
  if (brainStage) brainStage.innerHTML = '';
  const profView = document.getElementById('view-profile');
  if (profView) profView.innerHTML = '';
}
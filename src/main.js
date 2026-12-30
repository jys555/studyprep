// StudyPrep Clean 4-Pillar Entry Point
// src/shared/ (core) | src/desktop/ (>=1024px) | src/mobile/ (<1024px) | src/admin/ (lazy isAdmin)
import './desktop/views.js';
import './shared/modals.js';
import { initApi } from './shared/api.js';
import { initSubjects } from './shared/subjects.js';
import { initTopics } from './shared/topics.js';
import { initQuiz } from './shared/quiz.js';
import { initLeaderboard } from './shared/leaderboard.js';
import { initProfile } from './shared/profile.js';
import { initAnnouncements } from './shared/announcements.js';
import { initBrainGames } from './shared/brain-games.js';
import { initPwaInstall } from './shared/pwa-install.js';
import { initRouter } from './shared/router.js';

initApi();
initSubjects();
initTopics();
initQuiz();
initLeaderboard();
initProfile();
initAnnouncements();
initBrainGames();
initPwaInstall();

const mqDesktop = window.matchMedia('(min-width: 1024px)');
let activeShellMod = null;
let activeMode = null;

async function syncDeviceShell(isDesktop) {
  const nextMode = isDesktop ? 'desktop' : 'mobile';
  if (activeMode === nextMode) return;
  if (activeShellMod) {
    if (activeMode === 'desktop') activeShellMod.unmountDesktopShell?.();
    else activeShellMod.unmountMobileShell?.();
  }
  activeMode = nextMode;
  if (isDesktop) {
    activeShellMod = await import('./desktop/index.js');
    activeShellMod.mountDesktopShell();
  } else {
    activeShellMod = await import('./mobile/index.js');
    activeShellMod.mountMobileShell();
  }
}

syncDeviceShell(mqDesktop.matches).then(() => {
  initRouter();
});

mqDesktop.addEventListener('change', (e) => {
  syncDeviceShell(e.matches);
});
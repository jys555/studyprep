// StudyPrep Mobile Home Screen (<1024px) — Built Cleanly From Scratch
import { state, sp2, app } from '../shared/state.js';
import { escapeHtml, formatSubjectCode, lsSet } from '../shared/utils.js';
import { renderBillboard, destroyBillboard } from '../shared/billboard.js';

const MOBILE_HOME_SHELL_HTML = `
  <div id="mob-home-root" class="flex flex-col gap-4">
    <!-- Live Platform Billboard Carousel -->
    <article id="mob-continue-card" class="rounded-[20px] overflow-hidden shadow-md shadow-violet-600/20"></article>

    <!-- Glanceable Metrics -->
    <section aria-label="Qisqa ko‘rsatkichlar" class="glass-card rounded-[16px] p-2.5 grid grid-cols-3 gap-2">
      <div class="glass-sub rounded-[12px] p-2 flex flex-col items-center text-center gap-0.5">
        <span id="mob-stat-subjects" class="text-[16px] leading-[22px] font-bold text-[#131B2E] dark:text-white tabular-nums">0 ta</span>
        <span class="text-[12px] leading-[18px] font-medium text-[#4A4455] dark:text-slate-400">Faol fan</span>
      </div>
      <div class="glass-sub rounded-[12px] p-2 flex flex-col items-center text-center gap-0.5">
        <span id="mob-stat-mastery" class="text-[16px] leading-[22px] font-bold text-[#630ED4] dark:text-violet-300 tabular-nums">0%</span>
        <span class="text-[12px] leading-[18px] font-medium text-[#4A4455] dark:text-slate-400">O‘zlashtirish</span>
      </div>
      <div class="glass-sub rounded-[12px] p-2 flex flex-col items-center text-center gap-0.5">
        <span id="mob-stat-streak" class="text-[16px] leading-[22px] font-bold text-[#131B2E] dark:text-white tabular-nums">0 kun</span>
        <span class="text-[12px] leading-[18px] font-medium text-[#4A4455] dark:text-slate-400">Streak</span>
      </div>
    </section>

    <!-- Section Header + Segmented Scope Tabs -->
    <div class="flex items-center justify-between gap-2">
      <h2 class="text-[18px] leading-[24px] font-bold tracking-[-0.15px] text-[#131B2E] dark:text-white">Fanlar</h2>
      <div role="tablist" aria-label="Fanlar ko‘rinishi" class="glass-sub inline-flex p-1 rounded-[12px] gap-1 shrink-0">
        <button type="button" role="tab" data-mob-scope="mine" aria-selected="true" class="mob-scope-btn px-3 py-1 rounded-[8px] text-[12px] leading-[14px] font-bold whitespace-nowrap transition cursor-pointer bg-[#630ED4] text-white shadow-sm">Fanlarim</button>
        <button type="button" role="tab" data-mob-scope="all" aria-selected="false" class="mob-scope-btn px-3 py-1 rounded-[8px] text-[12px] leading-[14px] font-bold whitespace-nowrap transition cursor-pointer text-[#4A4455] dark:text-slate-300">Barchasi</button>
      </div>
    </div>

    <!-- Subjects List -->
    <section id="mob-subjects-grid" aria-label="Fanlar ro‘yxati" class="grid grid-cols-1 gap-4"></section>
  </div>
`;

let mounted = false;
let origUpdateDailyBar = null;

function syncScopeTabs() {
  const activeScope = sp2.subjScope || 'mine';
  document.querySelectorAll('#mob-home-root .mob-scope-btn').forEach((btn) => {
    const isActive = (btn.dataset.mobScope || 'mine') === activeScope;
    btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
    btn.className = isActive
      ? 'mob-scope-btn px-3 py-1 rounded-[8px] text-[12px] leading-[14px] font-bold whitespace-nowrap transition cursor-pointer bg-[#630ED4] text-white shadow-sm'
      : 'mob-scope-btn px-3 py-1 rounded-[8px] text-[12px] leading-[14px] font-bold whitespace-nowrap transition cursor-pointer text-[#4A4455] dark:text-slate-300';
  });
}

function updateMobileStreakStat() {
  const streakEl = document.getElementById('mob-stat-streak');
  if (!streakEl) return;
  const days = typeof app.getEffectiveStreakDays === 'function' ? app.getEffectiveStreakDays() : 0;
  streakEl.textContent = `${days} kun`;
}

function renderMobileContinueHero() {
  const box = document.getElementById('mob-continue-card');
  if (!box) return;
  renderBillboard(box, { variant: 'mobile' });
}

export function renderMobileHome() {
  if (!mounted) return;
  const grid = document.getElementById('mob-subjects-grid');
  if (!grid) return;

  syncScopeTabs();
  renderMobileContinueHero();
  updateMobileStreakStat();

  const allSubjects = state.subjects || [];
  if (!allSubjects.length) {
    grid.innerHTML = `
      <div class="glass-card rounded-[20px] p-6 text-center">
        <p class="text-[15px] font-bold text-[#131B2E] dark:text-white">Hozircha fanlar qo‘shilmagan.</p>
        <p class="text-[12px] text-[#4A4455] dark:text-slate-400 mt-1">Tez orada fanlar va testlar qo‘shiladi.</p>
      </div>`;
    const subjStat = document.getElementById('mob-stat-subjects');
    const mastStat = document.getElementById('mob-stat-mastery');
    if (subjStat) subjStat.textContent = '0 ta';
    if (mastStat) mastStat.textContent = '0%';
    return;
  }

  const myFac = sp2.profile?.faculty_code || null;
  const activeSem = Number(sp2.subjSemester || 1);
  const visibleSubjects = (sp2.subjScope === 'mine' && myFac)
    ? allSubjects.filter((s) => {
        const semOk = Number(s.semester || 1) === activeSem;
        const facOk = !Array.isArray(s.faculties) || !s.faculties.length || s.faculties.includes('ALL') || s.faculties.includes(myFac);
        return semOk && facOk;
      })
    : allSubjects;

  let totalQ = 0;
  let totalBest = 0;

  grid.innerHTML = visibleSubjects.map((subj) => {
    const subjMetas = (state.topicMetas || []).filter((t) => t.subjectId === subj.id);
    let subjQ = 0;
    let subjAns = 0;
    let subjBest = 0;

    subjMetas.forEach((t) => {
      const qc = Number(t.questionCount || 0);
      subjQ += qc;
      const prog = (state.progressByTopic || {})[t.id] || { answers: {}, bestScore: 0 };
      const entries = Object.values(prog.answers || {});
      subjAns += entries.length;
      const correct = entries.filter((x) => x.isCorrect).length;
      subjBest += Math.max(correct, Number(prog.bestScore || 0));
    });

    totalQ += subjQ;
    totalBest += subjBest;
    const pct = subjQ ? Math.min(100, Math.round((subjAns / subjQ) * 100)) : 0;
    const bestPct = subjQ ? Math.min(100, Math.round((subjBest / subjQ) * 100)) : 0;

    return `
      <article class="glass-card rounded-[20px] p-4 flex flex-col gap-3">
        <header class="flex flex-col gap-1">
          <div class="flex items-center justify-between gap-2">
            <span class="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#E9DEF4] dark:bg-violet-500/20 text-[#630ED4] dark:text-violet-300 border border-[#CCC3D8] dark:border-violet-400/30 text-[12px] leading-[14px] font-bold">${escapeHtml(formatSubjectCode(subj))}</span>
            <span class="text-[12px] leading-[18px] font-medium text-[#4A4455] dark:text-slate-400 tabular-nums">${subjMetas.length} mavzu · ${subjQ} savol</span>
          </div>
          <h3 class="text-[18px] leading-[24px] font-bold tracking-[-0.15px] text-[#131B2E] dark:text-white">${escapeHtml(subj.title)}</h3>
        </header>

        <div class="flex flex-col gap-1.5">
          <div class="flex items-center justify-between text-[12px] leading-[14px] font-bold">
            <span class="text-[#4A4455] dark:text-slate-300 tabular-nums">Yechilgan: ${subjAns} / ${subjQ}</span>
            <span class="text-[#047857] dark:text-emerald-400 tabular-nums">To‘g‘ri: ${subjBest} (${bestPct}%)</span>
          </div>
          <div class="w-full h-2 bg-[#E2E7FF] dark:bg-slate-800 rounded-full overflow-hidden">
            <div class="h-full bg-[#630ED4] dark:bg-violet-500 rounded-full transition-all duration-300" style="width: ${pct}%"></div>
          </div>
        </div>

        <button type="button" data-mob-open-subject="${escapeHtml(subj.id)}" class="w-full py-2.5 rounded-[12px] bg-[#630ED4] hover:bg-[#7C3AED] text-white text-[14px] leading-[18px] font-bold shadow-sm active:scale-[0.99] transition cursor-pointer">
          Mavzularni ochish
        </button>
      </article>
    `;
  }).join('');

  const subjStat = document.getElementById('mob-stat-subjects');
  const mastStat = document.getElementById('mob-stat-mastery');
  if (subjStat) subjStat.textContent = `${visibleSubjects.length} ta`;
  if (mastStat) mastStat.textContent = totalQ ? `${Math.round((totalBest / totalQ) * 100)}%` : '0%';
}

export function mountMobileHome() {
  if (mounted) return;
  const mountEl = document.getElementById('view-subjects');
  if (!mountEl) return;

  mounted = true;
  mountEl.innerHTML = MOBILE_HOME_SHELL_HTML;
  app.renderMobileHome = renderMobileHome;

  // Keep mobile streak synced whenever profile/daily bar refreshes
  if (typeof app.updateDailyBarUI === 'function' && !origUpdateDailyBar) {
    origUpdateDailyBar = app.updateDailyBarUI;
    app.updateDailyBarUI = (...args) => {
      const res = origUpdateDailyBar(...args);
      updateMobileStreakStat();
      return res;
    };
  }

  const root = document.getElementById('mob-home-root');
  root?.addEventListener('click', (e) => {
    const scopeBtn = e.target.closest('[data-mob-scope]');
    if (scopeBtn) {
      sp2.subjScope = scopeBtn.dataset.mobScope || 'mine';
      lsSet('studyprep_subj_scope', sp2.subjScope);
      renderMobileHome();
      return;
    }

    const subjBtn = e.target.closest('[data-mob-open-subject]');
    if (subjBtn) {
      const sid = subjBtn.dataset.mobOpenSubject;
      if (sid) app.openSubject?.(sid);
    }
  });

  renderMobileHome();
}

export function unmountMobileHome() {
  if (!mounted) return;
  mounted = false;
  destroyBillboard(document.getElementById('mob-continue-card'));
  if (origUpdateDailyBar) {
    app.updateDailyBarUI = origUpdateDailyBar;
    origUpdateDailyBar = null;
  }
  app.renderMobileHome = null;
  const mountEl = document.getElementById('view-subjects');
  if (mountEl) mountEl.innerHTML = '';
}
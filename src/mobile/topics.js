// Mobile-only Topics Screen (<1024px) — clean isolated build with StudyPrep copy & brand styles
// Mounts directly into #view-topics ONLY when viewport < 1024px (zero hidden desktop layers)
import { SEC_PER_QUESTION } from '../shared/firebase.js';
import { state, app } from '../shared/state.js';
import { escapeHtml, formatSubjectCode } from '../shared/utils.js';

let mounted = false;

const MOBILE_TOPICS_SHELL_HTML = `
  <div id="mob-topics-root" class="flex flex-col gap-4">
    <!-- Subject Hero Banner -->
    <section id="mob-subj-hero" class="glass-card rounded-[20px] p-4 flex flex-col gap-3"></section>

    <!-- Status Filter Chips -->
    <div id="mob-topics-filter-bar" class="flex flex-wrap items-center gap-1.5">
      <button type="button" data-mob-topic-filter="all" class="mob-topic-filter-chip px-3 py-1.5 rounded-[12px] bg-[#630ED4] text-white text-[12px] leading-[14px] font-bold shadow-sm transition cursor-pointer">Barchasi (0)</button>
      <button type="button" data-mob-topic-filter="in_progress" class="mob-topic-filter-chip glass-sub px-3 py-1.5 rounded-[12px] text-[#4A4455] dark:text-slate-300 text-[12px] leading-[14px] font-bold transition cursor-pointer">Jarayonda (0)</button>
      <button type="button" data-mob-topic-filter="not_started" class="mob-topic-filter-chip glass-sub px-3 py-1.5 rounded-[12px] text-[#4A4455] dark:text-slate-300 text-[12px] leading-[14px] font-bold transition cursor-pointer">Boshlanmagan (0)</button>
      <button type="button" data-mob-topic-filter="completed" class="mob-topic-filter-chip glass-sub px-3 py-1.5 rounded-[12px] text-[#4A4455] dark:text-slate-300 text-[12px] leading-[14px] font-bold transition cursor-pointer">Yakunlangan (0)</button>
    </div>

    <!-- Topics List -->
    <section id="mob-topics-grid" aria-label="Mavzular ro‘yxati" class="grid grid-cols-1 gap-4"></section>
  </div>
`;

export function renderMobileTopics() {
  if (!mounted) return;
  const heroEl = document.getElementById('mob-subj-hero');
  const gridEl = document.getElementById('mob-topics-grid');
  if (!heroEl || !gridEl) return;

  const subj = app.getActiveSubject?.();
  if (!subj) return;

  const subjMetas = state.topicMetas.filter((t) => t.subjectId === subj.id);
  const activeFilter = state.topicFilter || 'all';

  const enriched = subjMetas.map((t, idx) => {
    const qc = t.questionCount || 0;
    const mins = Math.round((qc * SEC_PER_QUESTION) / 60);
    const prog = state.progressByTopic[t.id] || { answers: {}, bestScore: 0 };
    const entries = Object.values(prog.answers || {});
    const answered = entries.length;
    const curCorrect = entries.filter((x) => x.isCorrect).length;
    const bestScore = Math.max(curCorrect, prog.bestScore || 0);
    const bestPct = qc ? Math.round((bestScore / qc) * 100) : 0;
    const isInProgress = answered > 0 && !prog.finished;
    const isFinished = Boolean(prog.finished) || (!isInProgress && bestScore > 0);
    const status = isInProgress ? 'in_progress' : (isFinished ? 'completed' : 'not_started');
    const barPct = isInProgress ? (qc ? Math.round((answered / qc) * 100) : 0) : (isFinished ? bestPct : 0);
    const shortNum = String(t.badge || '').split('·')[0].trim() || `${idx + 1}-mavzu`;
    return { t, qc, mins, answered, bestScore, bestPct, isInProgress, isFinished, status, barPct, shortNum };
  });

  const totalSubjQ = enriched.reduce((a, x) => a + x.qc, 0);
  const totalSubjAns = enriched.reduce((a, x) => a + x.answered, 0);
  const subjPct = totalSubjQ ? Math.round((totalSubjAns / totalSubjQ) * 100) : 0;

  // 1. Render Subject Hero Banner (StudyPrep brand copy & violet styling)
  heroEl.innerHTML = `
    <div class="flex items-center justify-between gap-2">
      <span class="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#E9DEF4] dark:bg-violet-500/20 text-[#630ED4] dark:text-violet-300 border border-[#CCC3D8] dark:border-violet-400/30 text-[12px] leading-[14px] font-bold tracking-[0.2px] shrink-0">${escapeHtml(formatSubjectCode(subj))}</span>
      <span class="text-[12px] leading-[18px] font-medium text-[#4A4455] dark:text-slate-400 tabular-nums truncate">${enriched.length} mavzu · ${totalSubjQ} savol · ${subjPct}% bajarildi</span>
    </div>
    <h1 class="text-[20px] leading-[26px] tracking-[-0.25px] font-extrabold text-[#131B2E] dark:text-white">${escapeHtml(subj.title)}</h1>
    <div class="w-full h-2 bg-[#E2E7FF] dark:bg-slate-800 rounded-full overflow-hidden">
      <div class="h-full bg-[#630ED4] dark:bg-violet-500 rounded-full transition-all duration-300" style="width: ${subjPct}%"></div>
    </div>
    ${totalSubjQ > 0 ? `
      <div class="grid ${subjMetas.length >= 2 ? 'grid-cols-2' : 'grid-cols-1'} gap-2">
        <button id="mob-btn-start-sprint" type="button" class="w-full py-2.5 px-3 rounded-[12px] bg-emerald-600 hover:bg-emerald-500 active:scale-[0.99] text-white text-[12px] leading-[16px] font-bold inline-flex items-center justify-center gap-1.5 shadow-sm transition cursor-pointer">
          <span class="material-symbols-outlined text-[17px]" aria-hidden="true">bolt</span>
          <span>Sprint (${Math.min(25, totalSubjQ)} · ${Math.min(25, totalSubjQ) * 2}m)</span>
        </button>
        ${subjMetas.length >= 2 ? `
          <button id="mob-btn-open-mix" type="button" class="w-full py-2.5 px-3 rounded-[12px] bg-[#630ED4] hover:bg-[#7C3AED] active:scale-[0.99] text-white text-[12px] leading-[16px] font-bold inline-flex items-center justify-center gap-1.5 shadow-sm transition cursor-pointer">
            <span class="material-symbols-outlined text-[17px]" aria-hidden="true">shuffle</span>
            <span>Aralash test</span>
          </button>
        ` : ''}
      </div>
    ` : ''}
  `;

  // 2. Sync Status Filter Chips (exact StudyPrep labels)
  const counts = {
    all: enriched.length,
    in_progress: enriched.filter((x) => x.status === 'in_progress').length,
    not_started: enriched.filter((x) => x.status === 'not_started').length,
    completed: enriched.filter((x) => x.status === 'completed').length
  };
  const filterLabels = {
    all: 'Barchasi',
    in_progress: 'Jarayonda',
    not_started: 'Boshlanmagan',
    completed: 'Yakunlangan'
  };

  document.querySelectorAll('#mob-topics-filter-bar .mob-topic-filter-chip').forEach((chip) => {
    const key = chip.dataset.mobTopicFilter || 'all';
    const isAct = key === activeFilter;
    chip.textContent = `${filterLabels[key] || key} (${counts[key] ?? 0})`;
    chip.className = isAct
      ? 'mob-topic-filter-chip px-3 py-1.5 rounded-[12px] bg-[#630ED4] text-white text-[12px] leading-[14px] font-bold shadow-sm transition cursor-pointer'
      : 'mob-topic-filter-chip glass-sub px-3 py-1.5 rounded-[12px] text-[#4A4455] dark:text-slate-300 text-[12px] leading-[14px] font-bold transition cursor-pointer';
  });

  // 3. Render Topics List
  if (subjMetas.length === 0) {
    gridEl.innerHTML = `<div class="glass-card rounded-[20px] p-6 text-center text-[13px] font-medium text-[#4A4455] dark:text-slate-400">Bu fanga hali mavzular qo‘shilmagan.</div>`;
    return;
  }

  const filtered = activeFilter === 'all' ? enriched : enriched.filter((x) => x.status === activeFilter);
  if (filtered.length === 0) {
    gridEl.innerHTML = `
      <div class="glass-card rounded-[20px] p-6 text-center space-y-2.5">
        <p class="text-[14px] font-bold text-[#131B2E] dark:text-slate-200">Bu holatda mavzular topilmadi.</p>
        <button type="button" data-mob-reset-topic-filter="all" class="px-4 py-2 rounded-[12px] text-[12px] font-bold bg-[#630ED4] hover:bg-[#7C3AED] text-white transition cursor-pointer">Barcha mavzularni ko‘rsatish</button>
      </div>`;
    return;
  }

  gridEl.innerHTML = filtered.map(({ t, qc, mins, answered, bestScore, bestPct, isInProgress, isFinished, barPct, shortNum }) => {
    let badgeHtml = '';
    let leftMeta = '';
    let rightMeta = '';
    let barColor = 'bg-[#630ED4] dark:bg-violet-500';
    let btnClass = 'w-full py-2.5 rounded-[12px] bg-[#630ED4] hover:bg-[#7C3AED] active:scale-[0.99] text-white text-[14px] leading-[18px] font-bold shadow-sm transition cursor-pointer';
    let btnLabel = 'Testni boshlash';

    if (isInProgress) {
      badgeHtml = `<span class="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#E9DEF4] dark:bg-violet-500/20 text-[#630ED4] dark:text-violet-300 border border-[#CCC3D8] dark:border-violet-400/30 text-[12px] leading-[14px] font-bold tracking-[0.2px]">Jarayonda · ${escapeHtml(shortNum)}</span>`;
      leftMeta = `<span class="text-[#4A4455] dark:text-slate-400 tabular-nums">${answered} / ${qc} savol</span>`;
      rightMeta = bestScore > 0
        ? `<span class="text-[#047857] dark:text-emerald-400 tabular-nums">Eng yaxshi: ${bestPct}%</span>`
        : `<span class="text-[#630ED4] dark:text-violet-300 tabular-nums">${barPct}%</span>`;
      btnLabel = 'Davom ettirish';
    } else if (isFinished) {
      badgeHtml = `<span class="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#047857] text-white text-[12px] leading-[14px] font-bold tracking-[0.2px]">Yakunlangan</span>`;
      leftMeta = `<span class="text-[#4A4455] dark:text-slate-400">Eng yaxshi natija</span>`;
      rightMeta = `<span class="text-[#047857] dark:text-emerald-400 tabular-nums">${bestScore} / ${qc} (${bestPct}%)</span>`;
      barColor = 'bg-[#047857] dark:bg-emerald-500';
      btnClass = 'glass-sub w-full py-2.5 rounded-[12px] text-[#131B2E] dark:text-slate-100 hover:bg-slate-200/60 dark:hover:bg-white/10 active:scale-[0.99] text-[14px] leading-[18px] font-bold transition cursor-pointer';
      btnLabel = 'Qayta topshirish';
    } else {
      badgeHtml = `<span class="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#E9DEF4]/75 dark:bg-slate-800 text-[#4A4455] dark:text-slate-300 border border-[#CCC3D8]/70 dark:border-slate-700 text-[12px] leading-[14px] font-bold tracking-[0.2px]">${escapeHtml(shortNum)}</span>`;
      leftMeta = `<span class="text-[#4A4455] dark:text-slate-400">Hali boshlanmagan</span>`;
      rightMeta = `<span class="text-[#4A4455] dark:text-slate-400 tabular-nums">0 / ${qc}</span>`;
    }

    return `
      <article class="glass-card rounded-[20px] p-4 flex flex-col gap-3">
        <header class="flex flex-col gap-1">
          <div class="flex items-center justify-between gap-2">
            ${badgeHtml}
            <span class="text-[12px] leading-[18px] font-medium text-[#4A4455] dark:text-slate-400 tabular-nums">${qc} savol · ${mins} daq</span>
          </div>
          <h2 class="text-[17px] leading-[23px] tracking-[-0.15px] font-bold text-[#131B2E] dark:text-white">${escapeHtml(t.title)}</h2>
        </header>

        <div class="flex flex-col gap-1.5">
          <div class="flex items-center justify-between text-[12px] leading-[14px] font-bold">
            ${leftMeta}
            ${rightMeta}
          </div>
          <div class="w-full h-2 bg-[#E2E7FF] dark:bg-slate-800 rounded-full overflow-hidden">
            <div class="h-full ${barColor} rounded-full transition-all duration-300" style="width: ${barPct}%"></div>
          </div>
        </div>

        <button type="button" data-mob-open-quiz="${escapeHtml(t.id)}" class="${btnClass}">${btnLabel}</button>
      </article>
    `;
  }).join('');
}

export function mountMobileTopics() {
  if (mounted) return;
  const slot = document.getElementById('view-topics');
  if (!slot) return;
  mounted = true;

  slot.innerHTML = MOBILE_TOPICS_SHELL_HTML;

  document.getElementById('mob-subj-hero')?.addEventListener('click', (e) => {
    const spBtn = e.target.closest('#mob-btn-start-sprint');
    if (spBtn) {
      app.startSubjectSprint?.(spBtn);
      return;
    }
    if (e.target.closest('#mob-btn-open-mix')) {
      app.openMixModal?.();
    }
  });

  document.getElementById('mob-topics-filter-bar')?.addEventListener('click', (e) => {
    const chip = e.target.closest('[data-mob-topic-filter]');
    if (!chip) return;
    state.topicFilter = chip.dataset.mobTopicFilter || 'all';
    app.renderTopics?.();
  });

  document.getElementById('mob-topics-grid')?.addEventListener('click', (e) => {
    const resetBtn = e.target.closest('[data-mob-reset-topic-filter]');
    if (resetBtn) {
      state.topicFilter = 'all';
      app.renderTopics?.();
      return;
    }
    const openBtn = e.target.closest('[data-mob-open-quiz]');
    if (openBtn) {
      app.openQuizStartModal?.(openBtn.dataset.mobOpenQuiz);
    }
  });

  app.renderMobileTopics = renderMobileTopics;
  renderMobileTopics();
}

export function unmountMobileTopics() {
  if (!mounted) return;
  mounted = false;
  delete app.renderMobileTopics;
  const slot = document.getElementById('view-topics');
  if (slot) slot.innerHTML = '';
}
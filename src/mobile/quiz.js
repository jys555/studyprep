// Mobile-only Quiz Focus Screen (<1024px) — clean isolated build matching Stitch prototype
// Mounts directly into #view-quiz ONLY when viewport < 1024px (zero hidden desktop layers)
import { state, sp2, app } from '../shared/state.js';
import { escapeHtml, formatQuizText } from '../shared/utils.js';

let mounted = false;

const MOBILE_QUIZ_SHELL_HTML = `
  <div id="mob-quiz-root" class="flex flex-col gap-4 pb-20">
    <!-- Compact Progress & Navigator Bar -->
    <section id="mob-quiz-nav-card" class="glass-card rounded-[20px] p-3 flex flex-col gap-2.5">
      <div class="flex items-center justify-between gap-2">
        <span id="mob-quiz-progress-label" class="text-[12px] leading-[16px] font-bold text-[#131B2E] dark:text-white tabular-nums">0 / 0 savol · 0%</span>
        <div id="mob-quiz-tools" class="flex items-center gap-1.5 shrink-0">
          <button id="mob-btn-glossary" type="button" aria-label="Tezkor konspekt" title="Tezkor konspekt" class="glass-icon-btn w-8 h-8 rounded-[10px] text-[#131B2E] dark:text-slate-100 flex items-center justify-center transition cursor-pointer">
            <span class="material-symbols-outlined text-[18px]" aria-hidden="true">menu_book</span>
          </button>
          <button id="mob-btn-shuffle" type="button" aria-label="Savollarni aralashtirish" title="Savollarni aralashtirish" class="glass-icon-btn w-8 h-8 rounded-[10px] text-[#B45309] dark:text-amber-400 flex items-center justify-center transition cursor-pointer">
            <span class="material-symbols-outlined text-[18px]" aria-hidden="true">shuffle</span>
          </button>
        </div>
      </div>

      <div class="w-full h-2 bg-[#E2E7FF] dark:bg-slate-800 rounded-full overflow-hidden">
        <div id="mob-quiz-progress-bar" class="h-full bg-[#630ED4] dark:bg-violet-500 rounded-full transition-all duration-300" style="width: 0%"></div>
      </div>

      <!-- Smooth Horizontal Scrollable Question Number Strip -->
      <div id="mob-quiz-map" class="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1 px-0.5 font-mono-num text-[12px] leading-[14px] font-bold tabular-nums"></div>
    </section>

    <!-- Single Active Question Card -->
    <div id="mob-quiz-question-slot"></div>

    <!-- Fixed Bottom Prev/Next Action Bar -->
    <footer id="mob-quiz-footer" class="fixed bottom-0 inset-x-0 z-30 glass-nav border-t border-[#CCC3D8]/60 dark:border-white/10 px-4 pt-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] flex items-center justify-between gap-2">
      <button id="mob-quiz-prev" type="button" data-mob-qstep="-1" class="glass-sub flex-1 py-2.5 rounded-[12px] text-[#131B2E] dark:text-slate-100 text-[13px] leading-[18px] font-bold inline-flex items-center justify-center gap-1 disabled:opacity-40 transition cursor-pointer">
        <span class="material-symbols-outlined text-[16px]" aria-hidden="true">arrow_back</span>
        <span>Oldingi</span>
      </button>
      <button id="mob-quiz-next" type="button" data-mob-qstep="1" class="flex-1 py-2.5 rounded-[12px] bg-[#630ED4] hover:bg-[#7C3AED] text-white text-[13px] leading-[18px] font-bold inline-flex items-center justify-center gap-1 shadow-sm disabled:opacity-40 transition cursor-pointer">
        <span>Keyingi savol</span>
        <span class="material-symbols-outlined text-[16px]" aria-hidden="true">arrow_forward</span>
      </button>
    </footer>
  </div>
`;

export function renderMobileQuiz() {
  if (!mounted) return;
  const slot = document.getElementById('mob-quiz-question-slot');
  const mapEl = document.getElementById('mob-quiz-map');
  const progLabel = document.getElementById('mob-quiz-progress-label');
  const progBar = document.getElementById('mob-quiz-progress-bar');
  const toolsEl = document.getElementById('mob-quiz-tools');
  const prevBtn = document.getElementById('mob-quiz-prev');
  const nextBtn = document.getElementById('mob-quiz-next');
  if (!slot || !mapEl) return;

  const meta = app.getActiveTopicMeta?.();
  if (!meta) return;
  const data = state.topicDataCache[meta.id] || { questions: [] };
  const qs = data.questions || [];
  const isSp = Boolean(sp2.sprintSession && sp2.sprintSession.topicId === meta.id);
  const prog = isSp ? { answers: sp2.sprintSession.answers } : app.getTopicProgress(meta.id);
  const ansMap = prog.answers || {};

  if (toolsEl) toolsEl.classList.toggle('hidden', isSp);

  const totalQ = isSp ? sp2.sprintSession.ids.length : qs.length;
  const answeredCount = Object.keys(ansMap).length;
  const pct = totalQ ? Math.round((answeredCount / totalQ) * 100) : 0;
  if (progLabel) progLabel.textContent = `${answeredCount} / ${totalQ} savol · ${pct}%`;
  if (progBar) progBar.style.width = `${pct}%`;

  const qMap = new Map(qs.map((q) => [String(q.id), q]));
  const sourceOrder = isSp ? sp2.sprintSession.ids : state.order;
  const visibleIds = sourceOrder.filter((id) => {
    const q = qMap.get(String(id));
    if (!q) return false;
    if (isSp || state.activeCats.has('all') || state.activeCats.size === 0) return true;
    if (state.activeCats.has('wrong')) {
      const st = ansMap[id];
      return st && !st.isCorrect;
    }
    return state.activeCats.has(q.cat);
  });

  state.quizVisibleIds = visibleIds;
  if (typeof state.quizFocusIdx !== 'number' || state.quizFocusIdx < 0 || state.quizFocusIdx >= visibleIds.length) {
    state.quizFocusIdx = 0;
  }

  if (visibleIds.length === 0) {
    mapEl.innerHTML = '';
    slot.innerHTML = `
      <div class="glass-card rounded-[20px] p-6 text-center">
        <p class="text-[15px] font-bold text-[#131B2E] dark:text-slate-200">Hozircha savollar topilmadi!</p>
      </div>`;
    if (prevBtn) prevBtn.disabled = true;
    if (nextBtn) nextBtn.disabled = true;
    return;
  }

  const idx = state.quizFocusIdx;
  mapEl.innerHTML = visibleIds.map((qid, i) => {
    const st = ansMap[String(qid)];
    const isFocus = i === idx;
    let cls = 'glass-sub text-[#4A4455] dark:text-slate-300';
    if (isFocus) {
      cls = 'bg-[#630ED4] text-white ring-2 ring-[#7C3AED] shadow-sm';
    } else if (st) {
      cls = st.isCorrect ? 'bg-[#047857] text-white' : 'bg-[#BA1A1A] text-white';
    }
    return `<button type="button" data-mob-qjump="${i}" class="shrink-0 w-9 h-7 rounded-[8px] flex items-center justify-center transition cursor-pointer ${cls}">${i + 1}</button>`;
  }).join('');

  const activePill = mapEl.querySelector(`[data-mob-qjump="${idx}"]`);
  if (activePill) activePill.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });

  const id = visibleIds[idx];
  const q = qMap.get(String(id));
  const st = ansMap[String(id)];
  const isAnswered = Boolean(st);
  const letters = ['A', 'B', 'C', 'D'];
  const optPerm = (state.optionOrders[meta.id] && state.optionOrders[meta.id][String(q.id)]) || q.opts.map((_, i) => i);
  const correctDispIdx = optPerm.indexOf(q.ans);

  const optsHtml = optPerm.map((origIdx, dispIdx) => {
    const optText = formatQuizText(q.opts[origIdx]);
    let btnCls = 'glass-sub text-[#131B2E] dark:text-slate-100';
    let badgeCls = 'bg-[#E2E7FF] dark:bg-slate-700/80 text-[#131B2E] dark:text-slate-200';
    let textCls = 'text-[14px] leading-[21px] font-normal';
    let trailIcon = '';

    if (isAnswered) {
      if (origIdx === q.ans) {
        btnCls = 'border-2 border-[#047857] bg-emerald-500/10 text-emerald-950 dark:text-emerald-200 shadow-sm';
        badgeCls = 'bg-[#047857] text-white';
        textCls = 'text-[14px] leading-[20px] font-bold';
        trailIcon = '<span class="material-symbols-outlined text-[20px] text-[#047857] dark:text-emerald-400 shrink-0" aria-hidden="true">check_circle</span>';
      } else if (origIdx === st.selected) {
        btnCls = 'border-2 border-[#BA1A1A] bg-rose-500/10 text-rose-950 dark:text-rose-200 shadow-sm';
        badgeCls = 'bg-[#BA1A1A] text-white';
        textCls = 'text-[14px] leading-[20px] font-bold';
        trailIcon = '<span class="material-symbols-outlined text-[20px] text-[#BA1A1A] dark:text-rose-400 shrink-0" aria-hidden="true">cancel</span>';
      } else {
        btnCls = 'border border-[#CCC3D8]/50 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 text-slate-400 dark:text-slate-500 opacity-75';
        badgeCls = 'bg-slate-200/70 dark:bg-slate-800 text-slate-400 dark:text-slate-500';
      }
    }

    return `
      <button type="button" data-mob-qid="${escapeHtml(q.id)}" data-mob-oidx="${origIdx}" ${isAnswered ? 'disabled' : ''}
        class="mob-opt-btn w-full text-left px-3 py-3 rounded-[12px] flex items-center justify-between gap-2.5 transition cursor-pointer ${btnCls}">
        <span class="flex items-start gap-2.5 min-w-0 flex-1">
          <span class="w-7 h-7 rounded-[8px] text-[12px] leading-[16px] font-bold flex items-center justify-center shrink-0 mt-0.5 ${badgeCls}">${letters[dispIdx]}</span>
          <span class="${textCls} break-words">${optText}</span>
        </span>
        ${trailIcon}
      </button>`;
  }).join('');

  const expHtml = isAnswered ? `
    <div class="p-3 rounded-[12px] border fade-in flex flex-col gap-1 ${st.isCorrect ? 'border-[#047857] bg-[#F2F3FF] dark:bg-emerald-950/35' : 'border-[#B45309] bg-amber-50/75 dark:bg-amber-950/35'}">
      <div class="flex items-center gap-1.5 text-[12px] leading-[16px] font-bold ${st.isCorrect ? 'text-[#047857] dark:text-emerald-400' : 'text-[#B45309] dark:text-amber-300'}">
        <span class="material-symbols-outlined text-[16px]" aria-hidden="true">${st.isCorrect ? 'check_circle' : 'lightbulb'}</span>
        <span>${st.isCorrect ? 'To‘g‘ri javob!' : 'Izoh · To‘g‘ri javob: ' + letters[correctDispIdx >= 0 ? correctDispIdx : q.ans]}</span>
      </div>
      <p class="text-[12px] leading-[18px] font-medium text-[#131B2E] dark:text-slate-200">${formatQuizText(q.exp)}</p>
    </div>` : '';

  slot.innerHTML = `
    <article id="mob-q-card-${idx}" class="glass-card rounded-[20px] p-4 flex flex-col gap-3 fade-in">
      <div class="flex items-center justify-between gap-2">
        <span class="px-2.5 py-0.5 rounded-[10px] bg-[#E9DEF4] dark:bg-violet-500/20 text-[#630ED4] dark:text-violet-300 border border-[#CCC3D8] dark:border-violet-400/30 font-mono-num text-[12px] leading-[14px] font-bold tabular-nums">Savol #${idx + 1}</span>
        <span class="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#F2F3FF] dark:bg-slate-800 text-[#4A4455] dark:text-slate-300 text-[12px] leading-[14px] font-bold truncate max-w-[180px]">${escapeHtml(q.catLabel || 'Umumiy')}</span>
      </div>

      <h2 class="text-[17px] leading-[24px] tracking-[-0.15px] font-bold text-[#131B2E] dark:text-white">${formatQuizText(q.q)}</h2>

      <div class="flex flex-col gap-2">${optsHtml}</div>

      ${expHtml}
    </article>
  `;

  if (prevBtn) prevBtn.disabled = idx <= 0;
  if (nextBtn) nextBtn.disabled = idx >= visibleIds.length - 1;
}

export function mountMobileQuiz() {
  if (mounted) return;
  const slot = document.getElementById('view-quiz');
  if (!slot) return;
  mounted = true;

  slot.innerHTML = MOBILE_QUIZ_SHELL_HTML;

  const root = document.getElementById('mob-quiz-root');
  root?.addEventListener('click', async (e) => {
    if (e.target.closest('#mob-btn-glossary')) {
      app.openGlossaryModal?.();
      return;
    }
    if (e.target.closest('#mob-btn-shuffle')) {
      app.shuffleQuiz?.();
      return;
    }
    const jumpBtn = e.target.closest('[data-mob-qjump]');
    if (jumpBtn) {
      app.focusQuizQuestion?.(Number(jumpBtn.dataset.mobQjump), true);
      return;
    }
    const stepBtn = e.target.closest('[data-mob-qstep]');
    if (stepBtn && !stepBtn.disabled) {
      app.focusQuizQuestion?.((state.quizFocusIdx || 0) + Number(stepBtn.dataset.mobQstep), true);
      return;
    }
    const optBtn = e.target.closest('.mob-opt-btn');
    if (optBtn && !optBtn.disabled) {
      await app.answerQuizQuestion?.(optBtn.dataset.mobQid, Number(optBtn.dataset.mobOidx));
    }
  });

  app.renderMobileQuiz = renderMobileQuiz;
  if (state.view === 'quiz' && state.activeTopicId) renderMobileQuiz();
}

export function unmountMobileQuiz() {
  if (!mounted) return;
  mounted = false;
  delete app.renderMobileQuiz;
  const slot = document.getElementById('view-quiz');
  if (slot) slot.innerHTML = '';
}
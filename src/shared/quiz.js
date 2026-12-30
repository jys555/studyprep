import { SEC_PER_QUESTION, trackEvent } from './firebase.js';
import { state, sp2, app } from './state.js';
import { escapeHtml, formatQuizText, formatTime, shuffleArray } from './utils.js';

function stopTimer() {
  if (state.timerInterval) {
    clearInterval(state.timerInterval);
    state.timerInterval = null;
  }
  state.timerDeadlineAt = 0;
  // Joriy sahifani URL hash'da saqlash (refreshda shu sahifada qolishi uchun)
  if (state.user) {
    let targetHash = '#subjects';
    if (state.view === 'leaderboard') targetHash = '#leaderboard';
    else if (state.view === 'admin') targetHash = '#admin';
    else if (state.view === 'topics' && state.activeSubjectId) targetHash = '#topics/' + encodeURIComponent(state.activeSubjectId);
    if (state.view !== 'quiz' && window.location.hash !== targetHash) {
      try { history.replaceState(null, '', targetHash); } catch (_) {}
    }
  }
}


function updateTimerUI() {
  const timeStr = formatTime(state.timerSecondsLeft);
  const inDisp = document.getElementById('inline-timer-display');
  const inBox = document.getElementById('inline-timer-box');
  const inDot = document.getElementById('inline-timer-dot');

  if (inDisp) inDisp.textContent = timeStr;

  if (state.timerSecondsLeft <= 60) {
    if (inBox) inBox.className = 'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-mono-num text-sm font-bold bg-rose-50/90 dark:bg-rose-950/70 text-[#BA1A1A] dark:text-rose-300 border border-rose-300 dark:border-rose-800 tabular-nums shrink-0';
    if (inDot) inDot.className = 'w-2 h-2 rounded-full bg-rose-500 animate-ping';
  } else if (state.timerSecondsLeft <= 300) {
    if (inBox) inBox.className = 'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-mono-num text-sm font-bold bg-amber-50/90 dark:bg-amber-950/70 text-[#B45309] dark:text-amber-300 border border-amber-300 dark:border-amber-800 tabular-nums shrink-0';
    if (inDot) inDot.className = 'w-2 h-2 rounded-full bg-amber-500 animate-pulse';
  } else {
    if (inBox) inBox.className = 'glass-sub inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-mono-num text-sm font-bold text-slate-900 dark:text-white tabular-nums shrink-0';
    if (inDot) inDot.className = 'w-2 h-2 rounded-full bg-[#7C3AED] animate-pulse';
  }
}

function syncTimerFromDeadline() {
  if (!state.timerDeadlineAt) return;
  const left = Math.max(0, Math.ceil((state.timerDeadlineAt - Date.now()) / 1000));
  state.timerSecondsLeft = left;
  updateTimerUI();
  if (left <= 0) {
    stopTimer();
    const isSp = Boolean(sp2.sprintSession && sp2.sprintSession.topicId === state.activeTopicId);
    const data = state.topicDataCache[state.activeTopicId] || { questions: [] };
    const ansObj = isSp ? sp2.sprintSession.answers : (app.getTopicProgress(state.activeTopicId).answers || {});
    const totalQ = isSp ? sp2.sprintSession.ids.length : data.questions.length;
    const entries = Object.values(ansObj);
    const correct = entries.filter((x) => x.isCorrect).length;
    app.persistTopicProgress(state.activeTopicId, true);
    document.getElementById('timeup-summary').textContent =
      `Vaqt tugadi! ${totalQ} ta savoldan ${entries.length} tasi yechildi. To‘g‘ri javoblar: ${correct} ta.`;
    document.getElementById('timeup-modal').classList.remove('hidden');
  }
}

function startTimerFromDeadline(deadlineAt) {
  stopTimer();
  state.timerDeadlineAt = deadlineAt;
  syncTimerFromDeadline();
  if (state.timerSecondsLeft > 0) {
    state.timerInterval = setInterval(syncTimerFromDeadline, 1000);
  }
}

document.addEventListener('visibilitychange', () => {
  if (!document.hidden && state.view === 'quiz' && state.timerDeadlineAt) {
    syncTimerFromDeadline();
  }
});


function buildOptionOrders(topicId, questions, onlyUnanswered = false) {
  if (!state.optionOrders[topicId]) state.optionOrders[topicId] = {};
  const prog = app.getTopicProgress(topicId);
  (questions || []).forEach((q) => {
    const qid = String(q.id);
    if (onlyUnanswered && prog.answers && prog.answers[qid] && state.optionOrders[topicId][qid]) return;
    const indices = (q.opts || []).map((_, i) => i);
    state.optionOrders[topicId][qid] = shuffleArray(indices);
  });
}

function openQuizStartModal(topicId) {
  const meta = state.topicMetas.find((t) => t.id === topicId);
  if (!meta) return;
  state.pendingTopicId = topicId;
  const qc = meta.questionCount || 0;
  const mins = Math.round((qc * SEC_PER_QUESTION) / 60);
  const prog = app.getTopicProgress(topicId);
  const entries = Object.values(prog.answers || {});
  const answered = entries.length;
  const curCorrect = entries.filter((x) => x.isCorrect).length;
  const wrongCount = answered - curCorrect;
  const prevBest = prog.bestScore || 0;
  const best = Math.max(curCorrect, prevBest);
  const hasUnfinished = answered > 0 && !prog.finished;
  const hasBest = hasUnfinished ? (prevBest > curCorrect) : (Boolean(prog.finished) || best > 0);

  document.getElementById('qs-meta-line').textContent = `${qc} ta savol · ${mins} daqiqa`;

  const statsRow = document.getElementById('qs-stats-row');
  const progCard = document.getElementById('qs-progress-card');
  const bestCard = document.getElementById('qs-best-card');

  if (hasUnfinished) {
    progCard.classList.remove('hidden');
    document.getElementById('qs-progress-val').textContent = `${answered} / ${qc} yechildi`;
    const subEl = document.getElementById('qs-progress-sub');
    if (subEl) subEl.textContent = wrongCount > 0 ? `${curCorrect} to‘g‘ri · ${wrongCount} xato` : `${curCorrect} ta to‘g‘ri`;
  } else {
    progCard.classList.add('hidden');
  }

  if (hasBest) {
    bestCard.classList.remove('hidden');
    document.getElementById('qs-best-val').textContent = `${hasUnfinished ? prevBest : best} / ${qc}`;
  } else {
    bestCard.classList.add('hidden');
  }

  if (hasUnfinished || hasBest) {
    statsRow.classList.remove('hidden');
    statsRow.className = (hasUnfinished && hasBest) ? 'grid grid-cols-2 gap-2 mb-4 text-center' : 'grid grid-cols-1 gap-2 mb-4 text-center';
  } else {
    statsRow.classList.add('hidden');
  }

  const resumeBtn = document.getElementById('btn-qs-resume');
  const wrongBtn = document.getElementById('btn-qs-wrong');
  const freshBtn = document.getElementById('btn-qs-fresh');

  if (hasUnfinished) {
    resumeBtn.classList.remove('hidden');
    resumeBtn.textContent = `Davom ettirish (${qc - answered} ta qoldi)`;
    wrongBtn.classList.add('hidden');
    freshBtn.textContent = 'Noldan boshlash';
    freshBtn.className = 'w-full py-2.5 rounded-xl text-sm font-bold glass-sub text-slate-700 dark:text-slate-300 hover:bg-white/80 dark:hover:bg-slate-700/70 transition cursor-pointer';
  } else {
    resumeBtn.classList.add('hidden');
    freshBtn.textContent = (prog.finished || best > 0) ? 'Qayta ishlash' : 'Testni boshlash';
    freshBtn.className = 'w-full py-2.5 rounded-xl text-sm font-bold bg-violet-600 hover:bg-violet-700 text-white transition shadow-sm cursor-pointer';
    if (prog.finished && wrongCount > 0) {
      wrongBtn.classList.remove('hidden');
      wrongBtn.textContent = `Xatolarni mustahkamlash (${wrongCount} ta)`;
    } else {
      wrongBtn.classList.add('hidden');
    }
  }

  document.getElementById('quiz-start-modal').classList.remove('hidden');
  trackEvent('topic_open', { topic_id: topicId, subject_id: state.activeSubjectId || '' });
}

async function launchTopicQuiz(topicId, mode = 'fresh', btnEl = null) {
  sp2.sprintSession = null;
  if (btnEl) { btnEl.disabled = true; btnEl.dataset.origText = btnEl.textContent; btnEl.textContent = 'Yuklanmoqda...'; }
  try {
    state.activeTopicId = topicId;
    const data = await app.loadTopicData(topicId);
    const qs = data.questions || [];
    const prog = app.getTopicProgress(topicId);

    if (mode === 'fresh') {
      const prevBest = Math.max(
        prog.bestScore || 0,
        Object.values(prog.answers || {}).filter((x) => x.isCorrect).length
      );
      state.progressByTopic[topicId] = {
        answers: {},
        wrongIds: [],
        bestScore: prevBest,
        finished: false,
        deadlineAt: Date.now() + Math.max(1, qs.length) * SEC_PER_QUESTION * 1000,
        updatedAt: new Date().toISOString()
      };
      state.order = shuffleArray(qs.map((q) => q.id));
      buildOptionOrders(topicId, qs, false);
      app.persistTopicProgress(topicId);
    } else if (mode === 'wrong') {
      const prevBest = Math.max(
        prog.bestScore || 0,
        Object.values(prog.answers || {}).filter((x) => x.isCorrect).length
      );
      const wrongQs = qs.filter((q) => prog.answers[q.id] && !prog.answers[q.id].isCorrect);
      if (!wrongQs.length) {
        return launchTopicQuiz(topicId, 'fresh', btnEl);
      }
      wrongQs.forEach((q) => { delete prog.answers[q.id]; });
      prog.bestScore = prevBest;
      prog.wrongIds = [];
      prog.finished = false;
      prog.deadlineAt = Date.now() + wrongQs.length * SEC_PER_QUESTION * 1000;
      prog.updatedAt = new Date().toISOString();
      state.order = shuffleArray(wrongQs.map((q) => q.id));
      buildOptionOrders(topicId, wrongQs, false);
      app.persistTopicProgress(topicId);
    } else {
      prog.finished = false;
      state.order = qs.map((q) => q.id);
      buildOptionOrders(topicId, qs, true);
      const remainingCount = Math.max(1, qs.length - Object.keys(prog.answers || {}).length);
      if (!prog.deadlineAt || prog.deadlineAt <= Date.now()) {
        prog.deadlineAt = Date.now() + remainingCount * SEC_PER_QUESTION * 1000;
        app.persistTopicProgress(topicId);
      }
    }

    state.activeCats = new Set(['all']);
    document.getElementById('quiz-start-modal').classList.add('hidden');
    state.view = 'quiz';
    state.quizStartedAt = Date.now();
    state.quizMode = mode;
    trackEvent('quiz_start', { topic_id: topicId, mode });
    app.renderAll();
    startTimerFromDeadline(state.progressByTopic[topicId].deadlineAt);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } finally {
    if (btnEl) { btnEl.disabled = false; btnEl.textContent = btnEl.dataset.origText || 'Boshlash'; }
  }
}

function renderQuizStats() {
  const meta = app.getActiveTopicMeta();
  const data = state.topicDataCache[meta.id] || { questions: [] };
  const qs = data.questions || [];
  const isSp = Boolean(sp2.sprintSession && sp2.sprintSession.topicId === meta.id);
  const prog = app.getTopicProgress(meta.id);
  const ansMap = isSp ? sp2.sprintSession.answers : (prog.answers || {});
  const total = isSp ? sp2.sprintSession.ids.length : qs.length;
  const entries = Object.values(ansMap);
  const answered = entries.length;
  const correct = entries.filter((x) => x.isCorrect).length;
  const wrong = answered - correct;
  const pct = total ? Math.round((answered / total) * 100) : 0;

  const progBar = document.getElementById('progress-bar');
  if (progBar) progBar.style.width = pct + '%';
  const progPill = document.getElementById('qmap-progress-pill');
  if (progPill) progPill.textContent = `${answered} / ${total} (${pct}%)`;

  // Sprint focus mode: konspekt, shuffle va filtrlar yashiriladi
  document.getElementById('btn-glossary')?.classList.toggle('hidden', isSp);
  document.getElementById('btn-shuffle')?.classList.toggle('hidden', isSp);
  document.getElementById('quiz-filter-row')?.classList.toggle('hidden', isSp);

  if (total > 0 && answered >= total) stopTimer();
  if (isSp) return;

  const tabsEl = document.getElementById('filter-tabs');
  if (!tabsEl) return;
  const catCounts = {};
  qs.forEach((q) => { catCounts[q.cat] = (catCounts[q.cat] || 0) + 1; });

  const cats = meta.categories && meta.categories.length ? meta.categories : [{ id: 'all', label: 'Barchasi' }];
  const subCats = cats.filter((c) => c.id !== 'all');
  const isAllActive = state.activeCats.has('all') || state.activeCats.size === 0;
  const isWrongActive = state.activeCats.has('wrong');
  const selectedSubCat = subCats.find((c) => state.activeCats.has(c.id))?.id || 'all';

  const allCls = isAllActive
    ? 'bg-[#630ED4] text-white shadow-sm'
    : 'glass-sub text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white';
  const wrongCls = isWrongActive
    ? 'bg-[#BA1A1A] text-white shadow-sm'
    : 'glass-sub text-[#BA1A1A] dark:text-rose-400 hover:bg-rose-500/10';

  let filterHtml = `
    <button type="button" data-cat="all" class="cat-btn shrink-0 px-2.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${allCls}">Barchasi (${total})</button>
    <button type="button" data-cat="wrong" class="cat-btn shrink-0 px-2.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${wrongCls}">Xatolar (${wrong})</button>`;

  if (subCats.length > 0) {
    const opts = [
      `<option value="all" class="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"${selectedSubCat === 'all' ? ' selected' : ''}>Bo‘lim: Barchasi</option>`,
      ...subCats.map((c) => {
        const cnt = catCounts[c.id] || 0;
        return `<option value="${escapeHtml(c.id)}" class="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"${selectedSubCat === c.id ? ' selected' : ''}>${escapeHtml(c.label)} (${cnt})</option>`;
      })
    ].join('');
    const selBorder = selectedSubCat !== 'all' ? 'border-[#630ED4] dark:border-violet-400 text-[#630ED4] dark:text-violet-300' : 'text-slate-700 dark:text-slate-200';
    filterHtml += `<select id="quiz-cat-select" aria-label="Bo‘lim bo‘yicha filtrlash" class="glass-sub flex-1 min-w-[130px] max-w-full px-2.5 py-1.5 rounded-lg text-xs font-bold ${selBorder} focus:outline-none focus:ring-2 focus:ring-violet-500/50 transition cursor-pointer truncate">${opts}</select>`;
  }
  tabsEl.innerHTML = filterHtml;
}

function renderQuiz() {
  const meta = app.getActiveTopicMeta();
  const data = state.topicDataCache[meta.id] || { questions: [] };
  const qs = data.questions || [];
  const isSp = Boolean(sp2.sprintSession && sp2.sprintSession.topicId === meta.id);
  const prog = isSp ? { answers: sp2.sprintSession.answers } : app.getTopicProgress(meta.id);
  const qBadge = document.getElementById('quiz-badge');
  const qTitle = document.getElementById('quiz-title');
  if (qBadge) qBadge.textContent = isSp ? '⚡ Sprint' : (meta.badge || 'Test');
  if (qTitle) qTitle.textContent = meta.title;
  renderQuizStats();

  const container = document.getElementById('questions-list');
  if (!container) {
    app.renderMobileQuiz?.();
    return;
  }
  const emptyState = document.getElementById('empty-wrong');
  const qMap = new Map(qs.map((q) => [String(q.id), q]));

  const sourceOrder = isSp ? sp2.sprintSession.ids : state.order;
  const visibleIds = sourceOrder.filter((id) => {
    const q = qMap.get(String(id));
    if (!q) return false;
    if (isSp || state.activeCats.has('all') || state.activeCats.size === 0) return true;
    if (state.activeCats.has('wrong')) {
      const st = prog.answers[id];
      return st && !st.isCorrect;
    }
    return state.activeCats.has(q.cat);
  });

  state.quizVisibleIds = visibleIds;
  if (typeof state.quizFocusIdx !== 'number' || state.quizFocusIdx < 0 || state.quizFocusIdx >= visibleIds.length) {
    state.quizFocusIdx = 0;
  }
  if (visibleIds.length === 0) {
    container.innerHTML = '';
    emptyState.classList.remove('hidden');
    renderQuizNavMap([], prog.answers || {});
    return;
  }
  emptyState.classList.add('hidden');
  const letters = ['A', 'B', 'C', 'D'];
  const idx = state.quizFocusIdx;
  const id = visibleIds[idx];
  const q = qMap.get(String(id));
  const st = prog.answers[String(id)];
  const isAnswered = Boolean(st);

  const optPerm = (state.optionOrders[meta.id] && state.optionOrders[meta.id][String(q.id)]) || q.opts.map((_, i) => i);
  const correctDispIdx = optPerm.indexOf(q.ans);

  const optsHtml = optPerm.map((origIdx, dispIdx) => {
    const optText = formatQuizText(q.opts[origIdx]);
    let btnCls = 'glass-sub hover:border-violet-400/70 text-slate-800 dark:text-slate-100';
    let badgeCls = 'bg-slate-200/80 dark:bg-slate-700/80 text-slate-700 dark:text-slate-200';

    if (isAnswered) {
      if (origIdx === q.ans) {
        btnCls = 'border-emerald-500 bg-emerald-500/15 text-emerald-900 dark:text-emerald-200 font-semibold';
        badgeCls = 'bg-emerald-600 text-white';
      } else if (origIdx === st.selected) {
        btnCls = 'border-rose-500 bg-rose-500/15 text-rose-900 dark:text-rose-200';
        badgeCls = 'bg-rose-600 text-white';
      } else {
        btnCls = 'border-slate-200/60 dark:border-slate-800 bg-slate-100/40 dark:bg-slate-900/40 text-slate-400 dark:text-slate-500 opacity-75';
        badgeCls = 'bg-slate-200/70 dark:bg-slate-800 text-slate-400 dark:text-slate-500';
      }
    }

    let trailIcon = '';
    if (isAnswered) {
      if (origIdx === q.ans) trailIcon = '<span class="material-symbols-outlined text-[20px] text-[#047857] dark:text-emerald-400 shrink-0 mt-0.5">check_circle</span>';
      else if (origIdx === st.selected) trailIcon = '<span class="material-symbols-outlined text-[20px] text-[#BA1A1A] dark:text-rose-400 shrink-0 mt-0.5">cancel</span>';
    }
    return `
      <button type="button" data-qid="${escapeHtml(q.id)}" data-oidx="${origIdx}" ${isAnswered ? 'disabled' : ''}
        class="opt-btn w-full text-left px-3.5 py-3 rounded-xl border text-sm flex items-start gap-3 transition cursor-pointer ${btnCls}">
        <span class="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 ${badgeCls}">${letters[dispIdx]}</span>
        <span class="leading-relaxed flex-1 pt-1">${optText}</span>
        ${trailIcon}
      </button>`;
  }).join('');

  const expHtml = isAnswered ? `
    <div class="mt-5 p-4 rounded-2xl border fade-in ${st.isCorrect ? 'bg-emerald-500/10 border-emerald-500/35' : 'bg-amber-500/10 border-amber-500/35'}">
      <div class="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wide mb-1 ${st.isCorrect ? 'text-emerald-700 dark:text-emerald-300' : 'text-amber-700 dark:text-amber-300'}">
        <span class="material-symbols-outlined text-[16px]">${st.isCorrect ? 'check_circle' : 'lightbulb'}</span>
        <span>${st.isCorrect ? 'To‘g‘ri javob!' : 'Izoh · To‘g‘ri javob: ' + letters[correctDispIdx >= 0 ? correctDispIdx : q.ans]}</span>
      </div>
      <p class="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">${formatQuizText(q.exp)}</p>
    </div>` : '';

  const isFirst = idx <= 0;
  const isLast = idx >= visibleIds.length - 1;
  container.innerHTML = `
    <article id="q-card-${idx}" data-q-idx="${idx}" class="quiz-q-card glass-card rounded-2xl p-5 sm:p-6 fade-in flex flex-col justify-between lg:h-full lg:min-h-0">
      <div class="flex items-center justify-between gap-2 mb-3 shrink-0">
        <div class="flex items-center gap-2">
          <span class="px-2.5 py-1 rounded-lg bg-violet-500/15 text-violet-700 dark:text-violet-300 border border-violet-400/30 font-mono-num text-xs font-extrabold">Savol #${idx + 1}</span>
          <span class="text-xs font-semibold text-slate-500 dark:text-slate-400">${visibleIds.length} tadan</span>
        </div>
        <span class="px-2.5 py-0.5 rounded-full text-[11px] font-semibold glass-sub text-slate-600 dark:text-slate-300 truncate max-w-[200px]">${escapeHtml(q.catLabel || 'Umumiy')}</span>
      </div>
      <div class="flex-1 min-h-0 lg:overflow-y-auto sp-thin-scroll pr-1">
        <h3 class="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white leading-snug mb-4">${formatQuizText(q.q)}</h3>
        <div class="space-y-2.5">${optsHtml}</div>
        ${expHtml}
      </div>
      <div class="shrink-0 mt-4 pt-3.5 border-t border-slate-200/70 dark:border-white/10 flex items-center justify-between gap-3">
        <button type="button" data-qstep="-1" ${isFirst ? 'disabled' : ''} class="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold glass-sub text-slate-700 dark:text-slate-200 disabled:opacity-40 hover:border-violet-400/50 transition cursor-pointer">
          <span class="material-symbols-outlined text-[16px]">arrow_back</span>
          <span>Oldingi</span>
        </button>
        <button type="button" data-qstep="1" ${isLast ? 'disabled' : ''} class="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl text-xs sm:text-sm font-extrabold bg-[#630ED4] hover:bg-[#7C3AED] text-white disabled:opacity-40 transition cursor-pointer">
          <span>Keyingi savol</span>
          <span class="material-symbols-outlined text-[16px]">arrow_forward</span>
        </button>
      </div>
    </article>`;
  renderQuizNavMap(visibleIds, prog.answers || {});
}

function renderQuizNavMap(visibleIds, ansMap) {
  const desktopMap = document.getElementById('quiz-desktop-map');
  const mobileStrip = document.getElementById('quiz-mobile-strip');
  const mobileWrap = document.getElementById('quiz-mobile-strip-wrap');
  const total = visibleIds.length;
  if (!total) {
    if (mobileWrap) mobileWrap.classList.add('hidden');
    if (desktopMap) desktopMap.innerHTML = '';
    if (mobileStrip) mobileStrip.innerHTML = '';
    return;
  }
  if (mobileWrap) mobileWrap.classList.remove('hidden');

  const pillItems = visibleIds.map((id, idx) => {
    const st = ansMap[String(id)];
    const isFocus = idx === state.quizFocusIdx;
    let cls = 'glass-sub text-slate-600 dark:text-slate-300 hover:border-violet-400/60';
    if (isFocus) {
      cls = 'bg-[#630ED4] text-white ring-2 ring-violet-400 shadow-sm';
    } else if (st) {
      cls = st.isCorrect
        ? 'bg-[#047857] text-white'
        : 'bg-[#BA1A1A] text-white';
    }
    return { idx, cls };
  });

  if (desktopMap) {
    const colCls = total <= 25 ? 'grid-cols-5' : (total <= 48 ? 'grid-cols-8' : 'grid-cols-9');
    const btnH = total <= 25 ? 'h-9' : 'h-8';
    desktopMap.className = `grid ${colCls} gap-1.5 pt-2.5 p-1.5 border-t border-slate-200/70 dark:border-white/10 font-mono-num text-xs font-bold tabular-nums flex-1 min-h-0 overflow-y-auto sp-thin-scroll content-start`;
    desktopMap.innerHTML = pillItems.map((it) => `
      <button type="button" data-qjump="${it.idx}" class="${btnH} rounded-xl text-xs font-bold tabular-nums transition cursor-pointer ${it.cls}">${it.idx + 1}</button>
    `).join('');
  }
  if (mobileStrip) {
    mobileStrip.innerHTML = pillItems.map((it) => `
      <button type="button" data-qjump="${it.idx}" class="shrink-0 w-8 h-8 rounded-xl text-xs font-bold tabular-nums transition cursor-pointer ${it.cls}">${it.idx + 1}</button>
    `).join('');
    const activeChip = mobileStrip.querySelector(`[data-qjump="${state.quizFocusIdx}"]`);
    if (activeChip) activeChip.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  }
}

function focusQuizQuestion(idx, shouldScroll = true) {
  const list = state.quizVisibleIds || [];
  if (!list.length) return;
  const clamped = Math.max(0, Math.min(list.length - 1, Number(idx) || 0));
  state.quizFocusIdx = clamped;
  renderQuiz();
  if (shouldScroll) window.scrollTo({ top: 0, behavior: 'smooth' });
}


// Pre-start modal controls
document.getElementById('btn-close-qs').addEventListener('click', () => {
  document.getElementById('quiz-start-modal').classList.add('hidden');
});
document.getElementById('btn-qs-resume').addEventListener('click', (e) => launchTopicQuiz(state.pendingTopicId, 'resume', e.currentTarget));
document.getElementById('btn-qs-wrong').addEventListener('click', (e) => launchTopicQuiz(state.pendingTopicId, 'wrong', e.currentTarget));
document.getElementById('btn-qs-fresh').addEventListener('click', (e) => launchTopicQuiz(state.pendingTopicId, 'fresh', e.currentTarget));

async function answerQuizQuestion(qidRaw, oidx) {
  const qid = isNaN(Number(qidRaw)) ? qidRaw : Number(qidRaw);
  const data = state.topicDataCache[state.activeTopicId];
  if (!data) return;
  const q = (data.questions || []).find((item) => String(item.id) === String(qid));
  if (!q) return;
  const isSp = Boolean(sp2.sprintSession && sp2.sprintSession.topicId === state.activeTopicId);
  const prog = app.getTopicProgress(state.activeTopicId);
  if (isSp ? sp2.sprintSession.answers[qid] : prog.answers[qid]) return;
  const isCorrect = oidx === q.ans;
  if (isSp) {
    sp2.sprintSession.answers[qid] = { selected: oidx, isCorrect };
  } else {
    prog.answers[qid] = { selected: oidx, isCorrect };
  }
  state.lifetimeAnswered = (state.lifetimeAnswered || 0) + 1;
  if (isCorrect) state.lifetimeCorrect = (state.lifetimeCorrect || 0) + 1;
  state.answersSinceSync = (state.answersSinceSync || 0) + 1;
  const correctCount = Object.values(prog.answers).filter((x) => x.isCorrect).length;
  prog.bestScore = Math.max(prog.bestScore || 0, correctCount);
  prog.wrongIds = Object.entries(prog.answers).filter(([, v]) => !v.isCorrect).map(([k]) => isNaN(Number(k)) ? k : Number(k));
  prog.updatedAt = new Date().toISOString();
  renderQuiz();
  await app.persistTopicProgress(state.activeTopicId, false);
}

function shuffleQuiz() {
  for (let i = state.order.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [state.order[i], state.order[j]] = [state.order[j], state.order[i]];
  }
  const data = state.topicDataCache[state.activeTopicId] || { questions: [] };
  buildOptionOrders(state.activeTopicId, data.questions || [], true);
  renderQuiz();
}

let quizWorkspaceBound = false;
function bindQuizWorkspaceListeners() {
  if (quizWorkspaceBound) return;
  const viewQuizEl = document.getElementById('view-quiz');
  if (!viewQuizEl) return;
  quizWorkspaceBound = true;

  // Delegated Desktop Quiz Workspace Listeners (survive dynamic mount/unmount across desktop <-> mobile)
  viewQuizEl.addEventListener('change', (e) => {
    const sel = e.target.closest('#quiz-cat-select');
    if (!sel) return;
    const val = sel.value || 'all';
    state.activeCats = val === 'all' ? new Set(['all']) : new Set([val]);
    state.quizFocusIdx = 0;
    renderQuiz();
  });

  viewQuizEl.addEventListener('click', async (e) => {
    if (e.target.closest('#filter-tabs')) {
      const btn = e.target.closest('[data-cat]');
      if (!btn) return;
      const cat = btn.dataset.cat;
      if (cat === 'all') {
        state.activeCats = new Set(['all']);
      } else if (cat === 'wrong') {
        state.activeCats = state.activeCats.has('wrong') ? new Set(['all']) : new Set(['wrong']);
      } else {
        state.activeCats.delete('all');
        state.activeCats.delete('wrong');
        if (state.activeCats.has(cat)) state.activeCats.delete(cat);
        else state.activeCats.add(cat);
        const meta = app.getActiveTopicMeta();
        const specificCats = (meta && meta.categories ? meta.categories : []).map((c) => c.id).filter((id) => id !== 'all');
        if (state.activeCats.size === 0 || (specificCats.length > 0 && specificCats.every((id) => state.activeCats.has(id)))) {
          state.activeCats = new Set(['all']);
        }
      }
      renderQuiz();
      return;
    }

    if (e.target.closest('#btn-shuffle')) {
      shuffleQuiz();
      return;
    }

    if (e.target.closest('#quiz-desktop-map')) {
      const btn = e.target.closest('[data-qjump]');
      if (btn) focusQuizQuestion(Number(btn.dataset.qjump), true);
      return;
    }

    if (e.target.closest('#questions-list')) {
      const stepBtn = e.target.closest('[data-qstep]');
      if (stepBtn && !stepBtn.disabled) {
        focusQuizQuestion((state.quizFocusIdx || 0) + Number(stepBtn.dataset.qstep), true);
        return;
      }
      const btn = e.target.closest('.opt-btn');
      if (!btn || btn.disabled) return;
      await answerQuizQuestion(btn.dataset.qid, Number(btn.dataset.oidx));
    }
  });
}

document.addEventListener('keydown', (e) => {
  if (state.view !== 'quiz') return;
  const tag = (document.activeElement?.tagName || '').toLowerCase();
  if (tag === 'input' || tag === 'textarea' || tag === 'select' || document.activeElement?.isContentEditable) return;
  const anyModalOpen = ['quiz-start-modal', 'quiz-finish-modal', 'glossary-modal', 'coffee-modal', 'auth-modal', 'edit-profile-modal', 'support-modal', 'onboarding-modal', 'tg-gate-modal'].some((id) => {
    const m = document.getElementById(id);
    return m && !m.classList.contains('hidden');
  });
  if (anyModalOpen) return;

  const list = state.quizVisibleIds || [];
  if (!list.length) return;
  const key = e.key;
  if (key === 'ArrowDown' || key === 'ArrowRight' || key === 'j' || key === 'J') {
    e.preventDefault();
    focusQuizQuestion((state.quizFocusIdx || 0) + 1, true);
  } else if (key === 'ArrowUp' || key === 'ArrowLeft' || key === 'k' || key === 'K') {
    e.preventDefault();
    focusQuizQuestion((state.quizFocusIdx || 0) - 1, true);
  } else if (['1', '2', '3', '4', 'a', 'b', 'c', 'd', 'A', 'B', 'C', 'D'].includes(key)) {
    const mapIdx = { '1': 0, '2': 1, '3': 2, '4': 3, 'a': 0, 'b': 1, 'c': 2, 'd': 3 }[key.toLowerCase()];
    const card = document.getElementById(`q-card-${state.quizFocusIdx || 0}`);
    const optBtns = card ? card.querySelectorAll('.opt-btn') : [];
    const targetBtn = optBtns[mapIdx];
    if (targetBtn && !targetBtn.disabled) {
      e.preventDefault();
      targetBtn.click();
    }
  }
});

async function finishActiveQuiz() {
  const tid = state.activeTopicId;
  const isSp = Boolean(sp2.sprintSession && sp2.sprintSession.topicId === tid);
  const data = state.topicDataCache[tid] || { questions: [] };
  const total = isSp ? sp2.sprintSession.ids.length : (data.questions || []).length;
  const prog = app.getTopicProgress(tid);
  const ansMap = isSp ? sp2.sprintSession.answers : (prog.answers || {});
  const entries = Object.values(ansMap);
  const answered = entries.length;
  const correct = entries.filter((x) => x.isCorrect).length;
  const wrong = answered - correct;
  const best = Math.max(prog.bestScore || 0, Object.values(prog.answers || {}).filter((x) => x.isCorrect).length);
  const pct = total ? Math.round((correct / total) * 100) : 0;

  stopTimer();
  if (!isSp) {
    prog.bestScore = best;
    prog.finished = true;
    prog.deadlineAt = 0;
    prog.updatedAt = new Date().toISOString();
  }
  await app.persistTopicProgress(tid, true);
  if (isSp) sp2.sprintSession = null;
  const quizDurSec = state.quizStartedAt ? Math.max(1, Math.round((Date.now() - state.quizStartedAt) / 1000)) : 0;
  state.quizStartedAt = 0;
  trackEvent(isSp ? 'sprint_finish' : 'quiz_finish', { topic_id: tid, correct, total, duration_sec: quizDurSec });

  document.getElementById('finish-summary').textContent = isSp
    ? `⚡ Fan Sprinti yakunlandi! ${total} ta savoldan ${answered} tasi yechildi. To‘g‘ri javoblar: ${correct} ta (${pct}%).`
    : `${total} ta savoldan ${answered} tasi yechildi. To‘g‘ri javoblar: ${correct} ta (${pct}%). Eng yaxshi natija: ${best}/${total}.`;
  const wrongBtn = document.getElementById('btn-finish-wrong');
  if (!isSp && wrong > 0 && !tid.startsWith('mix_') && !tid.startsWith('sprint_')) {
    wrongBtn.classList.remove('hidden');
    wrongBtn.textContent = `Xatolarni mustahkamlash (${wrong} ta)`;
  } else {
    wrongBtn.classList.add('hidden');
  }
  document.getElementById('finish-modal').classList.remove('hidden');
}

document.getElementById('btn-finish-quiz')?.addEventListener('click', finishActiveQuiz);
document.getElementById('btn-finish-exit').addEventListener('click', () => {
  document.getElementById('finish-modal').classList.add('hidden');
  state.view = 'topics';
  app.renderAll();
  window.scrollTo({ top: 0, behavior: 'smooth' });
});
document.getElementById('btn-finish-wrong').addEventListener('click', () => {
  document.getElementById('finish-modal').classList.add('hidden');
  launchTopicQuiz(state.activeTopicId, 'wrong');
});
document.getElementById('btn-finish-retry').addEventListener('click', () => {
  document.getElementById('finish-modal').classList.add('hidden');
  if (state.activeTopicId && state.activeTopicId.startsWith('sprint_')) {
    app.startSubjectSprint?.();
  } else if (state.activeTopicId && state.activeTopicId.startsWith('mix_')) {
    state.view = 'topics';
    app.renderAll();
  } else {
    launchTopicQuiz(state.activeTopicId, 'fresh');
  }
});

document.getElementById('btn-timeup-close').addEventListener('click', () => document.getElementById('timeup-modal').classList.add('hidden'));
document.getElementById('btn-timeup-retry').addEventListener('click', () => {
  document.getElementById('timeup-modal').classList.add('hidden');
  if (state.activeTopicId && state.activeTopicId.startsWith('sprint_')) {
    app.startSubjectSprint?.();
  } else if (state.activeTopicId && !state.activeTopicId.startsWith('mix_')) {
    launchTopicQuiz(state.activeTopicId, 'fresh');
  }
});


export function initQuiz() {
  bindQuizWorkspaceListeners();
  Object.assign(app, {
    stopTimer, updateTimerUI, syncTimerFromDeadline, startTimerFromDeadline,
    buildOptionOrders, openQuizStartModal, launchTopicQuiz,
    renderQuizStats, renderQuiz, renderQuizNavMap, focusQuizQuestion, finishActiveQuiz,
    answerQuizQuestion, shuffleQuiz
  });
}
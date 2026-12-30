import { SEC_PER_QUESTION, trackEvent } from './firebase.js';
import { state, sp2, app } from './state.js';
import { escapeHtml, formatQuizText, normalizeGlossary, formatSubjectCode, shuffleArray } from './utils.js';

let mixFilterMode = 'all';

function getActiveSubject() {
  return state.subjects.find((s) => s.id === state.activeSubjectId) || state.subjects[0];
}
function getActiveTopicMeta() {
  if (state.activeTopicId && (state.activeTopicId.startsWith('mix_') || state.activeTopicId.startsWith('sprint_')) && state.mixMeta) {
    return state.mixMeta;
  }
  return state.topicMetas.find((t) => t.id === state.activeTopicId) || state.topicMetas[0];
}

function renderTopics() {
  const subj = getActiveSubject();
  if (!subj) return;
  const deskCrumbTitle = document.getElementById('desk-crumb-title');
  if (deskCrumbTitle) deskCrumbTitle.textContent = subj.title;

  const grid = document.getElementById('topics-grid');
  if (!grid) {
    app.renderMobileTopics?.();
    return;
  }

  const subjBadge = document.getElementById('subj-badge');
  const subjTitle = document.getElementById('subj-title');
  if (subjBadge) subjBadge.textContent = formatSubjectCode(subj);
  if (subjTitle) subjTitle.textContent = subj.title;

  const subjMetas = state.topicMetas.filter((t) => t.subjectId === subj.id);
  const totalAvailableQ = subjMetas.reduce((acc, m) => acc + (m.questionCount || 0), 0);
  const sprintBtn = document.getElementById('btn-start-subject-sprint');
  if (sprintBtn) {
    if (totalAvailableQ > 0) {
      const spCount = Math.min(25, totalAvailableQ);
      sprintBtn.classList.remove('hidden');
      const labelEl = sprintBtn.querySelector('span:last-child');
      if (labelEl) labelEl.textContent = `Sprint (${spCount} savol · ${spCount * 2} daq)`;
    } else {
      sprintBtn.classList.add('hidden');
    }
  }
  const mixBtn = document.getElementById('btn-open-mix');
  if (mixBtn) {
    if (subjMetas.length >= 2) mixBtn.classList.remove('hidden');
    else mixBtn.classList.add('hidden');
  }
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
  const heroMeta = document.getElementById('subj-hero-meta');
  const heroBar = document.getElementById('subj-hero-bar');
  if (heroMeta) heroMeta.textContent = `${enriched.length} mavzu · ${totalSubjQ} savol · ${subjPct}% bajarildi`;
  if (heroBar) heroBar.style.width = `${subjPct}%`;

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
  document.querySelectorAll('.topic-filter-chip').forEach((chip) => {
    const key = chip.dataset.topicFilter || 'all';
    const isAct = key === activeFilter;
    chip.textContent = `${filterLabels[key] || key} (${counts[key] ?? 0})`;
    chip.className = isAct
      ? 'topic-filter-chip shrink-0 px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer bg-[#630ED4] text-white shadow-sm'
      : 'topic-filter-chip shrink-0 px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer glass-sub text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white';
  });

  if (subjMetas.length === 0) {
    grid.innerHTML = `<div class="col-span-full glass-card rounded-2xl p-8 text-center text-sm text-slate-500">Bu fanga hali mavzular qo‘shilmagan.</div>`;
    app.renderMobileTopics?.();
    return;
  }

  const filtered = activeFilter === 'all' ? enriched : enriched.filter((x) => x.status === activeFilter);
  if (filtered.length === 0) {
    grid.innerHTML = `
      <div class="col-span-full glass-card rounded-2xl p-8 text-center space-y-2.5">
        <p class="text-sm font-bold text-slate-700 dark:text-slate-200">Bu holatda mavzular topilmadi.</p>
        <button type="button" data-reset-topic-filter="all" class="px-4 py-2 rounded-xl text-xs font-extrabold bg-[#630ED4] text-white hover:bg-violet-700 transition cursor-pointer">Barcha mavzularni ko‘rsatish</button>
      </div>`;
    app.renderMobileTopics?.();
    return;
  }

  grid.innerHTML = filtered.map(({ t, qc, mins, answered, bestScore, bestPct, isInProgress, isFinished, barPct, shortNum }) => {
    let badgeHtml = '';
    let leftMeta = '';
    let rightMeta = '';
    let barColor = 'bg-[#630ED4] dark:bg-violet-500';
    let btnClass = 'w-full py-2.5 rounded-xl text-sm font-bold bg-[#630ED4] hover:bg-violet-700 text-white transition shadow-sm cursor-pointer';
    let btnLabel = 'Testni boshlash';

    if (isInProgress) {
      badgeHtml = `<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-violet-500/15 text-violet-700 dark:text-violet-300 border border-violet-400/30">Jarayonda · ${escapeHtml(shortNum)}</span>`;
      leftMeta = `<span class="text-slate-500 dark:text-slate-400 tabular-nums">${answered} / ${qc} savol</span>`;
      rightMeta = bestScore > 0
        ? `<span class="text-[#047857] dark:text-emerald-400 tabular-nums">Eng yaxshi: ${bestPct}%</span>`
        : `<span class="text-violet-600 dark:text-violet-300 tabular-nums">${barPct}%</span>`;
      btnLabel = 'Davom ettirish';
    } else if (isFinished) {
      badgeHtml = `<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#047857] text-white">Yakunlangan</span>`;
      leftMeta = `<span class="text-slate-500 dark:text-slate-400">Eng yaxshi natija</span>`;
      rightMeta = `<span class="text-[#047857] dark:text-emerald-400 tabular-nums">${bestScore} / ${qc} (${bestPct}%)</span>`;
      barColor = 'bg-[#047857] dark:bg-emerald-500';
      btnClass = 'glass-sub w-full py-2.5 rounded-xl text-sm font-bold text-slate-800 dark:text-slate-100 hover:bg-slate-200/60 dark:hover:bg-white/10 transition cursor-pointer';
      btnLabel = 'Qayta topshirish';
    } else {
      badgeHtml = `<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-200/70 dark:bg-slate-800 text-slate-600 dark:text-slate-300">${escapeHtml(shortNum)}</span>`;
      leftMeta = `<span class="text-slate-500 dark:text-slate-400">Hali boshlanmagan</span>`;
      rightMeta = `<span class="text-slate-500 dark:text-slate-400 tabular-nums">0 / ${qc}</span>`;
    }

    return `
      <article class="glass-card rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-4 h-full hover:border-violet-400 dark:hover:border-violet-600 transition">
        <header class="flex flex-col gap-2">
          <div class="flex items-center justify-between gap-2">
            ${badgeHtml}
            <span class="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">${qc} savol · ${mins} daq</span>
          </div>
          <h2 class="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-snug">${escapeHtml(t.title)}</h2>
        </header>

        <div class="flex flex-col gap-2 pt-3 border-t border-slate-200/60 dark:border-white/10">
          <div class="flex items-center justify-between text-xs font-bold">
            ${leftMeta}
            ${rightMeta}
          </div>
          <div class="w-full h-2 bg-slate-200/80 dark:bg-slate-800 rounded-full overflow-hidden">
            <div class="h-full ${barColor} rounded-full transition-all duration-300" style="width: ${barPct}%"></div>
          </div>
        </div>

        <footer>
          <button type="button" data-open-quiz="${escapeHtml(t.id)}" class="${btnClass}">
            ${btnLabel}
          </button>
        </footer>
      </article>`;
  }).join('');
  app.renderMobileTopics?.();
}

function getTopicProgress(topicId) {
  if (!state.progressByTopic[topicId]) {
    state.progressByTopic[topicId] = { answers: {}, wrongIds: [], bestScore: 0 };
  }
  return state.progressByTopic[topicId];
}


function openGlossaryModal() {
  const meta = getActiveTopicMeta();
  const data = state.topicDataCache[meta.id] || { glossary: [] };
  const gloss = normalizeGlossary(data.glossary);
  document.getElementById('glossary-title').textContent = `Tezkor konspekt — ${meta.title}`;
  document.getElementById('glossary-body').innerHTML = gloss.length
    ? gloss.map((g) => `<div class="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700"><div class="font-bold text-slate-900 dark:text-white">${formatQuizText(g.term)}</div><div class="text-slate-600 dark:text-slate-300 mt-0.5">${formatQuizText(g.def)}</div></div>`).join('')
    : '<p class="text-slate-500">Bu mavzu uchun konspekt hali qo‘shilmagan.</p>';
  document.getElementById('glossary-modal').classList.remove('hidden');
  trackEvent('notes_open', { topic_id: meta?.id || '' });
}
document.getElementById('btn-glossary')?.addEventListener('click', openGlossaryModal);
document.getElementById('btn-close-glossary').addEventListener('click', () => document.getElementById('glossary-modal').classList.add('hidden'));


function getMixTotalAvailable() {
  const checked = [...document.querySelectorAll('.mix-topic-cb:checked')];
  return checked.reduce((sum, cb) => {
    const cnt = mixFilterMode === 'masalalar' ? Number(cb.dataset.pcount || 0) : Number(cb.dataset.qcount || 0);
    return sum + cnt;
  }, 0);
}

function updateMixModeUI() {
  document.querySelectorAll('.mix-mode-btn').forEach((btn) => {
    const active = btn.dataset.mixMode === mixFilterMode;
    btn.className = active
      ? 'mix-mode-btn py-2 px-3 rounded-lg text-xs font-bold transition bg-[#630ED4] text-white'
      : 'mix-mode-btn py-2 px-3 rounded-lg text-xs font-bold transition text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white';
  });
  document.querySelectorAll('.mix-topic-count-badge').forEach((el) => {
    const q = Number(el.dataset.qcount || 0);
    const p = Number(el.dataset.pcount || 0);
    el.textContent = mixFilterMode === 'masalalar' ? `${p} masala` : `${q} savol`;
  });
  const startBtn = document.getElementById('btn-start-mix');
  startBtn.textContent = mixFilterMode === 'masalalar' ? 'Aralash masalalarni boshlash' : 'Aralash testni boshlash';
}

function updateMixSummary(clampInput = true) {
  const totalAvailable = getMixTotalAvailable();
  const countInp = document.getElementById('mix-q-count');
  countInp.max = Math.max(1, totalAvailable);
  let chosen = Number(countInp.value || 0);
  if (clampInput) {
    if (totalAvailable === 0) chosen = 0;
    else if (chosen < 1) chosen = Math.min(mixFilterMode === 'masalalar' ? 20 : 30, totalAvailable);
    else if (chosen > totalAvailable) chosen = totalAvailable;
    countInp.value = chosen;
  } else {
    chosen = Math.max(0, Math.min(chosen, totalAvailable));
  }

  const unitLabel = mixFilterMode === 'masalalar' ? 'masala' : 'savol';
  document.getElementById('mix-summary').textContent =
    `${chosen} ta ${unitLabel} · ${Math.round((chosen * SEC_PER_QUESTION) / 60)} daqiqa (mavjud: ${totalAvailable} ta)`;
  const startBtn = document.getElementById('btn-start-mix');
  const disabled = totalAvailable === 0 || chosen < 1;
  startBtn.disabled = disabled;
  startBtn.classList.toggle('opacity-50', disabled);
}

function openMixModal() {
  const subj = getActiveSubject();
  const subjMetas = state.topicMetas.filter((t) => t.subjectId === subj.id);
  mixFilterMode = 'all';
  const hasAnyProblems = subjMetas.some((t) => (t.problemCount || 0) > 0 || (t.categories || []).some((c) => c.id === 'masalalar'));
  document.getElementById('mix-filter-wrap').classList.toggle('hidden', !hasAnyProblems);
  document.getElementById('mix-topics-list').innerHTML = subjMetas.map((t, idx) => {
    const pCount = typeof t.problemCount === 'number'
      ? t.problemCount
      : ((t.categories || []).some((c) => c.id === 'masalalar') ? 10 : 0);
    return `
    <label class="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 cursor-pointer hover:border-violet-400 transition">
      <div class="flex items-center gap-3 min-w-0">
        <input type="checkbox" checked value="${escapeHtml(t.id)}" data-num="${t.order || idx + 1}" data-qcount="${t.questionCount || 0}" data-pcount="${pCount}" class="mix-topic-cb w-4 h-4 accent-violet-600 rounded">
        <span class="w-7 h-7 rounded-lg bg-violet-100 dark:bg-violet-950 text-violet-700 dark:text-violet-300 font-extrabold text-xs flex items-center justify-center shrink-0">${t.order || idx + 1}</span>
        <span class="text-sm font-bold text-slate-900 dark:text-white truncate">${escapeHtml(t.title)}</span>
      </div>
      <span class="mix-topic-count-badge text-xs font-semibold text-slate-500 dark:text-slate-400 shrink-0" data-qcount="${t.questionCount || 0}" data-pcount="${pCount}">${t.questionCount || 0} savol</span>
    </label>
  `;
  }).join('');
  updateMixModeUI();
  const totalAvail = getMixTotalAvailable();
  document.getElementById('mix-q-count').value = Math.min(30, totalAvail) || 1;
  updateMixSummary(true);
  document.getElementById('mix-modal').classList.remove('hidden');
}

document.querySelectorAll('.mix-mode-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    mixFilterMode = btn.dataset.mixMode || 'all';
    updateMixModeUI();
    const totalAvail = getMixTotalAvailable();
    document.getElementById('mix-q-count').value = mixFilterMode === 'masalalar'
      ? (Math.min(20, totalAvail) || 0)
      : (Math.min(30, totalAvail) || 0);
    updateMixSummary(true);
  });
});

document.getElementById('mix-topics-list').addEventListener('change', () => updateMixSummary(true));
document.getElementById('mix-q-count').addEventListener('input', () => updateMixSummary(false));
document.querySelectorAll('.mix-preset-btn').forEach((b) => {
  b.addEventListener('click', () => {
    const totalAvail = getMixTotalAvailable();
    const preset = b.dataset.mixPreset;
    document.getElementById('mix-q-count').value = preset === 'all' ? totalAvail : Math.min(Number(preset), totalAvail);
    updateMixSummary(true);
  });
});

document.getElementById('btn-close-mix').addEventListener('click', () => {
  document.getElementById('mix-modal').classList.add('hidden');
});
document.getElementById('btn-mix-toggle-all').addEventListener('click', () => {
  const cbs = [...document.querySelectorAll('.mix-topic-cb')];
  const allChecked = cbs.every((c) => c.checked);
  cbs.forEach((c) => { c.checked = !allChecked; });
  updateMixSummary(true);
});

document.getElementById('btn-start-mix').addEventListener('click', async () => {
  const checked = [...document.querySelectorAll('.mix-topic-cb:checked')];
  if (!checked.length) return;
  const onlyProblems = mixFilterMode === 'masalalar';
  const totalAvail = getMixTotalAvailable();
  const targetCount = Math.max(1, Math.min(Number(document.getElementById('mix-q-count').value || totalAvail), totalAvail));
  const btn = document.getElementById('btn-start-mix');
  btn.disabled = true;
  btn.textContent = onlyProblems ? 'Masalalar yuklanmoqda...' : 'Savollar yuklanmoqda...';
  try {
    const subj = getActiveSubject();
    const topicIds = checked.map((c) => c.value);
    const nums = checked.map((c) => c.dataset.num).join(', ');
    const datas = await Promise.all(topicIds.map((id) => app.loadTopicData(id)));

    const pools = topicIds.map((tid, idx) => {
      const num = checked[idx].dataset.num;
      const catId = 't_' + tid;
      const rawQs = datas[idx].questions || [];
      const filteredQs = onlyProblems ? rawQs.filter((q) => q.cat === 'masalalar') : rawQs;
      const qs = shuffleArray(filteredQs).map((q) => ({
        ...q,
        id: `${tid}__${q.id}`,
        cat: catId,
        catLabel: `${num}-mavzu · ${q.catLabel || ''}`
      }));
      return { tid, num, catId, qs, cursor: 0 };
    }).filter((p) => p.qs.length > 0);

    if (!pools.length) {
      alert('Tanlangan mavzularda masalalar topilmadi.');
      return;
    }

    const combinedQs = [];
    let remaining = targetCount;
    let roundStartIdx = Math.floor(Math.random() * pools.length);
    while (remaining > 0) {
      let pickedInRound = false;
      for (let step = 0; step < pools.length && remaining > 0; step++) {
        const p = pools[(roundStartIdx + step) % pools.length];
        if (p.cursor < p.qs.length) {
          combinedQs.push(p.qs[p.cursor++]);
          remaining--;
          pickedInRound = true;
        }
      }
      if (!pickedInRound) break;
    }

    const combinedGloss = [];
    const mixCats = [{ id: 'all', label: 'Barchasi' }];
    pools.forEach((p) => {
      mixCats.push({ id: p.catId, label: `${p.num}-mavzu` });
    });
    datas.forEach((d) => {
      (d.glossary || []).forEach((g) => combinedGloss.push(g));
    });

    const finalShuffled = shuffleArray(combinedQs);
    const mixId = onlyProblems ? 'mix_masalalar_' + subj.id : 'mix_' + subj.id;
    const deadlineAt = Date.now() + finalShuffled.length * SEC_PER_QUESTION * 1000;
    state.mixMeta = {
      id: mixId,
      badge: onlyProblems ? 'Aralash masalalar' : 'Aralash imtihon',
      title: `${subj.title} (${nums}-mavzular · ${finalShuffled.length} ${onlyProblems ? 'masala' : 'savol'})`,
      categories: mixCats,
      questionCount: finalShuffled.length
    };
    state.topicDataCache[mixId] = { questions: finalShuffled, glossary: combinedGloss };
    const prevMixBest = (state.progressByTopic[mixId] && state.progressByTopic[mixId].bestScore) || 0;
    state.progressByTopic[mixId] = { answers: {}, wrongIds: [], bestScore: prevMixBest, finished: false, deadlineAt };
    state.activeTopicId = mixId;
    state.activeCats = new Set(['all']);
    state.order = finalShuffled.map((q) => q.id);
    app.buildOptionOrders(mixId, finalShuffled, false);
    state.view = 'quiz';
    document.getElementById('mix-modal').classList.add('hidden');
    app.renderAll();
    app.startTimerFromDeadline(deadlineAt);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } finally {
    btn.disabled = false;
    btn.textContent = mixFilterMode === 'masalalar' ? 'Aralash masalalarni boshlash' : 'Aralash testni boshlash';
  }
});


const SPRINT_TARGET_QUESTIONS = 25;
const SPRINT_SEC_PER_QUESTION = 120; // 2 daqiqa / savol (25 savol = 50 daqiqa)

async function startSubjectSprint(btnEl = null) {
  const subj = getActiveSubject();
  if (!subj) return;
  const subjMetas = state.topicMetas.filter((t) => t.subjectId === subj.id);
  if (!subjMetas.length) return;

  const origHtml = btnEl ? btnEl.innerHTML : '';
  if (btnEl) {
    btnEl.disabled = true;
    btnEl.textContent = 'Tayyorlanmoqda...';
  }
  try {
    const datas = await Promise.all(subjMetas.map((m) => app.loadTopicData(m.id)));
    const pools = subjMetas.map((meta, idx) => {
      const rawQs = datas[idx]?.questions || [];
      const prog = app.getTopicProgress?.(meta.id) || { answers: {} };
      const ansMap = prog.answers || {};
      const priority = (q) => {
        const a = ansMap[q.id];
        if (!a) return 0;
        if (!a.isCorrect) return 1;
        return 2;
      };
      const ordered = [...rawQs]
        .sort((a, b) => priority(a) - priority(b) || (Math.random() - 0.5))
        .map((q) => ({
          ...q,
          id: `${meta.id}__${q.id}`,
          catLabel: `${String(meta.badge || '').split('·')[0].trim() || `${idx + 1}-mavzu`} · ${q.catLabel || ''}`
        }));
      return { qs: ordered, cursor: 0 };
    }).filter((p) => p.qs.length > 0);

    if (!pools.length) return;

    const picked = [];
    let remaining = SPRINT_TARGET_QUESTIONS;
    let startIdx = Math.floor(Math.random() * pools.length);
    while (remaining > 0) {
      let gotOne = false;
      for (let step = 0; step < pools.length && remaining > 0; step++) {
        const p = pools[(startIdx + step) % pools.length];
        if (p.cursor < p.qs.length) {
          picked.push(p.qs[p.cursor++]);
          remaining--;
          gotOne = true;
        }
      }
      if (!gotOne) break;
    }

    const finalQs = shuffleArray(picked);
    const sprintId = `sprint_${subj.id}`;
    const sprintDeadline = Date.now() + finalQs.length * SPRINT_SEC_PER_QUESTION * 1000;
    const ids = finalQs.map((q) => q.id);

    state.mixMeta = {
      id: sprintId,
      badge: '⚡ Fan Sprinti',
      title: `${subj.title} · Sprint (${finalQs.length} savol · ${finalQs.length * 2} daq)`,
      categories: [{ id: 'all', label: 'Barchasi' }],
      questionCount: finalQs.length
    };
    state.topicDataCache[sprintId] = { questions: finalQs, glossary: [] };
    sp2.sprintSession = {
      topicId: sprintId,
      subjectId: subj.id,
      ids,
      answers: {},
      deadlineAt: sprintDeadline
    };
    state.activeTopicId = sprintId;
    state.order = ids;
    state.activeCats = new Set(['all']);
    state.quizStartedAt = Date.now();
    state.quizMode = 'sprint';
    app.buildOptionOrders(sprintId, finalQs, false);
    trackEvent('sprint_start', { subject_id: subj.id, question_count: finalQs.length });
    state.view = 'quiz';
    app.renderAll();
    app.startTimerFromDeadline(sprintDeadline);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } finally {
    if (btnEl) {
      btnEl.disabled = false;
      btnEl.innerHTML = origHtml;
    }
  }
}

export function initTopics() {
  Object.assign(app, {
    getActiveSubject, getActiveTopicMeta, getTopicProgress,
    renderTopics, openGlossaryModal, openMixModal, startSubjectSprint
  });

  document.getElementById('view-topics')?.addEventListener('click', (e) => {
    const spBtn = e.target.closest('#btn-start-subject-sprint');
    if (spBtn) {
      startSubjectSprint(spBtn);
      return;
    }
    if (e.target.closest('#btn-open-mix')) {
      openMixModal();
      return;
    }
    if (e.target.closest('#topics-filter-bar')) {
      const chip = e.target.closest('[data-topic-filter]');
      if (!chip) return;
      state.topicFilter = chip.dataset.topicFilter || 'all';
      renderTopics();
      return;
    }
    if (e.target.closest('#topics-grid')) {
      const resetBtn = e.target.closest('[data-reset-topic-filter]');
      if (resetBtn) {
        state.topicFilter = 'all';
        renderTopics();
        return;
      }
      const btn = e.target.closest('[data-open-quiz]');
      if (btn) app.openQuizStartModal(btn.dataset.openQuiz);
    }
  });
}
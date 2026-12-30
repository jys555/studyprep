import { trackEvent } from './firebase.js';
import { state, sp2, app } from './state.js';
import { escapeHtml, formatSubjectCode, lsGet, lsSet } from './utils.js';
import { renderBillboard } from './billboard.js';

function renderSubjects() {
  const grid = document.getElementById('subjects-grid');
  if (!grid) {
    app.renderMobileHome?.();
    return;
  }
  if (state.subjects.length === 0) {
    grid.innerHTML = `
      <div class="col-span-full glass-card rounded-2xl p-8 text-center">
        <p class="text-base font-bold text-slate-800 dark:text-slate-200">Hozircha fanlar qo‘shilmagan.</p>
        <p class="text-sm text-slate-500 dark:text-slate-400 mt-1">Tez orada fanlar va testlar qo‘shiladi.</p>
      </div>`;
    const sSubj = document.getElementById('hub-stat-subjects');
    const sQ = document.getElementById('hub-stat-questions');
    const sMast = document.getElementById('hub-stat-mastery');
    if (sSubj) sSubj.textContent = 0;
    if (sQ) sQ.textContent = 0;
    if (sMast) sMast.textContent = '0%';
    app.renderMobileHome?.();
    return;
  }

  let totalQ = 0;
  let totalCorrect = 0;
  const myFac = sp2.profile?.faculty_code || state.user?.faculty || null;
  const activeSem = Number(sp2.subjSemester || 1);
  document.querySelectorAll('.subj-scope-btn').forEach((btn) => {
    const active = (btn.dataset.subjScope || 'mine') === sp2.subjScope;
    btn.className = active
      ? 'subj-scope-btn px-3.5 py-1.5 rounded-lg text-xs font-bold bg-[#630ED4] text-white shadow-sm transition cursor-pointer'
      : 'subj-scope-btn px-3.5 py-1.5 rounded-lg text-xs font-bold text-slate-600 dark:text-slate-300 transition cursor-pointer';
  });
  renderContinueHero();
  const baseSubjects = (sp2.subjScope === 'mine' && myFac)
    ? state.subjects.filter((s) => {
        const semOk = Number(s.semester || 1) === activeSem;
        const facOk = !Array.isArray(s.faculties) || !s.faculties.length || s.faculties.includes('ALL') || s.faculties.includes(myFac);
        return semOk && facOk;
      })
    : state.subjects;
  const searchQ = String(state.hubSearchQuery || '').trim().toLowerCase();
  const matchedTopicsBySubject = {};
  const visibleSubjects = searchQ
    ? baseSubjects.filter((s) => {
        const titleMatch = (s.title || '').toLowerCase().includes(searchQ) || (s.code || '').toLowerCase().includes(searchQ);
        const topicMatches = state.topicMetas.filter((t) => t.subjectId === s.id && (t.title || '').toLowerCase().includes(searchQ));
        if (topicMatches.length) matchedTopicsBySubject[s.id] = topicMatches;
        return titleMatch || topicMatches.length > 0;
      })
    : baseSubjects;
  if (searchQ && visibleSubjects.length === 0) {
    grid.innerHTML = `
      <div class="col-span-full glass-card rounded-2xl p-8 text-center">
        <p class="text-sm font-bold text-slate-800 dark:text-slate-200">“${escapeHtml(state.hubSearchQuery)}” bo‘yicha fan yoki mavzu topilmadi.</p>
        <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">Boshqa so‘z bilan qidiring yoki “Barchasi” bo‘limini tanlang.</p>
      </div>`;
    return;
  }
  grid.innerHTML = visibleSubjects.map((subj) => {
    const subjMetas = state.topicMetas.filter((t) => t.subjectId === subj.id);
    let subjQ = 0, subjAns = 0, subjBest = 0;
    subjMetas.forEach((t) => {
      const qc = t.questionCount || 0;
      subjQ += qc;
      const prog = state.progressByTopic[t.id] || { answers: {}, bestScore: 0 };
      const entries = Object.values(prog.answers || {});
      subjAns += entries.length;
      const c = entries.filter((x) => x.isCorrect).length;
      subjBest += Math.max(c, prog.bestScore || 0);
    });
    totalQ += subjQ;
    totalCorrect += subjBest;
    const pct = subjQ ? Math.min(100, Math.round((subjAns / subjQ) * 100)) : 0;
    const bestPct = subjQ ? Math.min(100, Math.round((subjBest / subjQ) * 100)) : 0;

    return `
      <div class="glass-card rounded-2xl p-6 flex flex-col justify-between hover:border-violet-400 dark:hover:border-violet-600 transition">
        <div>
          <div class="flex items-center justify-between gap-2 mb-2">
            <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-violet-50 dark:bg-violet-950/60 text-violet-700 dark:text-violet-300 border border-violet-200 dark:border-violet-800">${escapeHtml(formatSubjectCode(subj))}</span>
            <span class="text-xs font-semibold text-slate-500 dark:text-slate-400">${subjMetas.length} ta mavzu · ${subjQ} ta savol</span>
          </div>
          <h2 class="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">${escapeHtml(subj.title)}</h2>
          ${matchedTopicsBySubject[subj.id]?.length ? `
            <div class="mt-2.5 flex flex-wrap gap-1.5">
              ${matchedTopicsBySubject[subj.id].slice(0, 3).map((mt) => `
                <button type="button" data-quick-topic="${escapeHtml(mt.id)}" class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-violet-500/15 hover:bg-violet-500/20 text-violet-700 dark:text-violet-300 border border-violet-400/30 transition truncate max-w-full">
                  <span>↳</span><span class="truncate">${escapeHtml(mt.title)}</span>
                </button>`).join('')}
            </div>` : ''}
        </div>
        <div class="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800">
          <div class="flex items-center justify-between text-xs mb-1.5">
            <span class="font-semibold text-slate-600 dark:text-slate-400 tabular-nums">Yechilgan: ${subjAns} / ${subjQ}</span>
            <span class="font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">To‘g‘ri: ${subjBest} (${bestPct}%)</span>
          </div>
          <div class="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden mb-4">
            <div class="h-full bg-violet-600 dark:bg-violet-500 transition-all duration-300" style="width: ${pct}%"></div>
          </div>
          <button type="button" data-open-subject="${escapeHtml(subj.id)}" class="w-full py-2.5 rounded-xl text-sm font-bold bg-violet-600 hover:bg-violet-700 text-white transition shadow-sm">
            Mavzularni ochish
          </button>
        </div>
      </div>`;
  }).join('');

  const sSubj = document.getElementById('hub-stat-subjects');
  const sQ = document.getElementById('hub-stat-questions');
  const sMast = document.getElementById('hub-stat-mastery');
  if (sSubj) sSubj.textContent = state.subjects.length;
  if (sQ) sQ.textContent = totalQ;
  if (sMast) sMast.textContent = totalQ ? Math.round((totalCorrect / totalQ) * 100) + '%' : '0%';
  app.renderMobileHome?.();
}


function openSubject(subjectId) {
  app.stopTimer();
  state.activeSubjectId = subjectId;
  state.topicFilter = 'all';
  state.view = 'topics';
  const subjObj = (state.subjects || []).find((s) => s.id === subjectId);
  trackEvent('subject_open', { subject_id: subjectId, subject_name: (subjObj?.title || '').slice(0, 60) });
  app.renderAll();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}


function getEffectiveStreakDays() {
  const p = sp2.profile;
  const getUzDay = (offset = 0) => new Date(Date.now() + 5 * 3600 * 1000 + offset * 86400 * 1000).toISOString().slice(0, 10);
  const todayUz = getUzDay(0);
  const yesterdayUz = getUzDay(-1);
  const lastDay = p?.last_active_day || '';
  return (lastDay === todayUz || lastDay === yesterdayUz) ? Number(p?.streak_days || 0) : 0;
}


function renderContinueHero() {
  const box = document.getElementById('hub-continue-card');
  if (!box) return;
  renderBillboard(box, { variant: 'desktop' });
  box.classList.remove('hidden');
}


function updateAuthOnboardingStats(statsObj = null) {
  const fmtNum = (n) => Number(n || 0).toLocaleString('uz-UZ').replace(/,/g, ' ');
  let cached = {};
  try { cached = JSON.parse(lsGet('studyprep_public_counts') || '{}') || {}; } catch (e) {}

  const apiUsers = statsObj ? Math.max(Number(statsObj.totalAllUsers || 0), Number(statsObj.totalUsers || 0)) : 0;
  const totalUsers = apiUsers > 0 ? apiUsers : Number(cached.users || 0);

  const catalogQuestions = (state.topicMetas || []).reduce((sum, t) => sum + Number(t.questionCount || 0), 0);
  const totalQuestions = catalogQuestions > 0 ? catalogQuestions : Number(cached.questions || 0);

  if (totalUsers > 0 || totalQuestions > 0) {
    try { lsSet('studyprep_public_counts', JSON.stringify({ users: totalUsers, questions: totalQuestions })); } catch (e) {}
  }

  const uEl = document.getElementById('auth-stat-users-val');
  const qEl = document.getElementById('auth-stat-questions-val');
  const mobUEl = document.getElementById('mob-stat-users-val');
  const mobQEl = document.getElementById('mob-stat-questions-val');
  if (uEl) uEl.textContent = totalUsers > 0 ? `${fmtNum(totalUsers)}+ students` : 'Campus Community';
  if (qEl) qEl.textContent = totalQuestions > 0 ? `${fmtNum(totalQuestions)}+ practice questions` : 'Quizzes · Brain Games';
  if (mobUEl) mobUEl.textContent = totalUsers > 0 ? `${fmtNum(totalUsers)}+ students` : 'Campus Community';
  if (mobQEl) mobQEl.textContent = totalQuestions > 0 ? `${fmtNum(totalQuestions)}+ questions` : 'Quizzes · Brain Games';
}

function renderHubSocialProof(stats) {
  if (stats) updateAuthOnboardingStats(stats);
  const el = document.getElementById('hub-social-proof');
  if (!el || !stats) return;
  const u = Math.max(Number(stats.totalAllUsers || 0), Number(stats.totalUsers || 0));
  const s = Number(stats.totalSolved || 0);
  if (u < 5 && s < 20) return;
  const fmtNum = (n) => n.toLocaleString('uz-UZ').replace(/,/g, ' ');
  const badgeMarkup = `<span class="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0"></span><span>${fmtNum(u)}+ talaba</span><span class="opacity-40">·</span><span>${fmtNum(s)}+ savol</span>`;
  el.innerHTML = badgeMarkup;
  el.classList.remove('hidden');
}

updateAuthOnboardingStats();


export function initSubjects() {
  Object.assign(app, {
    renderSubjects, openSubject, getEffectiveStreakDays,
    renderContinueHero, updateAuthOnboardingStats, renderHubSocialProof
  });

  document.getElementById('view-subjects')?.addEventListener('click', (e) => {
    if (e.target.closest('#subjects-grid')) {
      const qTopic = e.target.closest('[data-quick-topic]');
      if (qTopic) {
        e.stopPropagation();
        app.openQuizStartModal(qTopic.dataset.quickTopic);
        return;
      }
      const btn = e.target.closest('[data-open-subject]');
      if (btn) openSubject(btn.dataset.openSubject);
      return;
    }
  });


}
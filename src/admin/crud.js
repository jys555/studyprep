import { db, doc, setDoc, deleteDoc, writeBatch } from '../shared/firebase.js';
import { state, isAdmin, app } from '../shared/state.js';
import { escapeHtml, formatQuizText, normalizeGlossary, formatSubjectCode } from '../shared/utils.js';

export function initAdminCrud() {
  let adminMsgTimer = null;
  let adminConfirmAction = null;
  let pendingImportData = null;
  let adminSubTab = 'q';

  function slugifyId(str) {
    return String(str || '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 48);
  }

  function showAdminMsg(text, ok = true) {
    const el = document.getElementById('admin-msg');
    el.textContent = text;
    el.className = ok
      ? 'text-xs sm:text-sm font-semibold px-4 py-3 rounded-xl border bg-emerald-50/90 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800 glass-card fade-in'
      : 'text-xs sm:text-sm font-semibold px-4 py-3 rounded-xl border bg-rose-50/90 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800 glass-card fade-in';
    el.classList.remove('hidden');
    if (adminMsgTimer) clearTimeout(adminMsgTimer);
    adminMsgTimer = setTimeout(() => el.classList.add('hidden'), 3500);
  }

  function openAdminConfirm(title, desc, onConfirm) {
    document.getElementById('adm-confirm-title').textContent = title;
    document.getElementById('adm-confirm-desc').textContent = desc;
    adminConfirmAction = onConfirm;
    document.getElementById('admin-confirm-modal').classList.remove('hidden');
  }

  document.getElementById('btn-adm-confirm-cancel')?.addEventListener('click', () => {
    document.getElementById('admin-confirm-modal').classList.add('hidden');
    adminConfirmAction = null;
  });
  document.getElementById('btn-adm-confirm-ok')?.addEventListener('click', async () => {
    const fn = adminConfirmAction;
    adminConfirmAction = null;
    const btn = document.getElementById('btn-adm-confirm-ok');
    btn.disabled = true;
    btn.textContent = 'O‘chirilmoqda...';
    try {
      if (fn) await fn();
    } finally {
      btn.disabled = false;
      btn.textContent = 'O‘chirish';
      document.getElementById('admin-confirm-modal').classList.add('hidden');
    }
  });

  function downloadJson(filename, obj) {
    const blob = new Blob([JSON.stringify(obj, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  function setAdminTab(tab) {
    state.adminTab = tab;
    document.getElementById('admin-msg').classList.add('hidden');
    ['subjects', 'topics', 'questions', 'announcements', 'billboard'].forEach((t) => {
      document.getElementById('admin-sec-' + t)?.classList.toggle('hidden', t !== tab);
    });
    document.querySelectorAll('.admin-tab').forEach((b) => {
      b.className = b.dataset.adminTab === tab
        ? 'admin-tab px-2 py-1.5 sm:px-4 sm:py-2 rounded-full text-[11px] sm:text-sm font-bold bg-[#630ED4] text-white text-center whitespace-nowrap truncate transition cursor-pointer'
        : 'admin-tab px-2 py-1.5 sm:px-4 sm:py-2 rounded-full text-[11px] sm:text-sm font-bold glass-sub text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white text-center whitespace-nowrap truncate transition cursor-pointer';
    });
    if (tab === 'billboard') app.renderAdminBillboard?.();
    renderAdminPage();
  }

  function setAdminSubTab(sub) {
    adminSubTab = sub;
    document.getElementById('adm-panel-q').classList.toggle('hidden', sub !== 'q');
    document.getElementById('adm-panel-g').classList.toggle('hidden', sub !== 'g');
    document.getElementById('btn-subtab-q').className = sub === 'q'
      ? 'px-3 py-1.5 rounded-lg text-xs font-bold bg-[#630ED4] text-white'
      : 'px-3 py-1.5 rounded-lg text-xs font-bold text-slate-600 dark:text-slate-300';
    document.getElementById('btn-subtab-g').className = sub === 'g'
      ? 'px-3 py-1.5 rounded-lg text-xs font-bold bg-[#630ED4] text-white'
      : 'px-3 py-1.5 rounded-lg text-xs font-bold text-slate-600 dark:text-slate-300';
  }
  document.getElementById('btn-subtab-q')?.addEventListener('click', () => setAdminSubTab('q'));
  document.getElementById('btn-subtab-g')?.addEventListener('click', () => setAdminSubTab('g'));

  async function renderAdminPage() {
    const subjOpts = state.subjects.map((s) => `<option value="${escapeHtml(s.id)}">${escapeHtml(s.title)}</option>`).join('');
    document.getElementById('adm-topic-subj').innerHTML = subjOpts;

    const filterSel = document.getElementById('adm-topic-filter-subj');
    const prevFilter = filterSel.value || 'all';
    filterSel.innerHTML = `<option value="all">Barcha fanlar</option>` + subjOpts;
    if ([...filterSel.options].some((o) => o.value === prevFilter)) filterSel.value = prevFilter;

    // Subject quick-filter for Questions tab
    const qSubjSel = document.getElementById('adm-q-subj-filter');
    if (qSubjSel) {
      const prevQSubj = qSubjSel.value || 'all';
      qSubjSel.innerHTML = `<option value="all">Barcha fanlar</option>` + subjOpts;
      if ([...qSubjSel.options].some((o) => o.value === prevQSubj)) qSubjSel.value = prevQSubj;
    }

    const qTopicSel = document.getElementById('adm-q-topic');
    const prevVal = qTopicSel.value;
    const qSubjVal = qSubjSel ? qSubjSel.value : 'all';
    const qTopicPool = qSubjVal === 'all' ? state.topicMetas : state.topicMetas.filter((t) => t.subjectId === qSubjVal);
    qTopicSel.innerHTML = qTopicPool.map((t) => `<option value="${escapeHtml(t.id)}">${escapeHtml(t.num ? `${t.num}-mavzu · ${t.title}` : t.title)}</option>`).join('');
    if (prevVal && qTopicPool.some((t) => t.id === prevVal)) qTopicSel.value = prevVal;

    // Subjects list (searchable + compact rows)
    const subjQ = (document.getElementById('adm-subj-search')?.value || '').trim().toLowerCase();
    const filteredSubjs = subjQ
      ? state.subjects.filter((s) => `${s.title} ${s.id} ${s.code || ''}`.toLowerCase().includes(subjQ))
      : state.subjects;
    const subjCntEl = document.getElementById('adm-subj-count');
    if (subjCntEl) subjCntEl.textContent = `${filteredSubjs.length} ta`;

    document.getElementById('admin-subjects-list').innerHTML = filteredSubjs.length
      ? filteredSubjs.map((s) => {
          const origIdx = state.subjects.findIndex((x) => x.id === s.id);
          const tCount = state.topicMetas.filter((t) => t.subjectId === s.id).length;
          const qSum = state.topicMetas.filter((t) => t.subjectId === s.id).reduce((sum, t) => sum + (t.questionCount || 0), 0);
          return `
          <div class="glass-card rounded-xl px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2.5 hover:border-[#630ED4]/30 transition">
            <div class="min-w-0 flex-1">
              <div class="flex flex-wrap items-center gap-2">
                <h4 class="text-sm font-extrabold text-slate-900 dark:text-white truncate">${escapeHtml(s.title)}</h4>
                <span class="px-2 py-0.5 rounded-full glass-sub font-mono text-[10px] font-bold text-[#630ED4] dark:text-violet-300 shrink-0">${escapeHtml(s.id)}</span>
              </div>
              <p class="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">${escapeHtml(formatSubjectCode(s))} · ${tCount} mavzu · ${qSum} savol</p>
            </div>
            <div class="flex items-center gap-1 shrink-0">
              <button type="button" data-move-subj="${escapeHtml(s.id)}" data-dir="-1" title="Yuqoriga" ${origIdx <= 0 ? 'disabled' : ''} class="w-7 h-7 rounded-full glass-icon-btn text-slate-600 dark:text-slate-300 flex items-center justify-center disabled:opacity-30 cursor-pointer"><span class="material-symbols-outlined text-[15px]">arrow_upward</span></button>
              <button type="button" data-move-subj="${escapeHtml(s.id)}" data-dir="1" title="Pastga" ${origIdx === state.subjects.length - 1 ? 'disabled' : ''} class="w-7 h-7 rounded-full glass-icon-btn text-slate-600 dark:text-slate-300 flex items-center justify-center disabled:opacity-30 cursor-pointer"><span class="material-symbols-outlined text-[15px]">arrow_downward</span></button>
              <button type="button" data-open-subj-topics="${escapeHtml(s.id)}" class="px-2.5 py-1 rounded-full glass-sub text-[11px] font-bold text-slate-700 dark:text-slate-200 hover:text-[#630ED4] dark:hover:text-violet-300 transition cursor-pointer">Mavzular →</button>
              <button type="button" data-export-subj="${escapeHtml(s.id)}" title="Eksport" class="w-7 h-7 rounded-full glass-icon-btn text-slate-600 dark:text-slate-300 flex items-center justify-center cursor-pointer"><span class="material-symbols-outlined text-[15px]">download</span></button>
              <button type="button" data-edit-subj="${escapeHtml(s.id)}" title="Tahrirlash" class="w-7 h-7 rounded-full glass-icon-btn text-[#630ED4] dark:text-violet-300 flex items-center justify-center cursor-pointer"><span class="material-symbols-outlined text-[15px]">edit</span></button>
              <button type="button" data-del-subj="${escapeHtml(s.id)}" title="O‘chirish" class="w-7 h-7 rounded-full glass-icon-btn text-[#BA1A1A] dark:text-rose-400 flex items-center justify-center cursor-pointer"><span class="material-symbols-outlined text-[15px]">delete</span></button>
            </div>
          </div>`;
        }).join('')
      : '<div class="glass-card rounded-xl p-6 text-center text-xs font-semibold text-slate-500">Mos fan topilmadi.</div>';

    // Topics list (subject filter + search + compact rows)
    const fSubj = filterSel.value;
    const topicQ = (document.getElementById('adm-topic-search')?.value || '').trim().toLowerCase();
    let listTopics = fSubj === 'all' ? state.topicMetas : state.topicMetas.filter((t) => t.subjectId === fSubj);
    if (topicQ) {
      listTopics = listTopics.filter((t) => `${t.title} ${t.id} ${t.subtitle || ''}`.toLowerCase().includes(topicQ));
    }
    const topicCntEl = document.getElementById('adm-topic-count');
    if (topicCntEl) topicCntEl.textContent = `${listTopics.length} ta`;

    document.getElementById('admin-topics-list').innerHTML = listTopics.length
      ? listTopics.map((t, idx) => `
          <div class="glass-card rounded-xl px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2.5 hover:border-[#630ED4]/30 transition">
            <div class="min-w-0 flex-1">
              <div class="flex flex-wrap items-center gap-2">
                <h4 class="text-sm font-extrabold text-slate-900 dark:text-white truncate">${escapeHtml(t.title)}</h4>
                <span class="px-2 py-0.5 rounded-full glass-sub font-mono text-[10px] font-bold text-[#630ED4] dark:text-violet-300 shrink-0">${escapeHtml(t.id)}</span>
              </div>
              <p class="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">${escapeHtml(t.num || '')}-mavzu${t.subtitle ? ' · ' + escapeHtml(t.subtitle) : ''} · ${t.questionCount || 0} savol</p>
            </div>
            <div class="flex items-center gap-1 shrink-0">
              <button type="button" data-move-topic="${escapeHtml(t.id)}" data-dir="-1" title="Yuqoriga" ${idx === 0 ? 'disabled' : ''} class="w-7 h-7 rounded-full glass-icon-btn text-slate-600 dark:text-slate-300 flex items-center justify-center disabled:opacity-30 cursor-pointer"><span class="material-symbols-outlined text-[15px]">arrow_upward</span></button>
              <button type="button" data-move-topic="${escapeHtml(t.id)}" data-dir="1" title="Pastga" ${idx === listTopics.length - 1 ? 'disabled' : ''} class="w-7 h-7 rounded-full glass-icon-btn text-slate-600 dark:text-slate-300 flex items-center justify-center disabled:opacity-30 cursor-pointer"><span class="material-symbols-outlined text-[15px]">arrow_downward</span></button>
              <button type="button" data-open-topic-q="${escapeHtml(t.id)}" class="px-2.5 py-1 rounded-full glass-sub text-[11px] font-bold text-slate-700 dark:text-slate-200 hover:text-[#630ED4] dark:hover:text-violet-300 transition cursor-pointer">Savollar →</button>
              <button type="button" data-export-topic="${escapeHtml(t.id)}" title="Eksport" class="w-7 h-7 rounded-full glass-icon-btn text-slate-600 dark:text-slate-300 flex items-center justify-center cursor-pointer"><span class="material-symbols-outlined text-[15px]">download</span></button>
              <button type="button" data-edit-topic="${escapeHtml(t.id)}" title="Tahrirlash" class="w-7 h-7 rounded-full glass-icon-btn text-[#630ED4] dark:text-violet-300 flex items-center justify-center cursor-pointer"><span class="material-symbols-outlined text-[15px]">edit</span></button>
              <button type="button" data-del-topic="${escapeHtml(t.id)}" title="O‘chirish" class="w-7 h-7 rounded-full glass-icon-btn text-[#BA1A1A] dark:text-rose-400 flex items-center justify-center cursor-pointer"><span class="material-symbols-outlined text-[15px]">delete</span></button>
            </div>
          </div>`).join('')
      : '<div class="glass-card rounded-xl p-6 text-center text-xs font-semibold text-slate-500">Mos mavzu topilmadi.</div>';

    if (state.adminTab === 'questions' && qTopicSel.value) {
      await renderAdminQuestions(qTopicSel.value);
    }
  }

  function syncCategoriesFromQuestions(qs) {
    const cats = [{ id: 'all', label: 'Barchasi' }];
    qs.forEach((q) => {
      const cid = q.cat || 'general';
      if (!cats.some((c) => c.id === cid)) {
        cats.push({ id: cid, label: q.catLabel || 'Umumiy' });
      }
    });
    return cats;
  }

  async function renderAdminQuestions(topicId) {
    const data = await app.loadTopicData(topicId);
    const qs = data.questions || [];
    const gloss = normalizeGlossary(data.glossary);
    document.getElementById('adm-q-count').textContent = qs.length;
    document.getElementById('adm-g-count').textContent = gloss.length;

    const catFilterSel = document.getElementById('adm-q-cat-filter');
    const prevCat = catFilterSel.value || 'all';
    const cats = syncCategoriesFromQuestions(qs);
    catFilterSel.innerHTML = cats.map((c) => `<option value="${escapeHtml(c.id)}">${escapeHtml(c.label)}</option>`).join('');
    if (cats.some((c) => c.id === prevCat)) catFilterSel.value = prevCat;

    const searchTxt = (document.getElementById('adm-q-search').value || '').trim().toLowerCase();
    const activeCat = catFilterSel.value;
    const filteredQs = qs.filter((q) => {
      if (activeCat !== 'all' && q.cat !== activeCat) return false;
      if (searchTxt && !`${q.q} ${(q.opts || []).join(' ')} ${q.catLabel || ''}`.toLowerCase().includes(searchTxt)) return false;
      return true;
    });

    const letters = ['A', 'B', 'C', 'D', 'E', 'F'];
    document.getElementById('admin-questions-list').innerHTML = filteredQs.length
      ? filteredQs.map((q, idx) => {
          const optsHtml = (q.opts || []).map((opt, oi) => {
            const isAns = Number(q.ans) === oi;
            return `<div class="px-2.5 py-1.5 rounded-lg text-[11px] leading-snug flex items-start gap-1.5 ${isAns ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 font-bold' : 'glass-sub text-slate-600 dark:text-slate-300'}"><span class="font-mono font-extrabold shrink-0">${letters[oi] || (oi + 1)}.</span><span class="min-w-0 break-words">${formatQuizText(opt)}</span></div>`;
          }).join('');
          return `
          <div class="glass-card rounded-xl p-3.5 space-y-2.5 hover:border-[#630ED4]/30 transition">
            <div class="flex items-start justify-between gap-2.5">
              <div class="flex flex-wrap items-center gap-1.5 min-w-0">
                <span class="px-2 py-0.5 rounded-md glass-sub font-mono text-[10px] font-extrabold text-[#630ED4] dark:text-violet-300">#${idx + 1}</span>
                <span class="px-2 py-0.5 rounded-full glass-sub text-[10px] font-bold text-slate-500 dark:text-slate-400 truncate max-w-[180px]">${escapeHtml(q.catLabel || 'Umumiy')}</span>
              </div>
              <div class="flex items-center gap-1 shrink-0">
                <button type="button" data-edit-q="${escapeHtml(q.id)}" title="Tahrirlash" class="w-7 h-7 rounded-full glass-icon-btn text-[#630ED4] dark:text-violet-300 flex items-center justify-center cursor-pointer"><span class="material-symbols-outlined text-[15px]">edit</span></button>
                <button type="button" data-del-q="${escapeHtml(q.id)}" title="O‘chirish" class="w-7 h-7 rounded-full glass-icon-btn text-[#BA1A1A] dark:text-rose-400 flex items-center justify-center cursor-pointer"><span class="material-symbols-outlined text-[15px]">delete</span></button>
              </div>
            </div>
            <div class="font-bold text-[13px] text-slate-900 dark:text-white leading-snug break-words">${formatQuizText(q.q)}</div>
            ${optsHtml ? `<div class="grid grid-cols-1 sm:grid-cols-2 gap-1.5">${optsHtml}</div>` : ''}
            ${q.exp ? `<p class="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 pt-0.5 border-t border-slate-200/50 dark:border-white/5">${formatQuizText(q.exp)}</p>` : ''}
          </div>`;
        }).join('')
      : '<div class="glass-card rounded-xl p-6 text-center text-xs font-semibold text-slate-500">Mos savollar topilmadi.</div>';

    document.getElementById('admin-glossary-list').innerHTML = gloss.length
      ? gloss.map((g, idx) => `
          <div class="glass-card rounded-xl px-3.5 py-2.5 flex items-start justify-between gap-2.5 hover:border-[#630ED4]/30 transition">
            <div class="min-w-0 flex-1">
              <div class="font-bold text-sm text-slate-900 dark:text-white">${formatQuizText(g.term)}</div>
              <p class="text-xs text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">${formatQuizText(g.def)}</p>
            </div>
            <div class="flex items-center gap-1 shrink-0">
              <button type="button" data-edit-g="${idx}" title="Tahrirlash" class="w-7 h-7 rounded-full glass-icon-btn text-[#630ED4] dark:text-violet-300 flex items-center justify-center cursor-pointer"><span class="material-symbols-outlined text-[15px]">edit</span></button>
              <button type="button" data-del-g="${idx}" title="O‘chirish" class="w-7 h-7 rounded-full glass-icon-btn text-[#BA1A1A] dark:text-rose-400 flex items-center justify-center cursor-pointer"><span class="material-symbols-outlined text-[15px]">delete</span></button>
            </div>
          </div>`).join('')
      : '<div class="glass-card rounded-xl p-6 text-center text-xs font-semibold text-slate-500">Konspekt atamalari yo‘q.</div>';
  }

  document.querySelectorAll('.admin-tab').forEach((b) => {
    b.addEventListener('click', () => setAdminTab(b.dataset.adminTab));
  });

  document.getElementById('adm-topic-filter-subj')?.addEventListener('change', renderAdminPage);
  document.getElementById('adm-subj-search')?.addEventListener('input', renderAdminPage);
  document.getElementById('adm-topic-search')?.addEventListener('input', renderAdminPage);
  document.getElementById('adm-q-subj-filter')?.addEventListener('change', () => {
    renderAdminPage();
    const tid = document.getElementById('adm-q-topic')?.value;
    if (tid) renderAdminQuestions(tid);
  });
  document.getElementById('adm-q-topic')?.addEventListener('change', (e) => {
    if (e.target.value) renderAdminQuestions(e.target.value);
  });
  document.getElementById('adm-q-search')?.addEventListener('input', () => {
    const tid = document.getElementById('adm-q-topic').value;
    if (tid) renderAdminQuestions(tid);
  });
  document.getElementById('adm-q-cat-filter')?.addEventListener('change', () => {
    const tid = document.getElementById('adm-q-topic').value;
    if (tid) renderAdminQuestions(tid);
  });

  // Auto-slugify IDs when adding new items
  document.getElementById('adm-subj-title')?.addEventListener('input', (e) => {
    const idInp = document.getElementById('adm-subj-id');
    if (!idInp.readOnly) idInp.value = slugifyId(e.target.value);
  });
  document.getElementById('adm-topic-title')?.addEventListener('input', (e) => {
    const idInp = document.getElementById('adm-topic-id');
    if (!idInp.readOnly) idInp.value = slugifyId(e.target.value);
  });

  // Helper: Selective Subject & Topic Picker UI inside #admin-import-modal (used for BOTH Export & Import)
  function renderSelectiveBundlePicker(subjects, topics, { mode = 'import' } = {}) {
    const isImport = mode === 'import';
    const existingTopicSet = new Set(state.topicMetas.map((x) => x.id));
    const topicsBySubj = new Map();
    for (const s of subjects) topicsBySubj.set(s.id, []);
    for (const t of topics) {
      if (!topicsBySubj.has(t.subjectId)) topicsBySubj.set(t.subjectId, []);
      topicsBySubj.get(t.subjectId).push(t);
    }

    const summaryEl = document.getElementById('adm-imp-summary');
    summaryEl.innerHTML = `
      <div class="flex items-center justify-between gap-2 pb-1 border-b border-slate-200/70 dark:border-slate-700/70">
        <span id="adm-imp-sel-count" class="text-xs font-bold text-[#630ED4] dark:text-violet-300">Tanlangan: ${topics.length} ta mavzu</span>
        <div class="flex items-center gap-1.5">
          <button type="button" data-sel-all="1" class="px-2 py-1 rounded-lg glass-sub text-[11px] font-bold text-slate-700 dark:text-slate-200 cursor-pointer">Barchasi</button>
          <button type="button" data-sel-all="0" class="px-2 py-1 rounded-lg glass-sub text-[11px] font-bold text-slate-500 dark:text-slate-400 cursor-pointer">Tozalash</button>
        </div>
      </div>
      <div class="space-y-2.5 pt-1">
        ${subjects.map((s) => {
          const list = topicsBySubj.get(s.id) || [];
          return `
            <div class="rounded-xl glass-sub p-3 space-y-2" data-picker-subj-wrap="${escapeHtml(s.id)}">
              <label class="flex items-center justify-between gap-2 cursor-pointer">
                <span class="inline-flex items-center gap-2 min-w-0">
                  <input type="checkbox" class="adm-pick-subj w-4 h-4 accent-[#630ED4]" value="${escapeHtml(s.id)}" checked>
                  <span class="font-extrabold text-xs sm:text-sm text-slate-900 dark:text-white truncate">${escapeHtml(s.title || s.id)}</span>
                </span>
                <span class="text-[11px] font-semibold text-slate-500 shrink-0">${list.length} mavzu</span>
              </label>
              ${list.length ? `
                <div class="pl-5 space-y-1.5">
                  ${list.map((t) => {
                    const qLen = isImport ? (t.questions || []).length : Number(t.questionCount || 0);
                    const badge = isImport
                      ? (existingTopicSet.has(t.id)
                        ? '<span class="px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-700 dark:text-amber-300 text-[10px] font-bold shrink-0">Yangilanadi</span>'
                        : '<span class="px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold shrink-0">Yangi</span>')
                      : '';
                    return `
                      <label class="flex items-center justify-between gap-2 text-xs cursor-pointer">
                        <span class="inline-flex items-center gap-2 min-w-0">
                          <input type="checkbox" class="adm-pick-topic w-3.5 h-3.5 accent-[#630ED4]" data-subj-id="${escapeHtml(s.id)}" value="${escapeHtml(t.id)}" checked>
                          <span class="text-slate-700 dark:text-slate-200 truncate">${escapeHtml(t.title || t.id)}</span>
                        </span>
                        <span class="inline-flex items-center gap-1.5 shrink-0">
                          <span class="text-[10px] text-slate-500 font-mono">${qLen} savol</span>
                          ${badge}
                        </span>
                      </label>`;
                  }).join('')}
                </div>` : ''}
            </div>`;
        }).join('')}
      </div>`;

    const syncCount = () => {
      const checkedTopics = summaryEl.querySelectorAll('.adm-pick-topic:checked').length;
      const checkedSubjs = summaryEl.querySelectorAll('.adm-pick-subj:checked').length;
      const cEl = document.getElementById('adm-imp-sel-count');
      if (cEl) cEl.textContent = `Tanlangan: ${checkedSubjs} fan · ${checkedTopics} mavzu`;
    };

    summaryEl.querySelectorAll('[data-sel-all]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const val = btn.dataset.selAll === '1';
        summaryEl.querySelectorAll('.adm-pick-subj, .adm-pick-topic').forEach((cb) => { cb.checked = val; });
        syncCount();
      });
    });

    summaryEl.querySelectorAll('.adm-pick-subj').forEach((sCb) => {
      sCb.addEventListener('change', () => {
        const sid = sCb.value;
        summaryEl.querySelectorAll(`.adm-pick-topic[data-subj-id="${CSS.escape(sid)}"]`).forEach((tCb) => {
          tCb.checked = sCb.checked;
        });
        syncCount();
      });
    });

    summaryEl.querySelectorAll('.adm-pick-topic').forEach((tCb) => {
      tCb.addEventListener('change', () => {
        const sid = tCb.dataset.subjId;
        const siblings = [...summaryEl.querySelectorAll(`.adm-pick-topic[data-subj-id="${CSS.escape(sid)}"]`)];
        const sCb = summaryEl.querySelector(`.adm-pick-subj[value="${CSS.escape(sid)}"]`);
        if (sCb) sCb.checked = siblings.some((x) => x.checked);
        syncCount();
      });
    });

    syncCount();
  }

  // Selective Export (choose subjects/topics before downloading JSON)
  document.addEventListener('click', (e) => {
    if (!e.target.closest('#btn-export-all')) return;
    if (!isAdmin()) return;
    pendingImportData = { type: 'export' };
    const titleEl = document.getElementById('adm-imp-title');
    const confirmBtn = document.getElementById('btn-adm-imp-confirm');
    if (titleEl) titleEl.textContent = 'JSON eksport — fan va mavzularni tanlang';
    if (confirmBtn) confirmBtn.textContent = 'Eksport qilish';
    renderSelectiveBundlePicker(state.subjects, state.topicMetas, { mode: 'export' });
    document.getElementById('admin-import-modal').classList.remove('hidden');
  });

  // Selective JSON File Import with Subject/Topic Checkboxes + Atomic writeBatch
  document.addEventListener('change', async (e) => {
    if (e.target.id !== 'adm-file-import') return;
    const file = e.target.files[0];
    if (!file || !isAdmin()) return;
    try {
      const data = JSON.parse(await file.text());
      const titleEl = document.getElementById('adm-imp-title');
      const confirmBtn = document.getElementById('btn-adm-imp-confirm');
      if (titleEl) titleEl.textContent = 'JSON import — mavzularni tanlang';
      if (confirmBtn) confirmBtn.textContent = 'Tanlanganlarni yuklash';

      if (data.subjects && data.topics) {
        pendingImportData = { type: 'bundle', data };
        renderSelectiveBundlePicker(data.subjects, data.topics, { mode: 'import' });
        document.getElementById('admin-import-modal').classList.remove('hidden');
      } else if (Array.isArray(data)) {
        const topicId = document.getElementById('adm-q-topic').value;
        if (!topicId) throw new Error('Avval mavzu yarating');
        pendingImportData = { type: 'questions', topicId, data };
        document.getElementById('adm-imp-summary').innerHTML = `
          <div class="p-3 rounded-xl glass-sub"><b>Mavzu:</b> ${escapeHtml(topicId)}</div>
          <div class="p-3 rounded-xl glass-sub"><b>Qo‘shiladigan savollar:</b> ${data.length} ta</div>`;
        document.getElementById('admin-import-modal').classList.remove('hidden');
      } else {
        throw new Error('Noto‘g‘ri JSON format');
      }
    } catch (err) {
      showAdminMsg('Xatolik: ' + err.message, false);
    }
    e.target.value = '';
  });

  const closeImportModal = () => {
    pendingImportData = null;
    document.getElementById('admin-import-modal').classList.add('hidden');
  };
  document.getElementById('btn-adm-imp-close')?.addEventListener('click', closeImportModal);
  document.getElementById('btn-adm-imp-cancel')?.addEventListener('click', closeImportModal);
  document.getElementById('btn-adm-imp-confirm')?.addEventListener('click', async () => {
    if (!pendingImportData || !isAdmin()) return;
    const btn = document.getElementById('btn-adm-imp-confirm');
    const origLabel = btn.textContent;
    btn.disabled = true;
    btn.textContent = pendingImportData.type === 'export' ? 'Tayyorlanmoqda...' : 'Yuklanmoqda...';
    try {
      const summaryEl = document.getElementById('adm-imp-summary');
      if (pendingImportData.type === 'export') {
        const selSubjIds = new Set([...summaryEl.querySelectorAll('.adm-pick-subj:checked')].map((c) => c.value));
        const selTopicIds = new Set([...summaryEl.querySelectorAll('.adm-pick-topic:checked')].map((c) => c.value));
        const selTopics = state.topicMetas.filter((m) => selTopicIds.has(m.id));
        for (const t of selTopics) selSubjIds.add(t.subjectId);
        const selSubjs = state.subjects.filter((s) => selSubjIds.has(s.id));
        if (!selSubjs.length && !selTopics.length) {
          throw new Error('Kamida bitta fan yoki mavzuni tanlang');
        }
        const topicsOut = [];
        for (const m of selTopics) {
          const td = await app.loadTopicData(m.id);
          topicsOut.push({ ...m, questions: td.questions || [], glossary: td.glossary || [] });
        }
        const fname = selSubjs.length === 1 ? `studyprep_${selSubjs[0].id}.json` : 'studyprep_backup.json';
        downloadJson(fname, { subjects: selSubjs, topics: topicsOut });
        showAdminMsg(`${selSubjs.length} ta fan va ${topicsOut.length} ta mavzu eksport qilindi!`);
      } else if (pendingImportData.type === 'bundle') {
        const { subjects, topics } = pendingImportData.data;
        const selSubjIds = new Set([...summaryEl.querySelectorAll('.adm-pick-subj:checked')].map((c) => c.value));
        const selTopicIds = new Set([...summaryEl.querySelectorAll('.adm-pick-topic:checked')].map((c) => c.value));
        const chosenTopics = topics.filter((t) => selTopicIds.has(t.id));
        for (const t of chosenTopics) selSubjIds.add(t.subjectId);
        const chosenSubjs = subjects.filter((s) => selSubjIds.has(s.id));
        if (!chosenSubjs.length && !chosenTopics.length) {
          throw new Error('Import qilish uchun kamida bitta fan yoki mavzuni tanlang');
        }
        let batch = writeBatch(db);
        let ops = 0;
        const commitIfFull = async () => {
          if (ops >= 400) { await batch.commit(); batch = writeBatch(db); ops = 0; }
        };
        for (const s of chosenSubjs) {
          batch.set(doc(db, 'subjects', s.id), s, { merge: true });
          ops++; await commitIfFull();
        }
        for (const t of chosenTopics) {
          const qs = t.questions || [];
          const meta = {
            id: t.id, subjectId: t.subjectId, order: t.order || 1,
            badge: t.badge || '', title: t.title || '', desc: t.desc || '',
            categories: t.categories || syncCategoriesFromQuestions(qs),
            questionCount: qs.length,
            problemCount: qs.filter((q) => q.cat === 'masalalar').length
          };
          const payload = { questions: qs, glossary: normalizeGlossary(t.glossary) };
          batch.set(doc(db, 'topic_meta', t.id), meta, { merge: true });
          batch.set(doc(db, 'topic_data', t.id), payload, { merge: true });
          state.topicDataCache[t.id] = payload;
          ops += 2; await commitIfFull();
        }
        if (ops > 0) await batch.commit();
        await app.loadCatalogMeta();
        renderAdminPage();
        showAdminMsg(`${chosenSubjs.length} ta fan va ${chosenTopics.length} ta mavzu bazaga yuklandi!`);
      } else {
        await appendQuestionsToTopic(pendingImportData.topicId, pendingImportData.data);
        await renderAdminQuestions(pendingImportData.topicId);
        showAdminMsg(`${pendingImportData.data.length} ta savol yuklandi!`);
      }
      closeImportModal();
    } catch (err) {
      showAdminMsg('Xatolik: ' + err.message, false);
    } finally {
      btn.disabled = false;
      btn.textContent = origLabel || 'Tasdiqlash';
    }
  });

  // Subjects CRUD + Reorder + Cascade Delete + Drill-down
  document.getElementById('form-subj-crud')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!isAdmin()) return;
    const sid = document.getElementById('adm-subj-id').value.trim();
    const existing = state.subjects.find((x) => x.id === sid);
    const selectedFacs = [...document.querySelectorAll('.adm-subj-fac:checked')].map((c) => c.value);
    const subj = {
      id: sid,
      code: document.getElementById('adm-subj-code').value.trim(),
      title: document.getElementById('adm-subj-title').value.trim(),
      desc: document.getElementById('adm-subj-desc').value.trim(),
      semester: Number(document.getElementById('adm-subj-semester')?.value || 1),
      faculties: selectedFacs.length ? selectedFacs : ['ALL'],
      order: existing ? existing.order : state.subjects.length + 1
    };
    try {
      await setDoc(doc(db, 'subjects', subj.id), subj, { merge: true });
      await app.loadCatalogMeta();
      e.target.reset();
      document.getElementById('adm-subj-id').readOnly = false;
      document.getElementById('subj-form-title').textContent = 'Yangi fan qo‘shish';
      document.getElementById('btn-subj-cancel').classList.add('hidden');
      renderAdminPage();
      showAdminMsg(`"${subj.title}" fani saqlandi!`);
    } catch (err) { showAdminMsg('Xatolik: ' + err.message, false); }
  });

  document.getElementById('btn-subj-cancel')?.addEventListener('click', () => {
    document.getElementById('form-subj-crud').reset();
    document.getElementById('adm-subj-id').readOnly = false;
    document.getElementById('subj-form-title').textContent = 'Yangi fan qo‘shish';
    document.getElementById('btn-subj-cancel').classList.add('hidden');
  });

  document.getElementById('admin-subjects-list')?.addEventListener('click', async (e) => {
    const moveBtn = e.target.closest('[data-move-subj]');
    const drillBtn = e.target.closest('[data-drill-subj]');
    const expBtn = e.target.closest('[data-exp-subj]');
    const editBtn = e.target.closest('[data-edit-subj]');
    const delBtn = e.target.closest('[data-del-subj]');

    if (moveBtn) {
      const sid = moveBtn.dataset.moveSubj;
      const dir = Number(moveBtn.dataset.dir);
      const idx = state.subjects.findIndex((x) => x.id === sid);
      const target = idx + dir;
      if (idx < 0 || target < 0 || target >= state.subjects.length) return;
      const batch = writeBatch(db);
      const a = state.subjects[idx], b = state.subjects[target];
      batch.set(doc(db, 'subjects', a.id), { order: target + 1 }, { merge: true });
      batch.set(doc(db, 'subjects', b.id), { order: idx + 1 }, { merge: true });
      await batch.commit();
      await app.loadCatalogMeta();
      renderAdminPage();
    } else if (drillBtn) {
      const sid = drillBtn.dataset.drillSubj;
      document.getElementById('adm-topic-filter-subj').value = sid;
      document.getElementById('adm-topic-subj').value = sid;
      setAdminTab('topics');
    } else if (expBtn) {
      const s = state.subjects.find((x) => x.id === expBtn.dataset.expSubj);
      if (!s) return;
      const metas = state.topicMetas.filter((t) => t.subjectId === s.id);
      const topicsOut = [];
      for (const m of metas) {
        const td = await app.loadTopicData(m.id);
        topicsOut.push({ ...m, questions: td.questions || [], glossary: td.glossary || [] });
      }
      downloadJson(`${s.id}.json`, { subjects: [s], topics: topicsOut });
    } else if (editBtn) {
      const s = state.subjects.find((x) => x.id === editBtn.dataset.editSubj);
      if (!s) return;
      document.getElementById('adm-subj-id').value = s.id;
      document.getElementById('adm-subj-id').readOnly = true;
      document.getElementById('adm-subj-code').value = s.code || '';
      document.getElementById('adm-subj-title').value = s.title || '';
      document.getElementById('adm-subj-desc').value = s.desc || '';
      const semSel = document.getElementById('adm-subj-semester');
      if (semSel) semSel.value = String(s.semester || 1);
      const curFacs = Array.isArray(s.faculties) && s.faculties.length ? s.faculties : ['ALL'];
      document.querySelectorAll('.adm-subj-fac').forEach((cb) => { cb.checked = curFacs.includes(cb.value); });
      document.getElementById('subj-form-title').textContent = 'Fanni tahrirlash';
      document.getElementById('btn-subj-cancel').classList.remove('hidden');
    } else if (delBtn) {
      const sid = delBtn.dataset.delSubj;
      const s = state.subjects.find((x) => x.id === sid);
      const linked = state.topicMetas.filter((t) => t.subjectId === sid);
      const qTotal = linked.reduce((sum, t) => sum + (t.questionCount || 0), 0);
      openAdminConfirm(
        `"${s ? s.title : sid}" fanini o‘chirish`,
        `Bu fan bilan birga unga tegishli ${linked.length} ta mavzu va ${qTotal} ta savol ham butunlay o‘chadi.`,
        async () => {
          const batch = writeBatch(db);
          batch.delete(doc(db, 'subjects', sid));
          linked.forEach((t) => {
            batch.delete(doc(db, 'topic_meta', t.id));
            batch.delete(doc(db, 'topic_data', t.id));
            delete state.topicDataCache[t.id];
          });
          await batch.commit();
          await app.loadCatalogMeta();
          renderAdminPage();
          showAdminMsg('Fan va unga tegishli barcha mavzular o‘chirildi.');
        }
      );
    }
  });

  // Topics CRUD + Reorder + Cascade Delete + Drill-down
  document.getElementById('form-topic-crud')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!isAdmin()) return;
    const tid = document.getElementById('adm-topic-id').value.trim();
    const existing = state.topicMetas.find((t) => t.id === tid);
    const meta = {
      id: tid,
      subjectId: document.getElementById('adm-topic-subj').value,
      badge: document.getElementById('adm-topic-badge').value.trim(),
      title: document.getElementById('adm-topic-title').value.trim(),
      desc: document.getElementById('adm-topic-desc').value.trim(),
      order: existing ? existing.order : state.topicMetas.length + 1,
      categories: existing ? existing.categories : [{ id: 'all', label: 'Barchasi' }],
      questionCount: existing ? (existing.questionCount || 0) : 0
    };
    try {
      await setDoc(doc(db, 'topic_meta', tid), meta, { merge: true });
      if (!existing) await setDoc(doc(db, 'topic_data', tid), { questions: [], glossary: [] }, { merge: true });
      await app.loadCatalogMeta();
      e.target.reset();
      document.getElementById('adm-topic-id').readOnly = false;
      document.getElementById('topic-form-title').textContent = 'Yangi mavzu qo‘shish';
      document.getElementById('btn-topic-cancel').classList.add('hidden');
      renderAdminPage();
      showAdminMsg(`"${meta.title}" mavzusi saqlandi!`);
    } catch (err) { showAdminMsg('Xatolik: ' + err.message, false); }
  });

  document.getElementById('btn-topic-cancel')?.addEventListener('click', () => {
    document.getElementById('form-topic-crud').reset();
    document.getElementById('adm-topic-id').readOnly = false;
    document.getElementById('topic-form-title').textContent = 'Yangi mavzu qo‘shish';
    document.getElementById('btn-topic-cancel').classList.add('hidden');
  });

  document.getElementById('admin-topics-list')?.addEventListener('click', async (e) => {
    const moveBtn = e.target.closest('[data-move-topic]');
    const drillBtn = e.target.closest('[data-drill-topic]');
    const expBtn = e.target.closest('[data-exp-topic]');
    const editBtn = e.target.closest('[data-edit-topic]');
    const delBtn = e.target.closest('[data-del-topic]');

    if (moveBtn) {
      const tid = moveBtn.dataset.moveTopic;
      const dir = Number(moveBtn.dataset.dir);
      const activeSubjFilter = document.getElementById('adm-topic-filter-subj').value;
      const list = activeSubjFilter === 'all' ? state.topicMetas : state.topicMetas.filter((t) => t.subjectId === activeSubjFilter);
      const idx = list.findIndex((x) => x.id === tid);
      const target = idx + dir;
      if (idx < 0 || target < 0 || target >= list.length) return;
      const batch = writeBatch(db);
      const a = list[idx], b = list[target];
      const ordA = a.order || idx + 1;
      const ordB = b.order || target + 1;
      batch.set(doc(db, 'topic_meta', a.id), { order: ordB === ordA ? target + 1 : ordB }, { merge: true });
      batch.set(doc(db, 'topic_meta', b.id), { order: ordB === ordA ? idx + 1 : ordA }, { merge: true });
      await batch.commit();
      await app.loadCatalogMeta();
      renderAdminPage();
    } else if (drillBtn) {
      document.getElementById('adm-q-topic').value = drillBtn.dataset.drillTopic;
      setAdminTab('questions');
    } else if (expBtn) {
      const m = state.topicMetas.find((x) => x.id === expBtn.dataset.expTopic);
      if (!m) return;
      const td = await app.loadTopicData(m.id);
      const s = state.subjects.find((x) => x.id === m.subjectId);
      downloadJson(`${m.id}.json`, { subjects: s ? [s] : [], topics: [{ ...m, questions: td.questions || [], glossary: td.glossary || [] }] });
    } else if (editBtn) {
      const t = state.topicMetas.find((x) => x.id === editBtn.dataset.editTopic);
      if (!t) return;
      document.getElementById('adm-topic-subj').value = t.subjectId;
      document.getElementById('adm-topic-id').value = t.id;
      document.getElementById('adm-topic-id').readOnly = true;
      document.getElementById('adm-topic-badge').value = t.badge || '';
      document.getElementById('adm-topic-title').value = t.title || '';
      document.getElementById('adm-topic-desc').value = t.desc || '';
      document.getElementById('topic-form-title').textContent = 'Mavzuni tahrirlash';
      document.getElementById('btn-topic-cancel').classList.remove('hidden');
    } else if (delBtn) {
      const tid = delBtn.dataset.delTopic;
      const t = state.topicMetas.find((x) => x.id === tid);
      openAdminConfirm(
        `"${t ? t.title : tid}" mavzusini o‘chirish`,
        `Mavzu va uning ichidagi ${t ? (t.questionCount || 0) : 0} ta savol butunlay o‘chiriladi.`,
        async () => {
          const batch = writeBatch(db);
          batch.delete(doc(db, 'topic_meta', tid));
          batch.delete(doc(db, 'topic_data', tid));
          await batch.commit();
          delete state.topicDataCache[tid];
          await app.loadCatalogMeta();
          renderAdminPage();
          showAdminMsg('Mavzu va barcha savollari o‘chirildi.');
        }
      );
    }
  });

  async function appendQuestionsToTopic(topicId, newQuestions) {
    const meta = state.topicMetas.find((t) => t.id === topicId);
    const data = await app.loadTopicData(topicId);
    const qs = data.questions || [];
    let maxId = qs.reduce((m, q) => Math.max(m, q.id || 0), 0);

    newQuestions.forEach((nq) => {
      maxId++;
      const catId = (nq.cat || nq.catLabel || 'general').toLowerCase().replace(/[^a-z0-9]+/g, '-');
      qs.push({ id: maxId, cat: catId, catLabel: nq.catLabel || 'Umumiy', q: nq.q, opts: nq.opts, ans: Number(nq.ans), exp: nq.exp });
    });
    const cats = syncCategoriesFromQuestions(qs);
    const batch = writeBatch(db);
    batch.set(doc(db, 'topic_data', topicId), { questions: qs }, { merge: true });
    const pCount = qs.filter((q) => q.cat === 'masalalar').length;
    batch.set(doc(db, 'topic_meta', topicId), { questionCount: qs.length, problemCount: pCount, categories: cats }, { merge: true });
    await batch.commit();
    state.topicDataCache[topicId].questions = qs;
    if (meta) { meta.questionCount = qs.length; meta.problemCount = pCount; meta.categories = cats; }
  }

  document.getElementById('form-q-crud')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!isAdmin()) return;
    const topicId = document.getElementById('adm-q-topic').value;
    if (!topicId) return;
    const editId = document.getElementById('adm-q-edit-id').value;
    const qObj = {
      catLabel: document.getElementById('adm-q-cat').value.trim(),
      q: document.getElementById('adm-q-text').value.trim(),
      opts: [
        document.getElementById('adm-q-a').value.trim(),
        document.getElementById('adm-q-b').value.trim(),
        document.getElementById('adm-q-c').value.trim(),
        document.getElementById('adm-q-d').value.trim()
      ],
      ans: Number(document.getElementById('adm-q-ans').value),
      exp: document.getElementById('adm-q-exp').value.trim()
    };
    try {
      if (editId) {
        const data = await app.loadTopicData(topicId);
        const idx = data.questions.findIndex((x) => x.id === Number(editId));
        if (idx >= 0) {
          const catId = qObj.catLabel.toLowerCase().replace(/[^a-z0-9]+/g, '-');
          data.questions[idx] = { id: Number(editId), cat: catId, ...qObj };
          const cats = syncCategoriesFromQuestions(data.questions);
          const batch = writeBatch(db);
          batch.set(doc(db, 'topic_data', topicId), { questions: data.questions }, { merge: true });
          batch.set(doc(db, 'topic_meta', topicId), { categories: cats }, { merge: true });
          await batch.commit();
          const meta = state.topicMetas.find((m) => m.id === topicId);
          if (meta) meta.categories = cats;
        }
        showAdminMsg('Savol yangilandi!');
      } else {
        await appendQuestionsToTopic(topicId, [qObj]);
        showAdminMsg('Yangi savol qo‘shildi!');
      }
      e.target.reset();
      document.getElementById('adm-q-edit-id').value = '';
      document.getElementById('q-form-title').textContent = 'Yangi savol qo‘shish';
      document.getElementById('btn-q-cancel').classList.add('hidden');
      await renderAdminQuestions(topicId);
    } catch (err) { showAdminMsg('Xatolik: ' + err.message, false); }
  });

  document.getElementById('btn-q-cancel')?.addEventListener('click', () => {
    document.getElementById('form-q-crud').reset();
    document.getElementById('adm-q-edit-id').value = '';
    document.getElementById('q-form-title').textContent = 'Yangi savol qo‘shish';
    document.getElementById('btn-q-cancel').classList.add('hidden');
  });

  document.getElementById('admin-questions-list')?.addEventListener('click', async (e) => {
    const topicId = document.getElementById('adm-q-topic').value;
    const editBtn = e.target.closest('[data-edit-q]');
    const delBtn = e.target.closest('[data-del-q]');
    const data = await app.loadTopicData(topicId);

    if (editBtn) {
      const q = data.questions.find((x) => x.id === Number(editBtn.dataset.editQ));
      if (!q) return;
      document.getElementById('adm-q-edit-id').value = q.id;
      document.getElementById('adm-q-cat').value = q.catLabel || '';
      document.getElementById('adm-q-text').value = q.q;
      document.getElementById('adm-q-a').value = q.opts[0] || '';
      document.getElementById('adm-q-b').value = q.opts[1] || '';
      document.getElementById('adm-q-c').value = q.opts[2] || '';
      document.getElementById('adm-q-d').value = q.opts[3] || '';
      document.getElementById('adm-q-ans').value = String(q.ans);
      document.getElementById('adm-q-exp').value = q.exp || '';
      document.getElementById('q-form-title').textContent = 'Savolni tahrirlash';
      document.getElementById('btn-q-cancel').classList.remove('hidden');
    } else if (delBtn) {
      const qid = Number(delBtn.dataset.delQ);
      openAdminConfirm('Savolni o‘chirish', 'Ushbu savol mavzudan butunlay o‘chiriladi.', async () => {
        data.questions = data.questions.filter((x) => x.id !== qid);
        const cats = syncCategoriesFromQuestions(data.questions);
        const batch = writeBatch(db);
        batch.set(doc(db, 'topic_data', topicId), { questions: data.questions }, { merge: true });
        const pCount = data.questions.filter((q) => q.cat === 'masalalar').length;
        batch.set(doc(db, 'topic_meta', topicId), { questionCount: data.questions.length, problemCount: pCount, categories: cats }, { merge: true });
        await batch.commit();
        const meta = state.topicMetas.find((m) => m.id === topicId);
        if (meta) { meta.questionCount = data.questions.length; meta.problemCount = pCount; meta.categories = cats; }
        await renderAdminQuestions(topicId);
        showAdminMsg('Savol o‘chirildi.');
      });
    }
  });

  // Glossary CRUD
  document.getElementById('form-g-crud')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!isAdmin()) return;
    const topicId = document.getElementById('adm-q-topic').value;
    if (!topicId) return;
    const data = await app.loadTopicData(topicId);
    const gloss = normalizeGlossary(data.glossary);
    const editIdx = document.getElementById('adm-g-edit-idx').value;
    const item = { term: document.getElementById('adm-g-term').value.trim(), def: document.getElementById('adm-g-def').value.trim() };
    if (editIdx !== '') gloss[Number(editIdx)] = item;
    else gloss.push(item);
    await setDoc(doc(db, 'topic_data', topicId), { glossary: gloss }, { merge: true });
    data.glossary = gloss;
    e.target.reset();
    document.getElementById('adm-g-edit-idx').value = '';
    document.getElementById('g-form-title').textContent = 'Yangi atama';
    document.getElementById('btn-g-cancel').classList.add('hidden');
    await renderAdminQuestions(topicId);
    showAdminMsg('Konspekt saqlandi!');
  });

  document.getElementById('btn-g-cancel')?.addEventListener('click', () => {
    document.getElementById('form-g-crud').reset();
    document.getElementById('adm-g-edit-idx').value = '';
    document.getElementById('g-form-title').textContent = 'Yangi atama';
    document.getElementById('btn-g-cancel').classList.add('hidden');
  });

  document.getElementById('admin-glossary-list')?.addEventListener('click', async (e) => {
    const topicId = document.getElementById('adm-q-topic').value;
    const editBtn = e.target.closest('[data-edit-g]');
    const delBtn = e.target.closest('[data-del-g]');
    const data = await app.loadTopicData(topicId);
    const gloss = normalizeGlossary(data.glossary);
    if (editBtn) {
      const idx = Number(editBtn.dataset.editG);
      const g = gloss[idx];
      if (!g) return;
      document.getElementById('adm-g-edit-idx').value = String(idx);
      document.getElementById('adm-g-term').value = g.term;
      document.getElementById('adm-g-def').value = g.def;
      document.getElementById('g-form-title').textContent = 'Atamani tahrirlash';
      document.getElementById('btn-g-cancel').classList.remove('hidden');
    } else if (delBtn) {
      const idx = Number(delBtn.dataset.delG);
      openAdminConfirm('Atamani o‘chirish', `"${gloss[idx]?.term || ''}" konspektdan o‘chiriladi.`, async () => {
        gloss.splice(idx, 1);
        await setDoc(doc(db, 'topic_data', topicId), { glossary: gloss }, { merge: true });
        data.glossary = gloss;
        await renderAdminQuestions(topicId);
        showAdminMsg('Atama o‘chirildi.');
      });
    }
  });

  document.getElementById('btn-import-json')?.addEventListener('click', async () => {
    if (!isAdmin()) return;
    const topicId = document.getElementById('adm-q-topic').value;
    const raw = document.getElementById('adm-q-json').value.trim();
    try {
      const arr = JSON.parse(raw);
      if (!Array.isArray(arr) || arr.length === 0) throw new Error('JSON massiv bo‘lishi kerak');
      await appendQuestionsToTopic(topicId, arr);
      document.getElementById('adm-q-json').value = '';
      await renderAdminQuestions(topicId);
      showAdminMsg(`${arr.length} ta savol muvaffaqiyatli import qilindi!`);
    } catch (err) {
      showAdminMsg('JSON xatosi: ' + err.message, false);
    }
  });

  app.renderAdminPage = renderAdminPage;
  return { showAdminMsg, openAdminConfirm, renderAdminPage };
}
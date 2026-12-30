import { auth, trackEvent } from './firebase.js';
import { state, sp2, isAdmin, app } from './state.js';
import { escapeHtml, getInitials } from './utils.js';

// Lightweight background prefetch for Home Social Proof + Weekly Hall of Fame + instant Leaderboard
setTimeout(() => {
  if (sp2.rankings?.stats) {
    app.renderHubSocialProof(sp2.rankings.stats);
    app.refreshBillboard?.();
    return;
  }
  app.sp2Fetch('/api/rankings?scope=snapshot').then((snap) => {
    if (snap?.stats) app.renderHubSocialProof(snap.stats);
    if (snap && !sp2.rankings) {
      sp2.rankings = snap;
      sp2.rankingsMode = 'tests';
      sp2.rankingsAt = Date.now();
    }
    app.refreshBillboard?.();
  }).catch(() => {});
}, 1200);

// Multi-level Leaderboard V2 (Vercel API + Supabase Postgres)
async function loadLeaderboardV2(forceRefresh = false) {
  if (!sp2.lbMode) sp2.lbMode = 'tests';
  const isBrain = sp2.lbMode === 'brain';
  const now = Date.now();
  if (!forceRefresh && sp2.rankings && sp2.rankingsMode === sp2.lbMode && (now - sp2.rankingsAt) < 25000) {
    renderLeaderboardV2();
    return;
  }
  state.leaderboardLoading = true;
  state.leaderboardError = '';
  renderLeaderboardV2();
  try {
    if (!sp2.lbCohort && sp2.profile?.cohort_year) sp2.lbCohort = Number(sp2.profile.cohort_year);
    const modeQs = isBrain ? 'mode=brain&' : '';
    const snapUrl = sp2.lbCohort
      ? `/api/rankings?${modeQs}scope=snapshot&cohort=${sp2.lbCohort}`
      : `/api/rankings?${modeQs}scope=snapshot`;
    const reqs = [app.sp2Fetch(snapUrl)];
    if (state.user && auth.currentUser) {
      reqs.push(app.sp2Fetch(`/api/rankings?${modeQs}scope=me`, { authRequired: true }).catch(() => null));
    }
    const [snap, meRes] = await Promise.all(reqs);
    sp2.rankings = snap;
    sp2.rankingsMode = sp2.lbMode;
    sp2.myRanks = meRes?.me || null;
    if (isBrain && meRes?.me?.myScores && window.SPBrain) {
      window.SPBrain.syncMyScores(meRes.me.myScores, meRes.me.totalBrainScore || 0);
    }
    sp2.rankingsAt = Date.now();
    if (!isBrain && snap?.stats) app.renderHubSocialProof(snap.stats);
  } catch (e) {
    state.leaderboardError = e.message || 'Reytingni yuklab bo‘lmadi.';
  }
  state.leaderboardLoading = false;
  renderLeaderboardV2();
}

function renderWeeklyCupHof() {
  const el = document.getElementById('weekly-cup-hof');
  const subEl = document.getElementById('hof-week-sub');
  if (!el) return;
  const R = window.SPRewards || null;
  const cup = sp2.rankings?.lastWeekCup || null;
  if (!sp2.hofTab) sp2.hofTab = 'university';

  if (!cup || (!cup.universityTop3?.length && !cup.facultyTop3?.length && !cup.groupsTop3?.length && !cup.facultiesTop3?.length)) {
    if (subEl) subEl.textContent = 'Hali yakunlangan hafta yo‘q';
    el.innerHTML = `
      <div class="py-8 text-center space-y-2">
        <div class="flex justify-center">${R ? R.svgCrown('gold', 56) : '👑'}</div>
        <div class="text-sm font-extrabold text-slate-900 dark:text-white">Ilk chempionlar kutilmoqda</div>
        <p class="text-xs text-slate-500 dark:text-slate-400 max-w-xs mx-auto">Haftalik kubok har yakshanba 20:30 da yakunlanadi. Universitet Top-3, Yo‘nalishlar Top-3, Hafta Guruhi va Hafta Yo‘nalishi shu yerda abadiy muhrlanadi.</p>
      </div>`;
    return;
  }

  if (subEl) subEl.textContent = `O‘tgan hafta g‘oliblari · ${cup.weekId || ''}`;
  const tabs = [
    { id: 'university', label: 'Universitet Top-3' },
    { id: 'faculty', label: 'Yo‘nalishlar Top-3' },
    { id: 'groups', label: 'Hafta Guruhlari' },
    { id: 'facTeams', label: 'Hafta Yo‘nalishlari' }
  ];
  const tierKey = { 1: 'gold', 2: 'silver', 3: 'bronze' };
  let bodyHtml = '';

  if (sp2.hofTab === 'university') {
    const list = cup.universityTop3 || [];
    bodyHtml = list.length ? `<div class="space-y-2">${list.map((u) => `
      <div class="p-3 rounded-2xl bg-slate-100/80 dark:bg-slate-800/70 flex items-center justify-between gap-3">
        <div class="flex items-center gap-2.5 min-w-0">
          ${R ? R.svgCrown(tierKey[u.rank] || 'gold', 26) : '👑'}
          <div class="min-w-0">
            <div class="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white truncate">${escapeHtml(u.display_name)}</div>
            <div class="text-[11px] text-slate-500 dark:text-slate-400 truncate">${escapeHtml(u.group_code || u.faculty_code || '')}</div>
          </div>
        </div>
        <span class="text-xs font-extrabold text-emerald-600 dark:text-emerald-400 shrink-0">${u.points} ball</span>
      </div>`).join('')}</div>` : `<div class="py-6 text-center text-xs text-slate-500">G‘oliblar topilmadi.</div>`;
  } else if (sp2.hofTab === 'faculty') {
    const byFac = {};
    for (const u of (cup.facultyTop3 || [])) {
      if (!byFac[u.scope_code]) byFac[u.scope_code] = [];
      byFac[u.scope_code].push(u);
    }
    const facCodes = Object.keys(byFac).sort();
    bodyHtml = facCodes.length ? `<div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">${facCodes.map((fc) => `
      <div class="p-3 rounded-2xl bg-slate-100/80 dark:bg-slate-800/70 space-y-2">
        <div class="text-[11px] font-extrabold uppercase tracking-wider text-violet-600 dark:text-violet-400">${escapeHtml(fc)} Top-3</div>
        ${byFac[fc].map((u) => {
          const badge = u.university_rank
            ? `<span class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-amber-100 dark:bg-amber-950/70 text-amber-700 dark:text-amber-300 text-[10px] font-extrabold shrink-0">${R ? R.svgCrown(tierKey[u.university_rank] || 'gold', 13) : '👑'} Uni #${u.university_rank}</span>`
            : `<span class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-violet-100 dark:bg-violet-950/60 text-violet-700 dark:text-violet-300 text-[10px] font-extrabold shrink-0">${R ? R.svgMedal(tierKey[u.rank] || 'gold', 13) : '🏅'} #${u.rank}</span>`;
          return `
            <div class="flex items-center justify-between gap-2 text-xs">
              <div class="min-w-0 truncate"><span class="font-bold text-slate-900 dark:text-slate-100">${escapeHtml(u.display_name)}</span> <span class="text-[11px] text-slate-500">(${u.points})</span></div>
              ${badge}
            </div>`;
        }).join('')}
      </div>`).join('')}</div>` : `<div class="py-6 text-center text-xs text-slate-500">Yo‘nalish g‘oliblari yo‘q.</div>`;
  } else if (sp2.hofTab === 'groups') {
    const list = cup.groupsTop3 || [];
    bodyHtml = list.length ? `<div class="space-y-2">${list.map((g) => `
      <div class="p-3 rounded-2xl bg-slate-100/80 dark:bg-slate-800/70 flex items-center justify-between gap-3">
        <div class="flex items-center gap-2.5 min-w-0">
          ${g.rank === 1 && R ? R.svgGroupCup(26) : `<span class="w-6 text-center text-xs font-extrabold text-slate-500">#${g.rank}</span>`}
          <div class="min-w-0">
            <div class="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white truncate">${escapeHtml(g.group_code)}</div>
            <div class="text-[11px] text-slate-500 dark:text-slate-400">${g.active_users || 0} faol talaba</div>
          </div>
        </div>
        <span class="text-xs font-extrabold text-emerald-600 dark:text-emerald-400 shrink-0">Ø ${g.points}</span>
      </div>`).join('')}</div>` : `<div class="py-6 text-center text-xs text-slate-500">Kamida 3 ta faol talabali guruh topilmadi.</div>`;
  } else {
    const list = cup.facultiesTop3 || [];
    bodyHtml = list.length ? `<div class="space-y-2">${list.map((f) => `
      <div class="p-3 rounded-2xl bg-slate-100/80 dark:bg-slate-800/70 flex items-center justify-between gap-3">
        <div class="flex items-center gap-2.5 min-w-0">
          ${f.rank === 1 && R ? R.svgFacultyCup(26) : `<span class="w-6 text-center text-xs font-extrabold text-slate-500">#${f.rank}</span>`}
          <div class="min-w-0">
            <div class="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white truncate">${escapeHtml(f.display_name)}</div>
            <div class="text-[11px] text-slate-500 dark:text-slate-400">${f.active_users || 0} faol talaba</div>
          </div>
        </div>
        <span class="text-xs font-extrabold text-violet-600 dark:text-violet-300 shrink-0">Ø ${f.points}</span>
      </div>`).join('')}</div>` : `<div class="py-6 text-center text-xs text-slate-500">Kamida 3 ta faol talabali yo‘nalish topilmadi.</div>`;
  }

  el.innerHTML = `
    <div class="flex flex-wrap gap-1.5">
      ${tabs.map((t) => `<button type="button" data-hof-tab="${t.id}" class="px-2.5 py-1.5 rounded-xl text-[11px] font-bold transition ${
        sp2.hofTab === t.id ? 'bg-[#630ED4] text-white' : 'glass-sub text-slate-600 dark:text-slate-300'
      }">${t.label}</button>`).join('')}
    </div>
    ${bodyHtml}`;

  el.querySelectorAll('[data-hof-tab]').forEach((b) => {
    b.addEventListener('click', () => {
      sp2.hofTab = b.dataset.hofTab;
      renderWeeklyCupHof();
    });
  });
}

function renderLeaderboardV2() {
  if (!sp2.lbMode) sp2.lbMode = 'tests';
  const isBrainMode = sp2.lbMode === 'brain';
  const hasAllTimeData = !isBrainMode && Boolean(sp2.rankings?.all_time?.users?.length);
  const weeklyUserCount = (sp2.rankings?.weekly?.users || []).length;
  if (isBrainMode) {
    sp2.lbPeriod = 'weekly';
  } else if (!sp2.lbPeriodManual) {
    sp2.lbPeriod = (weeklyUserCount < 3 && hasAllTimeData) ? 'all_time' : 'weekly';
  } else if (sp2.lbPeriod === 'all_time' && !hasAllTimeData) {
    sp2.lbPeriod = 'weekly';
  }
  const isAllTime = !isBrainMode && sp2.lbPeriod === 'all_time' && hasAllTimeData;

  if (sp2.lbTab === 'users') {
    const validSubs = ['group', 'faculty', 'global'];
    if (!validSubs.includes(sp2.lbSub)) sp2.lbSub = 'group';
  }

  const R = window.SPRewards || null;
  const formatMedals = (u) => R ? R.renderCompactBadges(u) : '';
  const renderLeadBadge = (u) => {
    const lb = u?.lead_badge || (u?.is_ambassador ? (u.faculty_code ? `${u.faculty_code}${u.cohort_year || 26}` : 'Lead') : '');
    if (!lb) return '';
    return `<span class="text-[10px] px-1.5 py-0.5 rounded-md bg-amber-100 dark:bg-amber-950/70 text-amber-700 dark:text-amber-300 border border-amber-300/60 dark:border-amber-700/60 font-extrabold shrink-0">✦ Lead ${escapeHtml(lb)}</span>`;
  };
  const renderAvatar = (r, sizeCls = 'w-9 h-9 text-xs') => {
    if (sp2.lbTab === 'users') {
      const core = r.photo_url
        ? `<img src="${escapeHtml(r.photo_url)}" referrerpolicy="no-referrer" class="${sizeCls} rounded-full object-cover shadow-sm shrink-0" alt="">`
        : `<div class="${sizeCls} rounded-full bg-gradient-to-br from-[#630ED4] to-[#4B41E1] text-white font-extrabold flex items-center justify-center shadow-sm shrink-0">${escapeHtml(getInitials(r.display_name || 'T', ''))}</div>`;
      return R ? R.wrapAvatarWithAura(core, r.active_aura) : core;
    }
    if (r.is_weekly_champion && R) {
      const cupSvg = sp2.lbTab === 'faculties' ? R.svgFacultyCup(22) : R.svgGroupCup(22);
      return `<div class="${sizeCls} rounded-full bg-gradient-to-br from-amber-500/20 to-violet-600/30 border border-amber-400/60 flex items-center justify-center shadow-sm shrink-0">${cupSvg}</div>`;
    }
    const tag = (r.faculty_code || r.code || '').slice(0, 3);
    return `<div class="${sizeCls} rounded-full bg-gradient-to-br from-[#630ED4] to-[#4B41E1] text-white font-extrabold flex items-center justify-center shadow-sm shrink-0">${escapeHtml(tag)}</div>`;
  };

  const me = sp2.myRanks;
  const myPts = isAllTime ? Number(me?.totalCorrect || 0) : Number(me?.weeklyPoints || 0);
  const myRankObj = isAllTime ? (me?.allTimeRanks || {}) : (me?.ranks || {});
  const uzDay = (off = 0) => new Date(Date.now() + 5 * 3600 * 1000 + off * 86400 * 1000).toISOString().slice(0, 10);
  const ld = sp2.profile?.last_active_day || '';
  const liveSt = (!ld || ld === uzDay(0) || ld === uzDay(-1)) ? (me?.streakDays || 0) : 0;

  const bucket = (sp2.rankings ? (isAllTime ? sp2.rankings.all_time : sp2.rankings.weekly) : null) || {};
  let rows = [];
  if (sp2.rankings) {
    if (sp2.lbTab === 'faculties') {
      rows = [...(bucket.faculties || [])].sort((a, b) => isAllTime
        ? ((b.total_score || 0) - (a.total_score || 0) || (b.active_users || 0) - (a.active_users || 0))
        : (Number(b.avg_score || 0) - Number(a.avg_score || 0) || (b.total_score || 0) - (a.total_score || 0))
      );
    } else if (sp2.lbTab === 'groups') {
      rows = [...(bucket.groups || [])].sort((a, b) => isAllTime
        ? ((b.total_score || 0) - (a.total_score || 0) || (b.active_users || 0) - (a.active_users || 0))
        : (Number(b.avg_score || 0) - Number(a.avg_score || 0) || (b.total_score || 0) - (a.total_score || 0))
      );
    } else {
      if (sp2.lbSub === 'group') {
        const src = isAllTime ? (me?.allTimeGroupPeers || (bucket.users || []).filter((u) => sp2.profile?.group_code && u.group_code === sp2.profile.group_code)) : (me?.groupPeers || []);
        rows = src.filter((u) => (u.total_correct || 0) > 0);
      } else if (sp2.lbSub === 'faculty') {
        const src = isAllTime ? (me?.allTimeFacultyTop || (bucket.users || []).filter((u) => sp2.profile?.faculty_code && u.faculty_code === sp2.profile.faculty_code)) : (me?.facultyTop || []);
        rows = src.filter((u) => (u.total_correct || 0) > 0);
      } else {
        rows = [...(bucket.users || [])].filter((u) => (u.total_correct || 0) > 0);
      }
    }
  }

  const getScoreVal = (r) => sp2.lbTab === 'users'
    ? (r.total_correct || 0)
    : (isAllTime ? (r.total_score || 0) : Number(r.avg_score || 0));
  const getName = (r) => {
    if (sp2.lbTab === 'users') return r.display_name || 'Talaba';
    if (sp2.lbTab === 'faculties') return `${r.code} · ${r.name}`;
    return r.code;
  };
  const tierByIdx = ['gold', 'silver', 'bronze'];
  const getCategoryRewardSvg = (idx, size = 34) => {
    const tier = tierByIdx[idx] || 'bronze';
    if (!R) return ['🥇', '🥈', '🥉'][idx] || `#${idx + 1}`;
    if (sp2.lbTab === 'groups') {
      return idx === 0 ? R.svgGroupCup(size) : `<span class="inline-flex items-center justify-center w-8 h-8 rounded-full text-xs font-extrabold ${idx === 1 ? 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200' : 'bg-orange-100 dark:bg-orange-950 text-orange-700 dark:text-orange-300'}">#${idx + 1}</span>`;
    }
    if (sp2.lbTab === 'faculties') {
      return idx === 0 ? R.svgFacultyCup(size) : `<span class="inline-flex items-center justify-center w-8 h-8 rounded-full text-xs font-extrabold ${idx === 1 ? 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200' : 'bg-orange-100 dark:bg-orange-950 text-orange-700 dark:text-orange-300'}">#${idx + 1}</span>`;
    }
    if (sp2.lbSub === 'group') return R.svgStar(tier, size);
    if (sp2.lbSub === 'faculty') return R.svgMedal(tier, size);
    return R.svgCrown(tier, size);
  };
  const positiveRows = rows.filter((r) => getScoreVal(r) > 0);

  if (sp2.rankings) renderWeeklyCupHof();

  // Delegate to Mobile-only renderer when mobile shell (<1024px) is active
  if (typeof app.renderMobileLeaderboard === 'function') {
    app.renderMobileLeaderboard({
      isBrainMode,
      hasAllTimeData,
      weeklyUserCount,
      isAllTime,
      rows,
      positiveRows,
      me,
      myPts,
      myRankObj,
      liveSt,
      getScoreVal,
      getName,
      getCategoryRewardSvg,
      renderAvatar,
      renderLeadBadge,
      formatMedals
    });
    return;
  }

  // Desktop (>=1024px) rendering
  const listEl = document.getElementById('leaderboard-list');
  const podiumEl = document.getElementById('leaderboard-podium');
  const myCard = document.getElementById('my-rank-card');
  const subBarEl = document.getElementById('lb-sub-bar');
  const subFiltersEl = document.getElementById('lb-sub-filters');
  if (!listEl || !podiumEl || !myCard) return;

  document.querySelectorAll('.lb-mode-btn').forEach((b) => {
    const active = b.dataset.lbMode === sp2.lbMode;
    b.setAttribute('aria-selected', active ? 'true' : 'false');
    b.className = active
      ? 'lb-mode-btn inline-flex items-center gap-1.5 whitespace-nowrap px-4 py-1.5 rounded-lg text-xs font-bold bg-[#630ED4] text-white shadow-sm transition cursor-pointer'
      : 'lb-mode-btn inline-flex items-center gap-1.5 whitespace-nowrap px-4 py-1.5 rounded-lg text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition cursor-pointer';
  });
  const deskLbActions = document.getElementById('desk-lb-actions');
  if (deskLbActions && state.view === 'leaderboard') {
    deskLbActions.classList.toggle('hidden', isBrainMode);
    deskLbActions.classList.toggle('flex', !isBrainMode);
  }

  document.querySelectorAll('.lb-main-tab').forEach((b) => {
    const active = b.dataset.lbTab === sp2.lbTab;
    b.className = active
      ? 'lb-main-tab px-3.5 py-1.5 rounded-lg text-xs font-bold bg-[#630ED4] text-white shadow-sm transition cursor-pointer'
      : 'lb-main-tab px-3.5 py-1.5 rounded-lg text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition cursor-pointer';
  });

  const periodWrap = document.getElementById('lb-period-wrap');
  if (periodWrap) periodWrap.classList.toggle('hidden', isBrainMode || !hasAllTimeData);
  document.querySelectorAll('.lb-period-btn').forEach((b) => {
    const active = b.dataset.lbPeriod === (isAllTime ? 'all_time' : 'weekly');
    b.className = active
      ? 'lb-period-btn px-3.5 py-1.5 rounded-lg text-xs font-bold bg-[#630ED4] text-white shadow-sm transition cursor-pointer'
      : 'lb-period-btn px-3.5 py-1.5 rounded-lg text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition cursor-pointer';
  });

  const nudgeEl = document.getElementById('lb-weekly-nudge');
  if (nudgeEl) {
    nudgeEl.classList.toggle('hidden', !(isAllTime && weeklyUserCount < 3));
  }

  const showSubBar = sp2.lbTab === 'users';
  subBarEl?.classList.toggle('hidden', !showSubBar);
  if (subFiltersEl) {
    if (showSubBar) {
      const opts = [
        { id: 'group', label: 'Guruhim' },
        { id: 'faculty', label: 'Yo‘nalishim' },
        { id: 'global', label: 'Universitet' }
      ];
      subFiltersEl.innerHTML = opts.map((o) => `
        <button type="button" data-lb-sub="${o.id}" class="px-3.5 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition cursor-pointer ${
          sp2.lbSub === o.id
            ? 'bg-[#630ED4] text-white shadow-sm'
            : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
        }">${escapeHtml(o.label)}</button>
      `).join('');
    } else {
      subFiltersEl.innerHTML = '';
    }
  }

  if (state.leaderboardLoading) {
    podiumEl.classList.add('hidden');
    listEl.classList.remove('hidden');
    listEl.innerHTML = `<div class="p-8 text-center text-sm text-slate-500">Reyting yuklanmoqda...</div>`;
    return;
  }
  if (!sp2.rankings) {
    myCard.classList.add('hidden');
    podiumEl.classList.add('hidden');
    listEl.classList.remove('hidden');
    listEl.innerHTML = `<div class="p-8 text-center text-sm text-slate-500">${escapeHtml(state.leaderboardError || "Hozircha natijalar yo‘q.")}</div>`;
    return;
  }

  const fmtRank = (v) => (v && Number(v) > 0 && myPts > 0) ? ('#' + v) : '—';
  if (me && me.registered && !isAdmin()) {
    myCard.classList.remove('hidden');
    const bEl = document.getElementById('my-rank-badge');
    const tEl = document.getElementById('my-rank-title');
    const sEl = document.getElementById('my-rank-sub');
    const wEl = document.getElementById('my-rank-weekly');
    const stEl = document.getElementById('my-rank-streak');
    if (bEl) bEl.textContent = fmtRank(myRankObj.global);
    if (tEl) tEl.textContent = state.user?.name || 'Talaba';
    const crLabel = R ? R.getCyberRank(me.trophyPower || sp2.profile?.trophy_power || 0).label : '';
    const subParts = [me.group || '', crLabel, isAllTime ? 'Umumiy' : ''].filter(Boolean);
    if (sEl) sEl.textContent = subParts.join(' · ');
    if (wEl) wEl.textContent = myPts;
    if (stEl) stEl.textContent = liveSt;
  } else {
    myCard.classList.add('hidden');
  }

  if (!rows.length) {
    podiumEl.classList.add('hidden');
    listEl.classList.remove('hidden');
    listEl.innerHTML = isAllTime
      ? `<div class="p-8 text-center text-sm text-slate-500">Bu bo‘limda hali natijalar yo‘q — birinchi bo‘lib test yeching!</div>`
      : `<div class="p-8 text-center text-sm text-slate-500 space-y-2"><div>Bu hafta hali natijalar yo‘q — birinchi bo‘lib Sprint yeching!</div>${hasAllTimeData ? `<button type="button" data-lb-period="all_time" class="lb-period-btn px-3.5 py-1.5 rounded-xl text-xs font-extrabold bg-[#630ED4] text-white shadow-sm cursor-pointer">Umumiy reytingni ko‘rish</button>` : ''}</div>`;
    return;
  }

  if (positiveRows.length >= 1) {
    podiumEl.classList.remove('hidden');
    podiumEl.className = 'grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4 items-end pt-2';
    const slots = [
      {
        idx: 1,
        orderCls: 'order-2 sm:order-1',
        cardCls: 'min-h-[168px] sm:min-h-[188px] py-4 px-3 border-slate-300/80 dark:border-slate-600/80',
        avCls: 'w-11 h-11 text-xs mx-auto',
        scoreCls: 'glass-sub text-[#630ED4] dark:text-violet-300 px-3 py-1',
        size: 80,
        glow: 'drop-shadow(0 10px 22px rgba(148,163,184,0.55))'
      },
      {
        idx: 0,
        orderCls: 'order-1 sm:order-2 col-span-2 sm:col-span-1',
        cardCls: 'min-h-[212px] sm:min-h-[238px] py-6 px-4 border-2 border-amber-400/85 dark:border-amber-500/85 shadow-xl shadow-amber-500/15',
        avCls: 'w-14 h-14 text-sm mx-auto',
        scoreCls: 'bg-[#630ED4] text-white px-4 py-1.5 shadow-sm',
        size: 108,
        glow: 'drop-shadow(0 12px 28px rgba(245,196,81,0.68))'
      },
      {
        idx: 2,
        orderCls: 'order-3 sm:order-3',
        cardCls: 'min-h-[138px] sm:min-h-[154px] py-3.5 px-3 border-orange-300/75 dark:border-orange-700/70',
        avCls: 'w-10 h-10 text-xs mx-auto',
        scoreCls: 'glass-sub text-[#630ED4] dark:text-violet-300 px-3 py-1',
        size: 70,
        glow: 'drop-shadow(0 10px 20px rgba(234,140,85,0.52))'
      }
    ];
    podiumEl.innerHTML = slots.map((sl) => {
      const r = positiveRows[sl.idx];
      const rewardSvg = getCategoryRewardSvg(sl.idx, sl.size);
      if (!r) {
        return `
          <div class="${sl.orderCls} flex flex-col items-center">
            <div class="mb-2 grayscale opacity-40">${rewardSvg}</div>
            <div class="w-full glass-card rounded-2xl border border-dashed border-slate-300/50 dark:border-slate-700/70 ${sl.cardCls} flex flex-col items-center justify-center text-center opacity-55">
              <div class="w-10 h-10 rounded-full border border-dashed border-slate-400/50 flex items-center justify-center text-xs font-bold text-slate-400">—</div>
              <div class="text-xs font-semibold text-slate-400 mt-2">Bo‘sh</div>
            </div>
          </div>`;
      }
      const avHtml = renderAvatar(r, sl.avCls);
      const subTag = sp2.lbTab === 'users' ? (r.group_code || '') : `${r.active_users || 0} ${isAllTime ? 'talaba' : 'faol'}`;
      return `
        <div class="${sl.orderCls} flex flex-col items-center">
          <div class="mb-2 ${sl.idx === 0 ? 'sp-trophy-float' : ''}" style="filter:${sl.glow}">${rewardSvg}</div>
          <div class="w-full glass-card rounded-2xl border ${sl.cardCls} flex flex-col items-center justify-center gap-2 text-center">
            <div class="flex justify-center">${avHtml}</div>
            <div class="min-w-0 w-full">
              <div class="${sl.idx === 0 ? 'text-sm sm:text-base' : 'text-xs sm:text-sm'} font-extrabold text-slate-900 dark:text-white truncate">${escapeHtml(getName(r))}</div>
              <div class="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5 inline-flex items-center justify-center gap-1 flex-wrap">${escapeHtml(subTag)}${sp2.lbTab === 'users' ? renderLeadBadge(r) : ''}</div>
            </div>
            <div class="rounded-full font-mono-num text-xs font-bold tabular-nums ${sl.scoreCls}">${getScoreVal(r)} ball</div>
          </div>
        </div>`;
    }).join('');
  } else {
    podiumEl.classList.add('hidden');
  }

  const listStartIdx = positiveRows.length >= 1 ? Math.min(3, positiveRows.length) : 0;
  const listRows = rows.slice(listStartIdx);
  listEl.classList.toggle('hidden', listRows.length === 0);
  listEl.innerHTML = listRows.map((r, idx) => {
    const i = idx + listStartIdx;
    const val = getScoreVal(r);
    const isMe = (sp2.lbTab === 'users' && state.user && r.uid === state.user.uid)
      || (sp2.lbTab === 'groups' && sp2.profile?.group_code === r.code)
      || (sp2.lbTab === 'faculties' && (`${sp2.profile?.faculty_code || ''}${sp2.profile?.cohort_year || 26}` === r.code));
    const rankCls = isMe ? 'text-[#630ED4] dark:text-violet-300' : 'text-slate-500 dark:text-slate-400';
    const avHtml = renderAvatar(r, 'w-9 h-9 text-xs');
    const medalsStr = sp2.lbTab === 'users' ? formatMedals(r) : '';
    const leadHtml = sp2.lbTab === 'users' ? renderLeadBadge(r) : '';
    const subLine = sp2.lbTab === 'users'
      ? (r.group_code || '')
      : (isAllTime ? `${r.active_users || 0} talaba` : `${r.active_users || 0} faol · jami ${r.total_score || 0}`);

    return `
      <div class="px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4 ${isMe ? 'bg-violet-500/10 dark:bg-violet-500/15' : ''}">
        <div class="flex items-center gap-3.5 min-w-0 flex-1">
          <span class="w-8 font-mono-num text-xs font-bold tabular-nums shrink-0 ${rankCls}">#${i + 1}</span>
          ${avHtml}
          <div class="flex flex-col min-w-0">
            <div class="flex items-center gap-1.5 flex-wrap">
              <span class="text-sm font-bold truncate ${isMe ? 'text-[#630ED4] dark:text-violet-300' : 'text-slate-900 dark:text-white'}">${escapeHtml(getName(r))}${isMe ? ' (Siz)' : ''}</span>
              ${leadHtml}
              ${sp2.lbTab === 'groups' && r.is_weekly_champion && R ? `<span class="inline-flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded-md bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border border-emerald-400/40 font-extrabold shrink-0">${R.svgGroupCup(13)} Hafta guruhi</span>` : ''}
              ${sp2.lbTab === 'faculties' && r.is_weekly_champion && R ? `<span class="inline-flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded-md bg-violet-500/15 text-violet-600 dark:text-violet-300 border border-violet-400/40 font-extrabold shrink-0">${R.svgFacultyCup(13)} Hafta yo‘nalishi</span>` : ''}
              ${medalsStr ? `<span class="inline-flex items-center gap-1 shrink-0">${medalsStr}</span>` : ''}
            </div>
            ${subLine ? `<span class="text-xs text-slate-500 dark:text-slate-400 truncate">${escapeHtml(subLine)}</span>` : ''}
          </div>
        </div>
        <span class="font-mono-num text-xs sm:text-sm font-bold tabular-nums shrink-0 ${isMe ? 'text-[#630ED4] dark:text-violet-300' : 'text-slate-900 dark:text-white'}">${val} ball</span>
      </div>`;
  }).join('');
}

// Delegated listeners on #view-leaderboard work identically for dynamically mounted Desktop OR Mobile views
document.getElementById('view-leaderboard')?.addEventListener('click', (e) => {
  const modeBtn = e.target.closest('.lb-mode-btn');
  if (modeBtn) {
    const nextMode = modeBtn.dataset.lbMode || 'tests';
    if (sp2.lbMode === nextMode) return;
    sp2.lbMode = nextMode;
    trackEvent('leaderboard_switch', { mode: nextMode, tab: sp2.lbTab || 'users', sub: sp2.lbSub || 'group', period: sp2.lbPeriod || 'weekly' });
    loadLeaderboardV2(true);
    return;
  }

  const tabBtn = e.target.closest('.lb-main-tab');
  if (tabBtn) {
    sp2.lbTab = tabBtn.dataset.lbTab;
    sp2.lbSub = sp2.lbTab === 'users' ? 'group' : 'global';
    trackEvent('leaderboard_switch', { mode: sp2.lbMode || 'tests', tab: sp2.lbTab, sub: sp2.lbSub, period: sp2.lbPeriod || 'weekly' });
    renderLeaderboardV2();
    return;
  }

  const periodBtn = e.target.closest('.lb-period-btn');
  if (periodBtn) {
    const p = periodBtn.dataset.lbPeriod || 'weekly';
    sp2.lbPeriod = p;
    sp2.lbPeriodManual = true;
    trackEvent('leaderboard_switch', { mode: sp2.lbMode || 'tests', tab: sp2.lbTab || 'users', sub: sp2.lbSub || 'group', period: p });
    renderLeaderboardV2();
    return;
  }

  const subBtn = e.target.closest('[data-lb-sub]');
  if (subBtn) {
    sp2.lbSub = subBtn.dataset.lbSub;
    trackEvent('leaderboard_switch', { mode: sp2.lbMode || 'tests', tab: sp2.lbTab || 'users', sub: sp2.lbSub, period: sp2.lbPeriod || 'weekly' });
    renderLeaderboardV2();
    return;
  }

  if (e.target.closest('#btn-lb-goto-weekly')) {
    sp2.lbPeriod = 'weekly';
    sp2.lbPeriodManual = true;
    trackEvent('leaderboard_switch', { mode: 'tests', tab: sp2.lbTab || 'users', sub: sp2.lbSub || 'group', period: 'weekly' });
    renderLeaderboardV2();
  }
});

// Dushanba Tabrik Oynasi (unseen_reward bo'lsa avtomatik chiqadi)
function maybeShowRewardCelebration(reward) {
  if (!reward || !window.SPRewards) return;
  const modal = document.getElementById('reward-celebration-modal');
  if (!modal) return;
  const R = window.SPRewards;
  const tierMap = { 1: 'gold', 2: 'silver', 3: 'bronze' };
  const tColor = tierMap[reward.rank] || 'gold';
  const iconEl = document.getElementById('cel-icon');
  const titleEl = document.getElementById('cel-title');
  const descEl = document.getElementById('cel-desc');

  if (reward.tier === 'university') {
    iconEl.innerHTML = R.svgCrown(tColor, 84);
    titleEl.textContent = `Universitet #${reward.rank}!`;
    descEl.textContent = `O‘tgan haftada ${reward.points} ball bilan Imperator Toji hamda 7 kunlik ${tColor === 'gold' ? 'Oltin' : (tColor === 'silver' ? 'Kumush' : 'Bronza')} Avatar Halqasi sohibi bo‘ldingiz!`;
  } else if (reward.tier === 'faculty') {
    iconEl.innerHTML = R.svgMedal(tColor, 84);
    titleEl.textContent = `${reward.scope} #${reward.rank}!`;
    descEl.textContent = `O‘tgan haftada ${reward.points} ball bilan yo‘nalishingizda Metall Lenta-Medal sohibi bo‘ldingiz!`;
  } else {
    iconEl.innerHTML = R.svgStar(tColor, 84);
    titleEl.textContent = `${reward.scope} #${reward.rank}!`;
    descEl.textContent = `O‘tgan haftada ${reward.points} ball bilan guruhingizda Kristall Yulduz sohibi bo‘ldingiz!`;
  }
  modal.classList.remove('hidden');
}

document.getElementById('btn-cel-ack')?.addEventListener('click', () => {
  document.getElementById('reward-celebration-modal')?.classList.add('hidden');
  if (sp2.profile) sp2.profile.unseen_reward = null;
  app.sp2Fetch('/api/profile', { method: 'POST', authRequired: true, body: { ackReward: true } }).catch(() => {});
});



document.getElementById('btn-cup-rules')?.addEventListener('click', () => {
  document.getElementById('cup-rules-modal')?.classList.remove('hidden');
});
document.getElementById('btn-close-cup-rules')?.addEventListener('click', () => {
  document.getElementById('cup-rules-modal')?.classList.add('hidden');
});
document.getElementById('cup-rules-modal')?.addEventListener('click', (e) => {
  if (e.target.id === 'cup-rules-modal') e.target.classList.add('hidden');
});

document.getElementById('btn-open-hof')?.addEventListener('click', () => {
  renderWeeklyCupHof();
  document.getElementById('hof-modal')?.classList.remove('hidden');
});
document.getElementById('btn-close-hof')?.addEventListener('click', () => {
  document.getElementById('hof-modal')?.classList.add('hidden');
});
document.getElementById('hof-modal')?.addEventListener('click', (e) => {
  if (e.target.id === 'hof-modal') e.target.classList.add('hidden');
});


export function initLeaderboard() {
  Object.assign(app, {
    loadLeaderboardV2, renderLeaderboardV2, renderWeeklyCupHof, maybeShowRewardCelebration
  });
}
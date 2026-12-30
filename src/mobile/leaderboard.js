// Mobile-only Leaderboard Screen (<1024px) — clean isolated build matching Stitch prototype
// Zero hidden desktop layers; stepped side-by-side 3-column podium (2nd | 1st | 3rd) + 4-tier SVGs.
import { state, sp2, isAdmin, app } from '../shared/state.js';
import { escapeHtml } from '../shared/utils.js';

const MOBILE_LEADERBOARD_SHELL_HTML = `
<div id="mob-lb-root" class="flex flex-col gap-3.5 pb-4">
  <!-- Compact 2-Column × 2-Row Unified Filter Grid -->
  <div class="flex items-start justify-between gap-2">
    <!-- Left Column: Testlar/Brain + Hafta/Umumiy -->
    <div class="flex flex-col gap-1.5 items-start shrink-0">
      <div role="tablist" aria-label="Reyting turi" class="glass-sub inline-flex p-1 rounded-[12px] gap-0.5">
        <button type="button" role="tab" aria-selected="true" data-lb-mode="tests" class="lb-mode-btn inline-flex items-center gap-1 px-2.5 py-1 rounded-[8px] text-[11px] leading-[15px] font-bold bg-[#630ED4] text-white shadow-sm whitespace-nowrap transition cursor-pointer">
          <span class="material-symbols-outlined text-[14px]" aria-hidden="true">menu_book</span>
          <span>Testlar</span>
        </button>
        <button type="button" role="tab" aria-selected="false" data-lb-mode="brain" class="lb-mode-btn inline-flex items-center gap-1 px-2.5 py-1 rounded-[8px] text-[11px] leading-[15px] font-bold text-[#4A4455] dark:text-slate-300 whitespace-nowrap transition cursor-pointer">
          <span class="material-symbols-outlined text-[14px]" aria-hidden="true">psychology</span>
          <span>Brain</span>
        </button>
      </div>

      <div id="mob-lb-period-wrap" class="glass-sub inline-flex p-1 rounded-[12px] gap-0.5">
        <button type="button" data-lb-period="weekly" class="lb-period-btn px-2.5 py-1 rounded-[8px] text-[11px] leading-[15px] font-bold bg-[#630ED4] text-white shadow-sm whitespace-nowrap transition cursor-pointer">Hafta</button>
        <button type="button" data-lb-period="all_time" class="lb-period-btn px-2.5 py-1 rounded-[8px] text-[11px] leading-[15px] font-bold text-[#4A4455] dark:text-slate-300 whitespace-nowrap transition cursor-pointer">Umumiy</button>
      </div>
    </div>

    <!-- Right Column: Talabalar/Guruhlar/Yo'nalish + Guruhim/Yo'nalishim/Universitet -->
    <div class="flex flex-col gap-1.5 items-end min-w-0">
      <div class="glass-sub inline-flex p-1 rounded-[12px] gap-0.5 max-w-full overflow-x-auto no-scrollbar">
        <button type="button" data-lb-tab="users" class="lb-main-tab px-2.5 py-1 rounded-[8px] text-[11px] leading-[15px] font-bold bg-[#630ED4] text-white shadow-sm whitespace-nowrap transition cursor-pointer">Talabalar</button>
        <button type="button" data-lb-tab="groups" class="lb-main-tab px-2.5 py-1 rounded-[8px] text-[11px] leading-[15px] font-bold text-[#4A4455] dark:text-slate-300 whitespace-nowrap transition cursor-pointer">Guruhlar</button>
        <button type="button" data-lb-tab="faculties" class="lb-main-tab px-2.5 py-1 rounded-[8px] text-[11px] leading-[15px] font-bold text-[#4A4455] dark:text-slate-300 whitespace-nowrap transition cursor-pointer">Yo‘nalish</button>
      </div>

      <div id="mob-lb-sub-bar" class="hidden max-w-full overflow-x-auto no-scrollbar">
        <div id="mob-lb-sub-filters" class="glass-sub inline-flex p-1 rounded-[12px] gap-0.5"></div>
      </div>
    </div>
  </div>

  <!-- Smart Auto-Fallback Live Banner -->
  <div id="mob-lb-weekly-nudge" class="hidden glass-sub rounded-[16px] px-3.5 py-2.5 border border-amber-300/60 dark:border-amber-700/40 flex items-center justify-between gap-2">
    <span class="text-[12px] leading-[17px] font-semibold text-[#131B2E] dark:text-slate-200">🔥 Yangi hafta boshlandi · 1-o‘rin hali bo‘sh — birinchi ballni siz oling!</span>
    <button id="btn-lb-goto-weekly" type="button" class="text-[12px] font-bold text-[#630ED4] dark:text-violet-300 whitespace-nowrap shrink-0 cursor-pointer">Haftalik →</button>
  </div>

  <!-- Hero Stepped Side-by-Side Podium (2nd | 1st | 3rd) -->
  <section id="mob-lb-podium" aria-label="Hafta yetakchilari" class="hidden grid grid-cols-3 gap-2 items-end pt-1"></section>

  <!-- Personal Rank Strip (Exact Stitch gradient bar) -->
  <section id="mob-my-rank-card" aria-label="Sizning o‘rningiz" class="hidden rounded-[16px] bg-gradient-to-r from-[#630ED4] to-[#4B41E1] text-white p-3.5 flex items-center justify-between gap-2.5 shadow-sm">
    <div class="flex items-center gap-2.5 min-w-0">
      <div id="mob-my-rank-badge" class="w-9 h-9 rounded-[12px] bg-white text-[#630ED4] font-mono-num text-[13px] font-extrabold flex items-center justify-center shrink-0 tabular-nums">—</div>
      <div class="flex flex-col min-w-0">
        <span id="mob-my-rank-title" class="text-[15px] leading-[20px] font-bold text-white truncate"></span>
        <span id="mob-my-rank-sub" class="text-[12px] leading-[16px] text-white/85 truncate"></span>
      </div>
    </div>
    <div class="flex flex-col items-end gap-0.5 font-mono-num text-[13px] leading-[18px] font-bold tabular-nums shrink-0">
      <span><span id="mob-my-rank-weekly">0</span> ball</span>
      <span class="text-[12px] leading-[14px] inline-flex items-center gap-0.5 text-white/95">
        <span class="material-symbols-outlined text-[14px] text-amber-300" style="font-variation-settings: 'FILL' 1;" aria-hidden="true">local_fire_department</span>
        <span><span id="mob-my-rank-streak">0</span> kun</span>
      </span>
    </div>
  </section>

  <!-- Ranked List (#4+) -->
  <section id="mob-lb-list" aria-label="Reyting jadvali" class="glass-card rounded-[20px] divide-y divide-slate-200/60 dark:divide-white/10 overflow-hidden"></section>
</div>
`;

let lbMounted = false;

function renderMobileLeaderboard(ctx) {
  const root = document.getElementById('mob-lb-root');
  if (!root) return;

  const {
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
  } = ctx;

  // Toggle Hall of Fame & Rules actions in top mobile header (hidden in Brain mode)
  const actionsEl = document.getElementById('mob-lb-actions');
  if (actionsEl && state.view === 'leaderboard') {
    actionsEl.classList.toggle('hidden', isBrainMode);
    actionsEl.classList.toggle('flex', !isBrainMode);
  }

  // Sync Mode pills
  root.querySelectorAll('.lb-mode-btn').forEach((b) => {
    const active = b.dataset.lbMode === sp2.lbMode;
    b.setAttribute('aria-selected', active ? 'true' : 'false');
    b.className = active
      ? 'lb-mode-btn inline-flex items-center gap-1 px-2.5 py-1 rounded-[8px] text-[11px] leading-[15px] font-bold bg-[#630ED4] text-white shadow-sm whitespace-nowrap transition cursor-pointer'
      : 'lb-mode-btn inline-flex items-center gap-1 px-2.5 py-1 rounded-[8px] text-[11px] leading-[15px] font-bold text-[#4A4455] dark:text-slate-300 whitespace-nowrap transition cursor-pointer';
  });

  // Sync Period pills
  const periodWrap = document.getElementById('mob-lb-period-wrap');
  if (periodWrap) periodWrap.classList.toggle('hidden', isBrainMode || !hasAllTimeData);
  root.querySelectorAll('.lb-period-btn').forEach((b) => {
    const active = b.dataset.lbPeriod === (isAllTime ? 'all_time' : 'weekly');
    b.className = active
      ? 'lb-period-btn px-2.5 py-1 rounded-[8px] text-[11px] leading-[15px] font-bold bg-[#630ED4] text-white shadow-sm whitespace-nowrap transition cursor-pointer'
      : 'lb-period-btn px-2.5 py-1 rounded-[8px] text-[11px] leading-[15px] font-bold text-[#4A4455] dark:text-slate-300 whitespace-nowrap transition cursor-pointer';
  });

  // Sync Main Tab pills
  root.querySelectorAll('.lb-main-tab').forEach((b) => {
    const active = b.dataset.lbTab === sp2.lbTab;
    b.className = active
      ? 'lb-main-tab px-2.5 py-1 rounded-[8px] text-[11px] leading-[15px] font-bold bg-[#630ED4] text-white shadow-sm whitespace-nowrap transition cursor-pointer'
      : 'lb-main-tab px-2.5 py-1 rounded-[8px] text-[11px] leading-[15px] font-bold text-[#4A4455] dark:text-slate-300 whitespace-nowrap transition cursor-pointer';
  });

  // Sync Sub-scope unified pill group (Guruhim / Yo'nalishim / Universitet)
  const subBarEl = document.getElementById('mob-lb-sub-bar');
  const subFiltersEl = document.getElementById('mob-lb-sub-filters');
  if (subBarEl && subFiltersEl) {
    const showSubBar = sp2.lbTab === 'users';
    subBarEl.classList.toggle('hidden', !showSubBar);
    if (showSubBar) {
      const opts = [
        { id: 'group', label: 'Guruhim' },
        { id: 'faculty', label: 'Yo‘nalishim' },
        { id: 'global', label: 'Universitet' }
      ];
      subFiltersEl.innerHTML = opts.map((o) => `
        <button type="button" data-lb-sub="${o.id}" class="px-2 py-1 rounded-[8px] text-[11px] leading-[15px] font-bold whitespace-nowrap transition cursor-pointer ${
          sp2.lbSub === o.id
            ? 'bg-[#630ED4] text-white shadow-sm'
            : 'text-[#4A4455] dark:text-slate-300'
        }">${escapeHtml(o.label)}</button>
      `).join('');
    } else {
      subFiltersEl.innerHTML = '';
    }
  }

  // Sync Auto-Fallback Weekly Nudge
  const nudgeEl = document.getElementById('mob-lb-weekly-nudge');
  if (nudgeEl) {
    nudgeEl.classList.toggle('hidden', !(isAllTime && weeklyUserCount < 3));
  }

  const podiumEl = document.getElementById('mob-lb-podium');
  const myCard = document.getElementById('mob-my-rank-card');
  const listEl = document.getElementById('mob-lb-list');
  if (!podiumEl || !myCard || !listEl) return;

  // Loading / Empty states
  if (state.leaderboardLoading) {
    podiumEl.classList.add('hidden');
    myCard.classList.add('hidden');
    listEl.classList.remove('hidden');
    listEl.innerHTML = `<div class="p-8 text-center text-[13px] text-[#4A4455] dark:text-slate-400">Reyting yuklanmoqda...</div>`;
    return;
  }
  if (!sp2.rankings) {
    podiumEl.classList.add('hidden');
    myCard.classList.add('hidden');
    listEl.classList.remove('hidden');
    listEl.innerHTML = `<div class="p-8 text-center text-[13px] text-[#4A4455] dark:text-slate-400">${escapeHtml(state.leaderboardError || 'Hozircha natijalar yo‘q.')}</div>`;
    return;
  }

  // Personal Rank Strip
  const R = window.SPRewards || null;
  const fmtRank = (v) => (v && Number(v) > 0 && myPts > 0) ? ('#' + v) : '—';
  if (me && me.registered && !isAdmin()) {
    myCard.classList.remove('hidden');
    const bEl = document.getElementById('mob-my-rank-badge');
    const tEl = document.getElementById('mob-my-rank-title');
    const sEl = document.getElementById('mob-my-rank-sub');
    const wEl = document.getElementById('mob-my-rank-weekly');
    const stEl = document.getElementById('mob-my-rank-streak');
    if (bEl) bEl.textContent = fmtRank(myRankObj.global);
    if (tEl) tEl.textContent = state.user?.name || 'Talaba';
    const crLabel = R ? R.getCyberRank(me.trophyPower || sp2.profile?.trophy_power || 0).label : '';
    const subParts = [me.group || '', crLabel, isAllTime ? 'Umumiy' : ''].filter(Boolean);
    if (sEl) sEl.textContent = subParts.join(' · ');
    if (wEl) wEl.textContent = String(myPts);
    if (stEl) stEl.textContent = String(liveSt);
  } else {
    myCard.classList.add('hidden');
  }

  if (!rows.length) {
    podiumEl.classList.add('hidden');
    listEl.classList.remove('hidden');
    listEl.innerHTML = isAllTime
      ? `<div class="p-8 text-center text-[13px] text-[#4A4455] dark:text-slate-400">Bu bo‘limda hali natijalar yo‘q — birinchi bo‘lib test yeching!</div>`
      : `<div class="p-8 text-center text-[13px] text-[#4A4455] dark:text-slate-400 space-y-2.5"><div>Bu hafta hali natijalar yo‘q — birinchi bo‘lib Sprint yeching!</div>${hasAllTimeData ? `<button type="button" data-lb-period="all_time" class="lb-period-btn px-3.5 py-1.5 rounded-[10px] text-[12px] font-bold bg-[#630ED4] text-white shadow-sm cursor-pointer">Umumiy reytingni ko‘rish</button>` : ''}</div>`;
    return;
  }

  // Stepped Side-by-Side 3-Column Podium (2nd | 1st | 3rd)
  if (positiveRows.length >= 1) {
    podiumEl.classList.remove('hidden');
    const slots = [
      {
        idx: 1,
        cardCls: 'min-h-[146px] py-3 px-2 rounded-[16px] border-slate-300/80 dark:border-slate-600/80',
        avCls: 'w-10 h-10 text-[11px] mx-auto',
        nameCls: 'text-[12px] leading-[16px]',
        scoreCls: 'glass-sub text-[#630ED4] dark:text-violet-300 px-2 py-0.5',
        size: 52,
        glow: 'drop-shadow(0 8px 16px rgba(148,163,184,0.5))'
      },
      {
        idx: 0,
        cardCls: 'min-h-[178px] py-3.5 px-2 rounded-[18px] border-2 border-[#F59E0B] dark:border-amber-500/90 shadow-lg shadow-amber-500/15',
        avCls: 'w-12 h-12 text-[12px] mx-auto',
        nameCls: 'text-[13px] leading-[17px]',
        scoreCls: 'bg-[#630ED4] text-white px-2.5 py-0.5 shadow-sm',
        size: 68,
        glow: 'drop-shadow(0 10px 20px rgba(245,196,81,0.65))'
      },
      {
        idx: 2,
        cardCls: 'min-h-[124px] py-2.5 px-2 rounded-[16px] border-orange-300/80 dark:border-orange-700/70',
        avCls: 'w-9 h-9 text-[11px] mx-auto',
        nameCls: 'text-[12px] leading-[16px]',
        scoreCls: 'glass-sub text-[#630ED4] dark:text-violet-300 px-2 py-0.5',
        size: 46,
        glow: 'drop-shadow(0 8px 14px rgba(234,140,85,0.48))'
      }
    ];

    podiumEl.innerHTML = slots.map((sl) => {
      const r = positiveRows[sl.idx];
      const rewardSvg = getCategoryRewardSvg(sl.idx, sl.size);
      if (!r) {
        return `
          <div class="flex flex-col items-center min-w-0">
            <div class="mb-1.5 grayscale opacity-40">${rewardSvg}</div>
            <div class="w-full glass-card border border-dashed border-slate-300/60 dark:border-slate-700/70 ${sl.cardCls} flex flex-col items-center justify-center text-center opacity-55">
              <div class="w-8 h-8 rounded-full border border-dashed border-slate-400/50 flex items-center justify-center text-[11px] font-bold text-slate-400">—</div>
              <div class="text-[11px] font-semibold text-slate-400 mt-1.5">Bo‘sh</div>
            </div>
          </div>`;
      }
      const avHtml = renderAvatar(r, sl.avCls);
      const subTag = sp2.lbTab === 'users'
        ? (r.group_code || '')
        : `${r.active_users || 0} ${isAllTime ? 'talaba' : 'faol'}`;
      return `
        <div class="flex flex-col items-center min-w-0">
          <div class="mb-1.5 ${sl.idx === 0 ? 'sp-trophy-float' : ''}" style="filter:${sl.glow}">${rewardSvg}</div>
          <div class="w-full glass-card border ${sl.cardCls} flex flex-col items-center justify-center gap-1.5 text-center min-w-0">
            <div class="flex justify-center">${avHtml}</div>
            <div class="min-w-0 w-full">
              <div class="${sl.nameCls} font-extrabold text-[#131B2E] dark:text-white truncate">${escapeHtml(getName(r))}</div>
              ${subTag ? `<div class="text-[11px] leading-[14px] text-[#4A4455] dark:text-slate-400 truncate mt-0.5">${escapeHtml(subTag)}</div>` : ''}
            </div>
            <div class="rounded-full font-mono-num text-[11px] leading-[14px] font-bold tabular-nums whitespace-nowrap ${sl.scoreCls}">${getScoreVal(r)} ball</div>
          </div>
        </div>`;
    }).join('');
  } else {
    podiumEl.classList.add('hidden');
  }

  // Ranked List (#4+)
  const listStartIdx = positiveRows.length >= 1 ? Math.min(3, positiveRows.length) : 0;
  const listRows = rows.slice(listStartIdx);
  listEl.classList.toggle('hidden', listRows.length === 0);
  listEl.innerHTML = listRows.map((r, idx) => {
    const i = idx + listStartIdx;
    const val = getScoreVal(r);
    const isMe = (sp2.lbTab === 'users' && state.user && r.uid === state.user.uid)
      || (sp2.lbTab === 'groups' && sp2.profile?.group_code === r.code)
      || (sp2.lbTab === 'faculties' && (`${sp2.profile?.faculty_code || ''}${sp2.profile?.cohort_year || 26}` === r.code));
    const rankCls = isMe ? 'text-[#630ED4] dark:text-violet-300' : 'text-[#4A4455] dark:text-slate-400';
    const avHtml = renderAvatar(r, 'w-8 h-8 text-[11px]');
    const medalsStr = sp2.lbTab === 'users' ? formatMedals(r) : '';
    const leadHtml = sp2.lbTab === 'users' ? renderLeadBadge(r) : '';
    const subLine = sp2.lbTab === 'users'
      ? (r.group_code || '')
      : (isAllTime ? `${r.active_users || 0} talaba` : `${r.active_users || 0} faol · jami ${r.total_score || 0}`);

    return `
      <div class="px-4 py-3 flex items-center justify-between gap-2.5 ${isMe ? 'bg-violet-500/10 dark:bg-violet-500/15' : ''}">
        <div class="flex items-center gap-2.5 min-w-0 flex-1">
          <span class="w-7 font-mono-num text-[13px] font-bold tabular-nums shrink-0 ${rankCls}">#${i + 1}</span>
          ${avHtml}
          <div class="flex flex-col min-w-0">
            <div class="flex items-center gap-1 flex-wrap">
              <span class="text-[13px] leading-[18px] font-bold truncate ${isMe ? 'text-[#630ED4] dark:text-violet-300' : 'text-[#131B2E] dark:text-white'}">${escapeHtml(getName(r))}${isMe ? ' (Siz)' : ''}</span>
              ${leadHtml}
              ${sp2.lbTab === 'groups' && r.is_weekly_champion && R ? `<span class="inline-flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded-md bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border border-emerald-400/40 font-extrabold shrink-0">${R.svgGroupCup(12)} Hafta guruhi</span>` : ''}
              ${sp2.lbTab === 'faculties' && r.is_weekly_champion && R ? `<span class="inline-flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded-md bg-violet-500/15 text-violet-600 dark:text-violet-300 border border-violet-400/40 font-extrabold shrink-0">${R.svgFacultyCup(12)} Hafta yo‘nalishi</span>` : ''}
              ${medalsStr ? `<span class="inline-flex items-center gap-1 shrink-0">${medalsStr}</span>` : ''}
            </div>
            ${subLine ? `<span class="text-[12px] leading-[16px] text-[#4A4455] dark:text-slate-400 truncate">${escapeHtml(subLine)}</span>` : ''}
          </div>
        </div>
        <span class="font-mono-num text-[13px] font-bold tabular-nums shrink-0 ${isMe ? 'text-[#630ED4] dark:text-violet-300' : 'text-[#131B2E] dark:text-white'}">${val} ball</span>
      </div>`;
  }).join('');
}

export function mountMobileLeaderboard() {
  if (lbMounted) return;
  lbMounted = true;

  const section = document.getElementById('view-leaderboard');
  if (section) section.innerHTML = MOBILE_LEADERBOARD_SHELL_HTML;

  app.renderMobileLeaderboard = renderMobileLeaderboard;
  if (state.view === 'leaderboard') app.renderLeaderboardV2?.();
}

export function unmountMobileLeaderboard() {
  if (!lbMounted) return;
  lbMounted = false;
  delete app.renderMobileLeaderboard;
  const section = document.getElementById('view-leaderboard');
  if (section) section.innerHTML = '';
}
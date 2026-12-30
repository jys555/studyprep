// Mobile-only Profile view — mounted ONLY when viewport < 1024px
import { state, app } from '../shared/state.js';
import { coffeeCupIcon } from '../shared/utils.js';

export const MOBILE_PROFILE_HTML = `
  <!-- Profile Hero Card -->
  <div class="glass-card rounded-2xl p-5 flex flex-col gap-4">
    <div class="flex items-center gap-4 min-w-0">
      <div id="prof-avatar-slot" class="shrink-0"></div>
      <div class="flex flex-col gap-1 min-w-0 flex-1">
        <h2 id="prof-name" class="text-[18px] leading-[24px] font-extrabold text-[#131B2E] dark:text-white truncate">Talaba</h2>
        <p id="prof-meta-line" class="text-[12px] leading-[16px] text-[#4A4455] dark:text-slate-400 truncate"></p>
        <div class="flex flex-wrap items-center gap-1.5 mt-1">
          <span id="prof-rank-badge" class="inline-flex items-center px-2.5 py-0.5 rounded-full bg-violet-100 dark:bg-violet-950/70 text-[#630ED4] dark:text-violet-300 text-xs font-bold">Cyber Talaba</span>
          <span id="prof-tg-badge" class="hidden inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-sky-500/15 border border-sky-400/30 text-[#0284C7] dark:text-sky-300 text-xs font-bold"></span>
          <button id="prof-btn-edit" type="button" title="Profilni tahrirlash" aria-label="Profilni tahrirlash" class="glass-icon-btn w-8 h-8 rounded-xl inline-flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-[#630ED4] dark:hover:text-violet-300 hover:border-violet-400/50 transition cursor-pointer">
            <span class="material-symbols-outlined text-[16px]" aria-hidden="true">edit</span>
          </button>
          <button id="prof-btn-logout" type="button" title="Hisobdan chiqish" aria-label="Hisobdan chiqish" class="glass-icon-btn w-8 h-8 rounded-xl inline-flex items-center justify-center text-[#BA1A1A] dark:text-rose-400 hover:border-rose-400/50 transition cursor-pointer">
            <span class="material-symbols-outlined text-[16px]" aria-hidden="true">logout</span>
          </button>
        </div>
      </div>
    </div>

    <div class="grid grid-cols-3 gap-2.5">
      <div class="glass-sub px-2.5 py-2.5 rounded-xl flex flex-col items-center text-center">
        <span id="prof-stat-points" class="font-mono-num text-[17px] leading-[22px] font-extrabold text-[#630ED4] dark:text-violet-300 tabular-nums">0</span>
        <span class="text-[11px] leading-[14px] font-medium text-[#4A4455] dark:text-slate-400 mt-0.5">Umumiy ball</span>
      </div>
      <div class="glass-sub px-2.5 py-2.5 rounded-xl flex flex-col items-center text-center">
        <span id="prof-stat-streak" class="font-mono-num text-[17px] leading-[22px] font-extrabold text-[#B45309] dark:text-amber-400 tabular-nums">0 kun</span>
        <span class="text-[11px] leading-[14px] font-medium text-[#4A4455] dark:text-slate-400 mt-0.5">Streak</span>
      </div>
      <div class="glass-sub px-2.5 py-2.5 rounded-xl flex flex-col items-center text-center">
        <span id="prof-stat-accuracy" class="font-mono-num text-[17px] leading-[22px] font-extrabold text-[#047857] dark:text-emerald-400 tabular-nums">0%</span>
        <span class="text-[11px] leading-[14px] font-medium text-[#4A4455] dark:text-slate-400 mt-0.5">Aniqlik</span>
      </div>
    </div>
  </div>

  <!-- Soft Email Verification Banner (only for unverified Email/Password users) -->
  <div id="prof-email-verify-slot" class="hidden"></div>

  <!-- Subject Mastery -->
  <div class="glass-card rounded-2xl p-5 flex flex-col gap-4">
    <h3 class="text-[16px] leading-[22px] font-extrabold text-[#131B2E] dark:text-white">Fanlar bo‘yicha o‘zlashtirish</h3>
    <div id="prof-mastery-list" class="flex flex-col gap-4"></div>
  </div>

  <!-- Install App Card (auto-hidden if already installed) -->
  <button id="prof-btn-install" type="button" class="hidden w-full rounded-2xl px-4 py-3.5 items-center justify-between gap-3 text-left bg-violet-500/10 hover:bg-violet-500/15 border border-violet-400/35 dark:border-violet-500/30 active:scale-[0.98] transition cursor-pointer">
    <div class="flex items-center gap-3 min-w-0">
      <div class="w-9 h-9 rounded-xl bg-[#630ED4] text-white flex items-center justify-center shrink-0 shadow-sm shadow-violet-600/25">
        <span class="material-symbols-outlined text-[20px]">download</span>
      </div>
      <div class="min-w-0">
        <p class="text-[14px] leading-[19px] font-extrabold text-slate-900 dark:text-white truncate">Ilova sifatida o‘rnatish</p>
        <p data-pwa-sub class="text-[11px] leading-[15px] font-medium text-slate-600 dark:text-slate-300 truncate">1 bosishda kirish · ~1 MB</p>
      </div>
    </div>
    <span class="material-symbols-outlined text-[22px] text-[#630ED4] dark:text-violet-300 shrink-0" aria-hidden="true">chevron_right</span>
  </button>

  <!-- Support / Buy Me a Coffee Card -->
  <button id="prof-btn-coffee" type="button" class="sp-coffee-btn w-full rounded-2xl px-4 py-3.5 flex items-center justify-between gap-3 text-left bg-gradient-to-r from-amber-400/25 via-orange-400/20 to-amber-500/25 hover:from-amber-400/35 hover:to-orange-500/30 border border-amber-400/45 shadow-sm shadow-amber-500/15 active:scale-[0.98] transition cursor-pointer">
    <div class="flex items-center gap-3 min-w-0">
      ${coffeeCupIcon('w-7 h-7')}
      <span class="text-[15px] leading-[20px] font-extrabold text-amber-900 dark:text-amber-200 truncate">Share a cup of COFFEE!</span>
    </div>
    <span class="material-symbols-outlined text-[22px] text-amber-700 dark:text-amber-300 shrink-0" aria-hidden="true">chevron_right</span>
  </button>
`;

export function mountMobileProfile() {
  const host = document.getElementById('view-profile');
  if (!host) return;
  host.innerHTML = MOBILE_PROFILE_HTML;
  app.syncInstallUI?.();
  if (state.view === 'profile' && state.user) {
    app.renderProfileView?.();
  }
}

export function unmountMobileProfile() {
  const host = document.getElementById('view-profile');
  if (host) host.innerHTML = '';
}
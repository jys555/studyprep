// Mobile-only shell DOM — mounted ONLY when viewport < 1024px
import { coffeeCupIcon } from '../shared/utils.js';
// Shared mobile header primitives: Back button & Metric pills share identical size/font; Timer pill matches desktop's slightly larger ratio
const MOB_BACK_BTN_CLS = 'glass-icon-btn inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[12px] text-[12px] leading-[16px] font-bold text-[#131B2E] dark:text-slate-100 whitespace-nowrap shrink-0 cursor-pointer';
const MOB_STAT_PILL_CLS = 'glass-sub inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[12px] font-mono-num text-[12px] leading-[16px] font-bold tabular-nums shrink-0';
const MOB_TIMER_PILL_CLS = 'glass-sub inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[12px] font-mono-num text-sm font-bold text-[#131B2E] dark:text-white tabular-nums shrink-0';
const MOB_ICON_BTN_CLS = 'glass-icon-btn w-9 h-9 rounded-full flex items-center justify-center active:scale-95 transition shrink-0 cursor-pointer';

export const MOBILE_HEADER_HTML = `  <!-- Compact Mobile Top Bar (<1024px) -->
  <header id="sp-mobile-header" class="sticky top-0 z-30 glass-nav h-14 px-4 flex items-center justify-between gap-2 lg:hidden">
    <div class="flex items-center gap-2 min-w-0">
      <button id="btn-home" type="button" aria-label="Bosh sahifa" class="flex items-center justify-center focus:outline-none shrink-0 cursor-pointer">
        <img src="/assets/logo-mark.svg" alt="StudyPrep" class="w-8 h-8 shrink-0">
      </button>
      <span id="brand-title-text" class="font-bold text-[16px] leading-[22px] tracking-tight text-[#131B2E] dark:text-white truncate select-none">StudyPrep</span>
      <button id="btn-back" type="button" class="hidden ${MOB_BACK_BTN_CLS} max-w-[120px]">
        <span class="material-symbols-outlined text-[16px]" aria-hidden="true">arrow_back</span>
        <span id="btn-back-label" class="truncate">Orqaga</span>
      </button>
    </div>

    <div class="flex items-center gap-1.5 shrink-0">
      <div id="mob-lb-actions" class="hidden items-center gap-1.5 shrink-0">
        <button id="btn-open-hof" type="button" aria-label="Chempionlar" title="O‘tgan hafta chempionlari" class="${MOB_ICON_BTN_CLS} text-[#B45309] dark:text-amber-400">
          <span class="material-symbols-outlined text-[18px]" aria-hidden="true">emoji_events</span>
        </button>
        <button id="btn-cup-rules" type="button" aria-label="Qoidalar" title="Haftalik kubok qoidalari" class="${MOB_ICON_BTN_CLS} text-[#BA1A1A] dark:text-rose-400 border-rose-300/60 dark:border-rose-700/50">
          <span class="material-symbols-outlined text-[18px]" aria-hidden="true">help</span>
        </button>
      </div>

      <div id="mob-brain-score" class="hidden ${MOB_STAT_PILL_CLS} text-[#630ED4] dark:text-violet-300">
        <span class="material-symbols-outlined text-[16px]" aria-hidden="true">psychology</span>
        <span><span class="js-brain-total-score">0</span> ball</span>
      </div>

      <div id="mob-admin-actions" class="hidden items-center gap-1.5 shrink-0">
        <button id="btn-export-all" type="button" aria-label="Eksport (.json)" title="Eksport (.json)" class="${MOB_ICON_BTN_CLS} text-[#131B2E] dark:text-slate-100">
          <span class="material-symbols-outlined text-[19px]" aria-hidden="true">download</span>
        </button>
        <label aria-label="JSON yuklash" title="JSON yuklash" class="w-9 h-9 rounded-full bg-[#B45309] hover:bg-amber-700 text-white flex items-center justify-center shadow-sm active:scale-95 transition shrink-0 cursor-pointer">
          <span class="material-symbols-outlined text-[19px]" aria-hidden="true">upload</span>
          <input id="adm-file-import" type="file" accept=".json,application/json" class="hidden">
        </label>
      </div>

      <button id="btn-open-admin" type="button" class="hidden items-center gap-1 px-2.5 py-1.5 rounded-[12px] text-[12px] leading-[16px] font-bold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 whitespace-nowrap shrink-0 cursor-pointer">
        <span class="material-symbols-outlined text-[16px]" aria-hidden="true">admin_panel_settings</span>
        <span>Admin</span>
      </button>

      <button id="btn-open-coffee-mobile" type="button" aria-label="Share a cup of COFFEE!" title="Share a cup of COFFEE!" class="sp-coffee-btn hidden w-10 h-10 rounded-full items-center justify-center bg-gradient-to-br from-amber-400/25 via-orange-400/20 to-amber-500/25 border border-amber-400/45 shadow-sm shadow-amber-500/20 active:scale-95 transition shrink-0 cursor-pointer">
        ${coffeeCupIcon('w-6 h-6')}
      </button>

      <button id="btn-theme" type="button" aria-label="Tungi rejim" title="Tungi / Kunduzgi rejim" class="hidden ${MOB_ICON_BTN_CLS} text-[#131B2E] dark:text-amber-300">
        <span class="inline-flex dark:hidden" aria-hidden="true"><span class="material-symbols-outlined text-[20px]">dark_mode</span></span>
        <span class="hidden dark:inline-flex" aria-hidden="true"><span class="material-symbols-outlined text-[20px]">light_mode</span></span>
      </button>

      <button id="btn-open-announcements" type="button" aria-label="Bildirishnomalar" title="Xabarlar va e'lonlar" class="relative ${MOB_ICON_BTN_CLS} text-[#131B2E] dark:text-slate-100">
        <span class="material-symbols-outlined text-[20px]" aria-hidden="true">notifications</span>
        <span id="ann-badge-wrap" class="hidden absolute -top-1 -right-1 flex items-center justify-center">
          <span id="ann-badge" class="min-w-[16px] h-4 px-1 rounded-full bg-[#BA1A1A] text-white text-[10px] font-bold flex items-center justify-center shadow-sm tabular-nums">0</span>
        </span>
      </button>
    </div>
  </header>
`;

export const MOBILE_BOTTOM_HTML = `  <!-- Fixed Bottom Glass Tab Bar (<1024px) -->
  <nav id="sp-bottom-nav" aria-label="Asosiy navigatsiya" class="fixed bottom-0 inset-x-0 z-40 hidden grid-cols-4 gap-1 px-2 pt-1.5 glass-bottom-nav select-none lg:hidden">
    <button type="button" data-nav-view="subjects" class="sp-bottom-tab flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-[12px] text-[#4A4455] dark:text-slate-400 cursor-pointer">
      <span class="material-symbols-outlined text-[20px]" aria-hidden="true">menu_book</span>
      <span class="text-[12px] leading-[14px] font-bold">Fanlar</span>
    </button>
    <button type="button" data-nav-view="brain-games" class="sp-bottom-tab flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-[12px] text-[#4A4455] dark:text-slate-400 cursor-pointer">
      <span class="material-symbols-outlined text-[20px]" aria-hidden="true">psychology</span>
      <span class="text-[12px] leading-[14px] font-bold">Brain</span>
    </button>
    <button type="button" data-nav-view="leaderboard" class="sp-bottom-tab flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-[12px] text-[#4A4455] dark:text-slate-400 cursor-pointer">
      <span class="material-symbols-outlined text-[20px]" aria-hidden="true">leaderboard</span>
      <span class="text-[12px] leading-[14px] font-bold">Reyting</span>
    </button>
    <button type="button" data-nav-view="profile" class="sp-bottom-tab flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-[12px] text-[#4A4455] dark:text-slate-400 cursor-pointer">
      <span class="material-symbols-outlined text-[20px]" aria-hidden="true">person</span>
      <span class="text-[12px] leading-[14px] font-bold">Profil</span>
    </button>
  </nav>
`;

export const MOBILE_QUIZ_HEADER_HTML = `  <!-- Mobile-Only Distraction-Free Quiz Focus Header (<1024px ONLY) -->
  <header id="quiz-focus-header" class="hidden sticky top-0 z-30 glass-nav h-14 px-4 items-center justify-between gap-2">
    <div class="flex items-center gap-2 shrink-0">
      <img src="/assets/logo-mark.svg" alt="StudyPrep" class="w-8 h-8 shrink-0">
      <button id="btn-quiz-focus-back" type="button" class="${MOB_BACK_BTN_CLS}">
        <span class="material-symbols-outlined text-[16px]" aria-hidden="true">arrow_back</span>
        <span>Chiqish</span>
      </button>
    </div>

    <div id="inline-timer-box" class="${MOB_TIMER_PILL_CLS}">
      <span id="inline-timer-dot" class="w-2 h-2 rounded-full bg-[#7C3AED] animate-pulse"></span>
      <span id="inline-timer-display">00:00</span>
    </div>

    <div class="flex items-center gap-1.5 shrink-0">
      <button id="btn-finish-quiz" type="button" class="px-3 py-1.5 rounded-[12px] border border-transparent bg-[#BA1A1A] hover:bg-red-700 text-white text-[12px] leading-[16px] font-bold shadow-sm transition whitespace-nowrap cursor-pointer">
        Yakunlash
      </button>

      <button id="btn-quiz-theme" type="button" aria-label="Tungi rejim" title="Tungi / Kunduzgi rejim" class="${MOB_ICON_BTN_CLS} text-[#131B2E] dark:text-amber-300">
        <span class="inline-flex dark:hidden" aria-hidden="true"><span class="material-symbols-outlined text-[20px]">dark_mode</span></span>
        <span class="hidden dark:inline-flex" aria-hidden="true"><span class="material-symbols-outlined text-[20px]">light_mode</span></span>
      </button>
    </div>
  </header>
`;

export const MOBILE_BRAIN_HEADER_HTML = `  <!-- Mobile Brain Game Arena Focus Header (<1024px ONLY) -->
  <header id="brain-focus-header" class="hidden sticky top-0 z-30 glass-nav h-14 px-4 items-center justify-between gap-2">
    <div class="flex items-center gap-2 shrink-0">
      <img src="/assets/logo-mark.svg" alt="StudyPrep" class="w-8 h-8 shrink-0">
      <button id="btn-brain-back-hub" type="button" aria-label="O‘yinlar ro‘yxatiga qaytish" class="${MOB_BACK_BTN_CLS}">
        <span class="material-symbols-outlined text-[16px]" aria-hidden="true">arrow_back</span>
        <span>O‘yinlar</span>
      </button>
    </div>

    <div class="${MOB_TIMER_PILL_CLS}">
      <span class="w-2 h-2 rounded-full bg-[#7C3AED] animate-pulse"></span>
      <span id="bg-timer">00:00</span>
    </div>

    <div class="flex items-center gap-1.5 shrink-0">
      <div class="${MOB_STAT_PILL_CLS} text-[#630ED4] dark:text-violet-300">
        <span class="material-symbols-outlined text-[16px]" aria-hidden="true">swap_horiz</span>
        <span id="bg-metric-label" data-icon-only class="hidden"></span>
        <span id="bg-metric-val">0</span>
      </div>
      <button id="bg-btn-rules" type="button" aria-label="O‘yin qoidalari" title="O‘yin qoidalari" class="${MOB_ICON_BTN_CLS} text-[#630ED4] dark:text-violet-300">
        <span class="material-symbols-outlined text-[21px]" aria-hidden="true">help</span>
      </button>
    </div>
  </header>
`;
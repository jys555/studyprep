// Desktop-only shell DOM — mounted ONLY when viewport >= 1024px
import { coffeeCupIcon } from '../shared/utils.js';
export const DESKTOP_SIDEBAR_HTML = `  <!-- Desktop Persistent Glass Sidebar (Phase 1 App Shell — hidden on mobile & Focus Mode) -->
  <aside id="sp-sidebar" aria-label="Asosiy navigatsiya" class="fixed inset-y-0 left-0 z-40 w-64 hidden flex-col justify-between p-4 glass-sidebar select-none">
    <div class="flex flex-col gap-6 min-h-0">
      <!-- Brand & Group (Exact Stitch format: StudyPrep / CEN26-101) -->
      <button type="button" data-nav-view="subjects" class="flex items-center gap-3 px-2 pt-1 text-left min-w-0 group focus:outline-none cursor-pointer">
        <img src="/assets/logo-mark.svg" alt="StudyPrep" class="w-9 h-9 shrink-0">
        <div class="flex flex-col min-w-0">
          <span class="font-extrabold text-[18px] leading-tight tracking-tight text-slate-900 dark:text-white truncate">StudyPrep</span>
          <span id="sb-user-group" class="text-xs font-medium text-slate-500 dark:text-slate-400 truncate">CEN26-101</span>
        </div>
      </button>

      <!-- Primary Navigation -->
      <nav aria-label="Asosiy menyu" class="flex flex-col gap-1.5 overflow-y-auto">
        <button type="button" data-nav-view="subjects" class="sp-nav-item w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-bold text-slate-600 dark:text-slate-300 border border-transparent hover:bg-slate-200/50 dark:hover:bg-white/5 cursor-pointer">
          <span class="material-symbols-outlined text-[20px] shrink-0">menu_book</span>
          <span class="truncate">Fanlar</span>
        </button>

        <button type="button" data-nav-view="brain-games" class="sp-nav-item w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-bold text-slate-600 dark:text-slate-300 border border-transparent hover:bg-slate-200/50 dark:hover:bg-white/5 cursor-pointer">
          <span class="material-symbols-outlined text-[20px] shrink-0">psychology</span>
          <span class="truncate">Brain Games</span>
        </button>

        <button type="button" data-nav-view="leaderboard" class="sp-nav-item w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-bold text-slate-600 dark:text-slate-300 border border-transparent hover:bg-slate-200/50 dark:hover:bg-white/5 cursor-pointer">
          <span class="material-symbols-outlined text-[20px] shrink-0">leaderboard</span>
          <span class="truncate">Reyting</span>
        </button>

        <button type="button" data-nav-view="profile" class="sp-nav-item w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-bold text-slate-600 dark:text-slate-300 border border-transparent hover:bg-slate-200/50 dark:hover:bg-white/5 cursor-pointer">
          <span class="material-symbols-outlined text-[20px] shrink-0">analytics</span>
          <span class="truncate">Natijalarim</span>
        </button>

        <button id="sb-nav-admin" type="button" data-nav-view="admin" class="sp-nav-item hidden w-full items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-bold text-emerald-700 dark:text-emerald-300 border border-transparent hover:bg-emerald-50/80 dark:hover:bg-emerald-950/40 cursor-pointer">
          <span class="material-symbols-outlined text-[20px] shrink-0">settings</span>
          <span class="truncate">Admin</span>
        </button>
      </nav>
    </div>

    <!-- Bottom Utilities & Profile (Exact screen.jpg order: Tungi rejim -> Coffee amber button -> User card with Rank) -->
    <div class="flex flex-col gap-2 pt-4 border-t border-slate-200/70 dark:border-white/10 shrink-0">
      <div id="sidebar-social-proof" class="hidden" aria-hidden="true"></div>

      <button id="sb-install-btn" type="button" aria-label="StudyPrep ilovasini o‘rnatish" class="hidden w-full items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-[#630ED4] dark:text-violet-300 bg-violet-500/10 hover:bg-violet-500/15 border border-violet-500/20 transition cursor-pointer">
        <span class="material-symbols-outlined text-[18px] shrink-0">install_desktop</span>
        <span class="truncate">Ilova sifatida o‘rnatish</span>
      </button>

      <button id="sb-theme-btn" type="button" aria-label="Tungi va kunduzgi rejim" class="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-200/50 dark:hover:bg-white/5 transition cursor-pointer">
        <svg class="w-[18px] h-[18px] block dark:hidden text-slate-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/></svg>
        <svg class="w-[18px] h-[18px] hidden dark:block text-amber-300 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M12 3v2m0 14v2m9-9h-2M5 12H3m15.364-6.364l-1.414 1.414M7.05 16.95l-1.414 1.414m0-11.314L7.05 7.05m9.9 9.9l1.414 1.414M12 8a4 4 0 100 8 4 4 0 000-8z"/></svg>
        <span class="block dark:hidden">Tungi rejim</span>
        <span class="hidden dark:block">Kunduzgi rejim</span>
      </button>

      <button id="btn-open-coffee-sidebar" type="button" class="sp-coffee-btn w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl text-[13px] font-extrabold text-amber-900 dark:text-amber-200 bg-gradient-to-r from-amber-400/25 via-orange-400/20 to-amber-500/25 hover:from-amber-400/35 hover:to-orange-500/30 border border-amber-400/45 shadow-sm shadow-amber-500/15 active:scale-[0.98] transition cursor-pointer">
        ${coffeeCupIcon('w-6 h-6')}
        <span class="truncate">Share a cup of COFFEE!</span>
      </button>

      <button id="sb-user-card" type="button" data-nav-view="profile" class="glass-card rounded-xl p-2.5 flex items-center gap-2.5 mt-1 text-left w-full hover:border-violet-400/50 transition cursor-pointer focus:outline-none">
        <div class="w-9 h-9 rounded-full bg-[#630ED4] text-white flex items-center justify-center font-bold text-xs overflow-hidden shrink-0">
          <img id="sb-avatar-img" src="" alt="" class="hidden w-full h-full object-cover">
          <span id="sb-avatar-init">ST</span>
        </div>
        <div class="flex flex-col min-w-0 flex-1">
          <span id="sb-user-name" class="text-xs font-bold text-slate-900 dark:text-white truncate">Talaba</span>
          <span id="sb-user-rank" class="mt-0.5 self-start inline-flex items-center px-2 py-0.5 rounded-full bg-violet-100 dark:bg-violet-950/70 text-[#630ED4] dark:text-violet-300 text-[11px] font-bold truncate max-w-full">Yangi</span>
        </div>
      </button>
    </div>
  </aside>

`;

export const DESKTOP_HEADER_HTML = `  <!-- Desktop Full-Width Sticky Glassmorphism Header (Exact screen.jpg + StudyPrep .glass-nav) -->
  <header id="sp-desktop-header" class="hidden sticky top-0 z-20 glass-nav h-16 px-4 sm:px-6 items-center justify-between gap-4">
    <div class="flex items-center gap-2.5 min-w-0">
      <span id="desk-admin-badge" class="hidden px-2.5 py-0.5 rounded-full bg-[#047857] text-white text-[11px] font-bold shrink-0">Admin</span>
      <h1 id="hub-greeting" class="sp-kinetic-wrap inline-flex items-center text-lg font-extrabold text-slate-900 dark:text-white tracking-tight truncate">
        <span id="hub-greeting-text" class="sp-kinetic-line truncate">Salom, Talaba</span>
      </h1>
      <div id="desk-topics-crumb" class="hidden items-center gap-2 min-w-0">
        <button type="button" data-nav-view="subjects" class="glass-icon-btn inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-violet-400/50 transition shrink-0 cursor-pointer">
          <span class="material-symbols-outlined text-[16px]">arrow_back</span>
          <span>Fanlar</span>
        </button>
        <span class="text-slate-400 dark:text-slate-600">/</span>
        <span id="desk-crumb-title" class="text-base font-extrabold text-slate-900 dark:text-white truncate"></span>
      </div>
    </div>

    <div class="flex items-center gap-2.5 shrink-0">
      <div id="desk-search-wrap" class="flex items-center gap-2 glass-sub px-3 py-1.5 rounded-xl w-64">
        <span class="material-symbols-outlined text-[18px] text-slate-400 dark:text-slate-500 shrink-0">search</span>
        <input id="hub-search-input" type="search" autocomplete="off" placeholder="Fan yoki mavzu qidirish..." aria-label="Fan yoki mavzu qidirish" class="bg-transparent border-0 p-0 text-xs font-medium text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:ring-0 focus:outline-none w-full">
        <button id="hub-search-clear" type="button" aria-label="Tozalash" class="hidden w-4 h-4 rounded-full items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition shrink-0">
          <span class="material-symbols-outlined text-[14px]">close</span>
        </button>
      </div>

      <div id="desk-lb-actions" class="hidden items-center gap-2 shrink-0">
        <button id="btn-open-hof" type="button" title="O‘tgan hafta chempionlari" class="glass-icon-btn px-3 py-1.5 rounded-xl text-xs font-bold text-[#B45309] dark:text-amber-400 inline-flex items-center gap-1.5 hover:border-amber-400/50 transition cursor-pointer">
          <span class="material-symbols-outlined text-[16px]">emoji_events</span>
          <span class="hidden sm:inline">Chempionlar</span>
        </button>
        <button id="btn-cup-rules" type="button" title="Haftalik kubok qoidalari" class="glass-icon-btn px-3 py-1.5 rounded-xl text-xs font-bold text-[#BA1A1A] dark:text-rose-400 border-rose-300/60 dark:border-rose-700/50 inline-flex items-center gap-1.5 hover:border-rose-400/70 transition cursor-pointer">
          <span class="material-symbols-outlined text-[16px]">help</span>
          <span class="hidden sm:inline">Qoidalar</span>
        </button>
      </div>

      <div id="desk-brain-actions" class="hidden items-center gap-2 shrink-0">
        <div class="glass-sub px-3 py-1.5 rounded-xl inline-flex items-center gap-1.5 font-mono-num text-xs font-bold text-[#630ED4] dark:text-violet-300 tabular-nums">
          <span class="material-symbols-outlined text-[16px]" aria-hidden="true">psychology</span>
          <span><span id="brain-total-score" class="js-brain-total-score">0</span> ball</span>
        </div>
        <button id="btn-brain-random" type="button" class="js-btn-brain-random px-4 py-1.5 rounded-xl bg-[#630ED4] hover:bg-[#7C3AED] text-white text-xs font-bold inline-flex items-center gap-1.5 transition cursor-pointer">
          <span aria-hidden="true">🎲</span>
          <span>Tasodifiy o‘yin</span>
        </button>
      </div>

      <div id="desk-admin-actions" class="hidden items-center gap-2 shrink-0">
        <button id="btn-export-all" type="button" class="px-4 py-2 rounded-full glass-icon-btn inline-flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-slate-100 hover:border-violet-400/50 transition cursor-pointer">
          <span class="material-symbols-outlined text-[16px]" aria-hidden="true">download</span>
          <span>Eksport (.json)</span>
        </button>
        <label class="cursor-pointer px-4 py-2 rounded-full bg-[#B45309] hover:bg-amber-700 text-white inline-flex items-center gap-1.5 text-xs font-bold transition shrink-0">
          <span class="material-symbols-outlined text-[16px]" aria-hidden="true">upload</span>
          <span>JSON yuklash</span>
          <input id="adm-file-import" type="file" accept=".json,application/json" class="hidden">
        </label>
      </div>

      <button id="btn-toggle-fullscreen" type="button" aria-label="To‘liq ekran" title="To‘liq ekran rejimi" class="glass-icon-btn w-10 h-10 rounded-full text-slate-700 dark:text-slate-200 flex items-center justify-center hover:border-violet-400/50 transition shrink-0 cursor-pointer">
        <span id="icon-toggle-fullscreen" class="material-symbols-outlined text-[20px]">fullscreen</span>
      </button>

      <button id="sb-btn-announcements" type="button" aria-label="Bildirishnomalar" title="Xabarlar va e'lonlar" class="relative glass-icon-btn w-10 h-10 rounded-full text-slate-700 dark:text-slate-200 flex items-center justify-center hover:border-violet-400/50 transition shrink-0 cursor-pointer">
        <span class="material-symbols-outlined text-[20px]">notifications</span>
        <span id="sb-ann-badge-wrap" class="hidden absolute -top-1 -right-1 flex items-center justify-center">
          <span class="absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75 animate-ping"></span>
          <span id="sb-ann-badge" class="relative min-w-[18px] h-[18px] px-1 rounded-full bg-[#BA1A1A] text-white text-[10px] font-extrabold flex items-center justify-center shadow-sm tabular-nums"></span>
        </span>
      </button>
    </div>
  </header>

`;

export const DESKTOP_QUIZ_HEADER_HTML = `  <!-- Desktop Distraction-Free Quiz Focus Header (>=1024px ONLY) -->
  <header id="quiz-focus-header" class="hidden sticky top-0 z-30 glass-nav h-16 px-6 items-center justify-between gap-3">
    <div class="flex items-center gap-3 min-w-0">
      <img src="/assets/logo-mark.svg" alt="StudyPrep" class="w-9 h-9 shrink-0">
      <button id="btn-quiz-focus-back" type="button" class="glass-icon-btn inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-slate-800 dark:text-slate-100 hover:border-violet-400/50 transition shrink-0 cursor-pointer">
        <span class="material-symbols-outlined text-[16px]">arrow_back</span>
        <span>Chiqish</span>
      </button>
      <span id="quiz-badge" class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-violet-500/15 text-violet-700 dark:text-violet-300 border border-violet-400/30 shrink-0"></span>
      <h1 id="quiz-title" class="text-base font-extrabold text-slate-900 dark:text-white truncate"></h1>
    </div>

    <div class="flex items-center gap-2 shrink-0">
      <div id="inline-timer-box" class="glass-sub inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-mono-num text-sm font-bold text-slate-900 dark:text-white tabular-nums">
        <span id="inline-timer-dot" class="w-2 h-2 rounded-full bg-[#7C3AED] animate-pulse"></span>
        <span id="inline-timer-display">00:00</span>
      </div>

      <button id="btn-glossary" type="button" class="glass-icon-btn inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-slate-800 dark:text-slate-100 hover:border-violet-400/50 transition cursor-pointer">
        <span class="material-symbols-outlined text-[16px]">menu_book</span>
        <span>Konspekt</span>
      </button>

      <button id="btn-finish-quiz" type="button" class="px-3 py-1.5 rounded-xl border border-transparent bg-[#BA1A1A] hover:bg-red-700 text-white text-xs font-bold shadow-sm transition cursor-pointer">
        Yakunlash
      </button>

      <button id="btn-quiz-theme" type="button" aria-label="Tungi rejim" title="Tungi / Kunduzgi rejim" class="glass-icon-btn w-10 h-10 rounded-full text-slate-700 dark:text-amber-300 flex items-center justify-center hover:border-violet-400/50 transition shrink-0 cursor-pointer">
        <span class="inline-flex dark:hidden" aria-hidden="true"><span class="material-symbols-outlined text-[20px]">dark_mode</span></span>
        <span class="hidden dark:inline-flex" aria-hidden="true"><span class="material-symbols-outlined text-[20px]">light_mode</span></span>
      </button>
    </div>
  </header>
`;

export const DESKTOP_BRAIN_HEADER_HTML = `  <!-- Desktop Distraction-Free Brain Game Arena Header (>=1024px ONLY) -->
  <header id="brain-focus-header" class="hidden sticky top-0 z-30 glass-nav h-16 px-6 items-center justify-between gap-3">
    <div class="flex items-center gap-3 min-w-0">
      <img src="/assets/logo-mark.svg" alt="StudyPrep" class="w-9 h-9 shrink-0">
      <button id="btn-brain-back-hub" type="button" class="glass-icon-btn inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-slate-800 dark:text-slate-100 hover:border-violet-400/50 transition shrink-0 cursor-pointer" aria-label="O‘yinlar ro‘yxatiga qaytish">
        <span class="material-symbols-outlined text-[16px]" aria-hidden="true">arrow_back</span>
        <span>O‘yinlar</span>
      </button>
      <div class="min-w-0">
        <h1 id="bg-stage-title" class="text-base font-extrabold text-slate-900 dark:text-white leading-tight truncate"></h1>
        <p id="bg-stage-sub" class="text-xs text-slate-500 dark:text-slate-400 truncate"></p>
      </div>
    </div>

    <div class="flex items-center gap-2 shrink-0">
      <div class="glass-sub px-3 py-1.5 rounded-xl inline-flex items-center gap-1.5 font-mono-num text-sm font-bold text-slate-900 dark:text-white tabular-nums">
        <span class="w-2 h-2 rounded-full bg-[#7C3AED] animate-pulse"></span>
        <span id="bg-timer">00:00</span>
      </div>
      <div class="glass-sub px-3 py-1.5 rounded-xl inline-flex items-center gap-1.5">
        <span id="bg-metric-label" class="text-xs font-bold text-slate-500 dark:text-slate-400">Harakat:</span>
        <span id="bg-metric-val" class="font-mono-num text-xs font-bold text-[#630ED4] dark:text-violet-300 tabular-nums">0</span>
      </div>
      <div class="glass-sub px-3 py-1.5 rounded-xl inline-flex items-center gap-1.5">
        <span class="material-symbols-outlined text-[16px] text-amber-500" style="font-variation-settings: 'FILL' 1;" aria-hidden="true">star</span>
        <span id="bg-best-val" class="font-mono-num text-xs font-bold text-slate-900 dark:text-white tabular-nums">—</span>
      </div>
      <button id="bg-btn-rules" type="button" title="O‘yin qoidalari" class="glass-icon-btn px-3 py-1.5 rounded-xl inline-flex items-center gap-1.5 text-xs font-bold text-[#630ED4] dark:text-violet-300 hover:border-violet-400/50 transition cursor-pointer">
        <span class="material-symbols-outlined text-[16px]" aria-hidden="true">help</span>
        <span>Qoida</span>
      </button>
    </div>
  </header>
`;
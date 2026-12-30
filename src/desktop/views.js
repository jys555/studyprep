// Desktop views (and temporary legacy fallback for not-yet-rebuilt mobile views)
// Mounted synchronously before src/shared/*.js modules bind top-level DOM listeners.
export const DESKTOP_VIEWS_HTML = `    <!-- VIEW 1: SUBJECTS HOME (Populated dynamically by active device shell — zero hidden layers) -->
    <section id="view-subjects" class="hidden fade-in"></section>

    <!-- VIEW 2: SUBJECT TOPICS (Populated dynamically by active device shell — zero hidden layers) -->
    <section id="view-topics" class="hidden fade-in"></section>

    <!-- VIEW: BRAIN GAMES (Apple Glassmorphism — Hub + In-Game Shell + Per-Game Leaders) -->
    <section id="view-brain-games" class="hidden fade-in space-y-4">
      <!-- Hub Screen (Populated dynamically by active device shell — zero hidden layers) -->
      <div id="brain-hub" class="space-y-5"></div>

      <!-- In-Game Split Arena (Exact Stitch brain_game_arena_desktop + Start Gate) -->
      <div id="brain-stage" class="hidden"></div>

      <!-- Apple Glassmorphism Rules Modal -->
      <div id="bg-rules-modal" class="hidden fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-sm">
        <div class="apple-glass rounded-3xl p-5 sm:p-6 max-w-md w-full space-y-4 border border-white/60 dark:border-white/15">
          <div class="flex items-center justify-between gap-2">
            <h3 id="bg-rules-title" class="text-base font-extrabold text-slate-900 dark:text-white">❓ Qanday o‘ynaladi?</h3>
            <button id="bg-rules-close" type="button" class="w-8 h-8 rounded-xl glass-sub text-xs font-extrabold text-slate-600 dark:text-slate-300">✕</button>
          </div>
          <ul id="bg-rules-list" class="space-y-2 text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed"></ul>
          <button id="bg-rules-ok" type="button" class="w-full py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-extrabold shadow-sm transition">Tushundim, o‘ynaymiz!</button>
        </div>
      </div>

      <!-- Apple Glassmorphism Game Over Modal -->
      <div id="bg-fail-modal" class="hidden fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/55 backdrop-blur-sm">
        <div class="apple-glass rounded-3xl p-6 max-w-sm w-full text-center space-y-4 border border-rose-400/40">
          <div id="bg-fail-icon" class="text-4xl">💥</div>
          <div>
            <h3 id="bg-fail-title" class="text-lg font-extrabold text-rose-600 dark:text-rose-400">Game Over</h3>
            <p id="bg-fail-reason" class="text-xs text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed"></p>
          </div>
          <div class="flex items-center gap-2 pt-1">
            <button id="bg-fail-retry" type="button" class="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-extrabold shadow-sm transition">↺ Qayta urinish</button>
            <button id="bg-fail-close" type="button" class="flex-1 py-2.5 rounded-xl glass-sub text-xs font-extrabold text-slate-700 dark:text-slate-200 transition">O‘yinlar</button>
          </div>
        </div>
      </div>

      <!-- Apple Glassmorphism Win Modal (replaces browser alert()) -->
      <div id="bg-win-modal" class="hidden fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/45 backdrop-blur-sm">
        <div class="apple-glass rounded-3xl p-6 max-w-sm w-full text-center space-y-4 border border-white/60 dark:border-white/15">
          <div class="text-4xl">🎉</div>
          <div>
            <div id="bg-win-badge" class="hidden inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-400/40 mb-1.5">✦ Yangi shaxsiy rekord!</div>
            <h3 id="bg-win-title" class="text-lg font-extrabold text-slate-900 dark:text-white">Ajoyib natija!</h3>
            <p id="bg-win-sub" class="text-xs text-slate-600 dark:text-slate-300 mt-1"></p>
          </div>
          <div class="grid grid-cols-3 gap-2">
            <div class="glass-sub rounded-2xl p-2.5">
              <div class="text-[10px] font-bold text-slate-500 dark:text-slate-400">Ball</div>
              <div id="bg-win-score" class="text-base font-extrabold text-violet-600 dark:text-violet-300 tabular-nums">0</div>
            </div>
            <div class="glass-sub rounded-2xl p-2.5">
              <div id="bg-win-metric-lbl" class="text-[10px] font-bold text-slate-500 dark:text-slate-400">Harakat</div>
              <div id="bg-win-moves" class="text-base font-extrabold text-slate-900 dark:text-white tabular-nums">0</div>
            </div>
            <div class="glass-sub rounded-2xl p-2.5">
              <div class="text-[10px] font-bold text-slate-500 dark:text-slate-400">Vaqt</div>
              <div id="bg-win-time" class="text-base font-extrabold text-slate-900 dark:text-white tabular-nums">0s</div>
            </div>
          </div>
          <div class="flex items-center gap-2 pt-1">
            <button id="bg-win-replay" type="button" class="flex-1 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-extrabold shadow-sm transition">↺ Qayta o‘ynash</button>
            <button id="bg-win-close" type="button" class="flex-1 py-2.5 rounded-xl glass-sub text-xs font-extrabold text-slate-700 dark:text-slate-200 transition">O‘yinlar</button>
          </div>
        </div>
      </div>
    </section>

    <!-- VIEW 3: LEADERBOARD (Architect Minimalist Header + Single Filter Bar) -->
    <section id="view-leaderboard" class="hidden fade-in space-y-5"></section>

    <!-- Cup Rules Popover Modal -->
    <div id="cup-rules-modal" class="hidden fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-md flex items-center justify-center p-4">
      <div class="bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl rounded-2xl max-w-md w-full p-5 space-y-3 border border-slate-200 dark:border-slate-700 shadow-2xl">
        <div class="flex items-center justify-between">
          <h3 class="text-sm font-extrabold text-slate-900 dark:text-white">🏆 Qoidalar</h3>
          <button type="button" id="btn-close-cup-rules" class="w-7 h-7 rounded-lg glass-sub text-slate-500 hover:text-slate-800 dark:hover:text-white text-xs font-bold">✕</button>
        </div>
        <div class="space-y-2 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
          <div class="p-2.5 rounded-xl bg-slate-100/80 dark:bg-slate-800/70 space-y-1">
            <p>• <b>Ball:</b> 1 to‘g‘ri javob = <b>1 ball</b>. Har <b>dushanba 00:00</b> da 0 dan boshlanadi.</p>
            <p>• <b>Guruh &amp; Yo‘nalish:</b> kamida <b>15 ball</b> olgan faol talabalar o‘rtachasi (kubok uchun min. 3 faol).</p>
            <p>• <b>🔥 Streak:</b> har kuni kamida 1 sessiya ishlasangiz yonadi; 1 kun o‘tkazib yuborilsa 0 ga tushadi.</p>
          </div>
          <div class="p-2.5 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/60 dark:border-amber-800/40 space-y-1">
            <div class="text-[11px] font-extrabold text-amber-600 dark:text-amber-400">Haftalik mukofotlar (yakshanba 20:30):</div>
            <p>• <b>Guruh Top-3</b> → Kristall Yulduz</p>
            <p>• <b>Yo‘nalish Top-3</b> → Metall Medal (1 / 2 / 3)</p>
            <p>• <b>Universitet Top-3</b> → Imperator Toji + 7 kunlik Avatar Halqasi</p>
            <p>• <b>Hafta Guruhi &amp; Yo‘nalishi (#1)</b> → Zumrad / Binafsha Kubok</p>
          </div>
          <p class="text-[11px] text-slate-500 dark:text-slate-400">Yutilgan mukofotlar profilda abadiy saqlanadi va <b>Cyber Unvon</b>ingizni ko‘taradi.</p>
        </div>
      </div>
    </div>

    <!-- Hall of Fame Modal (Alohida Chempionlar bo'limi) -->
    <div id="hof-modal" class="hidden fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-md flex items-center justify-center p-4">
      <div class="bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl rounded-3xl max-w-xl w-full max-h-[82vh] flex flex-col border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden">
        <div class="px-5 py-4 border-b border-slate-200/70 dark:border-slate-800 flex items-center justify-between gap-2">
          <div>
            <h3 class="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white">👑 Shon-sharaf taxtasi (Hall of Fame)</h3>
            <p id="hof-week-sub" class="text-[11px] text-slate-500 dark:text-slate-400">O‘tgan hafta chempionlari</p>
          </div>
          <button type="button" id="btn-close-hof" class="w-8 h-8 rounded-xl glass-sub text-slate-500 hover:text-slate-800 dark:hover:text-white text-xs font-bold">✕</button>
        </div>
        <div id="weekly-cup-hof" class="p-5 overflow-y-auto space-y-3"></div>
      </div>
    </div>

    <!-- Monday Winner Celebration Modal -->
    <div id="reward-celebration-modal" class="hidden fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-md flex items-center justify-center p-4">
      <div class="sp-celebrate-card bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl rounded-3xl max-w-sm w-full p-6 text-center space-y-4 border border-amber-400/50 shadow-2xl">
        <div id="cel-icon" class="sp-trophy-float flex justify-center"></div>
        <div class="space-y-1">
          <div id="cel-kicker" class="text-xs font-extrabold uppercase tracking-wider text-amber-500">Haftalik Kubok G‘olibi</div>
          <h3 id="cel-title" class="text-xl font-extrabold text-slate-900 dark:text-white">Tabriklaymiz!</h3>
          <p id="cel-desc" class="text-xs text-slate-600 dark:text-slate-300 leading-relaxed"></p>
        </div>
        <button id="btn-cel-ack" type="button" class="w-full py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white text-sm font-extrabold shadow-md transition">Ajoyib! Davom etish</button>
      </div>
    </div>

    <!-- VIEW 4: QUIZ RUNNER (Populated dynamically by active device shell — zero hidden layers) -->
    <section id="view-quiz" class="hidden fade-in lg:h-full select-none"></section>

    <!-- Dynamic Admin Panel Mount Slot (mounted ONLY when isAdmin() === true) -->
    <div id="admin-mount-point"></div>

    <!-- VIEW 7: DEDICATED NATIJALARIM & PROFIL (Populated dynamically per device) -->
    <section id="view-profile" class="hidden fade-in space-y-6"></section>
`;

export const DESKTOP_HOME_HTML = `<div class="space-y-6">
        <div class="grid grid-cols-12 gap-4 items-stretch">
          <div id="hub-continue-card" class="col-span-7 rounded-3xl overflow-hidden shadow-lg shadow-violet-600/20"></div>

          <div class="col-span-5 grid grid-cols-1 gap-3">
            <div class="glass-card rounded-2xl px-4 py-3.5 flex items-center justify-between gap-3 text-left">
              <div class="flex items-center gap-3">
                <div class="flex w-9 h-9 rounded-xl bg-violet-500/15 text-violet-600 dark:text-violet-300 items-center justify-center shrink-0">
                  <span class="material-symbols-outlined text-[20px]">menu_book</span>
                </div>
                <span class="text-xs font-semibold text-slate-500 dark:text-slate-400">Faol fanlar</span>
              </div>
              <span class="font-mono-num text-lg font-extrabold text-slate-900 dark:text-white"><span id="hub-stat-subjects">0</span><span class="text-xs font-bold opacity-75 ml-0.5">ta</span></span>
            </div>

            <div class="glass-card rounded-2xl px-4 py-3.5 flex items-center justify-between gap-3 text-left">
              <div class="flex items-center gap-3">
                <div class="flex w-9 h-9 rounded-xl bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 items-center justify-center shrink-0">
                  <span class="material-symbols-outlined text-[20px]">analytics</span>
                </div>
                <span class="text-xs font-semibold text-slate-500 dark:text-slate-400">O‘zlashtirish</span>
              </div>
              <span id="hub-stat-mastery" class="font-mono-num text-lg font-extrabold text-violet-600 dark:text-violet-300">0%</span>
            </div>

            <div id="hub-streak-pill" title="Kunlik streak" class="glass-card rounded-2xl px-4 py-3.5 flex items-center justify-between gap-3 text-left transition-all">
              <div class="flex items-center gap-3">
                <div class="flex w-9 h-9 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-300 items-center justify-center shrink-0">
                  <span id="hub-streak-icon" class="material-symbols-outlined text-[20px] grayscale opacity-60 transition-all">local_fire_department</span>
                </div>
                <span class="text-xs font-semibold text-slate-500 dark:text-slate-400">Kunlik streak</span>
              </div>
              <span class="font-mono-num text-lg font-extrabold text-slate-900 dark:text-white"><span id="hub-streak-days">0</span><span class="text-xs font-bold opacity-75 ml-0.5">kun</span></span>
            </div>
            <span id="hub-stat-questions" class="hidden">0</span>
          </div>
        </div>

        <div class="flex items-center justify-between gap-3">
          <h2 class="text-xl font-extrabold text-slate-900 dark:text-white tracking-tight">Semestr fanlari</h2>
          <div class="inline-flex p-1 rounded-xl glass-sub shrink-0">
            <button type="button" data-subj-scope="mine" class="subj-scope-btn px-3.5 py-1.5 rounded-lg text-xs font-bold bg-[#630ED4] text-white shadow-sm transition cursor-pointer">Fanlarim</button>
            <button type="button" data-subj-scope="all" class="subj-scope-btn px-3.5 py-1.5 rounded-lg text-xs font-bold text-slate-600 dark:text-slate-300 transition cursor-pointer">Barchasi</button>
          </div>
        </div>

        <div id="subjects-grid" class="grid grid-cols-2 gap-4"></div>
</div>`;

export const DESKTOP_TOPICS_HTML = `<div class="space-y-6">
      <!-- Subject Hero Banner -->
      <div class="glass-card rounded-2xl p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
        <div class="flex flex-col gap-2 max-w-xl min-w-0 flex-1">
          <div class="flex flex-wrap items-center gap-2">
            <span id="subj-badge" class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-violet-500/15 text-violet-700 dark:text-violet-300 border border-violet-400/30 shrink-0"></span>
            <span id="subj-hero-meta" class="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums"></span>
          </div>
          <h1 id="subj-title" class="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight"></h1>
          <div class="w-full max-w-md h-2 rounded-full bg-slate-200/80 dark:bg-slate-800 overflow-hidden">
            <div id="subj-hero-bar" class="h-full rounded-full bg-[#630ED4] dark:bg-violet-500 transition-all duration-300" style="width: 0%"></div>
          </div>
        </div>
        <div class="flex flex-wrap items-center gap-2.5 shrink-0">
          <button id="btn-start-subject-sprint" type="button" class="hidden shrink-0 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-emerald-600 hover:bg-emerald-500 text-white transition shadow-sm cursor-pointer">
            <span class="material-symbols-outlined text-[18px]">bolt</span>
            <span>Sprint (25 savol · 50 daq)</span>
          </button>
          <button id="btn-open-mix" type="button" class="hidden shrink-0 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-[#630ED4] hover:bg-[#7C3AED] text-white transition cursor-pointer">
            <span class="material-symbols-outlined text-[18px]">shuffle</span>
            <span>Aralash test</span>
          </button>
        </div>
      </div>

      <!-- Status Filter Strip -->
      <div id="topics-filter-bar" class="flex flex-wrap items-center gap-2">
        <button type="button" data-topic-filter="all" class="topic-filter-chip shrink-0 px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer bg-[#630ED4] text-white shadow-sm">Barchasi (0)</button>
        <button type="button" data-topic-filter="in_progress" class="topic-filter-chip shrink-0 px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer glass-sub text-slate-600 dark:text-slate-300">Jarayonda (0)</button>
        <button type="button" data-topic-filter="not_started" class="topic-filter-chip shrink-0 px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer glass-sub text-slate-600 dark:text-slate-300">Boshlanmagan (0)</button>
        <button type="button" data-topic-filter="completed" class="topic-filter-chip shrink-0 px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer glass-sub text-slate-600 dark:text-slate-300">Yakunlangan (0)</button>
      </div>

      <!-- Topics Grid (2 Columns) -->
      <div id="topics-grid" class="grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch"></div>
</div>`;

export const DESKTOP_QUIZ_HTML = `      <!-- 2-Column Viewport-Fit Split Quiz Workspace (Desktop Zero-Scroll) -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch lg:h-full">
        <!-- Left (7 cols): Focused Single Active Question Stage -->
        <div class="lg:col-span-7 min-w-0 flex flex-col lg:h-full lg:min-h-0">
          <main id="questions-list" class="flex-1 min-h-0 flex flex-col"></main>

          <div id="empty-wrong" class="hidden glass-card rounded-2xl p-8 text-center">
            <p class="text-base font-bold text-slate-800 dark:text-slate-200">Hozircha savollar topilmadi!</p>
          </div>
        </div>

        <!-- Right (5 cols): Full-Height Question Navigator (0-scroll for up to ~50 questions) -->
        <aside id="quiz-map-card" aria-label="Savollar xaritasi" class="flex lg:col-span-5 lg:h-full lg:min-h-0 glass-card rounded-2xl p-4 sm:p-5 flex-col gap-3">
          <div class="flex items-center justify-between gap-2 shrink-0">
            <span class="text-sm sm:text-base font-bold text-slate-900 dark:text-white">Savollar xaritasi</span>
            <span id="qmap-progress-pill" class="font-mono-num text-xs font-bold text-[#630ED4] dark:text-violet-300 tabular-nums">0 / 0 (0%)</span>
          </div>

          <div class="w-full h-1.5 bg-slate-200/80 dark:bg-slate-800 rounded-full overflow-hidden shrink-0">
            <div id="progress-bar" class="h-full bg-[#630ED4] dark:bg-violet-500 rounded-full transition-all duration-300" style="width: 0%"></div>
          </div>

          <!-- Compact Single-Row Filter Bar (Barchasi + Xatolar + Category Select) -->
          <div id="quiz-filter-row" class="shrink-0">
            <div id="filter-tabs" class="flex items-center gap-1.5 flex-wrap"></div>
          </div>

          <!-- Dynamic-Column Question Number Grid (p-1.5 prevents left-edge ring clipping) -->
          <div id="quiz-desktop-map" class="grid grid-cols-5 gap-1.5 pt-2.5 p-1.5 border-t border-slate-200/70 dark:border-white/10 font-mono-num text-xs font-bold tabular-nums flex-1 min-h-0 overflow-y-auto sp-thin-scroll content-start"></div>

          <button id="btn-shuffle" type="button" class="shrink-0 mt-auto glass-sub w-full py-2.5 rounded-xl text-[#B45309] dark:text-amber-400 text-xs font-bold inline-flex items-center justify-center gap-1.5 hover:bg-amber-500/10 transition cursor-pointer">
            <span class="material-symbols-outlined text-[16px]">shuffle</span>
            <span>Savollarni aralashtirish</span>
          </button>
        </aside>
      </div>`;

const mainWrap = document.getElementById('sp-main-wrap');
if (mainWrap && !document.getElementById('view-subjects')) {
  mainWrap.insertAdjacentHTML('beforeend', DESKTOP_VIEWS_HTML);
}

export const DESKTOP_LEADERBOARD_HTML = `      <!-- 2-Column × 2-Row Unified Filter Grid (Matched to Mobile Structure) -->
      <div class="flex items-start justify-between gap-3">
        <!-- Left Column: Testlar/Brain + Hafta/Umumiy -->
        <div class="flex flex-col gap-2 items-start shrink-0">
          <div role="tablist" aria-label="Reyting turi" class="glass-sub inline-flex p-1 rounded-xl gap-1">
            <button type="button" role="tab" data-lb-mode="tests" class="lb-mode-btn inline-flex items-center gap-1.5 whitespace-nowrap px-4 py-1.5 rounded-lg text-xs font-bold bg-[#630ED4] text-white shadow-sm transition cursor-pointer">
              <span class="material-symbols-outlined text-[16px]">menu_book</span>
              <span>Testlar</span>
            </button>
            <button type="button" role="tab" data-lb-mode="brain" class="lb-mode-btn inline-flex items-center gap-1.5 whitespace-nowrap px-4 py-1.5 rounded-lg text-xs font-bold text-slate-600 dark:text-slate-300 transition cursor-pointer">
              <span class="material-symbols-outlined text-[16px]">psychology</span>
              <span>Brain</span>
            </button>
          </div>

          <div id="lb-period-wrap" class="glass-sub inline-flex p-1 rounded-xl gap-1">
            <button type="button" data-lb-period="weekly" class="lb-period-btn px-3.5 py-1.5 rounded-lg text-xs font-bold bg-[#630ED4] text-white shadow-sm transition cursor-pointer">Hafta</button>
            <button type="button" data-lb-period="all_time" class="lb-period-btn px-3.5 py-1.5 rounded-lg text-xs font-bold text-slate-600 dark:text-slate-300 transition cursor-pointer">Umumiy</button>
          </div>
        </div>

        <!-- Right Column: Talabalar/Guruhlar/Yo'nalishlar + Guruhim/Yo'nalishim/Universitet -->
        <div class="flex flex-col gap-2 items-end min-w-0">
          <div class="glass-sub inline-flex p-1 rounded-xl gap-1">
            <button type="button" data-lb-tab="users" class="lb-main-tab px-3.5 py-1.5 rounded-lg text-xs font-bold bg-[#630ED4] text-white shadow-sm transition cursor-pointer">Talabalar</button>
            <button type="button" data-lb-tab="groups" class="lb-main-tab px-3.5 py-1.5 rounded-lg text-xs font-bold text-slate-600 dark:text-slate-300 transition cursor-pointer">Guruhlar</button>
            <button type="button" data-lb-tab="faculties" class="lb-main-tab px-3.5 py-1.5 rounded-lg text-xs font-bold text-slate-600 dark:text-slate-300 transition cursor-pointer">Yo‘nalishlar</button>
          </div>

          <div id="lb-sub-bar" class="hidden">
            <div id="lb-sub-filters" class="glass-sub inline-flex p-1 rounded-xl gap-1"></div>
          </div>
        </div>
      </div>

      <!-- Smart Auto-Fallback Live Banner (shown when new week has <3 active users) -->
      <div id="lb-weekly-nudge" class="hidden glass-sub rounded-2xl px-4 py-2.5 border border-amber-300/50 dark:border-amber-700/40 flex flex-wrap items-center justify-between gap-2">
        <span class="text-xs font-semibold text-slate-700 dark:text-slate-200">🔥 Yangi hafta boshlandi · 1-o‘rin hali bo‘sh — birinchi ballni siz oling!</span>
        <button id="btn-lb-goto-weekly" type="button" class="text-xs font-bold text-[#630ED4] dark:text-violet-300 hover:underline shrink-0 cursor-pointer">Haftalik →</button>
      </div>

      <!-- Hero Podium Stage (Stepped Heights + 4-Tier Reward SVGs) -->
      <div id="leaderboard-podium" aria-label="Hafta yetakchilari" class="hidden grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4 items-end pt-2"></div>

      <!-- Personal Rank Strip (Exact Stitch gradient bar) -->
      <div id="my-rank-card" aria-label="Sizning o‘rningiz" class="hidden rounded-2xl bg-gradient-to-r from-[#630ED4] to-[#4B41E1] text-white px-4 sm:px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 shadow-sm">
        <div class="flex items-center gap-3.5 min-w-0">
          <div id="my-rank-badge" class="w-10 h-10 rounded-xl bg-white text-[#630ED4] font-mono-num text-sm font-extrabold flex items-center justify-center shrink-0 tabular-nums">—</div>
          <div class="flex flex-col min-w-0">
            <span id="my-rank-title" class="text-sm sm:text-base font-bold text-white truncate"></span>
            <span id="my-rank-sub" class="text-xs text-white/85 truncate"></span>
          </div>
        </div>
        <div class="flex items-center gap-2 font-mono-num text-xs font-extrabold tabular-nums shrink-0">
          <span class="px-3 py-1.5 rounded-lg bg-white text-[#630ED4]"><span id="my-rank-weekly">0</span> ball</span>
          <span class="px-3 py-1.5 rounded-lg bg-white text-[#630ED4] inline-flex items-center gap-1">
            <span class="material-symbols-outlined text-[16px] text-[#B45309]" style="font-variation-settings: 'FILL' 1;">local_fire_department</span>
            <span><span id="my-rank-streak">0</span> kun</span>
          </span>
        </div>
      </div>

      <!-- Ranked List (Clean Stitch Rows) -->
      <div id="leaderboard-list" aria-label="Reyting jadvali" class="glass-card rounded-2xl divide-y divide-slate-200/60 dark:divide-white/10 overflow-hidden"></div>`;

export const DESKTOP_BRAIN_HUB_HTML = `<div id="brain-games-grid" aria-label="Mantiqiy o‘yinlar" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 items-stretch"></div>`;

export const DESKTOP_BRAIN_STAGE_HTML = `<div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <!-- Left: Interactive Game Board + Pre-Game Lock Overlay + Bottom Action Controls -->
        <div class="lg:col-span-7 flex flex-col items-center gap-4 min-w-0">
          <div class="relative glass-card rounded-2xl p-5 sm:p-6 w-full flex flex-col items-center gap-5 overflow-hidden">
            <div id="bg-board-wrap" class="relative w-full min-h-[260px]">
              <div id="bg-board" class="w-full transition-opacity duration-200"></div>

              <!-- Pre-Game Ready Overlay: timer stays paused at 00:00 until user clicks Boshlash -->
              <div id="bg-start-overlay" class="hidden absolute inset-0 z-10 rounded-xl bg-white/85 dark:bg-[#0B1326]/85 backdrop-blur-md flex flex-col items-center justify-center text-center p-6 gap-4">
                <div id="bg-start-icon" class="w-14 h-14 rounded-2xl glass-sub flex items-center justify-center text-3xl shadow-sm"></div>
                <div class="max-w-sm space-y-1.5">
                  <h3 id="bg-start-title" class="text-lg font-extrabold text-slate-900 dark:text-white"></h3>
                  <p id="bg-start-desc" class="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed"></p>
                </div>
                <div class="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                  <button id="bg-btn-start" type="button" class="px-6 py-2.5 rounded-full bg-[#630ED4] hover:bg-[#7C3AED] text-white text-sm font-bold inline-flex items-center gap-2 transition cursor-pointer">
                    <span class="material-symbols-outlined text-[18px]" aria-hidden="true">play_arrow</span>
                    <span>Boshlash</span>
                  </button>
                  <button id="bg-btn-start-rules" type="button" class="px-4 py-2.5 rounded-full glass-icon-btn text-xs font-bold text-[#630ED4] dark:text-violet-300 inline-flex items-center gap-1.5 hover:border-violet-400/50 transition cursor-pointer">
                    <span class="material-symbols-outlined text-[16px]" aria-hidden="true">help</span>
                    <span>Qoida</span>
                  </button>
                </div>
              </div>
            </div>

            <!-- Bottom Action Controls -->
            <div id="bg-controls-bar" class="flex flex-wrap items-center justify-center gap-2.5 pt-1">
              <button id="bg-btn-undo" type="button" class="px-5 py-2.5 rounded-full glass-sub inline-flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-slate-100 hover:border-violet-400/50 transition cursor-pointer disabled:opacity-40 disabled:pointer-events-none">
                <span class="material-symbols-outlined text-[16px]" aria-hidden="true">undo</span>
                <span>Bekor</span>
              </button>
              <button id="bg-btn-reset" type="button" class="px-5 py-2.5 rounded-full glass-sub inline-flex items-center gap-1.5 text-xs font-bold text-[#BA1A1A] dark:text-rose-400 hover:border-rose-400/50 transition cursor-pointer disabled:opacity-40 disabled:pointer-events-none">
                <span class="material-symbols-outlined text-[16px]" aria-hidden="true">refresh</span>
                <span>Qayta</span>
              </button>
              <button id="bg-btn-new" type="button" class="hidden px-5 py-2.5 rounded-full bg-[#630ED4] hover:bg-[#7C3AED] text-white inline-flex items-center gap-1.5 text-xs font-bold shadow-sm transition cursor-pointer disabled:opacity-40 disabled:pointer-events-none">
                <span class="material-symbols-outlined text-[16px]" aria-hidden="true">auto_awesome</span>
                <span>Yangi</span>
              </button>
            </div>
          </div>
        </div>

        <!-- Right: Per-Game Top Leaders -->
        <aside class="lg:col-span-5 glass-card rounded-2xl p-5 sm:p-6 flex flex-col gap-4 lg:sticky lg:top-20">
          <div class="flex items-center gap-2 min-w-0">
            <span class="material-symbols-outlined text-[20px] text-amber-500 shrink-0" aria-hidden="true">emoji_events</span>
            <h2 id="bg-leaders-title" class="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white truncate">O‘yin liderlari</h2>
          </div>
          <div id="bg-leaders-list" class="flex flex-col gap-2.5">
            <div class="py-4 text-center text-xs text-slate-500">Yuklanmoqda...</div>
          </div>
        </aside>
</div>`;


export const DESKTOP_PROFILE_HTML = `
      <!-- Profile Hero Card (Desktop >=1024px) -->
      <div class="glass-card rounded-2xl p-6 flex flex-wrap items-center justify-between gap-5">
        <div class="flex items-center gap-4 min-w-0">
          <div id="prof-avatar-slot" class="shrink-0"></div>
          <div class="flex flex-col gap-1 min-w-0">
            <h2 id="prof-name" class="text-xl font-extrabold text-slate-900 dark:text-white truncate">Talaba</h2>
            <p id="prof-meta-line" class="text-sm text-slate-500 dark:text-slate-400 truncate"></p>
            <div class="flex flex-wrap items-center gap-2 mt-1">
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

        <div class="flex flex-wrap items-center gap-3 shrink-0">
          <div class="glass-sub px-4 py-2.5 rounded-xl flex flex-col items-center min-w-[92px]">
            <span id="prof-stat-points" class="font-mono-num text-lg font-extrabold text-[#630ED4] dark:text-violet-300 tabular-nums">0</span>
            <span class="text-xs font-medium text-slate-500 dark:text-slate-400">Umumiy ball</span>
          </div>
          <div class="glass-sub px-4 py-2.5 rounded-xl flex flex-col items-center min-w-[92px]">
            <span id="prof-stat-streak" class="font-mono-num text-lg font-extrabold text-[#B45309] dark:text-amber-400 tabular-nums">0 kun</span>
            <span class="text-xs font-medium text-slate-500 dark:text-slate-400">Streak</span>
          </div>
          <div class="glass-sub px-4 py-2.5 rounded-xl flex flex-col items-center min-w-[92px]">
            <span id="prof-stat-accuracy" class="font-mono-num text-lg font-extrabold text-[#047857] dark:text-emerald-400 tabular-nums">0%</span>
            <span class="text-xs font-medium text-slate-500 dark:text-slate-400">Aniqlik</span>
          </div>
        </div>
      </div>

      <!-- Soft Email Verification Banner (only for unverified Email/Password users) -->
      <div id="prof-email-verify-slot" class="hidden"></div>

      <!-- 2-Column Split: Subject Mastery (7) + Recent Attempts (5) -->
      <div class="grid grid-cols-12 gap-6 items-start">
        <div class="col-span-7 glass-card rounded-2xl p-6 flex flex-col gap-4">
          <h3 class="text-lg font-extrabold text-slate-900 dark:text-white">Fanlar bo‘yicha o‘zlashtirish</h3>
          <div id="prof-mastery-list" class="flex flex-col gap-4"></div>
        </div>

        <div class="col-span-5 glass-card rounded-2xl p-6 flex flex-col gap-4">
          <h3 class="text-lg font-extrabold text-slate-900 dark:text-white">Oxirgi urinishlar</h3>
          <div id="prof-recent-list" class="flex flex-col gap-2.5"></div>
        </div>
      </div>
`;

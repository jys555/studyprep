// Mobile-only Brain Games Hub & Arena (<1024px) — clean isolated build matching Stitch prototype
// Zero hidden desktop layers; StudyPrep brand primary CTA + game descriptions + compact Arena cards.
import { state, app } from '../shared/state.js';
import { escapeHtml } from '../shared/utils.js';

const MOBILE_BRAIN_HUB_HTML = `
<div id="mob-brain-hub-root" class="flex flex-col gap-3.5 pb-4">
  <!-- Quick Random Game CTA (StudyPrep brand purple + dice icon) -->
  <button type="button" class="js-btn-brain-random w-full py-2.5 px-4 rounded-[12px] bg-[#630ED4] hover:bg-[#7C3AED] active:scale-[0.99] text-white text-[13px] leading-[18px] font-bold inline-flex items-center justify-center gap-2 shadow-sm transition cursor-pointer">
    <span aria-hidden="true">🎲</span>
    <span>Tasodifiy o‘yin boshlash</span>
  </button>

  <!-- Games List -->
  <section id="mob-brain-games-grid" aria-label="Mantiqiy o‘yinlar" class="grid grid-cols-1 gap-3.5"></section>
</div>
`;

const MOBILE_BRAIN_STAGE_HTML = `
<div id="mob-brain-stage-root" class="flex flex-col gap-3.5 pb-6">
  <!-- Card 1: Game Icon, Title, Best Score & Description -->
  <section class="glass-card rounded-[20px] p-4 flex flex-col gap-2.5">
    <div class="flex items-center justify-between gap-2.5">
      <div class="flex items-center gap-2.5 min-w-0">
        <div id="bg-stage-icon" class="w-9 h-9 rounded-full bg-violet-100 dark:bg-violet-950/70 text-[#630ED4] dark:text-violet-300 flex items-center justify-center text-base shrink-0">🎮</div>
        <h1 id="bg-stage-title" class="text-[17px] leading-[22px] font-extrabold tracking-[-0.2px] text-[#131B2E] dark:text-white truncate"></h1>
      </div>
      <span class="glass-sub px-2.5 py-1 rounded-full inline-flex items-center gap-1 font-mono-num text-[12px] leading-[16px] font-bold text-[#131B2E] dark:text-white tabular-nums shrink-0">
        <span class="material-symbols-outlined text-[15px] text-amber-500" style="font-variation-settings: 'FILL' 1;" aria-hidden="true">star</span>
        <span id="bg-best-val">—</span>
      </span>
    </div>

    <p id="bg-stage-sub" class="text-[12px] leading-[18px] font-medium text-[#4A4455] dark:text-slate-300"></p>
  </section>

  <!-- Card 2: Interactive Game Board + Start Gate + Action Controls -->
  <section class="glass-card rounded-[20px] p-4 flex flex-col items-center gap-4 overflow-hidden">
    <div id="bg-board-wrap" class="relative w-full min-h-[240px]">
      <div id="bg-board" class="w-full transition-opacity duration-200"></div>

      <!-- Pre-Game Ready Overlay -->
      <div id="bg-start-overlay" class="hidden absolute inset-0 z-10 rounded-[14px] bg-white/85 dark:bg-[#0B1326]/85 backdrop-blur-md flex flex-col items-center justify-center text-center p-5 gap-3.5">
        <div id="bg-start-icon" class="w-12 h-12 rounded-[14px] glass-sub flex items-center justify-center text-2xl shadow-sm"></div>
        <div class="max-w-xs space-y-1">
          <h3 id="bg-start-title" class="text-[16px] leading-[22px] font-extrabold text-[#131B2E] dark:text-white"></h3>
          <p id="bg-start-desc" class="text-[12px] leading-[18px] text-[#4A4455] dark:text-slate-300"></p>
        </div>
        <div class="flex flex-wrap items-center justify-center gap-2 pt-0.5">
          <button id="bg-btn-start" type="button" class="px-5 py-2.5 rounded-full bg-[#630ED4] hover:bg-[#7C3AED] active:scale-95 text-white text-[13px] font-bold inline-flex items-center gap-1.5 shadow-sm transition cursor-pointer">
            <span class="material-symbols-outlined text-[18px]" aria-hidden="true">play_arrow</span>
            <span>Boshlash</span>
          </button>
          <button id="bg-btn-start-rules" type="button" class="px-4 py-2.5 rounded-full glass-icon-btn text-[12px] font-bold text-[#630ED4] dark:text-violet-300 inline-flex items-center gap-1 transition cursor-pointer">
            <span class="material-symbols-outlined text-[16px]" aria-hidden="true">help</span>
            <span>Qoida</span>
          </button>
        </div>
      </div>
    </div>

    <!-- Bottom Action Controls -->
    <div id="bg-controls-bar" class="flex flex-wrap items-center justify-center gap-2 w-full pt-1">
      <button id="bg-btn-undo" type="button" class="px-4 py-2 rounded-full glass-sub inline-flex items-center gap-1.5 text-[12px] font-bold text-[#131B2E] dark:text-slate-100 transition cursor-pointer disabled:opacity-40 disabled:pointer-events-none">
        <span class="material-symbols-outlined text-[16px]" aria-hidden="true">undo</span>
        <span>Bekor</span>
      </button>
      <button id="bg-btn-reset" type="button" class="px-4 py-2 rounded-full glass-sub inline-flex items-center gap-1.5 text-[12px] font-bold text-[#BA1A1A] dark:text-rose-400 transition cursor-pointer disabled:opacity-40 disabled:pointer-events-none">
        <span class="material-symbols-outlined text-[16px]" aria-hidden="true">refresh</span>
        <span>Qayta</span>
      </button>
      <button id="bg-btn-new" type="button" class="hidden px-4 py-2 rounded-full bg-[#630ED4] hover:bg-[#7C3AED] text-white inline-flex items-center gap-1.5 text-[12px] font-bold shadow-sm transition cursor-pointer disabled:opacity-40 disabled:pointer-events-none">
        <span class="material-symbols-outlined text-[16px]" aria-hidden="true">auto_awesome</span>
        <span>Yangi</span>
      </button>
    </div>
  </section>

  <!-- Card 3: Per-Game Top Leaders -->
  <section class="glass-card rounded-[20px] p-4 flex flex-col gap-3">
    <div class="flex items-center gap-2 min-w-0">
      <span class="material-symbols-outlined text-[18px] text-amber-500 shrink-0" aria-hidden="true">emoji_events</span>
      <h2 id="bg-leaders-title" class="text-[15px] leading-[20px] font-extrabold text-[#131B2E] dark:text-white truncate">O‘yin liderlari</h2>
    </div>
    <div id="bg-leaders-list" class="flex flex-col gap-2">
      <div class="py-4 text-center text-[12px] text-[#4A4455] dark:text-slate-400">Yuklanmoqda...</div>
    </div>
  </section>
</div>
`;

let brainHubMounted = false;

function renderMobileBrainHub(registry, myScores) {
  const grid = document.getElementById('mob-brain-games-grid');
  if (!grid) return;

  grid.innerHTML = (registry || []).map((g) => {
    const rec = myScores?.[g.id];
    const bestHtml = rec && rec.bestScore > 0
      ? `<span class="glass-sub px-2.5 py-0.5 rounded-full font-mono-num text-[11px] leading-[15px] font-bold text-[#B45309] dark:text-amber-400 tabular-nums shrink-0">★ ${rec.bestScore} ball</span>`
      : `<span class="glass-sub px-2.5 py-0.5 rounded-full font-mono-num text-[11px] leading-[15px] font-bold text-[#4A4455] dark:text-slate-400 tabular-nums shrink-0">Yangi</span>`;

    return `
      <article class="glass-card rounded-[20px] p-4 flex flex-col gap-3">
        <header class="flex items-center justify-between gap-2">
          <div class="flex items-center gap-3 min-w-0">
            <div class="w-10 h-10 rounded-[12px] bg-gradient-to-br ${g.accent} border flex items-center justify-center text-lg shadow-sm shrink-0">${g.icon}</div>
            <h2 class="text-[17px] leading-[22px] font-bold tracking-[-0.15px] text-[#131B2E] dark:text-white truncate">${escapeHtml(g.title)}</h2>
          </div>
          ${bestHtml}
        </header>
        ${g.desc ? `<p class="text-[12px] leading-[18px] font-medium text-[#4A4455] dark:text-slate-300">${escapeHtml(g.desc)}</p>` : ''}
        <button type="button" data-open-game="${g.id}" class="w-full py-2.5 rounded-[12px] bg-[#630ED4] hover:bg-[#7C3AED] active:scale-[0.99] text-white text-[13px] leading-[18px] font-bold shadow-sm transition cursor-pointer">O‘ynash</button>
      </article>`;
  }).join('');
}

export function mountMobileBrainHub() {
  if (brainHubMounted) return;
  brainHubMounted = true;

  const hub = document.getElementById('brain-hub');
  if (hub) hub.innerHTML = MOBILE_BRAIN_HUB_HTML;
  const stage = document.getElementById('brain-stage');
  if (stage) stage.innerHTML = MOBILE_BRAIN_STAGE_HTML;

  app.renderMobileBrainHub = renderMobileBrainHub;
  if (state.view === 'brain-games') window.SPBrain?.openView?.();
}

export function unmountMobileBrainHub() {
  if (!brainHubMounted) return;
  brainHubMounted = false;
  delete app.renderMobileBrainHub;
  const hub = document.getElementById('brain-hub');
  if (hub) hub.innerHTML = '';
  const stage = document.getElementById('brain-stage');
  if (stage) stage.innerHTML = '';
}
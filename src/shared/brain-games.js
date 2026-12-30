import { auth, trackEvent } from './firebase.js';
import { state, sp2, app } from './state.js';
import { escapeHtml, getInitials } from './utils.js';

export function initBrainGames() {
  // =========================================================================
  // STUDYPREP BRAIN GAMES — MODULAR DYNAMIC LOADER (public/games/*.js)
  // =========================================================================
  (function initStudyPrepBrainShell() {
    // Barcha o'yinlar ro'yxati tashqi /games/registry.js dan dinamik yuklanadi (index.html ga boshqa tegilmaydi)
    let GAME_REGISTRY = [];
    async function ensureRegistry() {
      if (GAME_REGISTRY.length) return GAME_REGISTRY;
      const mod = await import(/* @vite-ignore */ new URL('/games/registry.js', window.location.origin).href);
      GAME_REGISTRY = mod.GAME_REGISTRY || [];
      return GAME_REGISTRY;
    }

    const bg = {
      activeGameId: null,
      activeModule: null,
      moduleCache: {},
      myScores: {},
      totalScore: 0,
      loadedMy: false,
      timerId: null,
      startedAt: 0,
      started: false,
      won: false
    };

    const $ = (id) => document.getElementById(id);

    function fmtSec(s) {
      const m = Math.floor(s / 60);
      return `${String(m).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
    }

    function stopTimer() {
      if (bg.timerId) { clearInterval(bg.timerId); bg.timerId = null; }
    }

    function startTimer() {
      stopTimer();
      bg.startedAt = Date.now();
      if ($('bg-timer')) $('bg-timer').textContent = '00:00';
      bg.timerId = setInterval(() => {
        if (bg.won) return;
        if ($('bg-timer')) $('bg-timer').textContent = fmtSec(Math.floor((Date.now() - bg.startedAt) / 1000));
      }, 500);
    }

    async function loadMyBrainScores(force = false) {
      if (!state.user || !auth.currentUser) return;
      if (bg.loadedMy && !force) return;
      try {
        const res = await app.sp2Fetch('/api/rankings?mode=brain&scope=me', { authRequired: true });
        if (res?.me) {
          bg.myScores = res.me.myScores || {};
          bg.totalScore = res.me.totalBrainScore || 0;
          bg.loadedMy = true;
          renderHub();
          if (bg.activeGameId) updateBestPill();
        }
      } catch (e) {}
    }

    function updateBestPill() {
      const sc = bg.myScores[bg.activeGameId]?.bestScore;
      if ($('bg-best-val')) $('bg-best-val').textContent = sc ? String(sc) : '—';
    }

    function renderHub() {
      const totalTxt = Number(bg.totalScore || 0).toLocaleString('en-US');
      document.querySelectorAll('.js-brain-total-score').forEach((el) => { el.textContent = totalTxt; });
      if (typeof app.renderMobileBrainHub === 'function') {
        app.renderMobileBrainHub(GAME_REGISTRY, bg.myScores, bg.totalScore);
        return;
      }
      const grid = $('brain-games-grid');
      if (!grid) return;
      grid.innerHTML = GAME_REGISTRY.map((g) => {
        const rec = bg.myScores[g.id];
        const bestHtml = rec && rec.bestScore > 0
          ? `<span class="glass-sub px-2.5 py-0.5 rounded-full font-mono-num text-[11px] font-bold text-[#B45309] dark:text-amber-400 tabular-nums shrink-0">★ ${rec.bestScore} ball</span>`
          : `<span class="glass-sub px-2.5 py-0.5 rounded-full font-mono-num text-[11px] font-bold text-slate-500 dark:text-slate-400 tabular-nums shrink-0">Yangi</span>`;
        return `
          <article class="glass-card rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-4 h-full hover:border-[#630ED4] dark:hover:border-violet-400 transition">
            <div class="flex flex-col gap-3">
              <header class="flex items-start justify-between gap-2">
                <div class="w-11 h-11 rounded-xl bg-gradient-to-br ${g.accent} border flex items-center justify-center text-xl shadow-sm shrink-0">${g.icon}</div>
                ${bestHtml}
              </header>
              <div class="flex flex-col gap-1.5">
                <h2 class="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-snug">${escapeHtml(g.title)}</h2>
                ${g.desc ? `<p class="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">${escapeHtml(g.desc)}</p>` : ''}
              </div>
            </div>
            <footer>
              <button type="button" data-open-game="${g.id}" class="w-full py-2 rounded-xl bg-[#630ED4] hover:bg-[#7C3AED] text-white text-xs font-bold shadow-sm transition cursor-pointer">O‘ynash</button>
            </footer>
          </article>`;
      }).join('');
    }

    async function loadGameLeaders(gameId) {
      const listEl = $('bg-leaders-list');
      const g = GAME_REGISTRY.find((x) => x.id === gameId);
      $('bg-leaders-title').textContent = 'O‘yin liderlari';
      listEl.innerHTML = `<div class="py-4 text-center text-xs text-slate-500">Liderlar yuklanmoqda...</div>`;
      try {
        const res = await app.sp2Fetch(`/api/rankings?mode=brain&scope=game&gameId=${encodeURIComponent(gameId)}`);
        const leaders = res?.leaders || [];
        if (!leaders.length) {
          listEl.innerHTML = `<div class="py-4 text-center text-xs text-slate-500 dark:text-slate-400">Hali rekord o‘rnatilmagan — birinchi lider bo‘ling!</div>`;
          return;
        }
        const R = window.SPRewards || null;
        listEl.innerHTML = leaders.map((u, idx) => {
          const isMe = state.user && u.uid === state.user.uid;
          const rankCls = idx === 0
            ? 'text-amber-500'
            : (isMe ? 'text-[#630ED4] dark:text-violet-300' : 'text-slate-500 dark:text-slate-400');
          const coreAv = u.photo_url
            ? `<img src="${escapeHtml(u.photo_url)}" referrerpolicy="no-referrer" class="w-9 h-9 rounded-full object-cover shadow-sm shrink-0" alt="">`
            : `<div class="w-9 h-9 rounded-full bg-gradient-to-br from-[#630ED4] to-[#4B41E1] text-white text-xs font-extrabold flex items-center justify-center shadow-sm shrink-0">${escapeHtml(getInitials(u.display_name || 'T', ''))}</div>`;
          const avHtml = (R && R.wrapAvatarWithAura) ? R.wrapAvatarWithAura(coreAv, u.active_aura) : coreAv;
          const scorePillCls = idx === 0
            ? 'bg-[#047857] text-white'
            : (isMe
              ? 'bg-[#4B41E1] text-white'
              : (idx === 1
                ? 'bg-[#630ED4] text-white'
                : 'bg-violet-100 dark:bg-violet-950/70 text-slate-900 dark:text-violet-200'));
          const metaParts = [
            u.group_code || u.faculty_code || '',
            u.best_moves ? `${u.best_moves} ${g?.metricUnit || ''}`.trim() : '',
            u.best_time_sec ? `${u.best_time_sec}s` : ''
          ].filter(Boolean).join(' · ');
          return `
            <div class="glass-sub rounded-xl p-3 flex items-center justify-between gap-3 ${isMe ? 'border border-[#630ED4] dark:border-violet-400' : ''}">
              <div class="flex items-center gap-2.5 min-w-0">
                <span class="w-6 font-mono-num text-xs font-extrabold tabular-nums shrink-0 ${rankCls}">#${idx + 1}</span>
                ${avHtml}
                <div class="min-w-0">
                  <div class="text-xs sm:text-sm font-bold text-slate-900 dark:text-white truncate">${escapeHtml(u.display_name || 'Talaba')}${isMe ? ' (Siz)' : ''}</div>
                  <div class="text-[11px] text-slate-500 dark:text-slate-400 truncate">${escapeHtml(metaParts)}</div>
                </div>
              </div>
              <span class="px-2.5 py-1 rounded-full font-mono-num text-xs font-bold tabular-nums shrink-0 ${scorePillCls}">${u.best_score} ball</span>
            </div>`;
        }).join('');
      } catch (e) {
        listEl.innerHTML = `<div class="py-4 text-center text-xs text-slate-500">Liderlarni yuklab bo‘lmadi.</div>`;
      }
    }

    function handleFail(title = 'Game Over', reason = '', icon = '💥') {
      if (bg.won) return;
      bg.won = true; // lock board & undo
      stopTimer();
      $('bg-fail-icon').textContent = icon || '💥';
      $('bg-fail-title').textContent = title || 'Game Over';
      $('bg-fail-reason').textContent = reason || '';
      $('bg-fail-modal').classList.remove('hidden');
      const failDur = bg.startedAt ? Math.max(1, Math.floor((Date.now() - bg.startedAt) / 1000)) : 0;
      trackEvent('brain_game_fail', { game_id: bg.activeGameId || '', duration_sec: failDur });
    }

    async function handleWin(gameId, payload, metricVal, metricLbl) {
      if (bg.won) return;
      bg.won = true;
      stopTimer();
      const elapsed = Math.max(1, Math.floor((Date.now() - bg.startedAt) / 1000));
      $('bg-win-title').textContent = 'Natija tekshirilmoqda...';
      $('bg-win-sub').textContent = 'Server yechimingizni tasdiqlamoqda';
      $('bg-win-badge').classList.add('hidden');
      $('bg-win-score').textContent = '...';
      $('bg-win-metric-lbl').textContent = metricLbl;
      $('bg-win-moves').textContent = String(metricVal);
      $('bg-win-time').textContent = `${elapsed}s`;
      $('bg-win-modal').classList.remove('hidden');

      try {
        const res = await app.sp2Fetch('/api/brain-submit', {
          method: 'POST',
          authRequired: true,
          body: { gameId, timeSec: elapsed, ...payload }
        });
        $('bg-win-score').textContent = String(res.score || 0);
        $('bg-win-title').textContent = res.isNewBest ? 'Ajoyib! Rekord yangilandi!' : 'Yechim muvaffaqiyatli!';
        trackEvent('brain_game_win', { game_id: gameId, score: Number(res.score || 0), moves: Number(metricVal || 0), duration_sec: elapsed, is_new_best: Boolean(res.isNewBest) });
        $('bg-win-sub').textContent = `Eng yaxshi natijangiz: ${res.bestScore} ball · Umumiy Brain: ${res.totalBrainScore} ball`;
        if (res.isNewBest) $('bg-win-badge').classList.remove('hidden');
        bg.myScores[gameId] = {
          bestScore: res.bestScore,
          bestMoves: res.isNewBest ? metricVal : (bg.myScores[gameId]?.bestMoves || metricVal),
          bestTimeSec: res.isNewBest ? elapsed : (bg.myScores[gameId]?.bestTimeSec || elapsed)
        };
        bg.totalScore = res.totalBrainScore || bg.totalScore;
        updateBestPill();
        renderHub();
        loadGameLeaders(gameId);
        sp2.rankingsAt = 0;
      } catch (e) {
        $('bg-win-title').textContent = 'Yechim yakunlandi!';
        $('bg-win-sub').textContent = e.message || 'Natijani saqlashda xatolik yuz berdi.';
        $('bg-win-score').textContent = '—';
      }
    }

    async function openGame(gameId) {
      await ensureRegistry();
      const meta = GAME_REGISTRY.find((x) => x.id === gameId);
      if (!meta) return;
      trackEvent('brain_game_open', { game_id: gameId });
      if (bg.activeModule?.destroy) { try { bg.activeModule.destroy(); } catch (e) {} }
      bg.activeGameId = gameId;
      bg.won = false;
      state.brainArenaActive = true;
      $('brain-hub').classList.add('hidden');
      $('brain-stage').classList.remove('hidden');
      app.updateAppShell();
      const stageIconEl = $('bg-stage-icon');
      if (stageIconEl) stageIconEl.textContent = meta.icon || '🎮';
      $('bg-stage-title').textContent = meta.title;
      const subEl = $('bg-stage-sub');
      if (subEl) subEl.textContent = meta.desc || '';
      const lblEl = $('bg-metric-label');
      if (lblEl && !lblEl.hasAttribute('data-icon-only')) {
        if (meta.metricLabel) {
          lblEl.textContent = meta.metricLabel;
          lblEl.classList.remove('hidden');
        } else {
          lblEl.textContent = '';
          lblEl.classList.add('hidden');
        }
      }
      $('bg-metric-val').textContent = '0';
      $('bg-btn-new').classList.add('hidden');
      $('bg-board').innerHTML = `<div class="py-12 text-center text-xs font-semibold text-slate-500">O‘yin yuklanmoqda...</div>`;
      updateBestPill();
      loadGameLeaders(gameId);

      try {
        if (!bg.moduleCache[gameId]) {
          const mod = await import(/* @vite-ignore */ new URL(meta.module, window.location.origin).href);
          bg.moduleCache[gameId] = mod.default || mod;
        }
        const gameMod = bg.moduleCache[gameId];
        bg.activeModule = gameMod;
        if (gameMod.showNewBtn) $('bg-btn-new').classList.remove('hidden');
        $('bg-btn-undo').classList.toggle('hidden', gameMod.allowUndo === false);
        // Pause timer & lock board until user clicks "Boshlash"
        stopTimer();
        bg.started = false;
        if ($('bg-timer')) $('bg-timer').textContent = '00:00';
        $('bg-start-icon').textContent = meta.icon || '🎮';
        $('bg-start-title').textContent = meta.title || '';
        $('bg-start-desc').textContent = meta.desc || '';
        $('bg-start-overlay').classList.remove('hidden');
        $('bg-board').classList.add('pointer-events-none', 'select-none', 'opacity-35');
        ['bg-btn-undo', 'bg-btn-reset', 'bg-btn-new'].forEach((id) => { const b = $(id); if (b) b.disabled = true; });
        gameMod.mount($('bg-board'), {
          setStatus: () => {},
          fail: (title, reason, icon) => handleFail(title, reason, icon),
          setMetric: (val) => { if ($('bg-metric-val')) $('bg-metric-val').textContent = String(val); },
          restartTimer: () => { bg.won = false; if (bg.started) startTimer(); },
          win: (payload, metricVal, metricLbl) => handleWin(gameId, payload, metricVal, metricLbl || meta.metricLabel.replace(':', ''))
        });
      } catch (e) {
        $('bg-board').innerHTML = `<div class="py-10 text-center text-xs text-rose-500">O‘yin modulini yuklab bo‘lmadi: ${escapeHtml(e.message)}</div>`;
      }
    }

    function backToHub() {
      stopTimer();
      if (bg.activeModule?.destroy) { try { bg.activeModule.destroy(); } catch (e) {} }
      bg.activeModule = null;
      bg.activeGameId = null;
      state.brainArenaActive = false;
      $('bg-win-modal').classList.add('hidden');
      $('bg-fail-modal')?.classList.add('hidden');
      $('brain-stage').classList.add('hidden');
      $('brain-hub').classList.remove('hidden');
      app.updateAppShell();
      renderHub();
    }

    function openRulesModal() {
      const meta = GAME_REGISTRY.find((x) => x.id === bg.activeGameId);
      if (!meta) return;
      $('bg-rules-title').textContent = `${meta.icon} ${meta.title} — Qoidalar`;
      const rules = Array.isArray(meta.rules) && meta.rules.length ? meta.rules : [meta.desc];
      $('bg-rules-list').innerHTML = rules.map((r, i) => `
        <li class="flex items-start gap-2.5 p-2.5 rounded-xl glass-sub">
          <span class="w-5 h-5 rounded-lg bg-violet-600/15 text-violet-700 dark:text-violet-300 text-[11px] font-extrabold flex items-center justify-center shrink-0 mt-0.5">${i + 1}</span>
          <span>${escapeHtml(r)}</span>
        </li>`).join('');
      $('bg-rules-modal').classList.remove('hidden');
    }

    async function openRandom() {
      await ensureRegistry();
      if (!GAME_REGISTRY.length) return;
      const pool = GAME_REGISTRY.length > 1 && bg.activeGameId
        ? GAME_REGISTRY.filter((g) => g.id !== bg.activeGameId)
        : GAME_REGISTRY;
      const pick = pool[Math.floor(Math.random() * pool.length)];
      if (pick) {
        trackEvent('brain_random_click', { game_id: pick.id });
        openGame(pick.id);
      }
    }

    // Delegated header actions (#brain-focus-header is mounted dynamically per device)
    document.addEventListener('click', (e) => {
      if (e.target.closest('#btn-brain-back-hub')) {
        backToHub();
        return;
      }
      if (e.target.closest('#bg-btn-rules')) {
        openRulesModal();
      }
    });

    // Delegated hub & arena actions (#brain-hub & #brain-stage are mounted dynamically per device)
    $('view-brain-games')?.addEventListener('click', (e) => {
      const openBtn = e.target.closest('[data-open-game]');
      if (openBtn) {
        openGame(openBtn.dataset.openGame);
        return;
      }
      if (e.target.closest('.js-btn-brain-random')) {
        openRandom();
        return;
      }
      if (e.target.closest('#bg-btn-start')) {
        if (bg.started) return;
        bg.started = true;
        bg.won = false;
        $('bg-start-overlay')?.classList.add('hidden');
        $('bg-board')?.classList.remove('pointer-events-none', 'select-none', 'opacity-35');
        ['bg-btn-undo', 'bg-btn-reset', 'bg-btn-new'].forEach((id) => { const b = $(id); if (b) b.disabled = false; });
        startTimer();
        return;
      }
      if (e.target.closest('#bg-btn-start-rules')) {
        openRulesModal();
        return;
      }
      if (e.target.closest('#bg-btn-undo')) {
        if (bg.started && !bg.won && bg.activeModule?.undo) bg.activeModule.undo();
        return;
      }
      if (e.target.closest('#bg-btn-reset')) {
        if (bg.started && bg.activeModule?.reset) {
          bg.won = false;
          startTimer();
          trackEvent('brain_game_restart', { game_id: bg.activeGameId || '', action: 'reset' });
          bg.activeModule.reset();
        }
        return;
      }
      if (e.target.closest('#bg-btn-new')) {
        if (bg.started && bg.activeModule?.newBoard) {
          bg.won = false;
          startTimer();
          trackEvent('brain_game_restart', { game_id: bg.activeGameId || '', action: 'new_board' });
          bg.activeModule.newBoard();
        }
      }
    });

    $('bg-win-replay')?.addEventListener('click', () => {
      $('bg-win-modal').classList.add('hidden');
      $('bg-fail-modal')?.classList.add('hidden');
      bg.won = false;
      startTimer();
      if (bg.activeModule?.newBoard) bg.activeModule.newBoard();
      else if (bg.activeModule?.reset) bg.activeModule.reset();
    });
    $('bg-win-close')?.addEventListener('click', backToHub);
    $('bg-fail-close')?.addEventListener('click', backToHub);
    $('bg-fail-retry')?.addEventListener('click', () => {
      $('bg-fail-modal').classList.add('hidden');
      bg.won = false;
      startTimer();
      if (bg.activeModule?.reset) bg.activeModule.reset();
    });
    const closeRules = () => $('bg-rules-modal')?.classList.add('hidden');
    $('bg-rules-close')?.addEventListener('click', closeRules);
    $('bg-rules-ok')?.addEventListener('click', closeRules);
    $('bg-rules-modal')?.addEventListener('click', (e) => { if (e.target.id === 'bg-rules-modal') closeRules(); });

    window.SPBrain = {
      openRandom,
      async openGame(gameId) {
        if (!gameId) return;
        await ensureRegistry();
        if (!bg.loadedMy) loadMyBrainScores(false);
        return openGame(gameId);
      },
      async openView() {
        await ensureRegistry();
        if (!bg.activeGameId) {
          $('brain-stage').classList.add('hidden');
          $('brain-hub').classList.remove('hidden');
          renderHub();
        }
        loadMyBrainScores(false);
      },
      syncMyScores(scores, total) {
        bg.myScores = scores || {};
        bg.totalScore = total || 0;
        bg.loadedMy = true;
      }
    };
  })();
}
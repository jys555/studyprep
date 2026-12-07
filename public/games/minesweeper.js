/**
 * StudyPrep Brain Game Module: Minesweeper (8x8 · 10 mina)
 * Concept source: Simon Tatham's "Mines" & acroca/pwagames (MIT License)
 * Safe first click + mobile-friendly Ochish / Bayroq mode + cascade flood-fill!
 */
let _styleInjected = false;
function ensureStyles() {
  if (_styleInjected || document.getElementById('sp-ms-style')) return;
  _styleInjected = true;
  const s = document.createElement('style');
  s.id = 'sp-ms-style';
  s.textContent = `
    @keyframes msPop {
      0%   { transform: scale(0.75); opacity: 0.5; }
      100% { transform: scale(1); opacity: 1; }
    }
    .ms-cell {
      aspect-ratio: 1 / 1;
      border-radius: 9px;
      font-weight: 800;
      font-size: 0.85rem;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: background 0.16s ease, transform 0.12s ease;
    }
    .ms-cell:active { transform: scale(0.9); }
    .ms-rev { animation: msPop 0.18s ease; }
  `;
  document.head.appendChild(s);
}

const N = 8, MINES = 10;
const NUM_CLS = {
  1: 'text-sky-600 dark:text-sky-400',
  2: 'text-emerald-600 dark:text-emerald-400',
  3: 'text-rose-600 dark:text-rose-400',
  4: 'text-indigo-600 dark:text-indigo-400',
  5: 'text-amber-600 dark:text-amber-400',
  6: 'text-teal-600 dark:text-teal-400',
  7: 'text-purple-600 dark:text-purple-400',
  8: 'text-slate-600 dark:text-slate-300'
};

let _el = null, _ctx = null;
let _st = null;

function neighbors(idx) {
  const r = Math.floor(idx / N), c = idx % N, out = [];
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      const nr = r + dr, nc = c + dc;
      if (nr >= 0 && nr < N && nc >= 0 && nc < N) out.push(nr * N + nc);
    }
  }
  return out;
}

function placeMines(safeIdx) {
  const safeZone = new Set([safeIdx, ...neighbors(safeIdx)]);
  const mines = new Set();
  while (mines.size < MINES) {
    const p = Math.floor(Math.random() * N * N);
    if (!safeZone.has(p)) mines.add(p);
  }
  _st.mines = mines;
  _st.counts = Array.from({ length: N * N }, (_, i) => neighbors(i).filter((k) => mines.has(k)).length);
}

function initGame() {
  _st = { mines: null, counts: Array(N * N).fill(0), revealed: new Set(), flagged: new Set(), flagMode: false, clicks: 0, done: false, lost: false };
  _ctx?.setMetric(0);
  _ctx?.setStatus('10 ta minani topmasdan barcha xavfsiz kataklarni oching (1-bosish doim xavfsiz).');
  render();
}

function reveal(idx) {
  if (_st.done || _st.flagged.has(idx) || _st.revealed.has(idx)) return;
  if (!_st.mines) placeMines(idx);
  _st.clicks++;
  _ctx.setMetric(_st.clicks);

  if (_st.mines.has(idx)) {
    _st.done = true;
    _st.lost = true;
    _st.mines.forEach((m) => _st.revealed.add(m));
    _ctx.setStatus('💥 Minaga tushdingiz! «Qayta» yoki «Yangi» tugmasini bosing.');
    render();
    return;
  }

  // BFS flood-fill
  const queue = [idx];
  while (queue.length) {
    const cur = queue.shift();
    if (_st.revealed.has(cur) || _st.flagged.has(cur)) continue;
    _st.revealed.add(cur);
    if (_st.counts[cur] === 0) {
      neighbors(cur).forEach((nb) => { if (!_st.revealed.has(nb)) queue.push(nb); });
    }
  }
  render();

  if (_st.revealed.size === N * N - MINES) {
    _st.done = true;
    _ctx.setStatus('Ajoyib! Barcha 10 ta mina xavfsiz aylanib o‘tildi!');
    setTimeout(() => _ctx.win({ gridSize: N, minesCount: MINES, clicks: _st.clicks }, _st.clicks, 'Bosish'), 280);
  }
}

function toggleFlag(idx) {
  if (_st.done || _st.revealed.has(idx)) return;
  if (_st.flagged.has(idx)) _st.flagged.delete(idx);
  else if (_st.flagged.size < MINES) _st.flagged.add(idx);
  render();
}

function render() {
  if (!_el) return;
  const cells = Array.from({ length: N * N }, (_, i) => {
    const rev = _st.revealed.has(i);
    const flg = _st.flagged.has(i);
    const isMine = _st.mines && _st.mines.has(i);
    if (rev) {
      if (isMine) return `<div class="ms-cell ms-rev bg-rose-500/25 border border-rose-400/60">💣</div>`;
      const cnt = _st.counts[i];
      return `<div class="ms-cell ms-rev bg-slate-100/80 dark:bg-slate-900/60 border border-slate-200/50 dark:border-white/5 ${NUM_CLS[cnt] || ''}">${cnt || ''}</div>`;
    }
    return `<button type="button" data-ms-i="${i}" class="ms-cell glass-sub hover:border-violet-400 cursor-pointer">${flg ? '🚩' : ''}</button>`;
  }).join('');

  _el.innerHTML = `
    <div class="max-w-[330px] mx-auto space-y-3">
      <div class="flex items-center justify-between gap-2">
        <div class="inline-flex p-1 rounded-xl glass-sub">
          <button id="ms-mode-dig" type="button" class="px-3 py-1.5 rounded-lg text-xs font-extrabold transition ${!_st.flagMode ? 'bg-violet-600 text-white shadow-sm' : 'text-slate-600 dark:text-slate-300'}">⛏ Ochish</button>
          <button id="ms-mode-flag" type="button" class="px-3 py-1.5 rounded-lg text-xs font-extrabold transition ${_st.flagMode ? 'bg-amber-500 text-white shadow-sm' : 'text-slate-600 dark:text-slate-300'}">🚩 Bayroq</button>
        </div>
        <span class="text-xs font-extrabold text-slate-600 dark:text-slate-300">🚩 ${_st.flagged.size} / ${MINES}</span>
      </div>
      <div class="grid grid-cols-8 gap-1.5">${cells}</div>
    </div>`;

  _el.querySelector('#ms-mode-dig')?.addEventListener('click', () => { _st.flagMode = false; render(); });
  _el.querySelector('#ms-mode-flag')?.addEventListener('click', () => { _st.flagMode = true; render(); });
  _el.querySelectorAll('[data-ms-i]').forEach((b) => {
    const idx = Number(b.dataset.msI);
    b.addEventListener('click', () => (_st.flagMode ? toggleFlag(idx) : reveal(idx)));
    b.addEventListener('contextmenu', (e) => { e.preventDefault(); toggleFlag(idx); });
  });
}

export default {
  id: 'minesweeper',
  showNewBtn: true,
  mount(boardEl, ctx) { ensureStyles(); _el = boardEl; _ctx = ctx; initGame(); },
  undo() {},
  reset() { initGame(); },
  newBoard() { initGame(); },
  destroy() { _el = null; _ctx = null; }
};

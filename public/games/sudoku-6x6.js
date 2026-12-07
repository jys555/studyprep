/**
 * StudyPrep Brain Game Module: Mini Sudoku (6x6, 2x3 blocks)
 * Concept source: Simon Tatham's Portable Puzzle Collection ("Solo", MIT License)
 */
let _styleInjected = false;
function ensureStyles() {
  if (_styleInjected || document.getElementById('sp-sdk-style')) return;
  _styleInjected = true;
  const s = document.createElement('style');
  s.id = 'sp-sdk-style';
  s.textContent = `
    @keyframes sdkPop {
      0%   { transform: scale(0.75); }
      65%  { transform: scale(1.1); }
      100% { transform: scale(1); }
    }
    .sdk-cell {
      aspect-ratio: 1 / 1;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 800;
      font-size: 1rem;
      border-radius: 10px;
      transition: background 0.15s ease, transform 0.12s ease, box-shadow 0.15s ease;
    }
    .sdk-pop { animation: sdkPop 0.2s cubic-bezier(0.34, 1.56, 0.64, 1); }
  `;
  document.head.appendChild(s);
}

const BASE = [
  [1, 2, 3, 4, 5, 6],
  [4, 5, 6, 1, 2, 3],
  [2, 3, 1, 5, 6, 4],
  [5, 6, 4, 2, 3, 1],
  [3, 1, 2, 6, 4, 5],
  [6, 4, 5, 3, 1, 2]
];

function shuf(a) {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}

function generateBoard() {
  const digits = shuf([1, 2, 3, 4, 5, 6]);
  const bandOrder = shuf([0, 1, 2]);
  const rowOrder = [];
  bandOrder.forEach((b) => {
    const pair = Math.random() < 0.5 ? [b * 2, b * 2 + 1] : [b * 2 + 1, b * 2];
    rowOrder.push(...pair);
  });
  const stackOrder = Math.random() < 0.5 ? [0, 1] : [1, 0];
  const colOrder = [];
  stackOrder.forEach((st) => colOrder.push(...shuf([st * 3, st * 3 + 1, st * 3 + 2])));

  const sol = [];
  for (let r = 0; r < 6; r++) {
    for (let c = 0; c < 6; c++) {
      sol.push(digits[BASE[rowOrder[r]][colOrder[c]] - 1]);
    }
  }
  // 16-18 ta bo'sh katak qoldiramiz (tez va qiziqarli 6x6 mantiqiy daraja)
  const indices = shuf(Array.from({ length: 36 }, (_, i) => i));
  const puzzle = [...sol];
  for (let i = 0; i < 17; i++) puzzle[indices[i]] = 0;
  return { puzzle, sol };
}

let _el = null, _ctx = null;
let _st = null;

function hasConflict(grid, idx) {
  const v = grid[idx];
  if (!v) return false;
  const r = Math.floor(idx / 6), c = idx % 6;
  const br = Math.floor(r / 2) * 2, bc = Math.floor(c / 3) * 3;
  for (let i = 0; i < 6; i++) {
    if (i !== c && grid[r * 6 + i] === v) return true;
    if (i !== r && grid[i * 6 + c] === v) return true;
  }
  for (let dr = 0; dr < 2; dr++) {
    for (let dc = 0; dc < 3; dc++) {
      const k = (br + dr) * 6 + (bc + dc);
      if (k !== idx && grid[k] === v) return true;
    }
  }
  return false;
}

function isSolved(grid) {
  if (grid.some((v) => v < 1 || v > 6)) return false;
  for (let i = 0; i < 36; i++) if (hasConflict(grid, i)) return false;
  return true;
}

function initGame(keep = false) {
  const gen = keep && _st ? { puzzle: [..._st.initial], sol: _st.sol } : generateBoard();
  _st = { initial: [...gen.puzzle], grid: [...gen.puzzle], sol: gen.sol, selected: null, moves: 0, history: [], lastIdx: null, done: false };
  _ctx?.setMetric(0);
  _ctx?.setStatus('Har bir qator, ustun va 2×3 blokda 1–6 raqamlari takrorlanmasin.');
  render();
}

function putDigit(val) {
  if (_st.done || _st.selected === null) return;
  const idx = _st.selected;
  if (_st.initial[idx] !== 0) return;
  _st.history.push({ idx, prev: _st.grid[idx] });
  _st.grid[idx] = val;
  _st.lastIdx = idx;
  if (val !== 0) _st.moves++;
  _ctx.setMetric(_st.moves);
  render();
  if (isSolved(_st.grid)) {
    _st.done = true;
    _ctx.setStatus('Ajoyib! Mini Sudoku 6×6 to‘liq yechildi!');
    setTimeout(() => _ctx.win({ initial: _st.initial, grid: _st.grid, movesCount: _st.moves }, _st.moves, 'Harakat'), 280);
  }
}

function render() {
  if (!_el) return;
  const cells = _st.grid.map((v, i) => {
    const r = Math.floor(i / 6), c = i % 6;
    const given = _st.initial[i] !== 0;
    const sel = _st.selected === i;
    const err = v !== 0 && hasConflict(_st.grid, i);
    const boxGapR = (r === 1 || r === 3) ? 'mb-1.5' : '';
    const boxGapC = (c === 2) ? 'mr-1.5' : '';
    const pop = _st.lastIdx === i ? 'sdk-pop' : '';
    const cls = err
      ? 'bg-rose-500/20 text-rose-600 dark:text-rose-300 border border-rose-400'
      : sel
        ? 'bg-violet-600 text-white shadow-md ring-2 ring-violet-400/60'
        : given
          ? 'bg-slate-200/75 dark:bg-slate-800/90 text-slate-900 dark:text-white border border-slate-300/60 dark:border-white/10'
          : 'glass-sub text-violet-700 dark:text-violet-300 hover:border-violet-400';
    return `<button type="button" data-sdk-i="${i}" class="sdk-cell ${cls} ${boxGapR} ${boxGapC} ${pop}">${v || ''}</button>`;
  }).join('');

  const pad = [1, 2, 3, 4, 5, 6].map((n) => `
    <button type="button" data-sdk-n="${n}" class="py-2.5 rounded-xl glass-sub text-sm font-extrabold text-slate-900 dark:text-white hover:bg-violet-600 hover:text-white active:scale-95 transition">${n}</button>
  `).join('');

  _el.innerHTML = `
    <div class="max-w-[330px] mx-auto space-y-4">
      <div class="grid grid-cols-6 gap-1.5">${cells}</div>
      <div class="grid grid-cols-7 gap-1.5">
        ${pad}
        <button type="button" data-sdk-n="0" class="py-2.5 rounded-xl bg-rose-500/15 text-rose-600 dark:text-rose-300 text-xs font-extrabold hover:bg-rose-500/25 active:scale-95 transition">✕</button>
      </div>
    </div>`;

  _el.querySelectorAll('[data-sdk-i]').forEach((b) => {
    b.addEventListener('click', () => {
      const idx = Number(b.dataset.sdkI);
      if (_st.initial[idx] !== 0) return;
      _st.selected = idx;
      render();
    });
  });
  _el.querySelectorAll('[data-sdk-n]').forEach((b) => {
    b.addEventListener('click', () => putDigit(Number(b.dataset.sdkN)));
  });
}

export default {
  id: 'sudoku-6x6',
  showNewBtn: true,
  mount(boardEl, ctx) { ensureStyles(); _el = boardEl; _ctx = ctx; initGame(false); },
  undo() {
    if (_st.done || !_st.history.length) return;
    const last = _st.history.pop();
    _st.grid[last.idx] = last.prev;
    render();
  },
  reset() { initGame(true); },
  newBoard() { initGame(false); },
  destroy() { _el = null; _ctx = null; }
};

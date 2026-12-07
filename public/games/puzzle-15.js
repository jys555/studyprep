/**
 * StudyPrep Brain Game Module: 15-Puzzle (Siljuvchi Taxta)
 * Concept source: Simon Tatham's "Fifteen" & muthuspark/javascript-games (MIT License)
 */
let _styleInjected = false;
function ensureStyles() {
  if (_styleInjected || document.getElementById('sp-p15-style')) return;
  _styleInjected = true;
  const s = document.createElement('style');
  s.id = 'sp-p15-style';
  s.textContent = `
    @keyframes p15Slide {
      0%   { transform: scale(0.88); }
      65%  { transform: scale(1.05); }
      100% { transform: scale(1); }
    }
    .p15-tile {
      aspect-ratio: 1 / 1;
      border-radius: 14px;
      font-weight: 800;
      font-size: 1.25rem;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: transform 0.14s ease, background 0.2s ease, box-shadow 0.2s ease;
    }
    .p15-tile:active { transform: scale(0.92); }
    .p15-moved { animation: p15Slide 0.2s cubic-bezier(0.34, 1.56, 0.64, 1); }
  `;
  document.head.appendChild(s);
}

let _el = null, _ctx = null;
let _st = null;

function isSolved(board) {
  for (let i = 0; i < 15; i++) if (board[i] !== i + 1) return false;
  return board[15] === 0;
}

function generateSolvable() {
  const b = [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,0];
  let empty = 15, prev = -1;
  // 55 ta qonuniy tasodifiy siljitish — 100% yechiladigan holat kafolatlanadi!
  for (let s = 0; s < 55; s++) {
    const r = Math.floor(empty / 4), c = empty % 4;
    const nbrs = [];
    if (r > 0) nbrs.push(empty - 4);
    if (r < 3) nbrs.push(empty + 4);
    if (c > 0) nbrs.push(empty - 1);
    if (c < 3) nbrs.push(empty + 1);
    const choices = nbrs.filter((n) => n !== prev);
    const pick = choices[Math.floor(Math.random() * choices.length)];
    [b[empty], b[pick]] = [b[pick], b[empty]];
    prev = empty;
    empty = pick;
  }
  return b;
}

function initGame(keep = false) {
  const initial = keep && _st ? [..._st.initial] : generateSolvable();
  _st = { initial: [...initial], board: [...initial], moves: [], lastTile: null, done: false };
  _ctx?.setMetric(0);
  _ctx?.setStatus('1 dan 15 gacha sonlarni tartib bilan joylashtiring.');
  render();
}

function tapTile(idx) {
  if (_st.done) return;
  const empty = _st.board.indexOf(0);
  const r1 = Math.floor(idx / 4), c1 = idx % 4;
  const r2 = Math.floor(empty / 4), c2 = empty % 4;
  if (Math.abs(r1 - r2) + Math.abs(c1 - c2) !== 1) return;

  const val = _st.board[idx];
  [_st.board[empty], _st.board[idx]] = [_st.board[idx], _st.board[empty]];
  _st.moves.push(idx);
  _st.lastTile = val;
  _ctx.setMetric(_st.moves.length);
  render();

  if (isSolved(_st.board)) {
    _st.done = true;
    _ctx.setStatus(`Ajoyib! 15-Puzzle ${_st.moves.length} harakatda yig‘ildi!`);
    setTimeout(() => _ctx.win({ initialBoard: _st.initial, moves: _st.moves }, _st.moves.length, 'Harakat'), 260);
  }
}

function render() {
  if (!_el) return;
  const tiles = _st.board.map((v, i) => {
    if (v === 0) return `<div class="p15-tile rounded-2xl bg-slate-200/35 dark:bg-slate-900/40 border border-dashed border-slate-300/50 dark:border-white/10"></div>`;
    const inPlace = v === i + 1;
    const moved = _st.lastTile === v ? 'p15-moved' : '';
    const cls = inPlace
      ? 'bg-gradient-to-br from-emerald-500/20 to-teal-500/25 border border-emerald-400/55 text-emerald-700 dark:text-emerald-300 shadow-sm'
      : 'glass-sub text-slate-900 dark:text-white hover:border-violet-400 shadow-sm';
    return `<button type="button" data-p15-i="${i}" class="p15-tile ${cls} ${moved} cursor-pointer">${v}</button>`;
  }).join('');

  _el.innerHTML = `<div class="grid grid-cols-4 gap-2 max-w-[310px] mx-auto py-1">${tiles}</div>`;
  _el.querySelectorAll('[data-p15-i]').forEach((b) => {
    b.addEventListener('click', () => tapTile(Number(b.dataset.p15I)));
  });
}

export default {
  id: 'puzzle-15',
  showNewBtn: true,
  mount(boardEl, ctx) { ensureStyles(); _el = boardEl; _ctx = ctx; initGame(false); },
  undo() {
    if (_st.done || !_st.moves.length) return;
    const lastIdx = _st.moves.pop();
    const empty = _st.board.indexOf(0);
    [_st.board[empty], _st.board[lastIdx]] = [_st.board[lastIdx], _st.board[empty]];
    _ctx.setMetric(_st.moves.length);
    render();
  },
  reset() { initGame(true); },
  newBoard() { initGame(false); },
  destroy() { _el = null; _ctx = null; }
};

/**
 * StudyPrep Brain Game Module: Uchburchakli Peg Solitaire (15 teshik)
 * Apple Glassmorphism 3D marbles, glowing emerald jump targets, smooth jump-land animation!
 */
let _styleInjected = false;
function ensureStyles() {
  if (_styleInjected || document.getElementById('sp-peg-style')) return;
  _styleInjected = true;
  const s = document.createElement('style');
  s.id = 'sp-peg-style';
  s.textContent = `
    @keyframes pegLand {
      0%   { transform: scale(1.25) translateY(-10px); }
      65%  { transform: scale(0.92) translateY(1px); }
      100% { transform: scale(1) translateY(0); }
    }
    @keyframes pegPulse {
      0%, 100% { box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.55); }
      50%      { box-shadow: 0 0 0 7px rgba(16, 185, 129, 0); }
    }
    .peg-hole {
      width: 48px; height: 48px;
      border-radius: 9999px;
      display: flex; align-items: center; justify-content: center;
      background: rgba(15, 23, 42, 0.12);
      border: 2px solid rgba(148, 163, 184, 0.45);
      box-shadow: inset 0 3px 6px rgba(15, 23, 42, 0.22);
      transition: transform 0.15s ease, border-color 0.2s ease, background 0.2s ease;
    }
    .dark .peg-hole {
      background: rgba(15, 23, 42, 0.72);
      border-color: rgba(148, 163, 184, 0.25);
      box-shadow: inset 0 4px 8px rgba(0, 0, 0, 0.65);
    }
    .peg-hole.valid {
      border-color: #10b981;
      background: rgba(16, 185, 129, 0.16);
      animation: pegPulse 1.3s infinite;
      transform: scale(1.06);
    }
    .peg-marble {
      width: 36px; height: 36px;
      border-radius: 9999px;
      background: radial-gradient(circle at 32% 30%, #93c5fd, #3b82f6 55%, #1d4ed8);
      box-shadow: inset 0 2px 4px rgba(255,255,255,0.65), 0 4px 10px -2px rgba(29,78,216,0.55);
      transition: transform 0.18s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.18s ease;
      pointer-events: none;
    }
    .peg-hole.sel { border-color: #f59e0b; }
    .peg-hole.sel .peg-marble {
      background: radial-gradient(circle at 32% 30%, #fef08a, #f59e0b 55%, #b45309);
      box-shadow: 0 0 18px rgba(245, 158, 11, 0.75), inset 0 2px 4px rgba(255,255,255,0.85);
      transform: scale(1.12);
    }
    .peg-landed { animation: pegLand 0.3s cubic-bezier(0.34, 1.56, 0.64, 1); }
  `;
  document.head.appendChild(s);
}

const ROWS = 5;
const DIRS = [[0,-1],[0,1],[-1,-1],[-1,0],[1,0],[1,1]];
const START_HOLES = [[0,0], [1,0], [2,1], [3,1]];

let _el = null, _ctx = null, _startIdx = 0;
let _st = null;

function validPos(r, c) { return r >= 0 && r < ROWS && c >= 0 && c <= r; }

function getTargets(board, r, c) {
  const out = [];
  if (!board[r][c]) return out;
  for (const [dr, dc] of DIRS) {
    const mr = r + dr, mc = c + dc, tr = r + 2 * dr, tc = c + 2 * dc;
    if (validPos(tr, tc) && board[mr][mc] && !board[tr][tc]) out.push({ r: tr, c: tc, mr, mc });
  }
  return out;
}

function countPegs(board) {
  let n = 0;
  for (let r = 0; r < ROWS; r++) for (let c = 0; c <= r; c++) if (board[r][c]) n++;
  return n;
}

function hasAnyMove(board) {
  for (let r = 0; r < ROWS; r++) for (let c = 0; c <= r; c++) if (board[r][c] && getTargets(board, r, c).length) return true;
  return false;
}

function initGame(nextStart = false) {
  if (nextStart) _startIdx = (_startIdx + 1) % START_HOLES.length;
  const board = Array.from({ length: ROWS }, (_, r) => Array(r + 1).fill(true));
  const [sr, sc] = START_HOLES[_startIdx];
  board[sr][sc] = false;
  _st = { board, selected: null, history: [], moves: 0, landed: null, done: false };
  _ctx?.setMetric('14 tosh');
  _ctx?.setStatus('Toshni tanlang va qo‘shni tosh ustidan yashil teshikka sakrating.');
  render();
}

function tapHole(r, c) {
  if (_st.done) return;
  _st.landed = null;
  if (_st.selected) {
    const targets = getTargets(_st.board, _st.selected.r, _st.selected.c);
    const m = targets.find((t) => t.r === r && t.c === c);
    if (m) {
      _st.history.push(_st.board.map((row) => [...row]));
      _st.board[_st.selected.r][_st.selected.c] = false;
      _st.board[m.mr][m.mc] = false;
      _st.board[r][c] = true;
      _st.moves++;
      _st.selected = null;
      _st.landed = `${r}-${c}`;
      const rem = countPegs(_st.board);
      _ctx.setMetric(`${rem} tosh`);
      render();
      if (rem === 1) {
        _st.done = true;
        _ctx.setStatus('Ajoyib! Doskada atigi 1 ta tosh qoldirdingiz!');
        setTimeout(() => _ctx.win({ movesCount: _st.moves, par: 13 }, _st.moves, 'Harakat'), 320);
      } else if (!hasAnyMove(_st.board)) {
        _ctx.setStatus(`Yurish qolmadi (${rem} ta tosh qoldi). «Bekor» yoki «Qayta» bosing.`);
      } else {
        _ctx.setStatus(`Qolgan toshlar: ${rem} ta. Davom eting!`);
      }
      return;
    }
  }
  if (_st.board[r][c]) {
    _st.selected = (_st.selected && _st.selected.r === r && _st.selected.c === c) ? null : { r, c };
  } else {
    _st.selected = null;
  }
  render();
}

function render() {
  if (!_el) return;
  const targets = _st.selected ? getTargets(_st.board, _st.selected.r, _st.selected.c) : [];
  const rowsHtml = Array.from({ length: ROWS }, (_, r) => {
    const holes = Array.from({ length: r + 1 }, (_, c) => {
      const has = _st.board[r][c];
      const isSel = _st.selected && _st.selected.r === r && _st.selected.c === c;
      const isVal = targets.some((t) => t.r === r && t.c === c);
      const isLand = _st.landed === `${r}-${c}`;
      return `<button type="button" data-pr="${r}" data-pc="${c}" class="peg-hole ${isSel ? 'sel' : ''} ${isVal ? 'valid' : ''} cursor-pointer" aria-label="Teshik ${r+1}-${c+1}">
        ${has ? `<span class="peg-marble ${isLand ? 'peg-landed' : ''}"></span>` : ''}
      </button>`;
    }).join('');
    return `<div class="flex items-center justify-center gap-3 sm:gap-4">${holes}</div>`;
  }).join('');

  _el.innerHTML = `<div class="py-2 flex flex-col items-center gap-3">${rowsHtml}</div>`;
  _el.querySelectorAll('[data-pr]').forEach((b) => {
    b.addEventListener('click', () => tapHole(Number(b.dataset.pr), Number(b.dataset.pc)));
  });
}

export default {
  id: 'peg-solitaire',
  showNewBtn: true,
  mount(boardEl, ctx) { ensureStyles(); _el = boardEl; _ctx = ctx; initGame(false); },
  undo() {
    if (_st.done || !_st.history.length) return;
    _st.board = _st.history.pop();
    _st.moves = Math.max(0, _st.moves - 1);
    _st.selected = null;
    _ctx.setMetric(`${countPegs(_st.board)} tosh`);
    _ctx.setStatus('Oxirgi sakrash bekor qilindi.');
    render();
  },
  reset() { initGame(false); },
  newBoard() { initGame(true); },
  destroy() { _el = null; _ctx = null; }
};

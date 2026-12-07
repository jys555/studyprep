/**
 * StudyPrep Brain Game Module: Lights Out (5x5)
 * Tactile 3D spring flip on tap, cross-ripple neighbor wave & victory cascade!
 */
let _styleInjected = false;
function ensureStyles() {
  if (_styleInjected || document.getElementById('sp-lo-style')) return;
  _styleInjected = true;
  const s = document.createElement('style');
  s.id = 'sp-lo-style';
  s.textContent = `
    @keyframes loFlip {
      0%   { transform: scale(1) rotateX(0deg); }
      45%  { transform: scale(0.86) rotateX(22deg); }
      100% { transform: scale(1) rotateX(0deg); }
    }
    @keyframes loRipple {
      0%   { transform: scale(0.92); }
      55%  { transform: scale(1.06); }
      100% { transform: scale(1); }
    }
    .lo-tile {
      aspect-ratio: 1 / 1;
      border-radius: 14px;
      transition: background 0.24s ease, box-shadow 0.24s ease, transform 0.14s ease;
    }
    .lo-tile:active { transform: scale(0.9); }
    .lo-off {
      background: rgba(148, 163, 184, 0.22);
      border: 1px solid rgba(148, 163, 184, 0.35);
      box-shadow: inset 0 2px 6px rgba(15, 23, 42, 0.08);
    }
    .dark .lo-off {
      background: rgba(30, 41, 59, 0.72);
      border: 1px solid rgba(255, 255, 255, 0.10);
      box-shadow: inset 0 2px 8px rgba(0, 0, 0, 0.45);
    }
    .lo-on {
      background: linear-gradient(145deg, #fef08a, #f59e0b);
      border: 1px solid rgba(255, 255, 255, 0.9);
      box-shadow: 0 0 20px rgba(245, 158, 11, 0.58), inset 0 1.5px 3px rgba(255, 255, 255, 0.95);
    }
    .lo-anim-center   { animation: loFlip 0.28s cubic-bezier(0.34, 1.56, 0.64, 1); }
    .lo-anim-neighbor { animation: loRipple 0.32s cubic-bezier(0.34, 1.56, 0.64, 1); }
  `;
  document.head.appendChild(s);
}

let _el = null, _ctx = null;
let _st = { board: [], initial: [], moves: [], lastHit: null };

function toggle(board, r, c) {
  [[0, 0], [-1, 0], [1, 0], [0, -1], [0, 1]].forEach(([dr, dc]) => {
    const nr = r + dr, nc = c + dc;
    if (nr >= 0 && nr < 5 && nc >= 0 && nc < 5) board[nr * 5 + nc] = !board[nr * 5 + nc];
  });
}

function initBoard(keep = false) {
  if (!keep || _st.initial.length !== 25) {
    const b = Array(25).fill(false);
    const steps = 10 + Math.floor(Math.random() * 6);
    for (let i = 0; i < steps; i++) toggle(b, Math.floor(Math.random() * 5), Math.floor(Math.random() * 5));
    if (!b.some(Boolean)) toggle(b, 2, 2);
    _st.initial = [...b];
  }
  _st.board = [..._st.initial];
  _st.moves = [];
  _st.lastHit = null;
  _ctx?.setMetric(0);
  _ctx?.setStatus('Barcha yonib turgan chiroqlarni o‘chiring!');
  render();
}

function render() {
  if (!_el) return;
  const hit = _st.lastHit;
  const cells = _st.board.map((on, idx) => {
    const r = Math.floor(idx / 5), c = idx % 5;
    let animCls = '';
    if (hit) {
      const dist = Math.abs(hit.r - r) + Math.abs(hit.c - c);
      if (dist === 0) animCls = 'lo-anim-center';
      else if (dist === 1) animCls = 'lo-anim-neighbor';
    }
    return `<button type="button" data-lo-r="${r}" data-lo-c="${c}" class="lo-tile ${on ? 'lo-on' : 'lo-off'} ${animCls}" aria-label="Katak ${r+1}-${c+1}"></button>`;
  }).join('');

  _el.innerHTML = `<div class="grid grid-cols-5 gap-2.5 max-w-[320px] mx-auto py-1" style="perspective:600px">${cells}</div>`;
  _el.querySelectorAll('[data-lo-r]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!_st.board.some(Boolean)) return;
      const r = Number(btn.dataset.loR), c = Number(btn.dataset.loC);
      toggle(_st.board, r, c);
      _st.moves.push({ r, c });
      _st.lastHit = { r, c };
      _ctx.setMetric(_st.moves.length);
      render();
      if (!_st.board.some(Boolean)) {
        setTimeout(() => _ctx.win({ initialBoard: _st.initial, moves: _st.moves }, _st.moves.length, 'Harakat'), 240);
      }
    });
  });
}

export default {
  id: 'lights-out',
  showNewBtn: true,
  mount(boardEl, ctx) {
    ensureStyles();
    _el = boardEl;
    _ctx = ctx;
    initBoard(false);
  },
  undo() {
    if (!_st.moves.length) return;
    const last = _st.moves.pop();
    toggle(_st.board, last.r, last.c);
    _st.lastHit = last;
    _ctx.setMetric(_st.moves.length);
    _ctx.setStatus('Oxirgi bosish bekor qilindi.');
    render();
  },
  reset() { initBoard(true); },
  newBoard() { initBoard(false); },
  destroy() { _el = null; _ctx = null; }
};

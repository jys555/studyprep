/**
 * StudyPrep Brain Game Module: 6-Malika (N-Queens 6x6)
 * Classic backtracking & spatial logic puzzle with live threat highlights & crown bounce!
 */
let _styleInjected = false;
function ensureStyles() {
  if (_styleInjected || document.getElementById('sp-nq-style')) return;
  _styleInjected = true;
  const s = document.createElement('style');
  s.id = 'sp-nq-style';
  s.textContent = `
    @keyframes nqPop {
      0%   { transform: scale(0.4) rotate(-12deg); opacity: 0.4; }
      70%  { transform: scale(1.16) rotate(4deg); opacity: 1; }
      100% { transform: scale(1) rotate(0deg); opacity: 1; }
    }
    .nq-cell {
      aspect-ratio: 1 / 1;
      border-radius: 10px;
      display: flex; align-items: center; justify-content: center;
      font-size: 1.35rem;
      transition: background 0.16s ease, transform 0.12s ease, border-color 0.16s ease;
    }
    .nq-cell:active { transform: scale(0.92); }
    .nq-queen { animation: nqPop 0.24s cubic-bezier(0.34, 1.56, 0.64, 1); }
  `;
  document.head.appendChild(s);
}

const N = 6;
let _el = null, _ctx = null;
let _st = null;

function isAttacked(queens, r, c) {
  for (const [qr, qc] of queens) {
    if (qr === r && qc === c) continue;
    if (qr === r || qc === c || Math.abs(qr - r) === Math.abs(qc - c)) return true;
  }
  return false;
}

function initGame() {
  _st = { queens: [], moves: 0, history: [], done: false };
  _ctx?.setMetric('0 / 6');
  _ctx?.setStatus('6×6 taxtaga bir-birini urmaydigan 6 ta malikani (👑) joylashtiring.');
  render();
}

function tapCell(r, c) {
  if (_st.done) return;
  const idx = _st.queens.findIndex(([qr, qc]) => qr === r && qc === c);
  _st.history.push(_st.queens.map((q) => [...q]));
  if (idx !== -1) {
    _st.queens.splice(idx, 1);
  } else {
    if (_st.queens.length >= N) {
      _ctx.setStatus('6 ta malika qo‘yilgan — avval qizil yonib turganini olib tashlang.');
      return;
    }
    _st.queens.push([r, c]);
    _st.moves++;
  }
  _ctx.setMetric(`${_st.queens.length} / 6`);
  const conflicts = _st.queens.filter(([qr, qc]) => isAttacked(_st.queens, qr, qc)).length;
  if (_st.queens.length === N && conflicts === 0) {
    _st.done = true;
    _ctx.setStatus('Ajoyib! Barcha 6 ta malika xavfsiz joylashtirildi!');
    render();
    setTimeout(() => _ctx.win({ movesCount: _st.moves, par: 6 }, _st.moves, 'Harakat'), 300);
  } else if (conflicts > 0) {
    _ctx.setStatus('Diqqat: qizil rangdagi malikalar bir-birini urmoqda (qator, ustun yoki diagonal)!');
    render();
  } else {
    _ctx.setStatus(`Yaxshi! Yana ${N - _st.queens.length} ta malika qoldi.`);
    render();
  }
}

function render() {
  if (!_el) return;
  const cells = [];
  for (let r = 0; r < N; r++) {
    for (let c = 0; c < N; c++) {
      const hasQ = _st.queens.some(([qr, qc]) => qr === r && qc === c);
      const bad = hasQ && isAttacked(_st.queens, r, c);
      const darkSq = (r + c) % 2 === 1;
      const cls = bad
        ? 'bg-rose-500/25 border-2 border-rose-500 shadow-sm'
        : hasQ
          ? 'bg-violet-600/20 border-2 border-violet-500 shadow-sm'
          : darkSq
            ? 'bg-slate-200/70 dark:bg-slate-800/80 border border-slate-300/40 dark:border-white/5 hover:border-violet-400'
            : 'glass-sub hover:border-violet-400';
      cells.push(`<button type="button" data-qr="${r}" data-qc="${c}" class="nq-cell ${cls} cursor-pointer" aria-label="Katak ${r+1}-${c+1}">${hasQ ? '<span class="nq-queen">👑</span>' : ''}</button>`);
    }
  }
  _el.innerHTML = `<div class="grid grid-cols-6 gap-1.5 max-w-[330px] mx-auto">${cells.join('')}</div>`;
  _el.querySelectorAll('[data-qr]').forEach((b) => {
    b.addEventListener('click', () => tapCell(Number(b.dataset.qr), Number(b.dataset.qc)));
  });
}

export default {
  id: 'n-queens',
  showNewBtn: false,
  mount(boardEl, ctx) { ensureStyles(); _el = boardEl; _ctx = ctx; initGame(); },
  undo() {
    if (_st.done || !_st.history.length) return;
    _st.queens = _st.history.pop();
    _ctx.setMetric(`${_st.queens.length} / 6`);
    render();
  },
  reset() { initGame(); },
  destroy() { _el = null; _ctx = null; }
};

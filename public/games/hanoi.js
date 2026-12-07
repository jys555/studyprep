/**
 * StudyPrep Brain Game Module: Tower of Hanoi (Xanoy Minorasi — 4 halqa)
 * 3D gradient glass disks, smooth lift-hover on pick, bouncy drop & invalid-move shake!
 */
let _styleInjected = false;
function ensureStyles() {
  if (_styleInjected || document.getElementById('sp-hn-style')) return;
  _styleInjected = true;
  const s = document.createElement('style');
  s.id = 'sp-hn-style';
  s.textContent = `
    @keyframes hnDrop {
      0%   { transform: translateY(-22px) scale(1.04); }
      65%  { transform: translateY(2px) scale(0.98); }
      100% { transform: translateY(0) scale(1); }
    }
    @keyframes hnShake {
      0%, 100% { transform: translateX(0); }
      25% { transform: translateX(-6px); }
      75% { transform: translateX(6px); }
    }
    .hn-disk {
      height: 24px;
      border-radius: 9999px;
      box-shadow: inset 0 2px 4px rgba(255,255,255,0.55), 0 4px 10px -2px rgba(15,23,42,0.3);
      transition: transform 0.22s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.22s ease;
    }
    .hn-lifted {
      transform: translateY(-14px) scale(1.05);
      box-shadow: 0 12px 22px -4px rgba(124, 58, 237, 0.55), inset 0 2px 4px rgba(255,255,255,0.7);
    }
    .hn-dropped { animation: hnDrop 0.28s cubic-bezier(0.34, 1.56, 0.64, 1); }
    .hn-shake   { animation: hnShake 0.28s ease; }
  `;
  document.head.appendChild(s);
}

const DISK_STYLES = {
  1: { w: '36%', bg: 'linear-gradient(135deg,#f472b6,#db2777)' },
  2: { w: '54%', bg: 'linear-gradient(135deg,#fbbf24,#d97706)' },
  3: { w: '72%', bg: 'linear-gradient(135deg,#38bdf8,#2563eb)' },
  4: { w: '92%', bg: 'linear-gradient(135deg,#a78bfa,#6d28d9)' }
};

let _el = null, _ctx = null;
let _st = null;

function initGame() {
  _st = { pegs: [[4, 3, 2, 1], [], []], picked: null, moves: [], lastDrop: null, shakePeg: null };
  _ctx?.setMetric(0);
  _ctx?.setStatus('Barcha 4 halqani 3-ustunga ko‘chiring (katta halqani kichigining ustiga qo‘yib bo‘lmaydi · optimal: 15).');
  render();
}

function tapPeg(pIdx) {
  if (_st.pegs[2].length === 4) return;
  _st.lastDrop = null;
  _st.shakePeg = null;

  if (_st.picked === null) {
    if (_st.pegs[pIdx].length === 0) return;
    _st.picked = pIdx;
    _ctx.setStatus(`${pIdx + 1}-ustundan halqa olindi — qayerga qo‘yamiz?`);
    render();
    return;
  }

  if (_st.picked === pIdx) {
    _st.picked = null;
    _ctx.setStatus('Halqa joyiga qaytarildi.');
    render();
    return;
  }

  const fromPeg = _st.pegs[_st.picked];
  const toPeg = _st.pegs[pIdx];
  const disk = fromPeg[fromPeg.length - 1];
  const topTarget = toPeg[toPeg.length - 1];

  if (topTarget !== undefined && disk > topTarget) {
    _st.shakePeg = pIdx;
    _ctx.setStatus('Mumkin emas: katta halqani kichik halqa ustiga qo‘yib bo‘lmaydi!');
    render();
    return;
  }

  fromPeg.pop();
  toPeg.push(disk);
  _st.moves.push({ from: _st.picked, to: pIdx });
  _st.lastDrop = { peg: pIdx, disk };
  _st.picked = null;
  _ctx.setMetric(_st.moves.length);
  _ctx.setStatus(`Halqa ${pIdx + 1}-ustunga qo‘yildi.`);
  render();

  if (_st.pegs[2].length === 4) {
    setTimeout(() => _ctx.win({ moves: _st.moves }, _st.moves.length, 'Harakat'), 320);
  }
}

function render() {
  if (!_el) return;
  const pegsHtml = _st.pegs.map((stack, pIdx) => {
    const isPicked = _st.picked === pIdx;
    const isShake = _st.shakePeg === pIdx;
    const disksHtml = [...stack].reverse().map((d, revIdx) => {
      const isTop = revIdx === 0;
      const lifted = isPicked && isTop ? 'hn-lifted' : '';
      const dropped = _st.lastDrop && _st.lastDrop.peg === pIdx && _st.lastDrop.disk === d ? 'hn-dropped' : '';
      return `<div class="hn-disk ${lifted} ${dropped} mx-auto flex items-center justify-center text-[10px] font-extrabold text-white" style="width:${DISK_STYLES[d].w};background:${DISK_STYLES[d].bg}">${d}</div>`;
    }).join('');

    return `
      <button type="button" data-hn-peg="${pIdx}" class="glass-sub rounded-2xl p-2.5 pt-5 flex flex-col items-center justify-end min-h-[170px] relative cursor-pointer transition ${
        isPicked ? 'ring-2 ring-violet-500/70 bg-violet-500/10' : 'hover:border-violet-400/60'
      } ${isShake ? 'hn-shake border-rose-500' : ''}">
        <div class="absolute bottom-7 top-4 w-2 rounded-full bg-slate-300/70 dark:bg-slate-600/70 pointer-events-none"></div>
        <div class="relative z-10 w-full flex flex-col gap-1.5 mb-2">${disksHtml}</div>
        <div class="w-full h-2 rounded-full bg-slate-400/50 dark:bg-slate-600/80"></div>
        <span class="text-[10px] font-extrabold mt-1.5 ${pIdx === 2 ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-500 dark:text-slate-400'}">${pIdx === 2 ? '🎯 3-ustun' : `${pIdx + 1}-ustun`}</span>
      </button>`;
  }).join('');

  _el.innerHTML = `<div class="grid grid-cols-3 gap-2.5 sm:gap-3">${pegsHtml}</div>`;
  _el.querySelectorAll('[data-hn-peg]').forEach((b) => {
    b.addEventListener('click', () => tapPeg(Number(b.dataset.hnPeg)));
  });
}

export default {
  id: 'hanoi',
  showNewBtn: false,
  mount(boardEl, ctx) { ensureStyles(); _el = boardEl; _ctx = ctx; initGame(); },
  undo() {
    if (!_st.moves.length) return;
    const last = _st.moves.pop();
    const disk = _st.pegs[last.to].pop();
    _st.pegs[last.from].push(disk);
    _st.picked = null;
    _ctx.setMetric(_st.moves.length);
    _ctx.setStatus('Oxirgi harakat bekor qilindi.');
    render();
  },
  reset() { initGame(); },
  destroy() { _el = null; _ctx = null; }
};

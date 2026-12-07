/**
 * StudyPrep Brain Game Module: Bridge & Torch (Ko'prik va Chiroq)
 * Strict Torch Battery Limit (exact optimal time!) + 3 algorithmic scenarios so naive greedy fails!
 */
let _styleInjected = false;
function ensureStyles() {
  if (_styleInjected || document.getElementById('sp-bt-style')) return;
  _styleInjected = true;
  const s = document.createElement('style');
  s.id = 'sp-bt-style';
  s.textContent = `
    @keyframes btRiverFlow {
      0%   { background-position: 0% 50%; }
      100% { background-position: 200% 50%; }
    }
    @keyframes btFlame {
      0%, 100% { transform: scale(1) rotate(-3deg); filter: drop-shadow(0 0 8px rgba(245,158,11,0.85)); }
      50%      { transform: scale(1.12) rotate(4deg); filter: drop-shadow(0 0 14px rgba(251,191,36,0.95)); }
    }
    @keyframes btCrossLR {
      0%   { left: 6%; opacity: 0.9; }
      100% { left: 74%; opacity: 1; }
    }
    @keyframes btCrossRL {
      0%   { left: 74%; opacity: 0.9; }
      100% { left: 6%; opacity: 1; }
    }
    .bt-river {
      background: linear-gradient(90deg, rgba(14,165,233,0.18), rgba(56,189,248,0.34), rgba(99,102,241,0.22), rgba(14,165,233,0.18));
      background-size: 200% 100%;
      animation: btRiverFlow 4.5s linear infinite;
    }
    .bt-torch-glow { display: inline-block; animation: btFlame 1.3s ease-in-out infinite; }
    .bt-walker-lr { animation: btCrossLR 0.72s cubic-bezier(0.45, 0, 0.55, 1) forwards; }
    .bt-walker-rl { animation: btCrossRL 0.72s cubic-bezier(0.45, 0, 0.55, 1) forwards; }
  `;
  document.head.appendChild(s);
}

// 3 ta klassik algoritmik masala — barchasida "eng tezkorni qayta-qayta yuborish" (greedy) YUTQAZADI!
const SCENARIOS = [
  { id: 0, times: { A: 1, B: 2, C: 5, D: 8 },  limit: 15 },
  { id: 1, times: { A: 1, B: 2, C: 5, D: 10 }, limit: 17 },
  { id: 2, times: { A: 1, B: 2, C: 7, D: 10 }, limit: 19 }
];

let _el = null, _ctx = null, _busy = false, _scIdx = 0;
let _st = null;

function resetState(nextScenario = false) {
  _busy = false;
  if (nextScenario) _scIdx = (_scIdx + 1) % SCENARIOS.length;
  const sc = SCENARIOS[_scIdx];
  _st = {
    sc,
    pos: { A: 0, B: 0, C: 0, D: 0 },
    torch: 0,
    totalMin: 0,
    selected: [],
    moves: [],
    history: [],
    crossing: null,
    failed: false
  };
  _ctx?.setMetric(`0 / ${sc.limit} daq`);
  _ctx?.setStatus(`Diqqat: chiroq atigi ${sc.limit} daqiqa yonadi! Hammani ${sc.limit} daqiqada o‘tkazing.`);
  render();
}

function cross() {
  if (_busy || _st.failed || _st.selected.length < 1 || _st.selected.length > 2) return;
  _busy = true;
  const people = [..._st.selected];
  const stepMax = Math.max(...people.map((p) => _st.sc.times[p]));
  const dir = _st.torch === 0 ? 'lr' : 'rl';
  _st.history.push({ pos: { ..._st.pos }, torch: _st.torch, totalMin: _st.totalMin });
  _st.crossing = { people, dir, mins: stepMax };
  _ctx.setStatus(`${people.join(' va ')} ko‘prikdan o‘tmoqda (+${stepMax} daq)...`);
  render();

  setTimeout(() => {
    const nextSide = 1 - _st.torch;
    people.forEach((p) => { _st.pos[p] = nextSide; });
    _st.torch = nextSide;
    _st.totalMin += stepMax;
    _st.moves.push(people);
    _st.selected = [];
    _st.crossing = null;
    _busy = false;
    _ctx.setMetric(`${_st.totalMin} / ${_st.sc.limit} daq`);

    const allRight = Object.values(_st.pos).every((v) => v === 1);
    if (_st.totalMin > _st.sc.limit) {
      _st.failed = true;
      _ctx.setStatus(`🕯 Chiroq o‘chdi (${_st.totalMin} > ${_st.sc.limit} daq)! Maslahat: eng sekin ikki kishini (C va D) BIRGA o‘tkazing.`);
      render();
      return;
    }

    if (allRight) {
      _ctx.setStatus(`Ajoyib! Hammani chiroq o‘chmasdan (${_st.totalMin} daq) o‘tkazdingiz!`);
      render();
      _ctx.win({ scenarioId: _st.sc.id, moves: _st.moves }, _st.totalMin, 'Daqiqa');
    } else {
      const rem = _st.sc.limit - _st.totalMin;
      _ctx.setStatus(`${people.join(' va ')} o‘tdi (+${stepMax} daq). Chiroqda ${rem} daqiqa qoldi.`);
      render();
    }
  }, 740);
}

function render() {
  if (!_el) return;
  const sc = _st.sc;
  const rem = Math.max(0, sc.limit - _st.totalMin);
  const pct = Math.round((rem / sc.limit) * 100);
  const crossingSet = new Set(_st.crossing?.people || []);

  const renderBank = (side) => {
    const list = Object.keys(_st.pos).filter((p) => _st.pos[p] === side && !crossingSet.has(p));
    if (!list.length) return `<div class="text-[11px] text-slate-400 py-5 text-center">Bo‘sh</div>`;
    return list.map((p) => {
      const sel = _st.selected.includes(p);
      const dis = _busy || _st.failed || _st.pos[p] !== _st.torch;
      return `<button type="button" data-bt-p="${p}" ${dis ? 'disabled' : ''} class="w-full py-2.5 px-2.5 rounded-xl text-xs font-extrabold transition flex items-center justify-between ${
        sel
          ? 'bg-violet-600 text-white shadow-md shadow-violet-600/30 ring-2 ring-violet-400/60 scale-[1.02]'
          : dis
            ? 'glass-sub opacity-45 cursor-not-allowed text-slate-500'
            : 'glass-sub text-slate-900 dark:text-white hover:border-violet-400 active:scale-95'
      }"><span>${p}</span><span class="opacity-80">${sc.times[p]} daq</span></button>`;
    }).join('');
  };

  const walkerHtml = _st.crossing
    ? `<div class="absolute top-1/2 -translate-y-1/2 px-2.5 py-1 rounded-xl bg-violet-600 text-white text-[11px] font-extrabold shadow-lg flex items-center gap-1 whitespace-nowrap ${_st.crossing.dir === 'lr' ? 'bt-walker-lr' : 'bt-walker-rl'}"><span class="bt-torch-glow">🔥</span><span>${_st.crossing.people.join('+')}</span></div>`
    : `<div class="absolute top-1/2 -translate-y-1/2 transition-all duration-300 text-xl ${_st.torch === 0 ? 'left-3' : 'right-3'}"><span class="${_st.failed ? 'opacity-30 grayscale' : 'bt-torch-glow'}">🔥</span></div>`;

  const barCol = pct > 40 ? 'from-amber-400 to-orange-500' : pct > 0 ? 'from-rose-500 to-amber-500' : 'from-rose-600 to-rose-700';

  _el.innerHTML = `
    <div class="space-y-3.5">
      <div class="glass-sub rounded-xl px-3.5 py-2.5 space-y-1.5">
        <div class="flex items-center justify-between text-xs font-extrabold">
          <span class="${_st.failed ? 'text-rose-500' : 'text-amber-600 dark:text-amber-300'}">${_st.failed ? '🕯 Chiroq o‘chdi!' : `🔥 Chiroq limiti: ${rem} / ${sc.limit} daq qoldi`}</span>
          <span class="text-[11px] text-slate-500 dark:text-slate-400">Variant ${_scIdx + 1}/3</span>
        </div>
        <div class="w-full h-2 rounded-full bg-slate-200/70 dark:bg-slate-800 overflow-hidden">
          <div class="h-full bg-gradient-to-r ${barCol} transition-all duration-500" style="width:${pct}%"></div>
        </div>
      </div>

      <div class="relative bt-river rounded-2xl p-3 border border-sky-400/25 overflow-hidden">
        <div class="grid grid-cols-3 gap-2.5 items-stretch">
          <div class="glass-sub rounded-2xl p-2.5 space-y-2 z-10">
            <div class="text-[11px] font-extrabold text-center ${_st.torch === 0 ? 'text-amber-600 dark:text-amber-300' : 'text-slate-500'}">Chap qirg‘oq</div>
            ${renderBank(0)}
          </div>
          <div class="relative flex flex-col items-center justify-center min-h-[150px]">
            <div class="w-full h-11 rounded-xl bg-amber-900/20 dark:bg-amber-200/10 border-y-2 border-amber-500/45 relative overflow-visible flex items-center">
              ${walkerHtml}
            </div>
            <div class="text-[10px] font-bold text-slate-500 dark:text-slate-400 mt-2">Maks. 2 kishi · Sekinroq odam vaqti hisoblanadi</div>
          </div>
          <div class="glass-sub rounded-2xl p-2.5 space-y-2 z-10">
            <div class="text-[11px] font-extrabold text-center ${_st.torch === 1 ? 'text-amber-600 dark:text-amber-300' : 'text-slate-500'}">O‘ng qirg‘oq</div>
            ${renderBank(1)}
          </div>
        </div>
      </div>

      <button id="bt-cross-btn" type="button" ${_busy || _st.failed || _st.selected.length === 0 ? 'disabled' : ''} class="w-full py-3 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 disabled:opacity-40 text-white text-xs sm:text-sm font-extrabold shadow-md hover:opacity-95 active:scale-[0.99] transition">
        ${_st.failed ? '↺ Chiroq o‘chdi — «Qayta» tugmasini bosing' : (_st.torch === 0 ? '🔥 Ko‘prikdan o‘tish ➔' : '⬅ 🔥 Chiroq bilan qaytish')}
      </button>
    </div>`;

  _el.querySelectorAll('[data-bt-p]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (_busy || _st.failed) return;
      const p = btn.dataset.btP;
      if (_st.pos[p] !== _st.torch) return;
      const idx = _st.selected.indexOf(p);
      if (idx > -1) _st.selected.splice(idx, 1);
      else if (_st.selected.length < 2) _st.selected.push(p);
      render();
    });
  });
  _el.querySelector('#bt-cross-btn')?.addEventListener('click', cross);
}

export default {
  id: 'bridge-torch',
  showNewBtn: true,
  mount(boardEl, ctx) { ensureStyles(); _el = boardEl; _ctx = ctx; resetState(false); },
  undo() {
    if (_busy || !_st.history.length) return;
    const prev = _st.history.pop();
    _st.pos = prev.pos; _st.torch = prev.torch; _st.totalMin = prev.totalMin;
    _st.selected = []; _st.failed = false;
    _st.moves.pop();
    _ctx.setMetric(`${_st.totalMin} / ${_st.sc.limit} daq`);
    _ctx.setStatus('Oxirgi o‘tish bekor qilindi.');
    render();
  },
  reset() { resetState(false); },
  newBoard() { resetState(true); },
  destroy() { _el = null; _ctx = null; _busy = false; }
};

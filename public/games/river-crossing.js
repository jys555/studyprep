/**
 * StudyPrep Brain Game Module: Bo'ri, Echki va Karam (River Crossing)
 * Animated boat gliding across moonlit river + classic state-space logic rules (optimal: 7)!
 */
let _styleInjected = false;
function ensureStyles() {
  if (_styleInjected || document.getElementById('sp-rc-style')) return;
  _styleInjected = true;
  const s = document.createElement('style');
  s.id = 'sp-rc-style';
  s.textContent = `
    @keyframes rcWave { 0%{background-position:0% 50%} 100%{background-position:200% 50%} }
    @keyframes rcSailLR { 0%{left:6%} 100%{left:66%} }
    @keyframes rcSailRL { 0%{left:66%} 100%{left:6%} }
    .rc-water {
      background: linear-gradient(90deg, rgba(14,165,233,0.18), rgba(56,189,248,0.34), rgba(16,185,129,0.20), rgba(14,165,233,0.18));
      background-size: 200% 100%;
      animation: rcWave 4.2s linear infinite;
    }
    .rc-sail-lr { animation: rcSailLR 0.65s cubic-bezier(0.45,0,0.55,1) forwards; }
    .rc-sail-rl { animation: rcSailRL 0.65s cubic-bezier(0.45,0,0.55,1) forwards; }
  `;
  document.head.appendChild(s);
}

const ITEMS = [
  { id: 'wolf',    label: '🐺 Bo‘ri' },
  { id: 'goat',    label: '🐐 Echki' },
  { id: 'cabbage', label: '🥬 Karam' }
];

let _el = null, _ctx = null, _busy = false;
let _st = null;

function initGame() {
  _busy = false;
  _st = { farmer: 0, pos: { wolf: 0, goat: 0, cabbage: 0 }, passenger: null, moves: 0, history: [], sailing: null, lostMsg: '' };
  _ctx?.setMetric(0);
  _ctx?.setStatus('Dehqon qayiqda o‘zi bilan ko‘pi bilan 1 ta yuk ola oladi (optimal: 7 yurish).');
  render();
}

function checkHazard() {
  const away = 1 - _st.farmer;
  if (_st.pos.wolf === away && _st.pos.goat === away) return '🐺 Bo‘ri qarovsiz qolgan 🐐 Echkini yeb qo‘ydi!';
  if (_st.pos.goat === away && _st.pos.cabbage === away) return '🐐 Echki qarovsiz qolgan 🥬 Karamni yeb qo‘ydi!';
  return '';
}

function sail() {
  if (_busy || _st.lostMsg) return;
  _busy = true;
  const pass = _st.passenger;
  const dir = _st.farmer === 0 ? 'lr' : 'rl';
  _st.history.push({ farmer: _st.farmer, pos: { ..._st.pos } });
  _st.sailing = { pass, dir };
  _ctx.setStatus(pass ? `Dehqon ${ITEMS.find(i => i.id === pass).label} bilan suzmoqda...` : 'Dehqon bo‘sh qayiqda suzmoqda...');
  render();

  setTimeout(() => {
    const next = 1 - _st.farmer;
    _st.farmer = next;
    if (pass) _st.pos[pass] = next;
    _st.passenger = null;
    _st.sailing = null;
    _st.moves++;
    _busy = false;
    _ctx.setMetric(_st.moves);

    const hazard = checkHazard();
    if (hazard) {
      _st.lostMsg = hazard;
      _ctx.setStatus(`❌ ${hazard} «Bekor» yoki «Qayta» bosing.`);
      render();
      return;
    }

    if (_st.farmer === 1 && Object.values(_st.pos).every((v) => v === 1)) {
      _ctx.setStatus(`Ajoyib! Barchasini ${_st.moves} yurishda xavfsiz o‘tkazdingiz!`);
      render();
      _ctx.win({ movesCount: _st.moves, par: 7 }, _st.moves, 'Yurish');
    } else {
      _ctx.setStatus('Xavfsiz yetib kelindi! Keyingi yurishni tanlang.');
      render();
    }
  }, 680);
}

function render() {
  if (!_el) return;
  const renderSide = (side) => {
    const list = ITEMS.filter((it) => _st.pos[it.id] === side && _st.sailing?.pass !== it.id);
    const fHere = _st.farmer === side && !_st.sailing;
    const fPill = fHere ? `<div class="py-2 px-2.5 rounded-xl bg-amber-500/15 border border-amber-400/40 text-amber-700 dark:text-amber-300 text-xs font-extrabold text-center">👨‍🌾 Dehqon</div>` : '';
    const btns = list.map((it) => {
      const sel = _st.passenger === it.id;
      const dis = _busy || Boolean(_st.lostMsg) || _st.farmer !== side;
      return `<button type="button" data-rc-p="${it.id}" ${dis ? 'disabled' : ''} class="w-full py-2.5 px-2.5 rounded-xl text-xs font-extrabold transition ${
        sel ? 'bg-violet-600 text-white shadow-sm ring-2 ring-violet-400/60' : dis ? 'glass-sub opacity-45 cursor-not-allowed text-slate-500' : 'glass-sub text-slate-900 dark:text-white hover:border-violet-400'
      }">${it.label}</button>`;
    }).join('');
    return fPill + btns || `<div class="text-[11px] text-slate-400 py-5 text-center">Bo‘sh</div>`;
  };

  const passIcon = _st.sailing?.pass ? ITEMS.find(i => i.id === _st.sailing.pass).label.split(' ')[0] : '';
  const boatHtml = _st.sailing
    ? `<div class="absolute top-1/2 -translate-y-1/2 px-2.5 py-1.5 rounded-xl bg-violet-600 text-white text-xs font-extrabold shadow-lg whitespace-nowrap ${_st.sailing.dir === 'lr' ? 'rc-sail-lr' : 'rc-sail-rl'}">🛶 👨‍🌾 ${passIcon}</div>`
    : `<div class="absolute top-1/2 -translate-y-1/2 transition-all duration-300 text-2xl ${_st.farmer === 0 ? 'left-3' : 'right-3'}">🛶</div>`;

  _el.innerHTML = `
    <div class="space-y-4">
      <div class="rc-water rounded-2xl p-3 border border-sky-400/25">
        <div class="grid grid-cols-3 gap-2.5 items-stretch">
          <div class="glass-sub rounded-2xl p-2.5 space-y-2">
            <div class="text-[11px] font-extrabold text-center text-slate-600 dark:text-slate-300">Chap qirg‘oq</div>
            ${renderSide(0)}
          </div>
          <div class="relative flex items-center justify-center min-h-[155px]">
            ${boatHtml}
          </div>
          <div class="glass-sub rounded-2xl p-2.5 space-y-2">
            <div class="text-[11px] font-extrabold text-center text-emerald-600 dark:text-emerald-400">O‘ng qirg‘oq</div>
            ${renderSide(1)}
          </div>
        </div>
      </div>

      <button id="rc-sail-btn" type="button" ${_busy || Boolean(_st.lostMsg) ? 'disabled' : ''} class="w-full py-3 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 disabled:opacity-40 text-white text-xs sm:text-sm font-extrabold shadow-md transition">
        ${_st.lostMsg ? '❌ Xato yurish — «Bekor» yoki «Qayta» bosing' : (_st.farmer === 0 ? '🛶 O‘ng qirg‘oqqa suzish ➔' : '⬅ 🛶 Chap qirg‘oqqa qaytish')}
      </button>
    </div>`;

  _el.querySelectorAll('[data-rc-p]').forEach((b) => {
    b.addEventListener('click', () => {
      if (_busy || _st.lostMsg) return;
      const id = b.dataset.rcP;
      _st.passenger = (_st.passenger === id) ? null : id;
      render();
    });
  });
  _el.querySelector('#rc-sail-btn')?.addEventListener('click', sail);
}

export default {
  id: 'river-crossing',
  showNewBtn: false,
  mount(boardEl, ctx) { ensureStyles(); _el = boardEl; _ctx = ctx; initGame(); },
  undo() {
    if (_busy || !_st.history.length) return;
    const prev = _st.history.pop();
    _st.farmer = prev.farmer; _st.pos = prev.pos; _st.passenger = null; _st.lostMsg = '';
    _st.moves = Math.max(0, _st.moves - 1);
    _ctx.setMetric(_st.moves);
    _ctx.setStatus('Oxirgi yurish bekor qilindi.');
    render();
  },
  reset() { initGame(); },
  destroy() { _el = null; _ctx = null; _busy = false; }
};

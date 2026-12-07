/**
 * StudyPrep Brain Game Module: Water Jug (4L & 9L)
 * Realistic dual-wave sloshing liquid, rising micro-bubbles, animated pouring stream & target pop!
 */
let _styleInjected = false;
function ensureStyles() {
  if (_styleInjected || document.getElementById('sp-wj-style')) return;
  _styleInjected = true;
  const s = document.createElement('style');
  s.id = 'sp-wj-style';
  s.textContent = `
    @keyframes wjWaveSlide {
      0%   { transform: translateX(0); }
      100% { transform: translateX(-50%); }
    }
    @keyframes wjSlosh {
      0%, 100% { transform: rotate(0deg); }
      25%      { transform: rotate(-3.2deg); }
      60%      { transform: rotate(2.4deg); }
    }
    @keyframes wjBubble {
      0%   { transform: translateY(0) scale(0.7); opacity: 0; }
      30%  { opacity: 0.75; }
      100% { transform: translateY(-48px) scale(1.15); opacity: 0; }
    }
    @keyframes wjStreamFlow {
      0%   { stroke-dashoffset: 48; opacity: 0.95; }
      100% { stroke-dashoffset: 0; opacity: 0.95; }
    }
    @keyframes wjPop {
      0%   { transform: scale(0.75); }
      60%  { transform: scale(1.18); }
      100% { transform: scale(1); }
    }
    .wj-jug-wrap {
      position: relative;
      display: flex;
      flex-direction: column;
      align-items: center;
      transition: transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
    }
    .wj-tilt-right { transform: rotate(14deg) translate(6px, -6px); }
    .wj-tilt-left  { transform: rotate(-14deg) translate(-6px, -6px); }
    .wj-neck {
      width: 44%;
      height: 14px;
      border: 2.5px solid rgba(100, 116, 139, 0.55);
      border-bottom: none;
      border-radius: 6px 6px 0 0;
      background: rgba(255, 255, 255, 0.25);
    }
    .dark .wj-neck { border-color: rgba(203, 213, 225, 0.45); background: rgba(15, 23, 42, 0.35); }
    .wj-body {
      position: relative;
      border: 2.5px solid rgba(100, 116, 139, 0.55);
      border-top: 2px solid rgba(148, 163, 184, 0.35);
      border-radius: 10px 10px 22px 22px;
      overflow: hidden;
      background: linear-gradient(135deg, rgba(255,255,255,0.48), rgba(226,232,240,0.22));
      box-shadow: inset 4px 0 10px rgba(255,255,255,0.45), inset -4px 0 10px rgba(15,23,42,0.08), 0 10px 22px -10px rgba(15,23,42,0.22);
    }
    .dark .wj-body {
      border-color: rgba(203, 213, 225, 0.45);
      background: linear-gradient(135deg, rgba(30,41,59,0.65), rgba(15,23,42,0.55));
      box-shadow: inset 4px 0 12px rgba(255,255,255,0.12), inset -4px 0 10px rgba(0,0,0,0.45), 0 12px 24px -10px rgba(0,0,0,0.55);
    }
    .wj-liquid {
      position: absolute;
      left: 0; right: 0; bottom: 0;
      background: linear-gradient(180deg, rgba(56,189,248,0.88) 0%, rgba(37,99,235,0.92) 100%);
      transition: height 0.48s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .wj-liquid.slosh { animation: wjSlosh 0.55s ease; }
    .wj-wave {
      position: absolute;
      top: -9px;
      left: 0;
      width: 200%;
      height: 12px;
      animation: wjWaveSlide 2.6s linear infinite;
    }
    .wj-bubble {
      position: absolute;
      bottom: 6px;
      width: 5px;
      height: 5px;
      border-radius: 9999px;
      background: rgba(255,255,255,0.75);
      animation: wjBubble 1.8s ease-in infinite;
    }
    .wj-target-pop { animation: wjPop 0.42s cubic-bezier(0.34, 1.56, 0.64, 1); }
    .wj-stream-line {
      stroke-dasharray: 8 6;
      animation: wjStreamFlow 0.38s linear infinite;
    }
  `;
  document.head.appendChild(s);
}

let _el = null, _ctx = null, _busy = false;
let _st = { a: 0, b: 0, targets: new Set(), moves: [], history: [], lastFound: null, anim: null };

function resetState() {
  _busy = false;
  _st = { a: 0, b: 0, targets: new Set(), moves: [], history: [], lastFound: null, anim: null };
  _ctx?.setMetric(0);
  _ctx?.setStatus('1 dan 9 litrgacha barcha hajmlarni idishlarda hosil qiling.');
  render();
}

function act(op) {
  if (_busy || _st.targets.size === 9) return;
  _st.history.push({ a: _st.a, b: _st.b, targets: new Set(_st.targets) });
  _st.lastFound = null;

  const isPour = op === 'pourAtoB' || op === 'pourBtoA';
  const applyOp = () => {
    if (op === 'fillA') { _st.a = 9; _ctx.setStatus('9L idish to‘ldirildi.'); }
    else if (op === 'fillB') { _st.b = 4; _ctx.setStatus('4L idish to‘ldirildi.'); }
    else if (op === 'emptyA') { _st.a = 0; _ctx.setStatus('9L idish bo‘shatildi.'); }
    else if (op === 'emptyB') { _st.b = 0; _ctx.setStatus('4L idish bo‘shatildi.'); }
    else if (op === 'pourAtoB') {
      const t = Math.min(_st.a, 4 - _st.b);
      _st.a -= t; _st.b += t;
      _ctx.setStatus(`9L idishdan 4L ga ${t}L quyildi.`);
    } else if (op === 'pourBtoA') {
      const t = Math.min(_st.b, 9 - _st.a);
      _st.b -= t; _st.a += t;
      _ctx.setStatus(`4L idishdan 9L ga ${t}L quyildi.`);
    }
    _st.moves.push(op);
    [_st.a, _st.b].forEach((v) => {
      if (v >= 1 && v <= 9 && !_st.targets.has(v)) {
        _st.targets.add(v);
        _st.lastFound = v;
      }
    });
    _st.anim = 'slosh';
    _ctx.setMetric(_st.moves.length);
    render();
    setTimeout(() => { _st.anim = null; _busy = false; }, 380);
    if (_st.targets.size === 9) {
      setTimeout(() => _ctx.win({ moves: _st.moves }, _st.moves.length, 'Harakat'), 420);
    }
  };

  if (isPour && ((op === 'pourAtoB' && _st.a > 0 && _st.b < 4) || (op === 'pourBtoA' && _st.b > 0 && _st.a < 9))) {
    _busy = true;
    _st.anim = op;
    render();
    setTimeout(applyOp, 340);
  } else {
    applyOp();
  }
}

function render() {
  if (!_el) return;
  const pctA = Math.round((_st.a / 9) * 100);
  const pctB = Math.round((_st.b / 4) * 100);
  const waveSvg = `<svg class="wj-wave" viewBox="0 0 200 12" preserveAspectRatio="none"><path d="M0,6 Q25,0 50,6 T100,6 T150,6 T200,6 L200,12 L0,12 Z" fill="rgba(125,211,252,0.85)"/></svg>`;
  const bubbles = (pct) => pct > 12 ? `<span class="wj-bubble" style="left:24%;animation-delay:0s"></span><span class="wj-bubble" style="left:62%;animation-delay:0.7s;width:4px;height:4px"></span>` : '';

  const streamSvg = _st.anim === 'pourAtoB'
    ? `<svg class="w-16 h-16 shrink-0" viewBox="0 0 80 80"><path class="wj-stream-line" d="M6,22 Q42,10 74,56" fill="none" stroke="#38bdf8" stroke-width="5" stroke-linecap="round"/></svg>`
    : _st.anim === 'pourBtoA'
      ? `<svg class="w-16 h-16 shrink-0" viewBox="0 0 80 80"><path class="wj-stream-line" d="M74,36 Q38,14 6,48" fill="none" stroke="#38bdf8" stroke-width="5" stroke-linecap="round"/></svg>`
      : `<div class="w-10 sm:w-16 flex items-center justify-center text-slate-400/60 text-lg font-bold">⇄</div>`;

  const targetsHtml = Array.from({ length: 9 }, (_, i) => i + 1).map((n) => {
    const ok = _st.targets.has(n);
    const pop = _st.lastFound === n ? 'wj-target-pop' : '';
    return `<div class="w-9 h-9 rounded-xl flex items-center justify-center text-xs font-extrabold transition ${pop} ${ok ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/30' : 'glass-sub text-slate-500 dark:text-slate-400'}">${n}L</div>`;
  }).join('');

  _el.innerHTML = `
    <div class="space-y-5">
      <div class="flex items-end justify-center gap-3 sm:gap-6 py-3">
        <div class="wj-jug-wrap ${_st.anim === 'pourAtoB' ? 'wj-tilt-right' : ''}">
          <div class="text-xs font-extrabold text-slate-600 dark:text-slate-300 mb-1.5">9L Idish</div>
          <div class="wj-neck"></div>
          <div class="wj-body w-[104px] h-[132px]">
            <div class="wj-liquid ${_st.anim === 'slosh' ? 'slosh' : ''}" style="height:${pctA}%">${pctA > 0 ? waveSvg + bubbles(pctA) : ''}</div>
            <div class="absolute inset-0 flex items-center justify-center text-sm font-extrabold text-slate-900 dark:text-white drop-shadow">${_st.a} / 9L</div>
          </div>
        </div>
        ${streamSvg}
        <div class="wj-jug-wrap ${_st.anim === 'pourBtoA' ? 'wj-tilt-left' : ''}">
          <div class="text-xs font-extrabold text-slate-600 dark:text-slate-300 mb-1.5">4L Idish</div>
          <div class="wj-neck"></div>
          <div class="wj-body w-[84px] h-[94px]">
            <div class="wj-liquid ${_st.anim === 'slosh' ? 'slosh' : ''}" style="height:${pctB}%">${pctB > 0 ? waveSvg + bubbles(pctB) : ''}</div>
            <div class="absolute inset-0 flex items-center justify-center text-sm font-extrabold text-slate-900 dark:text-white drop-shadow">${_st.b} / 4L</div>
          </div>
        </div>
      </div>

      <div class="grid grid-cols-2 sm:grid-cols-3 gap-2">
        <button type="button" data-wj="fillA" class="py-2.5 px-3 rounded-xl bg-sky-500/15 border border-sky-400/40 text-sky-700 dark:text-sky-300 text-xs font-extrabold hover:bg-sky-500/25 active:scale-95 transition">💧 9L to‘ldirish</button>
        <button type="button" data-wj="fillB" class="py-2.5 px-3 rounded-xl bg-sky-500/15 border border-sky-400/40 text-sky-700 dark:text-sky-300 text-xs font-extrabold hover:bg-sky-500/25 active:scale-95 transition">💧 4L to‘ldirish</button>
        <button type="button" data-wj="pourAtoB" class="py-2.5 px-3 rounded-xl bg-amber-500/15 border border-amber-400/40 text-amber-700 dark:text-amber-300 text-xs font-extrabold hover:bg-amber-500/25 active:scale-95 transition">9L ➔ 4L quyish</button>
        <button type="button" data-wj="pourBtoA" class="py-2.5 px-3 rounded-xl bg-amber-500/15 border border-amber-400/40 text-amber-700 dark:text-amber-300 text-xs font-extrabold hover:bg-amber-500/25 active:scale-95 transition">4L ➔ 9L quyish</button>
        <button type="button" data-wj="emptyA" class="py-2.5 px-3 rounded-xl bg-rose-500/15 border border-rose-400/40 text-rose-700 dark:text-rose-300 text-xs font-extrabold hover:bg-rose-500/25 active:scale-95 transition">9L bo‘shatish</button>
        <button type="button" data-wj="emptyB" class="py-2.5 px-3 rounded-xl bg-rose-500/15 border border-rose-400/40 text-rose-700 dark:text-rose-300 text-xs font-extrabold hover:bg-rose-500/25 active:scale-95 transition">4L bo‘shatish</button>
      </div>

      <div class="pt-3 border-t border-slate-200/60 dark:border-white/10 space-y-2">
        <div class="text-[11px] font-bold text-slate-500 dark:text-slate-400 text-center">Hosil qilingan hajmlar (${_st.targets.size} / 9):</div>
        <div class="flex items-center justify-center flex-wrap gap-1.5">${targetsHtml}</div>
      </div>
    </div>`;

  _el.querySelectorAll('[data-wj]').forEach((b) => {
    b.addEventListener('click', () => act(b.dataset.wj));
  });
}

export default {
  id: 'water-jug',
  showNewBtn: false,
  mount(boardEl, ctx) {
    ensureStyles();
    _el = boardEl;
    _ctx = ctx;
    resetState();
  },
  undo() {
    if (_busy || !_st.history.length) return;
    const prev = _st.history.pop();
    _st.a = prev.a; _st.b = prev.b; _st.targets = prev.targets;
    _st.moves.pop();
    _ctx.setMetric(_st.moves.length);
    _ctx.setStatus('Oxirgi harakat bekor qilindi.');
    render();
  },
  reset() { resetState(); },
  destroy() { _el = null; _ctx = null; _busy = false; }
};

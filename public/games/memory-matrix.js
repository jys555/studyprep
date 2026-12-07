/**
 * StudyPrep Brain Game Module: Memory Matrix (Xotira Matritsasi)
 * 5 progressive rounds (3x3 -> 5x5), smooth 3D crystal flip reveal & countdown bar!
 */
let _styleInjected = false;
function ensureStyles() {
  if (_styleInjected || document.getElementById('sp-mem-style')) return;
  _styleInjected = true;
  const s = document.createElement('style');
  s.id = 'sp-mem-style';
  s.textContent = `
    @keyframes memFlipIn {
      0%   { transform: rotateY(90deg) scale(0.85); }
      100% { transform: rotateY(0deg) scale(1); }
    }
    @keyframes memWrong {
      0%, 100% { transform: translateX(0); }
      30% { transform: translateX(-5px); }
      70% { transform: translateX(5px); }
    }
    .mem-cell {
      aspect-ratio: 1 / 1;
      border-radius: 13px;
      transition: background 0.2s ease, transform 0.14s ease, box-shadow 0.2s ease;
    }
    .mem-cell:active { transform: scale(0.92); }
    .mem-idle {
      background: rgba(148, 163, 184, 0.20);
      border: 1px solid rgba(148, 163, 184, 0.32);
    }
    .dark .mem-idle {
      background: rgba(30, 41, 59, 0.70);
      border: 1px solid rgba(255, 255, 255, 0.10);
    }
    .mem-lit {
      background: linear-gradient(145deg, #a78bfa, #6366f1);
      border: 1px solid rgba(255,255,255,0.8);
      box-shadow: 0 0 18px rgba(124, 58, 237, 0.55);
      animation: memFlipIn 0.26s ease;
    }
    .mem-hit {
      background: linear-gradient(145deg, #34d399, #059669);
      border: 1px solid rgba(255,255,255,0.85);
      box-shadow: 0 0 16px rgba(16, 185, 129, 0.52);
      animation: memFlipIn 0.22s ease;
    }
    .mem-miss {
      background: linear-gradient(145deg, #fb7185, #e11d48);
      border: 1px solid rgba(255,255,255,0.7);
      animation: memWrong 0.28s ease;
    }
  `;
  document.head.appendChild(s);
}

const ROUNDS = [
  { grid: 3, count: 4, showMs: 1500 },
  { grid: 4, count: 5, showMs: 1700 },
  { grid: 4, count: 6, showMs: 1850 },
  { grid: 5, count: 7, showMs: 2000 },
  { grid: 5, count: 8, showMs: 2200 }
];

let _el = null, _ctx = null, _tmo = null;
let _st = null;

function clearTmo() { if (_tmo) { clearTimeout(_tmo); _tmo = null; } }

function startRound(idx) {
  clearTmo();
  const cfg = ROUNDS[idx];
  const total = cfg.grid * cfg.grid;
  const targets = new Set();
  while (targets.size < cfg.count) targets.add(Math.floor(Math.random() * total));
  _st.round = idx;
  _st.grid = cfg.grid;
  _st.targets = targets;
  _st.found = new Set();
  _st.missed = new Set();
  _st.phase = 'preview';
  _ctx.setMetric(`${idx + 1}/5`);
  _ctx.setStatus(`${idx + 1}-bosqich: ${cfg.count} ta yonib turgan katakni eslab qoling!`);
  render();

  _tmo = setTimeout(() => {
    if (!_st) return;
    _st.phase = 'play';
    _ctx.setStatus(`${idx + 1}-bosqich: eslab qolgan ${cfg.count} ta katakni bosing!`);
    render();
  }, cfg.showMs);
}

function initGame() {
  clearTmo();
  _st = { round: 0, grid: 3, targets: new Set(), found: new Set(), missed: new Set(), mistakes: 0, phase: 'preview' };
  startRound(0);
}

function onTap(cellIdx) {
  if (!_st || _st.phase !== 'play') return;
  if (_st.found.has(cellIdx) || _st.missed.has(cellIdx)) return;

  if (_st.targets.has(cellIdx)) {
    _st.found.add(cellIdx);
    render();
    if (_st.found.size === _st.targets.size) {
      _st.phase = 'done-round';
      if (_st.round + 1 >= ROUNDS.length) {
        _ctx.setStatus('Ajoyib! Barcha 5 ta xotira bosqichi yakunlandi!');
        setTimeout(() => {
          _ctx.win({ roundsCompleted: ROUNDS.length, mistakes: _st.mistakes }, _st.mistakes, 'Xato');
        }, 350);
      } else {
        _ctx.setStatus('To‘g‘ri! Keyingi bosqichga o‘tilmoqda...');
        _tmo = setTimeout(() => startRound(_st.round + 1), 650);
      }
    }
  } else {
    _st.missed.add(cellIdx);
    _st.mistakes++;
    _ctx.setStatus(`Xato! (Jami xatolar: ${_st.mistakes})`);
    render();
  }
}

function render() {
  if (!_el || !_st) return;
  const n = _st.grid;
  const cells = Array.from({ length: n * n }, (_, i) => {
    let cls = 'mem-idle';
    if (_st.phase === 'preview' && _st.targets.has(i)) cls = 'mem-lit';
    else if (_st.found.has(i)) cls = 'mem-hit';
    else if (_st.missed.has(i)) cls = 'mem-miss';
    return `<button type="button" data-mem-i="${i}" class="mem-cell ${cls}" aria-label="Katak ${i+1}"></button>`;
  }).join('');

  const dots = ROUNDS.map((_, i) => `<span class="h-1.5 flex-1 rounded-full transition-all ${
    i < _st.round ? 'bg-emerald-500' : i === _st.round ? 'bg-violet-600' : 'bg-slate-200 dark:bg-slate-700'
  }"></span>`).join('');

  _el.innerHTML = `
    <div class="max-w-[320px] mx-auto space-y-4">
      <div class="flex items-center gap-1.5">${dots}</div>
      <div class="grid gap-2" style="grid-template-columns:repeat(${n},minmax(0,1fr));perspective:600px">${cells}</div>
      <div class="flex items-center justify-between text-[11px] font-bold text-slate-500 dark:text-slate-400">
        <span>Topildi: ${_st.found.size} / ${_st.targets.size}</span>
        <span>Xatolar: ${_st.mistakes}</span>
      </div>
    </div>`;

  _el.querySelectorAll('[data-mem-i]').forEach((b) => {
    b.addEventListener('click', () => onTap(Number(b.dataset.memI)));
  });
}

export default {
  id: 'memory-matrix',
  showNewBtn: true,
  mount(boardEl, ctx) { ensureStyles(); _el = boardEl; _ctx = ctx; initGame(); },
  undo() {},
  reset() { initGame(); },
  newBoard() { initGame(); },
  destroy() { clearTmo(); _el = null; _ctx = null; _st = null; }
};

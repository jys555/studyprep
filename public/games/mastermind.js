/**
 * StudyPrep Brain Game Module: Mastermind (Kod Buzuvchi)
 * 6 glossy glass gems, 4-slot secret code, tactile pop-in & animated peg feedback!
 */
let _styleInjected = false;
function ensureStyles() {
  if (_styleInjected || document.getElementById('sp-mm-style')) return;
  _styleInjected = true;
  const s = document.createElement('style');
  s.id = 'sp-mm-style';
  s.textContent = `
    @keyframes mmGemPop {
      0%   { transform: scale(0.5); opacity: 0.4; }
      65%  { transform: scale(1.16); opacity: 1; }
      100% { transform: scale(1); opacity: 1; }
    }
    @keyframes mmShake {
      0%, 100% { transform: translateX(0); }
      25% { transform: translateX(-5px); }
      75% { transform: translateX(5px); }
    }
    .mm-gem {
      border-radius: 9999px;
      box-shadow: inset 0 2px 4px rgba(255,255,255,0.65), inset 0 -3px 5px rgba(0,0,0,0.28), 0 4px 10px -3px rgba(0,0,0,0.3);
      transition: transform 0.14s ease, box-shadow 0.14s ease;
    }
    .mm-gem:active { transform: scale(0.9); }
    .mm-pop { animation: mmGemPop 0.24s cubic-bezier(0.34, 1.56, 0.64, 1); }
    .mm-shake { animation: mmShake 0.28s ease; }
  `;
  document.head.appendChild(s);
}

const COLORS = [
  { id: 0, name: 'Qizil',   bg: 'linear-gradient(145deg,#fb7185,#e11d48)' },
  { id: 1, name: 'Apelsin', bg: 'linear-gradient(145deg,#fbbf24,#ea580c)' },
  { id: 2, name: 'Yashil',  bg: 'linear-gradient(145deg,#34d399,#059669)' },
  { id: 3, name: 'Moviy',   bg: 'linear-gradient(145deg,#38bdf8,#2563eb)' },
  { id: 4, name: 'Binafsha',bg: 'linear-gradient(145deg,#c084fc,#7c3aed)' },
  { id: 5, name: 'Pushti',  bg: 'linear-gradient(145deg,#f472b6,#db2777)' }
];

let _el = null, _ctx = null;
let _st = null;

function evalGuess(secret, guess) {
  let exact = 0, near = 0;
  const sRem = [], gRem = [];
  for (let i = 0; i < 4; i++) {
    if (guess[i] === secret[i]) exact++;
    else { sRem.push(secret[i]); gRem.push(guess[i]); }
  }
  for (const g of gRem) {
    const idx = sRem.indexOf(g);
    if (idx !== -1) { near++; sRem.splice(idx, 1); }
  }
  return { exact, near };
}

function initGame(keepSecret = false) {
  const secret = keepSecret && _st?.secret
    ? [..._st.secret]
    : Array.from({ length: 4 }, () => Math.floor(Math.random() * COLORS.length));
  _st = { secret, rows: [], current: [], done: false, won: false, shake: false };
  _ctx?.setMetric(0);
  _ctx?.setStatus('4 ta rangni tanlab «Tekshirish» bosing. 🟢 = o‘rni aniq, ⚪ = rang bor.');
  render();
}

function submitRow() {
  if (_st.done) return;
  if (_st.current.length < 4) {
    _st.shake = true;
    render();
    setTimeout(() => { _st.shake = false; }, 300);
    _ctx.setStatus('Avval barcha 4 ta katakka rang tanlang!');
    return;
  }
  const guess = [..._st.current];
  const fb = evalGuess(_st.secret, guess);
  _st.rows.push({ guess, fb });
  _st.current = [];
  _ctx.setMetric(_st.rows.length);

  if (fb.exact === 4) {
    _st.done = true;
    _st.won = true;
    _ctx.setStatus(`Tabriklaymiz! Kod ${_st.rows.length} urinishda topildi!`);
    render();
    setTimeout(() => _ctx.win({ secret: _st.secret, guesses: _st.rows.map((r) => r.guess) }, _st.rows.length, 'Urinish'), 320);
  } else if (_st.rows.length >= 10) {
    _st.done = true;
    _ctx.setStatus('10 ta urinish tugadi! Yangi kod bilan qayta urinib ko‘ring.');
    render();
  } else {
    _ctx.setStatus(`Natija: ${fb.exact} ta aniq (🟢), ${fb.near} ta boshqa o‘rinda (⚪).`);
    render();
  }
}

function render() {
  if (!_el) return;
  const secretHtml = _st.secret.map((c) => _st.done
    ? `<div class="w-8 h-8 mm-gem mm-pop" style="background:${COLORS[c].bg}"></div>`
    : `<div class="w-8 h-8 rounded-full glass-sub flex items-center justify-center text-xs font-extrabold text-slate-400">?</div>`
  ).join('');

  const rowsHtml = _st.rows.map((r, i) => {
    const gems = r.guess.map((c) => `<div class="w-7 h-7 mm-gem" style="background:${COLORS[c].bg}"></div>`).join('');
    const pegs = [
      ...Array(r.fb.exact).fill('<span class="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-sm shadow-emerald-500/60"></span>'),
      ...Array(r.fb.near).fill('<span class="w-2.5 h-2.5 rounded-full bg-slate-300 dark:bg-slate-400"></span>'),
      ...Array(4 - r.fb.exact - r.fb.near).fill('<span class="w-2.5 h-2.5 rounded-full bg-slate-200/60 dark:bg-slate-700/70"></span>')
    ].join('');
    return `
      <div class="flex items-center justify-between gap-2 px-3 py-1.5 rounded-xl glass-sub">
        <span class="text-[11px] font-extrabold text-slate-400 w-5">#${i + 1}</span>
        <div class="flex items-center gap-2">${gems}</div>
        <div class="grid grid-cols-2 gap-1">${pegs}</div>
      </div>`;
  }).join('');

  const curSlots = Array.from({ length: 4 }, (_, i) => {
    const c = _st.current[i];
    return c !== undefined
      ? `<button type="button" data-mm-rm="${i}" class="w-9 h-9 mm-gem mm-pop cursor-pointer" style="background:${COLORS[c].bg}" title="Olib tashlash"></button>`
      : `<div class="w-9 h-9 rounded-full border-2 border-dashed border-slate-300 dark:border-slate-600"></div>`;
  }).join('');

  const palette = COLORS.map((c) => `
    <button type="button" data-mm-pick="${c.id}" ${_st.done ? 'disabled' : ''} class="w-10 h-10 mm-gem cursor-pointer hover:scale-110 disabled:opacity-40" style="background:${c.bg}" aria-label="${c.name}"></button>
  `).join('');

  _el.innerHTML = `
    <div class="max-w-sm mx-auto space-y-3.5">
      <div class="flex items-center justify-between px-3.5 py-2.5 rounded-2xl bg-violet-500/10 border border-violet-400/30">
        <span class="text-xs font-extrabold text-violet-700 dark:text-violet-300">${_st.done ? '🔓 Yashirin kod:' : '🔒 Yashirin kod:'}</span>
        <div class="flex items-center gap-2">${secretHtml}</div>
      </div>

      <div class="space-y-1.5 max-h-56 overflow-y-auto pr-0.5">${rowsHtml || '<div class="py-3 text-center text-xs text-slate-400">Pastdan 4 ta rang tanlab birinchi urinishni kiriting</div>'}</div>

      <div class="glass-sub rounded-2xl p-3 space-y-3 ${_st.shake ? 'mm-shake' : ''}">
        <div class="flex items-center justify-between gap-2">
          <div class="flex items-center gap-2">${curSlots}</div>
          <button id="mm-check-btn" type="button" ${_st.done ? 'disabled' : ''} class="px-3.5 py-2 rounded-xl bg-violet-600 hover:bg-violet-700 disabled:opacity-40 text-white text-xs font-extrabold shadow-sm transition">Tekshirish</button>
        </div>
        <div class="flex items-center justify-between pt-2 border-t border-slate-200/60 dark:border-white/10">${palette}</div>
      </div>
    </div>`;

  _el.querySelectorAll('[data-mm-pick]').forEach((b) => {
    b.addEventListener('click', () => {
      if (_st.done || _st.current.length >= 4) return;
      _st.current.push(Number(b.dataset.mmPick));
      render();
    });
  });
  _el.querySelectorAll('[data-mm-rm]').forEach((b) => {
    b.addEventListener('click', () => {
      if (_st.done) return;
      _st.current.splice(Number(b.dataset.mmRm), 1);
      render();
    });
  });
  _el.querySelector('#mm-check-btn')?.addEventListener('click', submitRow);
}

export default {
  id: 'mastermind',
  showNewBtn: true,
  mount(boardEl, ctx) { ensureStyles(); _el = boardEl; _ctx = ctx; initGame(false); },
  undo() { if (!_st.done && _st.current.length) { _st.current.pop(); render(); } },
  reset() { initGame(true); },
  newBoard() { initGame(false); },
  destroy() { _el = null; _ctx = null; }
};

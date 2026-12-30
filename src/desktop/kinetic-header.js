import { state } from '../shared/state.js';

let _kineticInterval = null;
export function initHubKineticHeader() {
  if (_kineticInterval) { clearInterval(_kineticInterval); _kineticInterval = null; }
// Home Header Per-Character Scholarly Kinetic Type-Wave Animator
  const el = document.getElementById('hub-greeting-text');
  if (!el) return;
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let idx = 0;
  let busy = false;
  let stepTimer = null;

  function getSegments() {
    const firstName = String(state.user?.name || 'Talaba').trim().split(/\s+/)[0] || 'Talaba';
    return [
      [{ t: 'Salom, ', a: false }, { t: firstName, a: true }],
      [{ t: 'Bugun ', a: false }, { t: 'yangi bilim', a: true }, { t: ' sari', a: false }],
      [{ t: '15 daqiqa — ', a: false }, { t: 'katta natija', a: true }],
      [{ t: 'Imtihonga ', a: false }, { t: 'ishonch bilan', a: true }],
      [{ t: 'Fikrlashni ', a: false }, { t: 'charxlang', a: true }]
    ];
  }

  function buildCharDOM(parts, animateIn) {
    el.innerHTML = '';
    el.classList.remove('is-settled', 'is-leaving');
    let charIdx = 0;
    let lastAccentEnd = 0;

    parts.forEach((seg) => {
      const wrap = document.createElement('span');
      wrap.className = seg.a ? 'sp-ch-kw' : 'sp-ch-word';
      const chars = Array.from(seg.t);
      chars.forEach((ch) => {
        const s = document.createElement('span');
        s.className = 'sp-ch' + (seg.a ? ' is-accent' : '') + (animateIn && !reduced ? ' is-pre' : '');
        s.textContent = ch;
        s.style.setProperty('--d', `${charIdx * 22}ms`);
        wrap.appendChild(s);
        charIdx++;
      });
      if (seg.a) lastAccentEnd = charIdx * 22;
      el.appendChild(wrap);
    });

    const kwEl = el.querySelector('.sp-ch-kw');
    if (kwEl) kwEl.style.setProperty('--kw-delay', `${Math.min(480, lastAccentEnd + 90)}ms`);

    if (animateIn && !reduced) {
      void el.offsetWidth;
      requestAnimationFrame(() => {
        el.querySelectorAll('.sp-ch.is-pre').forEach((s) => s.classList.remove('is-pre'));
        el.classList.add('is-settled');
      });
    } else {
      el.classList.add('is-settled');
    }
  }

  window.__spRenderHubGreeting = function (resetIdx) {
    if (stepTimer) { clearTimeout(stepTimer); stepTimer = null; }
    busy = false;
    if (resetIdx) idx = 0;
    const list = getSegments();
    buildCharDOM(list[idx % list.length], true);
  };

  const timer = setInterval(() => {
    if (state.view !== 'subjects' || !state.user || document.hidden || busy) return;
    const list = getSegments();
    const nextIdx = (idx + 1) % list.length;

    if (reduced) {
      idx = nextIdx;
      buildCharDOM(list[idx], false);
      return;
    }

    busy = true;
    const curChars = Array.from(el.querySelectorAll('.sp-ch'));
    if (!curChars.length) {
      idx = nextIdx;
      buildCharDOM(list[idx], true);
      busy = false;
      return;
    }

    el.classList.remove('is-settled');
    el.classList.add('is-leaving');
    curChars.forEach((ch, i) => {
      ch.style.setProperty('--d', `${i * 15}ms`);
      ch.classList.add('is-out');
    });

    const exitWait = Math.min(540, curChars.length * 15 + 230);
    stepTimer = setTimeout(() => {
      stepTimer = null;
      busy = false;
      if (state.view !== 'subjects' || !state.user) return;
      idx = nextIdx;
      buildCharDOM(list[idx], true);
    }, exitWait);
  }, 4200);
  _kineticInterval = timer;
}

export function destroyHubKineticHeader() {
  if (_kineticInterval) { clearInterval(_kineticInterval); _kineticInterval = null; }
}

import { state } from './state.js';

export function friendlyAuthError(err) {
  const code = (err && err.code) || '';
  const map = {
    'auth/invalid-credential': 'Email yoki parol noto‘g‘ri. Qaytadan tekshirib ko‘ring.',
    'auth/wrong-password': 'Parol noto‘g‘ri. Qaytadan urinib ko‘ring.',
    'auth/user-not-found': 'Bunday email bilan ro‘yxatdan o‘tilgan akkaunt topilmadi.',
    'auth/invalid-email': 'Email manzili noto‘g‘ri formatda kiritilgan.',
    'auth/email-already-in-use': 'Bu email allaqachon ro‘yxatdan o‘tgan. Kirish bo‘limidan foydalaning.',
    'auth/weak-password': 'Parol juda oddiy — kamida 6 ta belgi kiriting.',
    'auth/too-many-requests': 'Juda ko‘p urinish bo‘ldi. Biroz kutib qayta urinib ko‘ring.',
    'auth/network-request-failed': 'Internet aloqasida muammo. Ulanishni tekshiring.',
    'auth/popup-closed-by-user': 'Google orqali kirish oynasi yopildi.',
    'auth/user-disabled': 'Ushbu akkaunt vaqtincha bloklangan.'
  };
  return map[code] || 'Kirishda xatolik yuz berdi. Ma’lumotlarni tekshirib qayta urining.';
}

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function renderTexSpan(tex, displayMode) {
  if (window.katex && typeof window.katex.renderToString === 'function') {
    try {
      const out = window.katex.renderToString(tex.trim(), {
        displayMode,
        throwOnError: false,
        strict: false
      });
      return displayMode ? `<div class="math-block">${out}</div>` : out;
    } catch (e) {}
  }
  return displayMode
    ? `<div class="math-block font-mono text-sm">${escapeHtml(tex.trim())}</div>`
    : escapeHtml(tex.trim());
}

export function formatQuizText(str) {
  const raw = String(str ?? '');
  const mathTokens = [];
  // 1) Display math $$...$$
  let work = raw.replace(/\$\$([\s\S]+?)\$\$/g, (_, tex) => {
    const idx = mathTokens.length;
    mathTokens.push(renderTexSpan(tex, true));
    return `@@MATH_${idx}@@`;
  });
  // 2) Inline math $...$ (avoids matching standalone currency like "225 $")
  work = work.replace(/(^|[^\\])\$(?!\s)([^$\n]+?)\$/g, (m, pre, tex) => { if (/\s$/.test(tex)) return m;
    const idx = mathTokens.length;
    mathTokens.push(renderTexSpan(tex, false));
    return `${pre}@@MATH_${idx}@@`;
  });
  let out = escapeHtml(work)
    .replace(/`([^`]+)`/g, '<code class="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-mono text-[0.9em] text-violet-700 dark:text-violet-300">$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\n/g, '<br>');
  // Clean extra <br> right around display math blocks
  out = out.replace(/(?:<br>\s*)+@@MATH_(\d+)@@/g, '@@MATH_$1@@')
           .replace(/@@MATH_(\d+)@@(?:\s*<br>)+/g, '@@MATH_$1@@');
  out = out.replace(/@@MATH_(\d+)@@/g, (_, idx) => mathTokens[Number(idx)] || '');
  return out;
}

export function normalizeGlossary(gloss) {
  if (!Array.isArray(gloss)) return [];
  return gloss.map((g) => Array.isArray(g) ? { term: String(g[0] || ''), def: String(g[1] || '') } : { term: String(g.term || ''), def: String(g.def || '') });
}

export function lsGet(key) {
  try { return localStorage.getItem(key); } catch (e) { return null; }
}
export function lsSet(key, val) {
  try { localStorage.setItem(key, val); } catch (e) {}
}

export function applyTheme(theme) {
  state.theme = theme === 'dark' ? 'dark' : 'light';
  if (state.theme === 'dark') document.documentElement.classList.add('dark');
  else document.documentElement.classList.remove('dark');
  lsSet('studyprep_theme', state.theme);
}

export function toggleTheme() {
  applyTheme(state.theme === 'dark' ? 'light' : 'dark');
}


export function formatTime(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function getInitials(name, email) {
  const src = (name || email || 'U').trim();
  const parts = src.split(/\s+/);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return src.slice(0, 2).toUpperCase();
}

export function formatSubjectCode(subj) {
  if (!subj) return 'Fan';
  const raw = String(subj.code || '').trim();
  const sem = Number(subj.semester || 1);
  if (!raw) return `${sem}-sem`;
  return raw.replace(/\b\d+\s*-\s*kurs\b/gi, `${sem}-sem`);
}

export function shuffleArray(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function formatAnnDate(ms) {
  if (!ms) return "";
  const d = new Date(ms);
  return d.toLocaleDateString('uz-UZ', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
}

export function maskEmail(email) {
  const raw = String(email || '').trim();
  const at = raw.indexOf('@');
  if (at <= 0) return raw;
  const local = raw.slice(0, at);
  const domain = raw.slice(at + 1);
  if (local.length <= 2) return `${local[0]}***@${domain}`;
  if (local.length <= 5) return `${local.slice(0, 2)}***@${domain}`;
  return `${local.slice(0, 2)}***${local.slice(-2)}@${domain}`;
}

export function coffeeCupIcon(sizeClass = 'w-6 h-6') {
  return `<svg class="${sizeClass} shrink-0 drop-shadow-sm" viewBox="0 0 32 32" fill="none" aria-hidden="true">
    <g class="sp-coffee-steam">
      <path d="M11.5 7.5C11.5 5.8 13 5.2 13 3.5" stroke="#F59E0B" stroke-width="1.6" stroke-linecap="round" opacity="0.85"/>
      <path d="M16 6.8C16 4.9 17.6 4.3 17.6 2.5" stroke="#FBBF24" stroke-width="1.7" stroke-linecap="round" opacity="0.9"/>
      <path d="M20.3 7.7C20.3 6.2 21.6 5.6 21.6 4.2" stroke="#F59E0B" stroke-width="1.5" stroke-linecap="round" opacity="0.75"/>
    </g>
    <ellipse cx="15.5" cy="27.2" rx="11.2" ry="2.6" fill="#B45309" opacity="0.28"/>
    <ellipse cx="15.5" cy="26.3" rx="10.4" ry="2.2" fill="#FEF3C7" stroke="#D97706" stroke-width="1"/>
    <path d="M23.2 13.5H25.2C27.2 13.5 28.5 14.9 28.5 16.8C28.5 18.8 27.1 20.3 25 20.3H22.8" stroke="#FDE68A" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M23.2 13.5H25.2C27.2 13.5 28.5 14.9 28.5 16.8C28.5 18.8 27.1 20.3 25 20.3H22.8" stroke="#B45309" stroke-width="1" stroke-linecap="round" opacity="0.5"/>
    <path d="M6.8 11.4H24.2L23 22.2C22.6 24.5 20.6 26.2 18.2 26.2H12.8C10.4 26.2 8.4 24.5 8 22.2L6.8 11.4Z" fill="#FFFBEB" stroke="#D97706" stroke-width="1.1"/>
    <path d="M8.4 13.5L9.4 22C9.7 23.8 11.1 25 12.9 25H15.5V13.5H8.4Z" fill="#FDE68A" opacity="0.45"/>
    <ellipse cx="15.5" cy="11.5" rx="8.7" ry="2.4" fill="#78350F" stroke="#B45309" stroke-width="1"/>
    <ellipse cx="15.5" cy="11.5" rx="7.1" ry="1.6" fill="#92400E"/>
    <ellipse cx="14.2" cy="11.2" rx="3.4" ry="0.7" fill="#F59E0B" opacity="0.65"/>
    <path d="M10.2 15.8C10.4 18.4 10.7 20.4 11.2 22.2" stroke="#FFFFFF" stroke-width="1.4" stroke-linecap="round" opacity="0.75"/>
  </svg>`;
}

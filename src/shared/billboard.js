// StudyPrep Live Platform Billboard Carousel — Shared (Desktop & Mobile)
// Dedicated Firestore collections: `billboard_config/main` + `billboard_slides/{id}`
// Crisp wide photorealistic backgrounds + interactive widgets (Continue Ring, Random Brain Game, Weekly Hall of Fame Podium, Coffee).

import { db, doc, getDoc, collection, getDocs, trackEvent } from './firebase.js';
import { state, sp2, app } from './state.js';
import { escapeHtml, getInitials, coffeeCupIcon, lsGet, lsSet } from './utils.js';

export const BILLBOARD_CFG_COL = 'billboard_config';
export const BILLBOARD_CFG_ID = 'main';
export const BILLBOARD_SLIDES_COL = 'billboard_slides';

const CFG_CACHE_KEY = 'studyprep_billboard_v3';
const DEFAULT_AUTO_MS = 6500;

export const DEFAULT_BILLBOARD_CONFIG = {
  autoAdvanceSec: 6.5,
  builtins: {
    continue: true,
    brain_random: true,
    hof_weekly: true,
    coffee: true
  },
  customSlides: []
};

const FEATURED_BRAIN_FALLBACK = [
  { id: 'zip', title: 'Ketma-ket Zanjir (6×6)', desc: '1 dan 7 gacha raqamlarni tartib bilan bog‘lab, barcha 36 katakdan o‘ting.', icon: '🔗' },
  { id: 'akari', title: 'Chiroqlar (Akari 7×7)', desc: 'Oq kataklarga lampa joylab butun 7×7 maydonni to‘qnashuvsiz yoriting.', icon: '🔦' },
  { id: 'calcudoku', title: 'Arifmetik (Calcudoku 5×5)', desc: 'Qafaslardagi amallar bo‘yicha 1–5 raqamlarini mantiqan joylashtiring.', icon: '🧮' },
  { id: 'nim', title: 'Nim (XOR Strategiya)', desc: 'To‘plardan tosh olib raqibni mag‘lub eting — strategik fikrlash sinovi.', icon: '🔥' },
  { id: 'flood-it', title: 'Rang To‘lqini (10×10)', desc: 'Eng kam yurishda butun 10×10 maydonni bitta rangga to‘ldiring.', icon: '🎨' },
  { id: 'shikaku', title: 'To‘rtburchaklar (7×7)', desc: 'Har bir raqamga mos maydonga ega to‘rtburchaklarga maydonni bo‘ling.', icon: '📐' }
];

const VALID_THEMES = ['violet', 'cyan', 'amber', 'coffee', 'emerald', 'rose'];

const controllers = new WeakMap();
const activeContainers = new Set();

let billboardConfig = loadCachedConfig();
let configFetchedOnce = false;
let pickedRandomGame = null;
let brainRegistryLoaded = false;

export function sanitizeImageSrc(src) {
  const s = String(src || '').trim();
  if (!s) return '';
  if (s.startsWith('/') || /^https?:\/\//i.test(s) || /^data:image\/(webp|jpeg|jpg|png);base64,/i.test(s)) {
    return s;
  }
  return '';
}

function normalizeConfig(cfgRaw, slidesRaw) {
  const cfg = cfgRaw && typeof cfgRaw === 'object' ? cfgRaw : {};
  const b = cfg.builtins && typeof cfg.builtins === 'object' ? cfg.builtins : {};
  const sec = Number(cfg.autoAdvanceSec);
  const customSlides = (Array.isArray(slidesRaw) ? slidesRaw : [])
    .filter((s) => s && typeof s === 'object' && (sanitizeImageSrc(s.imageSrc || s.imageUrl || '') || String(s.title || '').trim()))
    .map((s, i) => {
      const inferredMode = s.mode === 'image' || s.mode === 'interactive'
        ? s.mode
        : ((s.badge || s.subtitle || (s.ctaLabel && s.ctaType && s.ctaType !== 'none')) ? 'interactive' : 'image');
      const rawUrl = String(s.linkUrl || (s.ctaType === 'url' ? s.ctaTarget : '') || '').trim();
      const linkUrl = /^https?:\/\//i.test(rawUrl) ? rawUrl : '';
      return {
        id: String(s.id || `bb_${i}`),
        mode: inferredMode,
        enabled: s.enabled !== false,
        order: Number.isFinite(Number(s.order)) ? Number(s.order) : i,
        badge: String(s.badge || '').trim(),
        title: String(s.title || '').trim(),
        subtitle: String(s.subtitle || '').trim(),
        imageSrc: sanitizeImageSrc(s.imageSrc || s.imageUrl || ''),
        theme: VALID_THEMES.includes(s.theme) ? s.theme : 'violet',
        ctaLabel: String(s.ctaLabel || '').trim(),
        ctaType: String(s.ctaType || 'none').trim(),
        ctaTarget: String(s.ctaTarget || '').trim(),
        linkUrl
      };
    })
    .sort((a, b2) => a.order - b2.order);

  return {
    autoAdvanceSec: Number.isFinite(sec) && sec >= 3 && sec <= 20 ? sec : 6.5,
    builtins: {
      continue: b.continue !== false,
      brain_random: b.brain_random !== false,
      hof_weekly: b.hof_weekly !== false,
      coffee: b.coffee !== false
    },
    customSlides
  };
}

function loadCachedConfig() {
  try {
    const raw = lsGet(CFG_CACHE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return normalizeConfig(parsed, parsed.customSlides || []);
    }
  } catch (e) {}
  return normalizeConfig(DEFAULT_BILLBOARD_CONFIG, []);
}

export function getBillboardConfig() {
  return billboardConfig;
}

export async function reloadBillboardConfig(force = false) {
  if (configFetchedOnce && !force) return billboardConfig;
  configFetchedOnce = true;
  try {
    const [cfgSnap, slidesSnap] = await Promise.all([
      getDoc(doc(db, BILLBOARD_CFG_COL, BILLBOARD_CFG_ID)),
      getDocs(collection(db, BILLBOARD_SLIDES_COL))
    ]);
    const cfgData = cfgSnap.exists() ? cfgSnap.data() : DEFAULT_BILLBOARD_CONFIG;
    const slides = [];
    slidesSnap.forEach((d) => slides.push({ id: d.id, ...d.data() }));
    billboardConfig = normalizeConfig(cfgData, slides);
    try {
      // Cache lightweight metadata (skip huge base64 blobs if storage quota tight)
      lsSet(CFG_CACHE_KEY, JSON.stringify(billboardConfig));
    } catch (e) {}
    refreshAllBillboards();
  } catch (e) {
    // Keep default/cached config silently if rules not yet deployed or offline
  }
  return billboardConfig;
}

function pickRandomBrainGame(pool) {
  const list = Array.isArray(pool) && pool.length ? pool : FEATURED_BRAIN_FALLBACK;
  return list[Math.floor(Math.random() * list.length)];
}

async function ensureRandomBrainGame() {
  if (!pickedRandomGame) pickedRandomGame = pickRandomBrainGame(FEATURED_BRAIN_FALLBACK);
  if (brainRegistryLoaded) return;
  brainRegistryLoaded = true;
  try {
    const mod = await import(/* @vite-ignore */ new URL('/games/registry.js', window.location.origin).href);
    const reg = Array.isArray(mod?.GAME_REGISTRY) ? mod.GAME_REGISTRY : [];
    if (reg.length) {
      const freshPool = reg.length > 10 ? reg.slice(-10) : reg;
      pickedRandomGame = pickRandomBrainGame(freshPool);
      refreshAllBillboards();
    }
  } catch (e) {}
}

function prefersReducedMotion() {
  try {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch (e) {
    return false;
  }
}

function resolveContinueData() {
  const formatDesktopSub = (meta) => {
    if (!meta) return 'Birinchi mavzuni tanlang';
    const rawBadge = String(meta.badge || '').split('·')[0].trim();
    const title = String(meta.title || '').trim();
    if (rawBadge && !title.toLowerCase().startsWith(rawBadge.toLowerCase())) {
      return `${rawBadge} · ${title}`;
    }
    return title;
  };

  const formatMobileSub = (meta, answered, total) => {
    if (!meta) return 'Birinchi mavzuni tanlang';
    const rawBadge = String(meta.badge || '').split('·')[0].trim();
    const label = rawBadge || String(meta.title || '').trim();
    return total > 0 ? `${label} · ${answered} / ${total}` : label;
  };

  const candidates = [];
  for (const [topicId, prog] of Object.entries(state.progressByTopic || {})) {
    if (!prog || !prog.answers) continue;
    const answeredCount = Object.keys(prog.answers).length;
    if (answeredCount <= 0) continue;
    const meta = (state.topicMetas || []).find((t) => t.id === topicId);
    if (!meta) continue;
    const subj = (state.subjects || []).find((s) => s.id === meta.subjectId);
    const total = Number(meta.questionCount || answeredCount || 1);
    const inProgress = answeredCount < total && !prog.finished;
    const ts = typeof prog.updatedAt === 'number'
      ? prog.updatedAt
      : (Date.parse(prog.updatedAt || '') || Number(prog.deadlineAt || 0));
    candidates.push({ topicId, meta, subj, answeredCount, total, inProgress, ts });
  }

  if (!candidates.length) {
    const firstSubj = (state.subjects || [])[0];
    const firstTopic = firstSubj ? (state.topicMetas || []).find((t) => t.subjectId === firstSubj.id) : null;
    const totalQ = Number(firstTopic?.questionCount || 0);
    return {
      kicker: 'OXIRGI TEST',
      title: firstSubj ? firstSubj.title : 'Imtihon testlari',
      desktopSub: formatDesktopSub(firstTopic),
      mobileSub: formatMobileSub(firstTopic, 0, totalQ),
      countLabel: totalQ > 0 ? `0 / ${totalQ}` : '0 savol',
      pct: 0,
      ctaLabel: 'Boshlash',
      action: firstTopic ? 'continue-topic' : (firstSubj ? 'open-subject' : ''),
      target: firstTopic ? firstTopic.id : (firstSubj ? firstSubj.id : '')
    };
  }

  candidates.sort((a, b) => {
    if (a.inProgress !== b.inProgress) return a.inProgress ? -1 : 1;
    if (b.ts !== a.ts) return b.ts - a.ts;
    return b.answeredCount - a.answeredCount;
  });

  const top = candidates[0];
  const pct = Math.min(100, Math.round((top.answeredCount / Math.max(1, top.total)) * 100));
  return {
    kicker: top.inProgress ? 'OXIRGI TESTNI DAVOM ETTIRING' : 'YANA BIR BOR MASHQ QILING',
    title: top.subj ? top.subj.title : top.meta.title,
    desktopSub: formatDesktopSub(top.meta),
    mobileSub: formatMobileSub(top.meta, top.answeredCount, top.total),
    countLabel: `${top.answeredCount} / ${top.total}`,
    pct,
    ctaLabel: top.inProgress ? 'Davom ettirish' : 'Qayta ishlash',
    action: 'continue-topic',
    target: top.topicId
  };
}

// Shared custom banner renderer (used 1-to-1 by Home and Admin live preview)
// Supports two distinct modes: 'image' (pure full-bleed image + optional URL) & 'interactive' (overlay badge/title/subtitle/CTA)
export function renderCustomSlideInner(slide, { isMobile = false } = {}) {
  const mode = slide?.mode === 'interactive' ? 'interactive' : 'image';
  const imgSrc = sanitizeImageSrc(slide?.imageSrc || slide?.imageUrl || '');

  if (mode === 'image') {
    const linkUrl = /^https?:\/\//i.test(String(slide?.linkUrl || '').trim()) ? String(slide.linkUrl).trim() : '';
    if (!imgSrc) {
      return `
        <div class="w-full h-full flex flex-col items-center justify-center gap-1.5 bg-slate-900/80 text-slate-400 text-xs font-semibold p-4 text-center">
          <span class="material-symbols-outlined text-2xl opacity-70">image</span>
          <span>16:9 rasm / infografika yuklang</span>
        </div>`;
    }
    const altText = escapeHtml(slide?.title || 'StudyPrep banner');
    if (linkUrl) {
      return `
        <div data-bb-action="url" data-bb-target="${escapeHtml(linkUrl)}" role="link" tabindex="0" aria-label="${altText}" class="relative w-full h-full cursor-pointer group">
          <img src="${escapeHtml(imgSrc)}" alt="${altText}" class="sp-bb-bg transition-transform duration-500 group-hover:scale-[1.02]" loading="lazy" decoding="async" />
        </div>`;
    }
    return `<img src="${escapeHtml(imgSrc)}" alt="${altText}" class="sp-bb-bg" loading="lazy" decoding="async" />`;
  }

  const theme = VALID_THEMES.includes(slide?.theme) ? slide.theme : 'violet';
  const bgSrc = imgSrc || '/assets/billboard/billboard-continue.webp';
  const padClass = isMobile ? 'p-4 pb-8' : 'px-6 pt-5 pb-9';
  const hasCta = slide?.ctaLabel && slide?.ctaType && slide.ctaType !== 'none';
  const ctaIcon = slide?.ctaType === 'brain-game'
    ? 'stadia_controller'
    : (slide?.ctaType === 'url' ? 'open_in_new' : (slide?.ctaType === 'hof' ? 'emoji_events' : 'arrow_forward'));

  return `
    <img src="${escapeHtml(bgSrc)}" alt="" class="sp-bb-bg" loading="lazy" decoding="async" />
    <div class="sp-bb-photo-scrim"></div>
    <div class="relative z-10 h-full ${padClass} flex flex-col justify-between gap-3 max-w-[82%] sm:max-w-[74%]">
      <div class="space-y-1.5 min-w-0">
        ${slide?.badge ? `
          <span class="sp-bb-chip sp-bb-chip-${escapeHtml(theme)}">
            <span class="sp-bb-chip-dot"></span>
            ${escapeHtml(slide.badge)}
          </span>` : ''}
        <h2 class="${isMobile ? 'text-[17px] leading-[22px]' : 'text-xl sm:text-2xl leading-tight'} font-extrabold text-white tracking-tight drop-shadow-sm truncate">${escapeHtml(slide?.title || 'E‘lon sarlavhasi')}</h2>
        ${slide?.subtitle ? `<p class="${isMobile ? 'text-[12px] leading-[17px] line-clamp-2' : 'text-xs sm:text-sm leading-relaxed line-clamp-2'} text-white/90 drop-shadow-sm">${escapeHtml(slide.subtitle)}</p>` : ''}
      </div>
      ${hasCta ? `
        <div>
          <button type="button" data-bb-action="${escapeHtml(slide.ctaType)}" data-bb-target="${escapeHtml(slide.ctaTarget || '')}" class="sp-bb-btn sp-bb-btn-${escapeHtml(theme)} ${isMobile ? 'px-4 py-2 rounded-xl text-xs' : 'px-5 py-2.5 rounded-xl text-xs sm:text-sm'} font-extrabold inline-flex items-center gap-1.5 cursor-pointer">
            ${ctaIcon !== 'arrow_forward' ? `<span class="material-symbols-outlined text-[17px]" aria-hidden="true">${ctaIcon}</span>` : ''}
            <span>${escapeHtml(slide.ctaLabel)}</span>
            <span class="material-symbols-outlined text-[16px] opacity-80" aria-hidden="true">arrow_forward</span>
          </button>
        </div>` : ''}
    </div>`;
}

function renderContinueSlideHtml(slide, idx, isMobile) {
  const activeClass = idx === 0 ? ' is-active' : '';
  const padClass = isMobile ? 'p-4 pb-8' : 'px-6 pt-5 pb-9';
  const c = slide.cont;
  const r = 42;
  const circ = 2 * Math.PI * r;
  const dashOffset = circ * (1 - Math.max(0, Math.min(100, c.pct)) / 100);
  const ringSize = isMobile ? 'w-[76px] h-[76px]' : 'w-[104px] h-[104px]';
  const titleTag = isMobile
    ? `<h1 class="text-[17px] leading-[22px] font-extrabold tracking-tight text-white drop-shadow-sm truncate">${escapeHtml(c.title)}</h1>`
    : `<h2 class="text-xl sm:text-2xl font-extrabold leading-tight tracking-tight text-white drop-shadow-sm truncate">${escapeHtml(c.title)}</h2>`;

  return `
    <div class="sp-bb-slide${activeClass}" data-bb-slide="${idx}" aria-hidden="${idx === 0 ? 'false' : 'true'}">
      <img src="/assets/billboard/billboard-continue.webp" alt="" class="sp-bb-bg" loading="eager" decoding="async" />
      <div class="sp-bb-photo-scrim"></div>
      <div class="relative z-10 h-full ${padClass} flex items-center justify-between gap-4">
        <div class="min-w-0 flex-1 flex flex-col justify-between h-full gap-3">
          <div class="space-y-1 min-w-0">
            <span class="sp-bb-chip sp-bb-chip-violet">
              <span class="sp-bb-chip-dot"></span>
              ${escapeHtml(c.kicker)}
            </span>
            ${titleTag}
            <p class="text-xs sm:text-sm text-white/90 drop-shadow-sm truncate">${escapeHtml(isMobile ? c.mobileSub : c.desktopSub)}</p>
          </div>
          ${c.action ? `
            <div>
              <button type="button" data-bb-action="${escapeHtml(c.action)}" data-bb-target="${escapeHtml(c.target)}" class="sp-bb-btn sp-bb-btn-violet ${isMobile ? 'px-4 py-2 rounded-xl text-xs' : 'px-5 py-2.5 rounded-xl text-xs sm:text-sm'} font-extrabold inline-flex items-center gap-1.5 cursor-pointer">
                <span>${escapeHtml(c.ctaLabel)}</span>
                <span class="material-symbols-outlined text-[17px]" aria-hidden="true">arrow_forward</span>
              </button>
            </div>` : ''}
        </div>

        <div class="relative ${ringSize} shrink-0 flex items-center justify-center rounded-full bg-slate-950/50 backdrop-blur-md border border-white/15 shadow-lg">
          <svg viewBox="0 0 100 100" class="w-full h-full -rotate-90">
            <defs>
              <linearGradient id="bbRingGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stop-color="#A78BFA"/>
                <stop offset="100%" stop-color="#38BDF8"/>
              </linearGradient>
            </defs>
            <circle cx="50" cy="50" r="${r}" fill="none" stroke="rgba(255,255,255,0.16)" stroke-width="7"/>
            <circle cx="50" cy="50" r="${r}" fill="none" stroke="url(#bbRingGrad)" stroke-width="7" stroke-linecap="round"
              stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${dashOffset.toFixed(1)}"/>
          </svg>
          <div class="absolute inset-0 flex flex-col items-center justify-center text-center leading-none">
            <span class="font-mono-num ${isMobile ? 'text-[16px]' : 'text-[21px]'} font-extrabold text-white tabular-nums">${c.pct}%</span>
            <span class="font-mono-num text-[9px] sm:text-[10px] font-bold text-violet-200 mt-0.5 tabular-nums">${escapeHtml(c.countLabel)}</span>
          </div>
        </div>
      </div>
    </div>`;
}

function renderBrainSlideHtml(slide, idx, isMobile) {
  const activeClass = idx === 0 ? ' is-active' : '';
  const padClass = isMobile ? 'p-4 pb-8' : 'px-6 pt-5 pb-9';
  const g = slide.game;

  return `
    <div class="sp-bb-slide${activeClass}" data-bb-slide="${idx}" aria-hidden="${idx === 0 ? 'false' : 'true'}">
      <img src="/assets/billboard/billboard-brain.webp" alt="" class="sp-bb-bg" loading="eager" decoding="async" />
      <div class="sp-bb-photo-scrim"></div>
      <div class="relative z-10 h-full ${padClass} flex items-center justify-between gap-4">
        <div class="min-w-0 flex-1 flex flex-col justify-between h-full gap-3">
          <div class="space-y-1 min-w-0">
            <span class="sp-bb-chip sp-bb-chip-cyan">
              <span class="sp-bb-chip-dot"></span>
              YANGI O‘YIN · BRAIN GAMES
            </span>
            <h2 class="${isMobile ? 'text-[17px] leading-[22px]' : 'text-xl sm:text-2xl leading-tight'} font-extrabold text-white tracking-tight drop-shadow-sm truncate">${escapeHtml(g.title)}</h2>
            <p class="${isMobile ? 'text-[12px] leading-[17px] line-clamp-2' : 'text-xs sm:text-sm leading-relaxed line-clamp-2 max-w-[95%]'} text-white/90 drop-shadow-sm">${escapeHtml(g.desc || 'Mantiqiy fikrlash va tezkor qaror qabul qilishni sinovdan o‘tkazing.')}</p>
          </div>
          <div>
            <button type="button" data-bb-action="brain-game" data-bb-target="${escapeHtml(g.id)}" class="sp-bb-btn sp-bb-btn-cyan ${isMobile ? 'px-4 py-2 rounded-xl text-xs' : 'px-5 py-2.5 rounded-xl text-xs sm:text-sm'} font-extrabold inline-flex items-center gap-1.5 cursor-pointer">
              <span class="material-symbols-outlined text-[17px]" aria-hidden="true">stadia_controller</span>
              <span>Hozir sinab ko‘rish</span>
              <span class="material-symbols-outlined text-[16px] opacity-80" aria-hidden="true">arrow_forward</span>
            </button>
          </div>
        </div>

        <div class="${isMobile ? 'w-[72px] h-[72px] rounded-2xl' : 'w-[96px] h-[96px] rounded-3xl'} shrink-0 bg-slate-950/55 backdrop-blur-md border border-cyan-300/35 shadow-lg flex flex-col items-center justify-center gap-1">
          <span class="${isMobile ? 'text-3xl' : 'text-4xl'} leading-none drop-shadow sp-bb-float">${escapeHtml(g.icon || '🎮')}</span>
          <span class="text-[9px] font-extrabold uppercase tracking-wider text-cyan-200">LIVE</span>
        </div>
      </div>
    </div>`;
}

function extractFirstName(raw) {
  const parts = String(raw || '').trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return 'Talaba';
  if (parts.length === 1) return parts[0];
  if (/(?:ov|ova|ev|eva|yev|yeva|ovich|ovna)$/i.test(parts[0])) {
    return parts[1];
  }
  return parts[0];
}

function formatCupPoints(val) {
  const n = Number(val || 0);
  if (!Number.isFinite(n)) return '0';
  return Number.isInteger(n) ? String(n) : n.toFixed(1);
}

function resolveFacultyName(code) {
  const raw = String(code || '').trim().toUpperCase();
  if (!raw) return '';
  const base = raw.replace(/\d+.*$/, '');
  const list = Array.isArray(sp2.config?.faculties) ? sp2.config.faculties : [];
  const hit = list.find((f) => String(f.code || '').toUpperCase() === raw || String(f.code || '').toUpperCase() === base);
  return hit?.name || raw;
}

function resolveHofTopGroup(cup, top3) {
  if (Array.isArray(cup?.groupsTop3) && cup.groupsTop3.length) {
    const g = cup.groupsTop3[0];
    return { code: g.group_code, points: Number(g.points || 0), activeUsers: Number(g.active_users || 0), isAvg: true };
  }
  const weeklyGroups = [...(sp2.rankings?.weekly?.groups || [])]
    .filter((g) => Number(g.avg_score || g.total_score || 0) > 0)
    .sort((a, b) => Number(b.avg_score || 0) - Number(a.avg_score || 0) || Number(b.total_score || 0) - Number(a.total_score || 0));
  if (weeklyGroups.length) {
    const g = weeklyGroups[0];
    return { code: g.code, points: Number(g.avg_score || g.total_score || 0), activeUsers: Number(g.active_users || 0), isAvg: Boolean(g.avg_score) };
  }
  const allGroups = [...(sp2.rankings?.all_time?.groups || [])]
    .filter((g) => Number(g.total_score || 0) > 0)
    .sort((a, b) => Number(b.total_score || 0) - Number(a.total_score || 0));
  if (allGroups.length) {
    const g = allGroups[0];
    return { code: g.code, points: Number(g.total_score || 0), activeUsers: Number(g.active_users || 0), isAvg: false };
  }
  const byGroup = new Map();
  for (const u of top3) {
    const code = String(u.group_code || '').trim();
    if (!code) continue;
    const prev = byGroup.get(code) || { code, points: 0, activeUsers: 0, isAvg: false };
    prev.points += Number(u.points || 0);
    prev.activeUsers += 1;
    byGroup.set(code, prev);
  }
  const derived = Array.from(byGroup.values()).sort((a, b) => b.points - a.points);
  return derived[0] || null;
}

function resolveHofTopFaculty(cup, top3) {
  if (Array.isArray(cup?.facultiesTop3) && cup.facultiesTop3.length) {
    const f = cup.facultiesTop3[0];
    return { name: f.display_name || resolveFacultyName(f.faculty_code), points: Number(f.points || 0), activeUsers: Number(f.active_users || 0), isAvg: true };
  }
  const weeklyFacs = [...(sp2.rankings?.weekly?.faculties || [])]
    .filter((f) => Number(f.avg_score || f.total_score || 0) > 0)
    .sort((a, b) => Number(b.avg_score || 0) - Number(a.avg_score || 0) || Number(b.total_score || 0) - Number(a.total_score || 0));
  if (weeklyFacs.length) {
    const f = weeklyFacs[0];
    return { name: f.name || resolveFacultyName(f.code), points: Number(f.avg_score || f.total_score || 0), activeUsers: Number(f.active_users || 0), isAvg: Boolean(f.avg_score) };
  }
  const allFacs = [...(sp2.rankings?.all_time?.faculties || [])]
    .filter((f) => Number(f.total_score || 0) > 0)
    .sort((a, b) => Number(b.total_score || 0) - Number(a.total_score || 0));
  if (allFacs.length) {
    const f = allFacs[0];
    return { name: f.name || resolveFacultyName(f.code), points: Number(f.total_score || 0), activeUsers: Number(f.active_users || 0), isAvg: false };
  }
  const byFac = new Map();
  for (const u of top3) {
    const rawCode = String(u.faculty_code || u.group_code || '').trim().replace(/\d+.*$/, '').toUpperCase();
    if (!rawCode) continue;
    const prev = byFac.get(rawCode) || { name: resolveFacultyName(rawCode), points: 0, activeUsers: 0, isAvg: false };
    prev.points += Number(u.points || 0);
    prev.activeUsers += 1;
    byFac.set(rawCode, prev);
  }
  const derived = Array.from(byFac.values()).sort((a, b) => b.points - a.points);
  return derived[0] || null;
}

function renderHofSlideHtml(slide, idx, isMobile) {
  const activeClass = idx === 0 ? ' is-active' : '';
  const cup = slide.cup;
  const top3 = Array.isArray(cup?.universityTop3) ? cup.universityTop3.slice(0, 3) : [];
  const topGroup = resolveHofTopGroup(cup, top3);
  const topFaculty = resolveHofTopFaculty(cup, top3);
  const weekBadgeText = cup?.weekId ? String(cup.weekId) : 'O‘TGAN HAFTA';

  const stages = [];
  if (top3.length) {
    const first = top3[0];
    const rest = top3.slice(1);
    const firstPts = Number(first.points || 0);
    stages.push({
      id: 'top3',
      glow: 'bg-[#F59E0B]/25',
      html: `
        <div class="h-full flex ${isMobile ? 'flex-col justify-center gap-2.5' : 'items-center justify-between gap-3'}">
          <div class="sp-hof-anim-hero flex-1 min-w-0 flex flex-col ${isMobile ? 'gap-1' : 'gap-1.5'}">
            <span class="inline-flex w-fit items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#F59E0B]/20 border border-[#F59E0B]/45 text-[#FCD34D] text-[10px] sm:text-[11px] font-bold uppercase tracking-wider">
              <span class="material-symbols-outlined text-[13px]" aria-hidden="true">emoji_events</span>
              <span>Top-3 Talabalar</span>
            </span>
            <div class="flex items-center gap-2 min-w-0">
              <span class="${isMobile ? 'px-2 py-0.5 text-xs' : 'px-2 py-1 text-[13px]'} rounded-lg bg-[#F59E0B] text-[#131B2E] font-mono-num font-black leading-none shadow-lg shrink-0">#1</span>
              <h2 class="${isMobile ? 'text-[24px]' : 'text-[30px] sm:text-[34px]'} font-black text-white leading-none tracking-tight truncate drop-shadow">${escapeHtml(extractFirstName(first.display_name))}</h2>
            </div>
            <div class="flex items-baseline gap-2.5">
              ${first.group_code ? `<span class="font-mono-num ${isMobile ? 'text-[11px]' : 'text-[12px]'} font-bold text-[#CCC3D8]">${escapeHtml(first.group_code)}</span>` : ''}
              <span class="font-mono-num ${isMobile ? 'text-[16px]' : 'text-[20px]'} font-extrabold text-[#FCD34D] tabular-nums leading-none">
                <span data-count="${firstPts}">${formatCupPoints(firstPts)}</span> ball
              </span>
            </div>
          </div>
          ${rest.length ? `
            <div class="${isMobile ? 'grid grid-cols-2 gap-2' : 'w-[228px] sm:w-[244px] shrink-0 flex flex-col gap-2'}">
              ${rest.map((u, rIdx) => {
                const isSecond = rIdx === 0;
                const animClass = isSecond ? 'sp-hof-anim-sub-1' : 'sp-hof-anim-sub-2';
                const pts = formatCupPoints(u.points);
                return `
                  <div class="${animClass} sp-hof-glass-pill rounded-xl ${isMobile ? 'px-3 py-2' : 'px-3.5 py-2.5'} flex items-center justify-between gap-2 min-w-0">
                    <div class="flex items-baseline gap-1.5 min-w-0">
                      <span class="font-mono-num ${isMobile ? 'text-[13px]' : (isSecond ? 'text-[14px]' : 'text-[13px]')} font-extrabold ${isSecond ? 'text-[#FCD34D]' : 'text-[#CCC3D8]'} shrink-0">#${rIdx + 2}</span>
                      <span class="${isMobile ? (isSecond ? 'text-[16px]' : 'text-[15px]') : (isSecond ? 'text-[18px]' : 'text-[16px]')} ${isSecond ? 'font-extrabold text-white' : 'font-bold text-[#DAE2FD]'} leading-none truncate">${escapeHtml(extractFirstName(u.display_name))}</span>
                      ${!isMobile && u.group_code ? `<span class="font-mono-num text-[10px] font-semibold text-[#CCC3D8] shrink-0">${escapeHtml(u.group_code)}</span>` : ''}
                    </div>
                    <span class="font-mono-num ${isMobile ? 'text-[13px]' : (isSecond ? 'text-[15px]' : 'text-[14px]')} font-bold ${isSecond ? 'text-[#FCD34D]' : 'text-[#CCC3D8]'} tabular-nums shrink-0">${pts} b</span>
                  </div>`;
              }).join('')}
            </div>` : ''}
        </div>`
    });
  }
  if (topGroup) {
    const grpPts = Number(topGroup.points || 0);
    stages.push({
      id: 'group',
      glow: 'bg-[#7C3AED]/35',
      html: `
        <div class="h-full flex items-center justify-between gap-4">
          <div class="sp-hof-anim-hero flex-1 min-w-0 flex flex-col ${isMobile ? 'gap-1' : 'gap-1.5'}">
            <span class="inline-flex w-fit items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#7C3AED]/30 border border-[#D2BBFF]/45 text-[#D2BBFF] text-[10px] sm:text-[11px] font-bold uppercase tracking-wider">
              <span class="material-symbols-outlined text-[13px]" aria-hidden="true">groups</span>
              <span>Hafta Guruhi</span>
            </span>
            <h2 class="${isMobile ? 'text-[32px]' : 'text-[40px] sm:text-[46px]'} font-black text-white leading-none tracking-tight truncate drop-shadow">${escapeHtml(topGroup.code || 'Guruh')}</h2>
            <div class="flex items-baseline gap-3 flex-wrap">
              <span class="font-mono-num ${isMobile ? 'text-[18px]' : 'text-[22px]'} font-extrabold text-[#FCD34D] tabular-nums leading-none">
                <span data-count="${grpPts}">${formatCupPoints(grpPts)}</span> ball
              </span>
              ${topGroup.activeUsers ? `<span class="${isMobile ? 'text-xs' : 'text-sm'} font-semibold text-[#DAE2FD]">${topGroup.activeUsers} faol talaba</span>` : ''}
            </div>
          </div>
          <div class="sp-hof-anim-sub-1 sp-hof-float sp-hof-glass-pill ${isMobile ? 'w-[70px] h-[70px] rounded-2xl' : 'w-[92px] h-[92px] rounded-3xl'} flex items-center justify-center border-[#D2BBFF]/30 shrink-0">
            <span class="material-symbols-outlined ${isMobile ? 'text-[36px]' : 'text-[48px]'} text-[#D2BBFF]" aria-hidden="true">groups</span>
          </div>
        </div>`
    });
  }
  if (topFaculty) {
    const facPts = Number(topFaculty.points || 0);
    stages.push({
      id: 'faculty',
      glow: 'bg-[#10B981]/25',
      html: `
        <div class="h-full flex items-center justify-between gap-4">
          <div class="sp-hof-anim-hero flex-1 min-w-0 flex flex-col ${isMobile ? 'gap-1' : 'gap-1.5'}">
            <span class="inline-flex w-fit items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#10B981]/20 border border-[#34D399]/45 text-[#6EE7B7] text-[10px] sm:text-[11px] font-bold uppercase tracking-wider">
              <span class="material-symbols-outlined text-[13px]" aria-hidden="true">school</span>
              <span>Hafta Yo‘nalishi</span>
            </span>
            <h2 class="${isMobile ? 'text-[22px]' : 'text-[26px] sm:text-[30px]'} font-black text-white leading-[1.12] tracking-tight line-clamp-2 drop-shadow">${escapeHtml(topFaculty.name || 'Yo‘nalish')}</h2>
            <div class="flex items-baseline gap-3 flex-wrap">
              <span class="font-mono-num ${isMobile ? 'text-[18px]' : 'text-[22px]'} font-extrabold text-[#FCD34D] tabular-nums leading-none">
                <span data-count="${facPts}">${formatCupPoints(facPts)}</span> ball
              </span>
              ${topFaculty.activeUsers ? `<span class="${isMobile ? 'text-xs' : 'text-sm'} font-semibold text-[#DAE2FD]">${topFaculty.activeUsers} faol talaba</span>` : ''}
            </div>
          </div>
          <div class="sp-hof-anim-sub-1 sp-hof-float sp-hof-glass-pill ${isMobile ? 'w-[70px] h-[70px] rounded-2xl' : 'w-[92px] h-[92px] rounded-3xl'} flex items-center justify-center border-[#34D399]/30 shrink-0">
            <span class="material-symbols-outlined ${isMobile ? 'text-[36px]' : 'text-[48px]'} text-[#6EE7B7]" aria-hidden="true">school</span>
          </div>
        </div>`
    });
  }

  if (stages.length) {
    const initialGlow = stages[0].glow || 'bg-[#F59E0B]/25';
    return `
      <div class="sp-bb-slide${activeClass} select-none bg-[#0B1326]" data-bb-slide="${idx}" data-hof-slide="true" data-hof-stages="${stages.length}" aria-hidden="${idx === 0 ? 'false' : 'true'}">
        <img src="/assets/billboard/billboard-hof.webp" alt="" class="sp-bb-bg" loading="lazy" decoding="async" />
        <div class="sp-bb-photo-scrim"></div>
        <div data-hof-glow class="absolute -right-14 -top-14 w-72 h-72 rounded-full blur-3xl transition-colors duration-700 pointer-events-none z-[2] ${initialGlow}"></div>
        <div class="relative z-10 h-full ${isMobile ? 'px-4 pt-3 pb-7' : 'px-6 pt-4 pb-8'} flex flex-col justify-between gap-2">
          <div class="relative z-20 flex items-center justify-between gap-2">
            <span class="sp-hof-shimmer inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#F59E0B]/20 border border-[#F59E0B]/45 text-[#FCD34D] text-[10px] sm:text-[11px] font-bold tracking-wide pointer-events-none">
              <span class="material-symbols-outlined text-[13px]" aria-hidden="true">workspace_premium</span>
              <span>${escapeHtml(weekBadgeText)}</span>
            </span>
            <button type="button" data-bb-action="view" data-bb-target="leaderboard" class="inline-flex items-center gap-1 ${isMobile ? 'px-2.5 py-1 text-[10px]' : 'px-3.5 py-1 text-xs'} rounded-full bg-[#F59E0B]/25 hover:bg-[#F59E0B]/35 border border-[#F59E0B]/50 text-[#FDE68A] font-bold transition-colors shrink-0 cursor-pointer">
              <span class="material-symbols-outlined text-[14px]" aria-hidden="true">leaderboard</span>
              <span>Reyting</span>
              <span class="material-symbols-outlined text-[14px]" aria-hidden="true">arrow_forward</span>
            </button>
          </div>
          <div class="relative flex-1 min-h-0 pointer-events-none">
            ${stages.map((st, sIdx) => `
              <article data-hof-panel="${sIdx}" data-hof-glow-class="${st.glow}" class="sp-hof-panel${sIdx === 0 ? ' is-active' : ''}">${st.html}</article>
            `).join('')}
          </div>
        </div>
      </div>`;
  }

  return `
    <div class="sp-bb-slide${activeClass}" data-bb-slide="${idx}" aria-hidden="${idx === 0 ? 'false' : 'true'}">
      <img src="/assets/billboard/billboard-hof.webp" alt="" class="sp-bb-bg" loading="lazy" decoding="async" />
      <div class="sp-bb-photo-scrim"></div>
      <div class="relative z-10 h-full ${isMobile ? 'p-4 pb-8' : 'px-6 pt-5 pb-9'} flex flex-col justify-between gap-3 max-w-[82%] sm:max-w-[72%]">
        <div class="space-y-1 min-w-0">
          <span class="sp-bb-chip sp-bb-chip-amber">
            <span class="sp-bb-chip-dot"></span>
            HAFTALIK REYTING · KUBOK
          </span>
          <h2 class="${isMobile ? 'text-[17px] leading-[22px]' : 'text-xl sm:text-2xl leading-tight'} font-extrabold text-white drop-shadow-sm truncate">Har yakshanba — yangi chempionlar</h2>
          <p class="${isMobile ? 'text-[12px] leading-[17px] line-clamp-2' : 'text-xs sm:text-sm leading-relaxed line-clamp-2'} text-white/90 drop-shadow-sm">Universitet Top-3, Hafta Guruhi va Hafta Yo‘nalishi avtomatik shu yerda e‘lon qilinadi.</p>
        </div>
        <div>
          <button type="button" data-bb-action="view" data-bb-target="leaderboard" class="sp-bb-btn sp-bb-btn-amber ${isMobile ? 'px-4 py-2 rounded-xl text-xs' : 'px-5 py-2.5 rounded-xl text-xs sm:text-sm'} font-extrabold inline-flex items-center gap-1.5 cursor-pointer">
            <span class="material-symbols-outlined text-[17px]" aria-hidden="true">leaderboard</span>
            <span>Reyting</span>
            <span class="material-symbols-outlined text-[16px] opacity-80" aria-hidden="true">arrow_forward</span>
          </button>
        </div>
      </div>
    </div>`;
}

function renderCoffeeSlideHtml(slide, idx, isMobile) {
  const activeClass = idx === 0 ? ' is-active' : '';
  const padClass = isMobile ? 'p-4 pb-8' : 'px-6 pt-5 pb-9';

  return `
    <div class="sp-bb-slide${activeClass}" data-bb-slide="${idx}" aria-hidden="${idx === 0 ? 'false' : 'true'}">
      <img src="/assets/billboard/billboard-coffee.webp" alt="" class="sp-bb-bg" loading="lazy" decoding="async" />
      <div class="sp-bb-photo-scrim"></div>
      <div class="relative z-10 h-full ${padClass} flex items-center justify-between gap-4">
        <div class="min-w-0 flex-1 flex flex-col justify-between h-full gap-3">
          <div class="space-y-1 min-w-0">
            <span class="sp-bb-chip sp-bb-chip-coffee">
              <span class="sp-bb-chip-dot"></span>
              LOYIHANI QO‘LLAB-QUVVATLANG
            </span>
            <h2 class="${isMobile ? 'text-[17px] leading-[22px]' : 'text-xl sm:text-2xl leading-tight'} font-extrabold text-white tracking-tight drop-shadow-sm truncate">Kod + kofe = yangi testlar!</h2>
            <p class="${isMobile ? 'text-[12px] leading-[17px] line-clamp-2' : 'text-xs sm:text-sm leading-relaxed line-clamp-2 max-w-[95%]'} text-white/90 drop-shadow-sm">StudyPrep barcha talabalar uchun bepul. Loyihani saqlab qolishga o‘z hissangizni qo‘shing ❤️</p>
          </div>
          <div>
            <button type="button" data-bb-action="coffee" data-bb-target="billboard" class="sp-bb-btn sp-bb-btn-coffee ${isMobile ? 'px-4 py-2 rounded-xl text-xs' : 'px-5 py-2.5 rounded-xl text-xs sm:text-sm'} font-extrabold inline-flex items-center gap-2 cursor-pointer">
              ${coffeeCupIcon('w-5 h-5')}
              <span>Share a cup of COFFEE!</span>
              <span class="material-symbols-outlined text-[16px] opacity-80" aria-hidden="true">arrow_forward</span>
            </button>
          </div>
        </div>

        <div class="relative ${isMobile ? 'w-[74px] h-[74px]' : 'w-[96px] h-[96px]'} shrink-0 flex items-center justify-center">
          <div class="w-full h-full rounded-full bg-slate-950/55 border border-amber-300/45 backdrop-blur-md flex items-center justify-center shadow-lg">
            <div class="sp-bb-float">${coffeeCupIcon(isMobile ? 'w-10 h-10' : 'w-12 h-12')}</div>
          </div>
          <span class="absolute -bottom-1 right-0 px-2 py-0.5 rounded-full bg-amber-500 text-slate-950 font-mono-num text-[9px] font-black shadow">+1 ⚡</span>
        </div>
      </div>
    </div>`;
}

function buildSlides() {
  const cfg = billboardConfig || DEFAULT_BILLBOARD_CONFIG;
  const b = cfg.builtins || DEFAULT_BILLBOARD_CONFIG.builtins;
  const slides = [];

  if (b.continue !== false) {
    slides.push({ id: 'continue', kind: 'continue', cont: resolveContinueData() });
  }
  if (b.brain_random !== false) {
    slides.push({ id: 'brain-random', kind: 'brain', game: pickedRandomGame || FEATURED_BRAIN_FALLBACK[0] });
  }
  if (b.hof_weekly !== false) {
    slides.push({ id: 'hof-weekly', kind: 'hof', cup: sp2.rankings?.lastWeekCup || null });
  }
  if (b.coffee !== false) {
    slides.push({ id: 'coffee-promo', kind: 'coffee' });
  }
  for (const cs of (cfg.customSlides || [])) {
    if (!cs.enabled) continue;
    slides.push({ id: cs.id, kind: 'custom', data: cs });
  }
  if (!slides.length) {
    slides.push({ id: 'continue', kind: 'continue', cont: resolveContinueData() });
  }
  return slides;
}

function renderSlideHtml(slide, idx, isMobile) {
  if (slide.kind === 'continue') return renderContinueSlideHtml(slide, idx, isMobile);
  if (slide.kind === 'brain') return renderBrainSlideHtml(slide, idx, isMobile);
  if (slide.kind === 'hof') return renderHofSlideHtml(slide, idx, isMobile);
  if (slide.kind === 'coffee') return renderCoffeeSlideHtml(slide, idx, isMobile);
  const activeClass = idx === 0 ? ' is-active' : '';
  return `
    <div class="sp-bb-slide${activeClass}" data-bb-slide="${idx}" aria-hidden="${idx === 0 ? 'false' : 'true'}">
      ${renderCustomSlideInner(slide.data, { isMobile })}
    </div>`;
}

export function destroyBillboard(container) {
  if (!container) return;
  activeContainers.delete(container);
  const ctrl = controllers.get(container);
  if (!ctrl) return;
  if (ctrl.timer) clearTimeout(ctrl.timer);
  if (ctrl.subTimer) clearTimeout(ctrl.subTimer);
  if (ctrl.onVisibility) document.removeEventListener('visibilitychange', ctrl.onVisibility);
  if (ctrl.abort) ctrl.abort.abort();
  controllers.delete(container);
}

export function refreshAllBillboards() {
  for (const container of Array.from(activeContainers)) {
    if (!document.body.contains(container)) {
      destroyBillboard(container);
      continue;
    }
    const ctrl = controllers.get(container);
    renderBillboard(container, { variant: ctrl?.variant || 'desktop' });
  }
}

export function renderBillboard(container, { variant = 'desktop' } = {}) {
  if (!container) return;
  const prevCtrl = controllers.get(container);
  const preserveIndex = prevCtrl ? prevCtrl.index : 0;
  destroyBillboard(container);

  reloadBillboardConfig(false);
  ensureRandomBrainGame();

  const isMobile = variant === 'mobile';
  const slides = buildSlides();
  const total = slides.length;
  const startIndex = preserveIndex >= 0 && preserveIndex < total ? preserveIndex : 0;
  const reduced = prefersReducedMotion();
  const autoMs = Math.round((billboardConfig?.autoAdvanceSec || 6.5) * 1000) || DEFAULT_AUTO_MS;

  const dotsHtml = total > 1
    ? `<div class="sp-bb-dots" role="tablist" aria-label="Slaydlar">
        ${slides.map((_, i) => `
          <button type="button" class="sp-bb-dot${i === startIndex ? ' is-active' : ''}" data-bb-dot="${i}" aria-label="Slayd ${i + 1}" aria-current="${i === startIndex ? 'true' : 'false'}"></button>
        `).join('')}
      </div>`
    : '';

  container.innerHTML = `
    <div class="sp-billboard ${isMobile ? 'sp-billboard-mobile' : 'sp-billboard-desktop'}" role="region" aria-roledescription="carousel" aria-label="StudyPrep platforma e‘lonlari">
      <div class="sp-bb-stage">
        ${slides.map((s, i) => renderSlideHtml(s, i, isMobile)).join('')}
      </div>
      ${dotsHtml}
    </div>
  `;

  const root = container.querySelector('.sp-billboard');
  if (!root) return;

  const slideEls = Array.from(root.querySelectorAll('[data-bb-slide]'));
  const dotEls = Array.from(root.querySelectorAll('[data-bb-dot]'));
  const abort = new AbortController();
  const sig = { signal: abort.signal };

  const ctrl = {
    variant,
    index: startIndex,
    hofStage: 0,
    paused: false,
    timer: null,
    subTimer: null,
    abort,
    onVisibility: null
  };

  function animateHofNumbers(panelEl) {
    if (!panelEl) return;
    panelEl.querySelectorAll('[data-count]').forEach((el) => {
      const target = Number(el.dataset.count) || 0;
      if (reduced || target <= 0) {
        el.textContent = formatCupPoints(target);
        return;
      }
      const duration = 780;
      const start = performance.now();
      const isInt = Number.isInteger(target);
      const tick = (now) => {
        if (abort.signal.aborted) return;
        const p = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        const val = target * eased;
        el.textContent = isInt ? String(Math.round(val)) : val.toFixed(1);
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }

  function applyHofStage(slideEl, stageIdx) {
    if (!slideEl) return;
    const panels = Array.from(slideEl.querySelectorAll('[data-hof-panel]'));
    if (!panels.length) return;
    const safeIdx = ((stageIdx % panels.length) + panels.length) % panels.length;
    ctrl.hofStage = safeIdx;
    const glowEl = slideEl.querySelector('[data-hof-glow]');

    panels.forEach((p, i) => {
      const on = i === safeIdx;
      p.classList.toggle('is-active', on);
      if (on) {
        animateHofNumbers(p);
        if (glowEl) {
          glowEl.className = `absolute -right-14 -top-14 w-72 h-72 rounded-full blur-3xl transition-colors duration-700 pointer-events-none z-[2] ${p.dataset.hofGlowClass || 'bg-[#F59E0B]/25'}`;
        }
      }
    });
  }

  function clearTimers() {
    if (ctrl.timer) { clearTimeout(ctrl.timer); ctrl.timer = null; }
    if (ctrl.subTimer) { clearTimeout(ctrl.subTimer); ctrl.subTimer = null; }
  }

  function applySlide(nextIdx) {
    const idx = ((nextIdx % total) + total) % total;
    ctrl.index = idx;
    ctrl.hofStage = 0;
    slideEls.forEach((el, i) => {
      const active = i === idx;
      el.classList.toggle('is-active', active);
      el.setAttribute('aria-hidden', active ? 'false' : 'true');
      if (active && el.dataset.hofSlide === 'true') applyHofStage(el, 0);
    });
    dotEls.forEach((el, i) => {
      const active = i === idx;
      el.classList.toggle('is-active', active);
      el.setAttribute('aria-current', active ? 'true' : 'false');
    });
    scheduleNext();
  }

  function scheduleNext() {
    clearTimers();
    if (reduced || document.hidden) return;
    const activeEl = slideEls[ctrl.index];
    const hofStages = activeEl?.dataset.hofSlide === 'true' ? Number(activeEl.dataset.hofStages || 0) : 0;
    if (hofStages > 1) {
      const stepMs = 3600;
      const advanceHof = () => {
        if (document.hidden) return;
        if (ctrl.hofStage + 1 < hofStages) {
          applyHofStage(activeEl, ctrl.hofStage + 1);
          ctrl.subTimer = setTimeout(advanceHof, stepMs);
        } else if (total > 1 && !ctrl.paused) {
          applySlide(ctrl.index + 1);
        } else {
          applyHofStage(activeEl, 0);
          ctrl.subTimer = setTimeout(advanceHof, stepMs);
        }
      };
      ctrl.subTimer = setTimeout(advanceHof, stepMs);
      return;
    }
    if (ctrl.paused || total <= 1) return;
    ctrl.timer = setTimeout(() => applySlide(ctrl.index + 1), autoMs);
  }

  function setPaused(val) {
    ctrl.paused = val;
    root.classList.toggle('is-paused', val);
    const activeEl = slideEls[ctrl.index];
    const isMultiHof = activeEl?.dataset.hofSlide === 'true' && Number(activeEl.dataset.hofStages || 0) > 1;
    if (val) {
      if (ctrl.timer) { clearTimeout(ctrl.timer); ctrl.timer = null; }
      if (!isMultiHof && ctrl.subTimer) { clearTimeout(ctrl.subTimer); ctrl.subTimer = null; }
    } else if (!ctrl.timer && !ctrl.subTimer) {
      scheduleNext();
    }
  }

  root.addEventListener('click', (e) => {
    const dotBtn = e.target.closest('[data-bb-dot]');
    if (dotBtn) {
      e.stopPropagation();
      const idx = Number(dotBtn.dataset.bbDot);
      if (!Number.isNaN(idx)) applySlide(idx);
      return;
    }
    const actBtn = e.target.closest('[data-bb-action]');
    if (!actBtn) return;
    e.stopPropagation();
    const action = actBtn.dataset.bbAction;
    const target = actBtn.dataset.bbTarget;
    if (action === 'continue-topic' && target) {
      trackEvent('continue_learning_click', { topic_id: target, source: 'billboard' });
      app.openQuizStartModal?.(target);
    } else if ((action === 'open-subject' || action === 'subject') && target) {
      app.openSubject?.(target);
    } else if (action === 'brain-game' && target) {
      trackEvent('billboard_cta_click', { action, target });
      app.openBrainGame?.(target);
    } else if (action === 'view' && target) {
      trackEvent('billboard_cta_click', { action, target });
      app.navigateAppView?.(target);
    } else if (action === 'coffee') {
      trackEvent('billboard_cta_click', { action: 'coffee' });
      app.openCoffeeModal?.('billboard');
    } else if (action === 'hof') {
      trackEvent('billboard_cta_click', { action: 'hof' });
      app.renderWeeklyCupHof?.();
      document.getElementById('hof-modal')?.classList.remove('hidden');
    } else if (action === 'url' && target && /^https?:\/\//i.test(target)) {
      trackEvent('billboard_cta_click', { action: 'url', target });
      const tgApp = window.Telegram?.WebApp;
      if (tgApp && typeof tgApp.openLink === 'function') tgApp.openLink(target);
      else window.open(target, '_blank', 'noopener,noreferrer');
    }
  }, sig);

  root.addEventListener('mouseenter', () => setPaused(true), sig);
  root.addEventListener('mouseleave', () => setPaused(false), sig);
  root.addEventListener('focusin', () => setPaused(true), sig);
  root.addEventListener('focusout', (e) => {
    if (!root.contains(e.relatedTarget)) setPaused(false);
  }, sig);

  let touchStartX = 0;
  let touchStartY = 0;
  let touchTracking = false;
  root.addEventListener('touchstart', (e) => {
    if (e.touches.length !== 1) return;
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
    touchTracking = true;
    setPaused(true);
  }, { passive: true, signal: abort.signal });

  root.addEventListener('touchend', (e) => {
    if (!touchTracking) return;
    touchTracking = false;
    const t = e.changedTouches[0];
    if (t && total > 1) {
      const dx = t.clientX - touchStartX;
      const dy = t.clientY - touchStartY;
      if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        applySlide(ctrl.index + (dx < 0 ? 1 : -1));
      }
    }
    setPaused(false);
  }, { passive: true, signal: abort.signal });

  root.addEventListener('touchcancel', () => {
    touchTracking = false;
    setPaused(false);
  }, { passive: true, signal: abort.signal });

  ctrl.onVisibility = () => {
    if (document.hidden) {
      if (ctrl.timer) { clearTimeout(ctrl.timer); ctrl.timer = null; }
    } else if (!ctrl.paused) {
      scheduleNext();
    }
  };
  document.addEventListener('visibilitychange', ctrl.onVisibility);

  controllers.set(container, ctrl);
  activeContainers.add(container);
  applySlide(startIndex);
}

app.refreshBillboard = refreshAllBillboards;
app.reloadBillboardConfig = () => reloadBillboardConfig(true);

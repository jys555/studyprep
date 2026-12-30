import { state, app } from './state.js';
import { trackEvent } from './firebase.js';

const STORAGE_KEY = 'studyprep_pwa_install_v1';
const VISIT_SESSION_KEY = 'sp_pwa_visit_counted';
const DISMISS_COOLDOWN_MS = 14 * 24 * 60 * 60 * 1000; // 14 kun

let deferredPrompt = null;
let bannerTimer = null;
let modalBound = false;
let bannerBound = false;
let pendingInstallFromUrl = false;

function showToast(msg) {
  let el = document.getElementById('sp-pwa-toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'sp-pwa-toast';
    el.className = 'fixed z-50 bottom-[86px] lg:bottom-6 left-1/2 -translate-x-1/2 px-4 py-2.5 rounded-2xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-extrabold shadow-xl transition-opacity duration-200 pointer-events-none';
    document.body.appendChild(el);
  }
  el.textContent = msg;
  el.classList.remove('hidden', 'opacity-0');
  clearTimeout(el._t);
  el._t = setTimeout(() => {
    el.classList.add('opacity-0');
    setTimeout(() => el.classList.add('hidden'), 220);
  }, 3000);
}

function readStore() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { visits: 0, dismissedAt: 0, installed: false };
    const parsed = JSON.parse(raw);
    return {
      visits: Number(parsed.visits) || 0,
      dismissedAt: Number(parsed.dismissedAt) || 0,
      installed: Boolean(parsed.installed),
    };
  } catch {
    return { visits: 0, dismissedAt: 0, installed: false };
  }
}

function writeStore(patch) {
  try {
    const next = { ...readStore(), ...patch };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    return next;
  } catch {
    return readStore();
  }
}

function getTgWebApp() {
  const tg = window.Telegram?.WebApp;
  return (tg && tg.initData) ? tg : null;
}

export function isStandaloneInstalled() {
  try {
    if (window.matchMedia?.('(display-mode: standalone)')?.matches) return true;
    if (window.matchMedia?.('(display-mode: window-controls-overlay)')?.matches) return true;
    if (window.navigator?.standalone === true) return true;
    if (document.referrer && document.referrer.startsWith('android-app://')) return true;
  } catch {}
  return false;
}

function detectPlatform() {
  const ua = navigator.userAgent || '';
  const isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isSafari = /^((?!chrome|android|crios|fxios|edgios).)*safari/i.test(ua);
  const isAndroid = /Android/i.test(ua);
  const isMac = /Macintosh|Mac OS X/i.test(ua) && !isIOS;
  const tg = getTgWebApp();
  return { isIOS, isSafari, isAndroid, isMac, isTg: Boolean(tg) };
}

export function canOfferInstall() {
  if (isStandaloneInstalled()) return false;
  return true;
}

function isDismissCooldownActive() {
  const st = readStore();
  if (!st.dismissedAt) return false;
  return (Date.now() - st.dismissedAt) < DISMISS_COOLDOWN_MS;
}

export function hideInstallBanner() {
  const el = document.getElementById('sp-pwa-banner');
  if (el) el.classList.add('hidden');
}

function dismissInstallBanner() {
  writeStore({ dismissedAt: Date.now() });
  hideInstallBanner();
  trackEvent('pwa_banner_dismiss');
}

export function syncInstallUI() {
  const available = canOfferInstall();
  const p = detectPlatform();

  const sbBtn = document.getElementById('sb-install-btn');
  if (sbBtn) {
    sbBtn.classList.toggle('hidden', !available);
    sbBtn.classList.toggle('flex', available);
  }

  const profBtn = document.getElementById('prof-btn-install');
  if (profBtn) {
    profBtn.classList.toggle('hidden', !available);
    profBtn.classList.toggle('flex', available);
    const sub = profBtn.querySelector('[data-pwa-sub]');
    if (sub) {
      sub.textContent = p.isTg
        ? 'Brauzerda rasmiy ilova qilib o‘rnatish'
        : (deferredPrompt ? '1 bosishda o‘rnatish · ~1 MB' : 'To‘liq ekran ilova · ~1 MB');
    }
  }

  // Agar ?install=1 modali ochiq turganda beforeinstallprompt yetib kelsa, darhol 1-bosish tugmasiga yangilaymiz
  const modal = document.getElementById('sp-pwa-modal');
  if (modal && !modal.classList.contains('hidden')) {
    renderModalContent(modal);
  }

  if (!available) {
    hideInstallBanner();
    closeInstallModal();
  } else if (state.view === 'quiz' || state.view === 'brain-games') {
    hideInstallBanner();
  }
}

function ensureBannerDOM() {
  let banner = document.getElementById('sp-pwa-banner');
  if (banner) return banner;

  banner = document.createElement('div');
  banner.id = 'sp-pwa-banner';
  banner.className = 'hidden fixed z-40 bottom-[82px] left-3 right-3 lg:bottom-5 lg:left-auto lg:right-5 lg:w-[360px] glass-card rounded-2xl p-3.5 border border-violet-400/35 dark:border-violet-500/35 shadow-xl shadow-slate-900/20 dark:shadow-black/50 transition-all duration-200';
  banner.setAttribute('role', 'region');
  banner.setAttribute('aria-label', 'StudyPrep ilovasini o‘rnatish');
  banner.innerHTML = `
    <div class="flex items-center gap-3">
      <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-[#630ED4] to-indigo-600 p-1.5 flex items-center justify-center shrink-0 shadow-sm shadow-violet-600/30">
        <img src="/assets/logo-mark.svg" alt="StudyPrep" class="w-full h-full object-contain">
      </div>
      <div class="min-w-0 flex-1">
        <p class="text-[13px] font-extrabold text-slate-900 dark:text-white leading-tight truncate">StudyPrep’ni ilova qilib o‘rnating</p>
        <p class="text-[11px] font-medium text-slate-600 dark:text-slate-300 mt-0.5 leading-snug">1 bosishda kirish · To‘liq ekran · ~1 MB</p>
      </div>
      <div class="flex items-center gap-1.5 shrink-0">
        <button id="sp-pwa-banner-cta" type="button" class="px-3 py-1.5 rounded-xl bg-[#630ED4] hover:bg-violet-700 text-white text-xs font-extrabold shadow-sm shadow-violet-600/25 active:scale-[0.97] transition cursor-pointer">O‘rnatish</button>
        <button id="sp-pwa-banner-close" type="button" aria-label="Yopish" class="w-7 h-7 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-white/10 transition cursor-pointer">
          <span class="material-symbols-outlined text-[18px]">close</span>
        </button>
      </div>
    </div>
  `;
  document.body.appendChild(banner);

  if (!bannerBound) {
    bannerBound = true;
    banner.querySelector('#sp-pwa-banner-cta')?.addEventListener('click', () => {
      hideInstallBanner();
      openInstallFlow('floating_banner');
    });
    banner.querySelector('#sp-pwa-banner-close')?.addEventListener('click', dismissInstallBanner);
  }
  return banner;
}

function getGuideMarkup(p) {
  if (p.isIOS && p.isSafari) {
    return `
      <div class="space-y-2.5">
        <div class="flex items-start gap-3 p-3 rounded-xl bg-slate-100/85 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/10">
          <span class="w-6 h-6 rounded-full bg-[#630ED4] text-white text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5">1</span>
          <div class="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
            Ekran pastidagi
            <span class="inline-flex items-center align-middle mx-0.5 px-1.5 py-0.5 rounded-md bg-sky-500/15 text-sky-600 dark:text-sky-300 font-bold">
              <svg class="w-3.5 h-3.5 mr-1" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12"/><path d="m8 7 4-4 4 4"/><path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/></svg>
              Ulashish
            </span>
            tugmasini bosing.
          </div>
        </div>
        <div class="flex items-start gap-3 p-3 rounded-xl bg-slate-100/85 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/10">
          <span class="w-6 h-6 rounded-full bg-[#630ED4] text-white text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5">2</span>
          <div class="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
            Ro‘yxatdan <strong class="text-slate-900 dark:text-white">“Add to Home Screen”</strong> (<em>Bosh ekranga qo‘shish</em>) bandini tanlab, <strong class="text-slate-900 dark:text-white">Add</strong> bosing.
          </div>
        </div>
      </div>
    `;
  }

  if (p.isIOS) {
    return `
      <div class="space-y-2.5">
        <div class="flex items-start gap-3 p-3 rounded-xl bg-slate-100/85 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/10">
          <span class="w-6 h-6 rounded-full bg-[#630ED4] text-white text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5">1</span>
          <div class="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
            Ushbu sahifani <strong class="text-slate-900 dark:text-white">Safari</strong> brauzerida oching (iOS’da rasmiy ilova faqat Safari orqali o‘rnatiladi).
          </div>
        </div>
        <div class="flex items-start gap-3 p-3 rounded-xl bg-slate-100/85 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/10">
          <span class="w-6 h-6 rounded-full bg-[#630ED4] text-white text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5">2</span>
          <div class="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
            <strong class="text-slate-900 dark:text-white">Ulashish (↑)</strong> → <strong class="text-slate-900 dark:text-white">“Add to Home Screen”</strong> ni tanlang.
          </div>
        </div>
      </div>
    `;
  }

  if (p.isAndroid) {
    return `
      <div class="space-y-2.5">
        <div class="flex items-start gap-3 p-3 rounded-xl bg-slate-100/85 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/10">
          <span class="w-6 h-6 rounded-full bg-[#630ED4] text-white text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5">1</span>
          <div class="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
            Chrome yuqori o‘ng burchagidagi <strong class="text-slate-900 dark:text-white">⋮ menyu</strong> tugmasini bosing va <strong class="text-slate-900 dark:text-white">“Install and create shortcut”</strong> ni tanlang.
          </div>
        </div>
        <div class="flex items-start gap-3 p-3 rounded-xl bg-slate-100/85 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/10">
          <span class="w-6 h-6 rounded-full bg-[#630ED4] text-white text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5">2</span>
          <div class="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
            Chiqgan oynadan <strong class="text-slate-900 dark:text-white">“Install”</strong> bandini bosing — StudyPrep telefoningizga to‘liq ilova sifatida o‘rnatiladi.
          </div>
        </div>
      </div>
    `;
  }

  if (p.isMac && p.isSafari) {
    return `
      <div class="space-y-2.5">
        <div class="flex items-start gap-3 p-3 rounded-xl bg-slate-100/85 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/10">
          <span class="w-6 h-6 rounded-full bg-[#630ED4] text-white text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5">1</span>
          <div class="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
            Yuqori menyudan <strong class="text-slate-900 dark:text-white">File → Add to Dock…</strong> ni bosing.
          </div>
        </div>
        <div class="flex items-start gap-3 p-3 rounded-xl bg-slate-100/85 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/10">
          <span class="w-6 h-6 rounded-full bg-[#630ED4] text-white text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5">2</span>
          <div class="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
            <strong class="text-slate-900 dark:text-white">Add</strong> tugmasini bosing — StudyPrep Dock’da alohida dastur bo‘lib paydo bo‘ladi.
          </div>
        </div>
      </div>
    `;
  }

  return `
    <div class="space-y-2.5">
      <div class="flex items-start gap-3 p-3 rounded-xl bg-slate-100/85 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/10">
        <span class="w-6 h-6 rounded-full bg-[#630ED4] text-white text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5">1</span>
        <div class="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
          Chrome yoki Edge manzil satrining o‘ng tarafidagi <strong class="text-slate-900 dark:text-white">O‘rnatish (⊕ / 💻)</strong> belgisini bosing.
        </div>
      </div>
      <div class="flex items-start gap-3 p-3 rounded-xl bg-slate-100/85 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/10">
        <span class="w-6 h-6 rounded-full bg-[#630ED4] text-white text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5">2</span>
        <div class="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
          <strong class="text-slate-900 dark:text-white">Install / O‘rnatish</strong> ni tasdiqlang — ish stolida alohida ilova yaratiladi.
        </div>
      </div>
    </div>
  `;
}

function renderModalContent(modal) {
  const p = detectPlatform();
  const subEl = modal.querySelector('#sp-pwa-modal-sub');
  const stepsEl = modal.querySelector('#sp-pwa-modal-steps');
  const okBtn = modal.querySelector('#sp-pwa-modal-ok');

  if (deferredPrompt) {
    if (subEl) subEl.textContent = '1 bosishda rasmiy ilova · Telegram headerisiz';
    if (stepsEl) {
      stepsEl.innerHTML = `
        <div class="p-3.5 rounded-2xl bg-violet-500/10 border border-violet-500/25 text-center">
          <p class="text-xs font-semibold text-slate-700 dark:text-slate-200 leading-relaxed">
            Pastdagi tugmani bosing — StudyPrep telefoningiz/kompyuteringizga <strong class="text-slate-900 dark:text-white">alohida rasmiy ilova</strong> sifatida o‘rnatiladi.
          </p>
        </div>
      `;
    }
    if (okBtn) {
      okBtn.textContent = 'Ilovani o‘rnatish';
      okBtn.dataset.mode = 'native';
    }
    return;
  }

  if (subEl) subEl.textContent = '2 ta oddiy qadam · 10 soniya';
  if (stepsEl) stepsEl.innerHTML = getGuideMarkup(p);
  if (okBtn) {
    okBtn.textContent = 'Tushunarli';
    okBtn.dataset.mode = 'close';
  }
}

async function triggerNativePrompt(source = 'modal') {
  if (!deferredPrompt) return false;
  try {
    const promptEv = deferredPrompt;
    deferredPrompt = null;
    await promptEv.prompt();
    const choice = await promptEv.userChoice;
    trackEvent('pwa_native_prompt_result', { outcome: choice?.outcome || 'unknown', source });
    if (choice?.outcome === 'accepted') {
      writeStore({ installed: true });
      closeInstallModal();
      showToast('StudyPrep o‘rnatilmoqda...');
    } else {
      writeStore({ dismissedAt: Date.now() });
    }
    syncInstallUI();
    return true;
  } catch {
    deferredPrompt = null;
    syncInstallUI();
    return false;
  }
}

function ensureModalDOM() {
  let modal = document.getElementById('sp-pwa-modal');
  if (modal) return modal;

  modal = document.createElement('div');
  modal.id = 'sp-pwa-modal';
  modal.className = 'hidden fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-sm';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.setAttribute('aria-labelledby', 'sp-pwa-modal-title');
  modal.innerHTML = `
    <div class="glass-card w-full max-w-sm rounded-3xl p-5 border border-slate-200/80 dark:border-white/15 shadow-2xl relative">
      <button id="sp-pwa-modal-close" type="button" aria-label="Yopish" class="absolute top-3.5 right-3.5 w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-white/10 transition cursor-pointer">
        <span class="material-symbols-outlined text-[20px]">close</span>
      </button>

      <div class="flex items-center gap-3 pr-8">
        <div class="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#630ED4] to-indigo-600 p-2 flex items-center justify-center shrink-0 shadow-md shadow-violet-600/30">
          <img src="/assets/logo-mark.svg" alt="StudyPrep" class="w-full h-full object-contain">
        </div>
        <div>
          <h3 id="sp-pwa-modal-title" class="text-base font-extrabold text-slate-900 dark:text-white leading-tight">StudyPrep’ni ilova qilib o‘rnating</h3>
          <p id="sp-pwa-modal-sub" class="text-[11px] font-medium text-slate-500 dark:text-slate-400 mt-0.5">2 ta oddiy qadam · 10 soniya</p>
        </div>
      </div>

      <div class="grid grid-cols-3 gap-2 my-4">
        <div class="rounded-xl px-2 py-2 text-center bg-violet-500/10 border border-violet-500/20">
          <span class="material-symbols-outlined text-[18px] text-[#630ED4] dark:text-violet-300">bolt</span>
          <p class="text-[10px] font-bold text-slate-700 dark:text-slate-200 mt-0.5 leading-tight">1 bosishda kirish</p>
        </div>
        <div class="rounded-xl px-2 py-2 text-center bg-emerald-500/10 border border-emerald-500/20">
          <span class="material-symbols-outlined text-[18px] text-emerald-600 dark:text-emerald-300">fullscreen</span>
          <p class="text-[10px] font-bold text-slate-700 dark:text-slate-200 mt-0.5 leading-tight">To‘liq ekran</p>
        </div>
        <div class="rounded-xl px-2 py-2 text-center bg-sky-500/10 border border-sky-500/20">
          <span class="material-symbols-outlined text-[18px] text-sky-600 dark:text-sky-300">sd_storage</span>
          <p class="text-[10px] font-bold text-slate-700 dark:text-slate-200 mt-0.5 leading-tight">~1 MB joy</p>
        </div>
      </div>

      <div id="sp-pwa-modal-steps"></div>

      <button id="sp-pwa-modal-ok" type="button" class="mt-4 w-full py-2.5 rounded-xl bg-[#630ED4] hover:bg-violet-700 text-white text-xs font-extrabold shadow-sm shadow-violet-600/25 active:scale-[0.98] transition cursor-pointer">
        Tushunarli
      </button>
    </div>
  `;
  document.body.appendChild(modal);

  if (!modalBound) {
    modalBound = true;
    modal.querySelector('#sp-pwa-modal-close')?.addEventListener('click', closeInstallModal);
    modal.querySelector('#sp-pwa-modal-ok')?.addEventListener('click', async () => {
      const okBtn = modal.querySelector('#sp-pwa-modal-ok');
      if (okBtn?.dataset.mode === 'native' && deferredPrompt) {
        await triggerNativePrompt('install_modal_cta');
      } else {
        closeInstallModal();
      }
    });
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeInstallModal();
    });
  }
  return modal;
}

export function closeInstallModal() {
  const modal = document.getElementById('sp-pwa-modal');
  if (modal) modal.classList.add('hidden');
}

function openInstallModal() {
  const modal = ensureModalDOM();
  renderModalContent(modal);
  modal.classList.remove('hidden');
}

export async function openInstallFlow(source = 'manual') {
  if (isStandaloneInstalled()) {
    showToast('StudyPrep allaqachon ilova sifatida o‘rnatilgan.');
    syncInstallUI();
    return;
  }

  trackEvent('pwa_install_click', { source });
  const p = detectPlatform();

  // 1. Telegram Mini App: shortcut o'rniga to'g'ridan-to'g'ri tashqi brauzerda (?install=1) ochish
  if (p.isTg) {
    const installUrl = `${window.location.origin}/?install=1`;
    const tg = getTgWebApp();
    try {
      if (typeof tg?.openLink === 'function') {
        tg.openLink(installUrl, { try_instant_view: false });
        trackEvent('pwa_tg_open_external', { source });
        return;
      }
    } catch {}
    window.open(installUrl, '_blank', 'noopener');
    return;
  }

  // 2. Native 1-click WebAPK install (Android Chrome / Desktop Chrome / Edge) — "Create shortcut" tanlovisiz!
  if (deferredPrompt) {
    const ok = await triggerNativePrompt(source);
    if (ok) return;
  }

  // 3. Fallback 2-step device-aware modal (iOS Safari / Chrome Custom Tab / other browsers)
  openInstallModal();
}

export function maybeShowInstallBanner(reason = 'visit') {
  if (!state.user) return;
  if (!canOfferInstall()) return;
  if (isDismissCooldownActive()) return;
  if (state.view === 'quiz' || state.view === 'brain-games' || state.view === 'admin') return;

  const p = detectPlatform();
  const hasQuickFlow = Boolean(deferredPrompt || p.isTg || (p.isIOS && p.isSafari));
  if (!hasQuickFlow) return;

  const st = readStore();
  if (reason === 'visit' && st.visits < 2) return;

  const banner = ensureBannerDOM();
  banner.classList.remove('hidden');
  trackEvent('pwa_banner_shown', { reason });
}

function consumeInstallQueryParam() {
  try {
    const url = new URL(window.location.href);
    if (url.searchParams.get('install') === '1') {
      url.searchParams.delete('install');
      const clean = url.pathname + (url.search ? url.search : '') + (url.hash ? url.hash : '');
      window.history.replaceState(null, '', clean);
      return true;
    }
  } catch {}
  return false;
}

function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) return;
  if (location.protocol !== 'https:' && location.hostname !== 'localhost' && location.hostname !== '127.0.0.1') return;
  navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(() => {});
}

export function initPwaInstall() {
  registerServiceWorker();

  try {
    if (!sessionStorage.getItem(VISIT_SESSION_KEY)) {
      sessionStorage.setItem(VISIT_SESSION_KEY, '1');
      const st = readStore();
      writeStore({ visits: st.visits + 1 });
    }
  } catch {}

  const p = detectPlatform();
  pendingInstallFromUrl = !p.isTg && !isStandaloneInstalled() && consumeInstallQueryParam();

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    syncInstallUI();
    if (pendingInstallFromUrl) {
      pendingInstallFromUrl = false;
      openInstallModal();
    }
  });

  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    pendingInstallFromUrl = false;
    writeStore({ installed: true });
    hideInstallBanner();
    closeInstallModal();
    syncInstallUI();
    showToast('StudyPrep ilovasi muvaffaqiyatli o‘rnatildi!');
    trackEvent('pwa_installed');
  });

  // ?install=1 bilan kelganda beforeinstallprompt kechiksa yoki iOS bo'lsa ham 1.2s da modalni ochamiz
  if (pendingInstallFromUrl) {
    setTimeout(() => {
      if (pendingInstallFromUrl && !isStandaloneInstalled()) {
        pendingInstallFromUrl = false;
        openInstallModal();
      }
    }, 1200);
  } else {
    clearTimeout(bannerTimer);
    bannerTimer = setTimeout(() => {
      maybeShowInstallBanner('visit');
    }, 8500);
  }

  Object.assign(app, {
    syncInstallUI,
    openInstallFlow,
    maybeShowInstallBanner,
    hideInstallBanner,
  });

  syncInstallUI();
}

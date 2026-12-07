/**
 * StudyPrep Winter Snow Mode (Apple Glassmorphism · Light & Dark Adaptive)
 * Mustaqil modul — Firebase Hosting public/snow-mode.js sifatida deploy qilinadi.
 * Ulanish: index.html oxirida <script src="/snow-mode.js" defer></script>
 * Foydalanuvchi tanlovi yo'q (mavsumiy global rejim; bahorda 1 qatorni olish kifoya).
 */
(function () {
  'use strict';
  if (window.__SP_SNOW_INIT__) return;
  window.__SP_SNOW_INIT__ = true;

  const REDUCED_MOTION = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const IS_MOBILE = window.innerWidth < 768;

  // 3 xil nozik (ortiqcha qalin bo'lmagan, 7-9px) organik qor uyumi SVG URL'lari
  function makeSnowCapUri(variant, isDark) {
    const cTop = isDark ? '%23F8FAFC' : '%23FFFFFF';
    const cBot = isDark ? '%23CBD5E1' : '%23BAE6FD';
    const stroke = isDark ? 'rgba(224,242,254,0.65)' : 'rgba(56,189,248,0.38)';
    const paths = [
      'M0,10 C18,10 26,3 54,4 C82,5 94,9 124,6 C152,3 170,8 200,5 C228,2 252,7 280,5 C304,3 316,9 320,10 L320,12 L0,12 Z',
      'M0,10 C22,9 38,4 68,6 C98,8 118,2 152,5 C186,8 208,4 238,6 C268,8 294,4 320,10 L320,12 L0,12 Z',
      'M0,10 C14,8 34,2 62,5 C90,8 112,5 140,3 C168,1 196,8 228,6 C260,4 288,7 320,10 L320,12 L0,12 Z'
    ];
    const p = paths[variant % paths.length];
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 12" preserveAspectRatio="none">`
      + `<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1">`
      + `<stop offset="0%" stop-color="${cTop}"/>`
      + `<stop offset="100%" stop-color="${cBot}"/>`
      + `</linearGradient></defs>`
      + `<path d="${p}" fill="url(%23g)" stroke="${stroke}" stroke-width="0.6"/>`
      + `</svg>`;
    return `url("data:image/svg+xml,${svg}")`;
  }

  // 1) CSS qoidalarini inyeksiya qilish (Apple Glassmorphism bilan 100% uyg'un)
  function injectStyles() {
    const style = document.createElement('style');
    style.id = 'sp-snow-mode-style';
    style.textContent = `
      :root {
        --sp-snow-cap-1: ${makeSnowCapUri(0, false)};
        --sp-snow-cap-2: ${makeSnowCapUri(1, false)};
        --sp-snow-cap-3: ${makeSnowCapUri(2, false)};
        --sp-snow-shadow: drop-shadow(0 2px 3px rgba(14, 116, 144, 0.16));
        --sp-frost-rim: rgba(125, 211, 252, 0.42);
        --sp-ground-drift: linear-gradient(to top, rgba(224, 242, 254, 0.55), rgba(255, 255, 255, 0));
      }
      html.dark {
        --sp-snow-cap-1: ${makeSnowCapUri(0, true)};
        --sp-snow-cap-2: ${makeSnowCapUri(1, true)};
        --sp-snow-cap-3: ${makeSnowCapUri(2, true)};
        --sp-snow-shadow: drop-shadow(0 2px 5px rgba(186, 230, 253, 0.24));
        --sp-frost-rim: rgba(186, 230, 253, 0.26);
        --sp-ground-drift: linear-gradient(to top, rgba(226, 232, 240, 0.14), rgba(15, 23, 42, 0));
      }

      /* Qor qatlamlari — hech qaysi tugma bosilishiga xalaqit bermaydi */
      .sp-snow-canvas {
        position: fixed;
        inset: 0;
        width: 100%;
        height: 100%;
        pointer-events: none;
        transition: opacity 0.45s ease;
      }
      #sp-snow-back  { z-index: 1; }
      #sp-snow-front { z-index: 45; }

      /* Test yoki o'yin ichida diqqat chalg'imasligi uchun qor biroz xiralashadi */
      body.sp-snow-dim #sp-snow-front { opacity: 0.28; }
      body.sp-snow-dim #sp-snow-back  { opacity: 0.45; }

      /* Ekran pastidagi mayin qor chizig'i */
      #sp-snow-ground {
        position: fixed;
        left: 0;
        right: 0;
        bottom: 0;
        height: 14px;
        pointer-events: none;
        z-index: 25;
        background: var(--sp-ground-drift);
      }

      /* Header ostida 1px muzli jilo (ikonkalarga tegmaydi) */
      .glass-nav {
        border-bottom-color: var(--sp-frost-rim) !important;
      }

      /* Kartalar ustidagi nozik (7-8px) organik qor uyumlari — faqat asosiy showcase kartalar */
      #view-subjects > .glass-card,
      #subjects-grid > .glass-card,
      #topics-grid > .glass-card,
      #brain-hub > .glass-card,
      #brain-games-grid > .glass-card,
      #leaderboard-podium > .glass-card {
        position: relative;
        overflow: visible !important;
      }

      @keyframes spSnowSettle {
        from { opacity: 0; transform: scaleY(0.35); }
        to   { opacity: 1; transform: scaleY(1); }
      }

      #view-subjects > .glass-card::before,
      #subjects-grid > .glass-card::before,
      #topics-grid > .glass-card::before,
      #brain-hub > .glass-card::before,
      #brain-games-grid > .glass-card::before,
      #leaderboard-podium > .glass-card::before {
        content: '';
        position: absolute;
        top: -4px;
        left: 12px;
        right: 12px;
        height: 8px;
        background-image: var(--sp-snow-cap-1);
        background-size: 100% 100%;
        background-repeat: no-repeat;
        pointer-events: none;
        z-index: 3;
        filter: var(--sp-snow-shadow);
        transform-origin: bottom center;
        animation: spSnowSettle 0.9s cubic-bezier(0.22, 1, 0.36, 1) both;
      }

      #subjects-grid > .glass-card:nth-child(3n+2)::before,
      #topics-grid > .glass-card:nth-child(3n+2)::before,
      #brain-games-grid > .glass-card:nth-child(3n+2)::before,
      #leaderboard-podium > .glass-card:nth-child(2)::before {
        background-image: var(--sp-snow-cap-2);
        height: 9px;
      }

      #subjects-grid > .glass-card:nth-child(3n)::before,
      #topics-grid > .glass-card:nth-child(3n)::before,
      #brain-games-grid > .glass-card:nth-child(3n)::before,
      #leaderboard-podium > .glass-card:nth-child(3)::before {
        background-image: var(--sp-snow-cap-3);
        height: 7.5px;
      }

      /* Logo tepasidagi uchi qayrilib turgan Qorbobo shapkasi */
      .sp-logo-winter-wrap {
        position: relative;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        overflow: visible;
      }
      .sp-santa-hat {
        position: absolute;
        top: -11px;
        left: -6px;
        width: 28px;
        height: 23px;
        pointer-events: none;
        z-index: 6;
        transform: rotate(-13deg);
        transform-origin: 45% 80%;
        filter: drop-shadow(0 2px 3px rgba(15, 23, 42, 0.24));
        transition: transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
      }
      #btn-home:hover .sp-santa-hat {
        transform: rotate(-7deg) translateY(-1px);
      }

      /* StudyPrep yozuvi ustidagi mayin bilinadigan qor uyumi */
      #brand-title-text.sp-brand-snow {
        position: relative;
        display: inline-block;
        overflow: visible !important;
      }
      .sp-brand-snow-cap {
        position: absolute;
        top: -2px;
        left: 1px;
        width: 94%;
        height: 6px;
        pointer-events: none;
        z-index: 5;
        filter: var(--sp-snow-shadow);
      }
    `;
    document.head.appendChild(style);
  }

  // 2) Logo tepasiga Qorbobo shapkasi + StudyPrep yozuvi ustiga mayin qor uyumi
  function decorateBrand() {
    const btnHome = document.getElementById('btn-home');
    if (!btnHome || btnHome.dataset.spWinterDecorated) return;
    btnHome.dataset.spWinterDecorated = '1';

    const logoImg = btnHome.querySelector('img[src="/logo.png"], img[alt="StudyPrep"]');
    const fallbackSpan = logoImg ? logoImg.nextElementSibling : null;

    if (logoImg) {
      const wrap = document.createElement('span');
      wrap.className = 'sp-logo-winter-wrap';
      logoImg.parentNode.insertBefore(wrap, logoImg);
      wrap.appendChild(logoImg);
      if (fallbackSpan && fallbackSpan.tagName === 'SPAN' && fallbackSpan.id !== 'brand-title-text') {
        wrap.appendChild(fallbackSpan);
      }

      // Uchi o'ngga nafis qayrilib turgan Qorbobo shapkasi (SVG)
      const hat = document.createElement('span');
      hat.className = 'sp-santa-hat';
      hat.setAttribute('aria-hidden', 'true');
      hat.innerHTML = `
        <svg viewBox="0 0 44 36" width="28" height="23" fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="spHatRed" x1="6" y1="26" x2="34" y2="4" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stop-color="#DC2626"/>
              <stop offset="55%" stop-color="#EF4444"/>
              <stop offset="100%" stop-color="#B91C1C"/>
            </linearGradient>
            <linearGradient id="spHatFur" x1="0" y1="22" x2="0" y2="33" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stop-color="#FFFFFF"/>
              <stop offset="100%" stop-color="#E0F2FE"/>
            </linearGradient>
          </defs>
          <!-- Qayrilgan qizil qalpoq qismi -->
          <path d="M5 25 C8 12 18 4 29 6 C35 7 39 11 38 16 C35 13 31 12 27 14 C25 18 26 22 27 25 Z" fill="url(#spHatRed)"/>
          <!-- Yengil yorug'lik jilosi -->
          <path d="M10 21 C12 13 19 8 27 8.5" stroke="rgba(255,255,255,0.35)" stroke-width="1.6" stroke-linecap="round"/>
          <!-- Qayrilgan uchidagi yumshoq pom-pom -->
          <circle cx="38.5" cy="17.5" r="4.2" fill="url(#spHatFur)" stroke="rgba(148,163,184,0.35)" stroke-width="0.6"/>
          <!-- Pastki yumshoq oq hoshiya -->
          <rect x="2.5" y="23.5" width="26.5" height="7.5" rx="3.75" fill="url(#spHatFur)" stroke="rgba(148,163,184,0.32)" stroke-width="0.6"/>
        </svg>
      `;
      wrap.appendChild(hat);
    }

    const brandText = document.getElementById('brand-title-text');
    if (brandText && !brandText.querySelector('.sp-brand-snow-cap')) {
      brandText.classList.add('sp-brand-snow');
      const cap = document.createElement('span');
      cap.className = 'sp-brand-snow-cap';
      cap.setAttribute('aria-hidden', 'true');
      cap.innerHTML = `
        <svg viewBox="0 0 120 10" width="100%" height="6" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="spTextSnow" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.96"/>
              <stop offset="100%" stop-color="#BAE6FD" stop-opacity="0.72"/>
            </linearGradient>
          </defs>
          <path d="M2,8 C10,2 22,2 30,6 C38,3 48,1 60,5 C72,2 84,2 94,6 C102,3 111,4 118,8 C110,9 98,7.5 88,8.5 C74,7 60,9 46,7.8 C32,9 16,7.5 2,8 Z" fill="url(#spTextSnow)"/>
        </svg>
      `;
      brandText.appendChild(cap);
    }
  }

  // 3) 2 qatlamli 60 FPS parallaks Canvas qor fizikasi
  function startSnowEngine() {
    const ground = document.createElement('div');
    ground.id = 'sp-snow-ground';
    ground.setAttribute('aria-hidden', 'true');
    document.body.appendChild(ground);

    if (REDUCED_MOTION) return;

    const backCanvas = document.createElement('canvas');
    backCanvas.id = 'sp-snow-back';
    backCanvas.className = 'sp-snow-canvas';
    backCanvas.setAttribute('aria-hidden', 'true');

    const frontCanvas = document.createElement('canvas');
    frontCanvas.id = 'sp-snow-front';
    frontCanvas.className = 'sp-snow-canvas';
    frontCanvas.setAttribute('aria-hidden', 'true');

    document.body.appendChild(backCanvas);
    document.body.appendChild(frontCanvas);

    const bCtx = backCanvas.getContext('2d');
    const fCtx = frontCanvas.getContext('2d');

    let w = window.innerWidth;
    let h = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    function resize() {
      w = window.innerWidth;
      h = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      [backCanvas, frontCanvas].forEach((c) => {
        c.width = Math.floor(w * dpr);
        c.height = Math.floor(h * dpr);
      });
      bCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      fCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener('resize', resize, { passive: true });

    let isDark = document.documentElement.classList.contains('dark');
    new MutationObserver(() => {
      isDark = document.documentElement.classList.contains('dark');
    }).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

    // Test yoki o'yin oynasi ochilganda qorni biroz xiralashtirish
    function syncFocusDim() {
      const quizEl = document.getElementById('view-quiz');
      const stageEl = document.getElementById('brain-stage');
      const inQuiz = quizEl && !quizEl.classList.contains('hidden');
      const inGame = stageEl && !stageEl.classList.contains('hidden');
      document.body.classList.toggle('sp-snow-dim', Boolean(inQuiz || inGame));
    }
    const focusObs = new MutationObserver(syncFocusDim);
    ['view-quiz', 'brain-stage'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) focusObs.observe(el, { attributes: true, attributeFilter: ['class'] });
    });
    syncFocusDim();

    const backCount = IS_MOBILE ? 34 : 68;
    const frontCount = IS_MOBILE ? 6 : 10;

    function createFlake(layer, randomY) {
      const isFront = layer === 'front';
      return {
        x: Math.random() * w,
        y: randomY ? Math.random() * h : -12 - Math.random() * 40,
        r: isFront ? (3.0 + Math.random() * 1.8) : (1.0 + Math.random() * 1.6),
        vy: isFront ? (0.85 + Math.random() * 0.55) : (0.35 + Math.random() * 0.55),
        swayAmp: isFront ? (0.55 + Math.random() * 0.65) : (0.25 + Math.random() * 0.45),
        swayFreq: 0.008 + Math.random() * 0.014,
        phase: Math.random() * Math.PI * 2,
        alpha: isFront ? (0.42 + Math.random() * 0.28) : (0.38 + Math.random() * 0.45)
      };
    }

    const backFlakes = Array.from({ length: backCount }, () => createFlake('back', true));
    const frontFlakes = Array.from({ length: frontCount }, () => createFlake('front', true));

    // Skroll inertsiyasi va desktop sichqoncha shabadasi
    let lastScrollY = window.scrollY;
    let scrollImpulse = 0;
    window.addEventListener('scroll', () => {
      const dy = window.scrollY - lastScrollY;
      lastScrollY = window.scrollY;
      scrollImpulse = Math.max(-2.5, Math.min(2.5, scrollImpulse - dy * 0.04));
    }, { passive: true });

    let pointerWind = 0;
    if (!IS_MOBILE) {
      window.addEventListener('mousemove', (e) => {
        pointerWind = ((e.clientX / Math.max(1, w)) - 0.5) * 0.65;
      }, { passive: true });
    }

    let rafId = null;
    let tick = 0;

    function drawFlake(ctx, f, isFront) {
      const fillDark = isFront ? `rgba(240, 249, 255, ${f.alpha})` : `rgba(226, 232, 240, ${f.alpha})`;
      const fillLight = isFront ? `rgba(56, 189, 248, ${f.alpha * 0.52})` : `rgba(14, 165, 233, ${f.alpha * 0.42})`;

      if (isFront) {
        const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * 1.6);
        if (isDark) {
          grad.addColorStop(0, `rgba(255, 255, 255, ${f.alpha})`);
          grad.addColorStop(0.55, `rgba(186, 230, 253, ${f.alpha * 0.55})`);
          grad.addColorStop(1, 'rgba(186, 230, 253, 0)');
        } else {
          grad.addColorStop(0, `rgba(255, 255, 255, ${Math.min(0.95, f.alpha + 0.25)})`);
          grad.addColorStop(0.55, `rgba(56, 189, 248, ${f.alpha * 0.45})`);
          grad.addColorStop(1, 'rgba(56, 189, 248, 0)');
        }
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r * 1.6, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = isDark ? fillDark : fillLight;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function step() {
      tick += 1;
      const globalWind = Math.sin(tick * 0.004) * 0.35 + pointerWind;
      scrollImpulse *= 0.9;

      bCtx.clearRect(0, 0, w, h);
      fCtx.clearRect(0, 0, w, h);

      for (let i = 0; i < backFlakes.length; i++) {
        const f = backFlakes[i];
        f.y += f.vy + scrollImpulse * 0.25;
        f.x += Math.sin(tick * f.swayFreq + f.phase) * f.swayAmp + globalWind * 0.55;
        if (f.y > h + 10) { f.y = -8; f.x = Math.random() * w; }
        if (f.x > w + 10) f.x = -8;
        else if (f.x < -10) f.x = w + 8;
        drawFlake(bCtx, f, false);
      }

      for (let i = 0; i < frontFlakes.length; i++) {
        const f = frontFlakes[i];
        f.y += f.vy + scrollImpulse * 0.55;
        f.x += Math.sin(tick * f.swayFreq + f.phase) * f.swayAmp + globalWind;
        if (f.y > h + 16) { f.y = -14; f.x = Math.random() * w; }
        if (f.x > w + 16) f.x = -14;
        else if (f.x < -16) f.x = w + 14;
        drawFlake(fCtx, f, true);
      }

      rafId = requestAnimationFrame(step);
    }

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
      } else if (!rafId) {
        rafId = requestAnimationFrame(step);
      }
    });

    rafId = requestAnimationFrame(step);
  }

  function boot() {
    injectStyles();
    decorateBrand();
    if ('requestIdleCallback' in window) {
      requestIdleCallback(startSnowEngine, { timeout: 600 });
    } else {
      setTimeout(startSnowEngine, 120);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }
})();
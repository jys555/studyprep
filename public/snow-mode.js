/**
 * StudyPrep Winter Snow Mode v3 (Apple Glassmorphism · Light & Dark Adaptive)
 * Mustaqil modul — Firebase Hosting public/snow-mode.js sifatida deploy qilinadi.
 * Ulanish: index.html da </script> dan keyin, </body> dan oldin:
 *   <script src="/snow-mode.js" defer></script>
 */
(function () {
  'use strict';
  if (window.__SP_SNOW_INIT__) return;
  window.__SP_SNOW_INIT__ = true;

  const REDUCED_MOTION = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const IS_MOBILE = window.innerWidth < 768;

  // 1) Karta tepa chizig'ini butunlay yopib, rounded burchaklarga silliq oqib tushadigan realistik qor uyumi
  // ViewBox: 0 0 420 26 — y=0..9 karta ustida, y=9..22 karta chetidan pastga mayin oqib tushuvchi qor
  function makeSnowCapUri(variant, isDark) {
    const c1 = '#FFFFFF';
    const c2 = isDark ? '#E8F1FA' : '#EBF5FF';
    const c3 = isDark ? '#94A3B8' : '#93C5FD';
    const underShadow = isDark ? 'rgba(15,23,42,0.45)' : 'rgba(14,116,144,0.16)';

    const shapes = [
      {
        // Chap va o'ng burchaklarni quchoqlab (y=23 gacha egilib), karta ustiga oqib tushuvchi organik shakl
        body: 'M0,23 C0,11 7,5 22,5 C46,5 62,1.5 98,2.5 C136,3.5 162,7.5 204,5.5 C246,3.5 278,1.5 322,3 C358,4.2 380,6 398,5.5 C413,5 420,11 420,23 C415,17 408,13.5 394,14.5 C376,15.8 362,19.5 338,17.2 C314,15 294,13 266,15.5 C238,18 216,13.5 184,15.2 C152,17 128,20.5 98,17 C72,14 52,13.5 30,15.5 C14,16.8 6,18 0,23 Z',
        hi:   'M14,8.5 C42,6 72,3.5 104,4.2 C140,5 166,8.5 206,6.8 C246,5 280,3.2 324,4.5 C358,5.5 382,7.2 406,9.5'
      },
      {
        body: 'M0,23 C0,11 8,4.5 26,4 C58,3 88,7 128,5.5 C170,4 202,1.5 246,3.5 C288,5.5 316,7.5 352,4.5 C378,2.5 402,5 412,9.5 C417,12 420,16.5 420,23 C414,17.5 405,14 388,15.5 C366,17.5 344,13.5 316,16 C288,18.5 260,20 232,16.5 C206,13.2 180,14.5 152,17 C124,19.5 96,14.5 68,15.8 C40,17 14,15 0,23 Z',
        hi:   'M14,8 C46,5.2 84,7.5 128,6.8 C172,5.6 204,3 246,4.8 C288,6.5 318,8.2 354,5.8 C380,4 398,6.5 408,10.5'
      },
      {
        body: 'M0,23 C0,11.5 7,5.5 24,6 C54,6.8 82,2 122,3 C162,4 192,7.8 232,5.2 C272,2.5 306,2 346,4.8 C374,6.8 394,4.8 408,7.5 C416,9.2 420,14.5 420,23 C414,17 404,13.8 386,15 C364,16.5 340,19.8 312,16.8 C286,14 260,13.5 230,16.2 C200,19 172,14.2 142,15.8 C112,17.5 84,20 56,16.5 C34,13.8 14,15.5 0,23 Z',
        hi:   'M14,9 C48,7.5 84,3.8 122,4.5 C162,5.2 192,8.5 232,6.4 C272,4 308,3.6 346,6 C374,7.6 394,6.4 408,10'
      }
    ];

    const s = shapes[variant % shapes.length];
    const svg =
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 26" preserveAspectRatio="none">` +
      `<defs>` +
      `<linearGradient id="sg" x1="0" y1="0" x2="0" y2="1">` +
      `<stop offset="0%" stop-color="${c1}" stop-opacity="0.98"/>` +
      `<stop offset="58%" stop-color="${c2}" stop-opacity="0.96"/>` +
      `<stop offset="100%" stop-color="${c3}" stop-opacity="0.88"/>` +
      `</linearGradient>` +
      `</defs>` +
      `<path d="${s.body}" fill="${underShadow}" transform="translate(0,1.4)"/>` +
      `<path d="${s.body}" fill="url(#sg)"/>` +
      `<path d="${s.hi}" fill="none" stroke="#FFFFFF" stroke-width="1.5" stroke-linecap="round" opacity="${isDark ? '0.85' : '0.95'}"/>` +
      `</svg>`;
    return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
  }

  function injectStyles() {
    const style = document.createElement('style');
    style.id = 'sp-snow-mode-style';
    style.textContent = `
      :root {
        --sp-snow-cap-1: ${makeSnowCapUri(0, false)};
        --sp-snow-cap-2: ${makeSnowCapUri(1, false)};
        --sp-snow-cap-3: ${makeSnowCapUri(2, false)};
        --sp-snow-shadow: drop-shadow(0 3px 5px rgba(14, 116, 144, 0.16));
        --sp-frost-rim: rgba(125, 211, 252, 0.55);
        --sp-ground-drift: linear-gradient(to top, rgba(186, 230, 253, 0.52), rgba(255, 255, 255, 0));
      }
      html.dark {
        --sp-snow-cap-1: ${makeSnowCapUri(0, true)};
        --sp-snow-cap-2: ${makeSnowCapUri(1, true)};
        --sp-snow-cap-3: ${makeSnowCapUri(2, true)};
        --sp-snow-shadow: drop-shadow(0 4px 8px rgba(186, 230, 253, 0.28));
        --sp-frost-rim: rgba(186, 230, 253, 0.28);
        --sp-ground-drift: linear-gradient(to top, rgba(226, 232, 240, 0.13), rgba(15, 23, 42, 0));
      }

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

      body.sp-snow-dim #sp-snow-front { opacity: 0.25; }
      body.sp-snow-dim #sp-snow-back  { opacity: 0.42; }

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

      .glass-nav {
        border-bottom-color: var(--sp-frost-rim) !important;
      }

      /* Barcha asosiy kartalar: Fanlar, Mavzular, Brain Games va Leaderboard (Podium + Ro'yxat + Shaxsiy o'rin) */
      #view-subjects > .glass-card,
      #subjects-grid > .glass-card,
      #view-topics > .glass-card,
      #topics-grid > .glass-card,
      #brain-hub > .glass-card,
      #brain-games-grid > .glass-card,
      #leaderboard-podium .glass-card,
      #leaderboard-list,
      #my-rank-card {
        position: relative;
        overflow: visible !important;
        border-top-color: transparent !important;
      }

      @keyframes spSnowSettle {
        from { opacity: 0; transform: scaleY(0.35); }
        to   { opacity: 1; transform: scaleY(1); }
      }

      /* Karta burchaklarini to'liq quchoqlab, tepa chizig'ini yopib pastga mayin oqib turuvchi qor uyumi */
      #view-subjects > .glass-card::before,
      #subjects-grid > .glass-card::before,
      #view-topics > .glass-card::before,
      #topics-grid > .glass-card::before,
      #brain-hub > .glass-card::before,
      #brain-games-grid > .glass-card::before,
      #leaderboard-podium .glass-card::before,
      #leaderboard-list::before,
      #my-rank-card::before {
        content: '';
        position: absolute;
        top: -7px;
        left: -1px;
        right: -1px;
        height: 19px;
        background-image: var(--sp-snow-cap-1);
        background-size: 100% 100%;
        background-repeat: no-repeat;
        pointer-events: none;
        z-index: 6;
        filter: var(--sp-snow-shadow);
        transform-origin: center top;
        animation: spSnowSettle 0.85s cubic-bezier(0.22, 1, 0.36, 1) both;
      }

      /* Podium kartalari torroq bo'lgani uchun yanada nafis balandlik */
      #leaderboard-podium .glass-card::before {
        top: -6px;
        height: 15px;
      }

      #subjects-grid > .glass-card:nth-child(3n+2)::before,
      #topics-grid > .glass-card:nth-child(3n+2)::before,
      #brain-games-grid > .glass-card:nth-child(3n+2)::before,
      #leaderboard-podium > div:nth-child(2) .glass-card::before {
        background-image: var(--sp-snow-cap-2);
      }

      #subjects-grid > .glass-card:nth-child(3n)::before,
      #topics-grid > .glass-card:nth-child(3n)::before,
      #brain-games-grid > .glass-card:nth-child(3n)::before,
      #leaderboard-podium > div:nth-child(3) .glass-card::before {
        background-image: var(--sp-snow-cap-3);
      }

      /* Logo boxga HAQIQIY KIYILGAN (tepa 6px ni quchoqlab turgan) realistik Qorbobo shapkasi */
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
        top: -10px;
        left: -3px;
        width: 44px;
        height: 27px;
        pointer-events: none;
        z-index: 8;
        filter: drop-shadow(0 3px 4px rgba(15, 23, 42, 0.30));
        transform-origin: 45% 80%;
        transition: transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
      }
      #btn-home:hover .sp-santa-hat {
        transform: rotate(-4deg) translateY(-1px);
      }

      /* StudyPrep harflari ustiga yopishib turgan mayin qor izi */
      #brand-title-text.sp-brand-snow {
        position: relative;
        display: inline-block;
        overflow: visible !important;
      }
      .sp-brand-snow-cap {
        position: absolute;
        top: 1px;
        left: 0;
        width: 100%;
        height: 6px;
        pointer-events: none;
        z-index: 5;
        opacity: 0.9;
        filter: drop-shadow(0 1px 1.5px rgba(14, 116, 144, 0.22));
      }
    `;
    document.head.appendChild(style);
  }

  // 2) Logo boxga kiyilgan Qorbobo shapkasi + StudyPrep harflari ustiga mayin qor izi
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

      // 36x36 logo box tepasini quchoqlab kiyib turgan (44x27) realistik Qorbobo shapkasi
      const hat = document.createElement('span');
      hat.className = 'sp-santa-hat';
      hat.setAttribute('aria-hidden', 'true');
      hat.innerHTML = `
        <svg viewBox="0 0 66 42" width="44" height="27" fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="spVelvet" x1="10" y1="30" x2="48" y2="4" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stop-color="#991B1B"/>
              <stop offset="35%" stop-color="#DC2626"/>
              <stop offset="72%" stop-color="#EF4444"/>
              <stop offset="100%" stop-color="#B91C1C"/>
            </linearGradient>
            <linearGradient id="spVelvetFold" x1="36" y1="8" x2="56" y2="26" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stop-color="#B91C1C"/>
              <stop offset="100%" stop-color="#7F1D1D"/>
            </linearGradient>
            <linearGradient id="spCuff" x1="0" y1="22" x2="0" y2="38" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stop-color="#FFFFFF"/>
              <stop offset="62%" stop-color="#F1F5F9"/>
              <stop offset="100%" stop-color="#CBD5E1"/>
            </linearGradient>
            <radialGradient id="spPom" cx="35%" cy="35%" r="65%">
              <stop offset="0%" stop-color="#FFFFFF"/>
              <stop offset="70%" stop-color="#E2E8F0"/>
              <stop offset="100%" stop-color="#94A3B8"/>
            </radialGradient>
          </defs>
          <!-- Shapkaning o'ngga qayrilib osilib turgan uch qismi -->
          <path d="M37 8 C49 6 58 13 58 24 C53 20 48 18 43 19 Z" fill="url(#spVelvetFold)"/>
          <!-- Shapkaning asosiy qizil gumbazi (logo eniga keng o'tirgan) -->
          <path d="M6 27 C9 11 22 3 38 5 C47 6 54 11 57 18 C51 13 44 13 39 16 C42 20 45 23 47 27 Z" fill="url(#spVelvet)"/>
          <path d="M13 22 C16 12 25 6.5 37 7.5" stroke="rgba(255,255,255,0.34)" stroke-width="2" stroke-linecap="round"/>
          <!-- Qayrilgan uchidagi yumshoq pom-pom -->
          <circle cx="58.5" cy="25.5" r="5.2" fill="url(#spPom)"/>
          <!-- Logo box burchaklarini quchoqlab kiyilgan keng oq mo'yna hoshiya -->
          <path d="M2 31 C2 25.5 6 23 13 23 C22 22 34 22 43 23 C50 23.2 53 25.8 53 31 C53 34.2 50 36 46 35.5 C36 33.8 19 33.8 9 35.5 C5 36 2 34.2 2 31 Z" fill="url(#spCuff)"/>
          <path d="M8 26.8 C19 25.2 35 25.2 47 26.8" stroke="#FFFFFF" stroke-width="1.4" stroke-linecap="round" opacity="0.9"/>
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
            <linearGradient id="spTxtSn" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.96"/>
              <stop offset="100%" stop-color="#BAE6FD" stop-opacity="0.78"/>
            </linearGradient>
          </defs>
          <path d="M1,8 C3.5,2.5 11,2 14.5,6.2 C11,7.6 5,8 1,8 Z" fill="url(#spTxtSn)"/>
          <path d="M21,7.5 C23.5,2.8 29,2.8 31.5,6.8 C28.5,7.8 23.5,7.8 21,7.5 Z" fill="url(#spTxtSn)"/>
          <path d="M43,7.5 C46,2.2 53,2.2 56.5,6.8 C52.5,8 46.5,8 43,7.5 Z" fill="url(#spTxtSn)"/>
          <path d="M71,7.8 C74.5,2.2 84,2.2 88.5,6.6 C84.5,8 75.5,8 71,7.8 Z" fill="url(#spTxtSn)"/>
        </svg>
      `;
      brandText.appendChild(cap);
    }
  }

  // 3) 6-qirrali haqiqiy kristall qor parchalari sprajtlari (60 FPS)
  function createCrystalSprites(isDark) {
    const sprites = [];
    const sizes = [24, 32, 40];
    const strokeCol = isDark ? 'rgba(240, 249, 255, 0.95)' : 'rgba(2, 132, 199, 0.72)';
    const glowCol   = isDark ? 'rgba(186, 230, 253, 0.55)' : 'rgba(56, 189, 248, 0.35)';

    sizes.forEach((sz, variant) => {
      const c = document.createElement('canvas');
      c.width = sz;
      c.height = sz;
      const ctx = c.getContext('2d');
      const cx = sz / 2;
      const cy = sz / 2;
      const R = sz * 0.42;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.strokeStyle = strokeCol;
      ctx.lineCap = 'round';
      ctx.shadowColor = glowCol;
      ctx.shadowBlur = isDark ? 4 : 2;
      ctx.lineWidth = Math.max(1.1, sz * 0.045);

      for (let i = 0; i < 6; i++) {
        ctx.save();
        ctx.rotate((i * Math.PI) / 3);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -R);
        ctx.stroke();

        const b1 = R * 0.62;
        const len1 = R * 0.30;
        ctx.beginPath();
        ctx.moveTo(0, -b1);
        ctx.lineTo(-len1 * 0.8, -b1 - len1 * 0.65);
        ctx.moveTo(0, -b1);
        ctx.lineTo(len1 * 0.8, -b1 - len1 * 0.65);
        ctx.stroke();

        if (variant >= 1) {
          const b2 = R * 0.34;
          const len2 = R * 0.22;
          ctx.beginPath();
          ctx.moveTo(0, -b2);
          ctx.lineTo(-len2 * 0.8, -b2 - len2 * 0.65);
          ctx.moveTo(0, -b2);
          ctx.lineTo(len2 * 0.8, -b2 - len2 * 0.65);
          ctx.stroke();
        }
        ctx.restore();
      }

      ctx.fillStyle = isDark ? '#FFFFFF' : '#E0F2FE';
      ctx.beginPath();
      ctx.arc(0, 0, Math.max(1.2, sz * 0.06), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      sprites.push(c);
    });
    return sprites;
  }

  // 4) 2 qatlamli 60 FPS parallaks qor dvigateli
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

    const darkSprites = createCrystalSprites(true);
    const lightSprites = createCrystalSprites(false);

    let isDark = document.documentElement.classList.contains('dark');
    new MutationObserver(() => {
      isDark = document.documentElement.classList.contains('dark');
    }).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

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

    const backCount = IS_MOBILE ? 28 : 54;
    const frontCount = IS_MOBILE ? 9 : 16;

    function createFlake(layer, randomY) {
      const isFront = layer === 'front';
      const isCrystal = isFront || Math.random() < 0.58;
      return {
        x: Math.random() * w,
        y: randomY ? Math.random() * h : -20 - Math.random() * 40,
        size: isFront ? (11 + Math.random() * 7) : (isCrystal ? (6.5 + Math.random() * 5.5) : (1.4 + Math.random() * 1.4)),
        isCrystal,
        spriteIdx: Math.floor(Math.random() * 3),
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * (isFront ? 0.018 : 0.012),
        vy: isFront ? (0.75 + Math.random() * 0.50) : (0.35 + Math.random() * 0.48),
        swayAmp: isFront ? (0.45 + Math.random() * 0.55) : (0.22 + Math.random() * 0.38),
        swayFreq: 0.008 + Math.random() * 0.012,
        phase: Math.random() * Math.PI * 2,
        alpha: isFront ? (0.58 + Math.random() * 0.30) : (0.42 + Math.random() * 0.40)
      };
    }

    const backFlakes = Array.from({ length: backCount }, () => createFlake('back', true));
    const frontFlakes = Array.from({ length: frontCount }, () => createFlake('front', true));

    let lastScrollY = window.scrollY;
    let scrollImpulse = 0;
    window.addEventListener('scroll', () => {
      const dy = window.scrollY - lastScrollY;
      lastScrollY = window.scrollY;
      scrollImpulse = Math.max(-2.2, Math.min(2.2, scrollImpulse - dy * 0.035));
    }, { passive: true });

    let pointerWind = 0;
    if (!IS_MOBILE) {
      window.addEventListener('mousemove', (e) => {
        pointerWind = ((e.clientX / Math.max(1, w)) - 0.5) * 0.55;
      }, { passive: true });
    }

    let rafId = null;
    let tick = 0;

    function drawFlake(ctx, f, sprites) {
      if (f.isCrystal) {
        const sp = sprites[f.spriteIdx];
        ctx.save();
        ctx.globalAlpha = f.alpha;
        ctx.translate(f.x, f.y);
        ctx.rotate(f.rot);
        ctx.drawImage(sp, -f.size / 2, -f.size / 2, f.size, f.size);
        ctx.restore();
      } else {
        ctx.fillStyle = isDark
          ? `rgba(226, 232, 240, ${f.alpha})`
          : `rgba(14, 165, 233, ${f.alpha * 0.48})`;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function step() {
      tick += 1;
      const globalWind = Math.sin(tick * 0.004) * 0.32 + pointerWind;
      scrollImpulse *= 0.9;
      const sprites = isDark ? darkSprites : lightSprites;

      bCtx.clearRect(0, 0, w, h);
      fCtx.clearRect(0, 0, w, h);

      for (let i = 0; i < backFlakes.length; i++) {
        const f = backFlakes[i];
        f.y += f.vy + scrollImpulse * 0.22;
        f.x += Math.sin(tick * f.swayFreq + f.phase) * f.swayAmp + globalWind * 0.55;
        f.rot += f.vRot;
        if (f.y > h + 16) { f.y = -14; f.x = Math.random() * w; }
        if (f.x > w + 16) f.x = -14;
        else if (f.x < -16) f.x = w + 14;
        drawFlake(bCtx, f, sprites);
      }

      for (let i = 0; i < frontFlakes.length; i++) {
        const f = frontFlakes[i];
        f.y += f.vy + scrollImpulse * 0.48;
        f.x += Math.sin(tick * f.swayFreq + f.phase) * f.swayAmp + globalWind;
        f.rot += f.vRot;
        if (f.y > h + 22) { f.y = -20; f.x = Math.random() * w; }
        if (f.x > w + 22) f.x = -20;
        else if (f.x < -22) f.x = w + 20;
        drawFlake(fCtx, f, sprites);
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
      requestIdleCallback(startSnowEngine, { timeout: 500 });
    } else {
      setTimeout(startSnowEngine, 100);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }
})();
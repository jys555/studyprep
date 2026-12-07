/**
 * StudyPrep Winter Snow Mode v2 (Apple Glassmorphism · Light & Dark Adaptive)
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

  // 1) Kartalar ustidagi nafis (11-13px, ortiqcha qalin emas) 2 qavatli organik qor uyumi SVG
  // MUHIM: encodeURIComponent bilan kodlanadi, aks holda Chrome CSS url() ni o'qimaydi!
  function makeSnowCapUri(variant, isDark) {
    const topC = isDark ? '#FFFFFF' : '#FFFFFF';
    const midC = isDark ? '#E2E8F0' : '#E0F2FE';
    const botC = isDark ? '#94A3B8' : '#7DD3FC';
    const hiOp = isDark ? '0.95' : '0.98';

    // 3 xil tabiiy to'lqinli, burchaklarga mayin egilib tushuvchi qor chizig'i
    const shapes = [
      {
        main: 'M2,13 C2,8 14,5 38,6 C68,7 84,2 126,3 C166,4 188,8 228,5 C266,2 302,5 336,6 C368,7 390,4 406,7 C414,8.5 418,11 418,13 C404,13 394,10.5 376,11.5 C352,12.8 334,10 304,11.2 C272,12.5 248,9.8 216,11.4 C180,13 154,9.8 118,11.2 C82,12.6 56,9.8 28,11.4 C14,12.2 6,13 2,13 Z',
        hi:   'M14,8.2 C42,6.5 84,3.4 126,4.2 C164,5 190,8.5 228,6.2 C266,3.6 306,6 344,7 C374,7.8 394,5.8 408,8.5'
      },
      {
        main: 'M2,13 C4,9 18,4 48,4.5 C80,5 104,8.5 142,6.5 C182,4.2 212,2 256,4 C298,6 324,8.5 360,5.5 C386,3.5 408,6.5 418,13 C402,12.5 388,10.2 366,11.4 C338,12.8 312,10.2 280,11.5 C244,12.8 214,9.8 178,11.3 C140,12.8 110,10 74,11.4 C42,12.6 18,10.8 2,13 Z',
        hi:   'M16,7.5 C50,5.2 92,7.8 142,7.2 C184,5.2 214,3.2 256,5 C296,6.8 326,8.8 362,6.4 C384,4.8 402,7.2 410,9.5'
      },
      {
        main: 'M2,13 C5,8.5 22,5.5 56,7 C94,8.5 122,2.5 164,3.5 C206,4.5 234,8.2 276,6 C316,3.8 350,2.5 384,5.5 C404,7.2 415,9.5 418,13 C400,12.4 380,10 352,11.4 C320,12.8 292,10.2 258,11.5 C222,12.8 190,9.8 154,11.2 C116,12.6 86,10.2 50,11.5 C26,12.4 12,11.5 2,13 Z',
        hi:   'M16,8.5 C52,7.6 92,8.8 128,5 C164,4.4 202,6.2 238,8 C278,7 318,4.2 356,4.5 C382,5.2 398,7.2 410,9.5'
      }
    ];

    const s = shapes[variant % shapes.length];
    const svg =
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 15" preserveAspectRatio="none">` +
      `<defs>` +
      `<linearGradient id="sg" x1="0" y1="0" x2="0" y2="1">` +
      `<stop offset="0%" stop-color="${topC}" stop-opacity="${hiOp}"/>` +
      `<stop offset="68%" stop-color="${midC}" stop-opacity="0.92"/>` +
      `<stop offset="100%" stop-color="${botC}" stop-opacity="0.65"/>` +
      `</linearGradient>` +
      `</defs>` +
      `<path d="${s.main}" fill="url(#sg)"/>` +
      `<path d="${s.hi}" fill="none" stroke="#FFFFFF" stroke-width="1.2" stroke-linecap="round" opacity="${isDark ? '0.75' : '0.9'}"/>` +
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
        --sp-snow-shadow: drop-shadow(0 3px 4px rgba(14, 116, 144, 0.20));
        --sp-frost-rim: rgba(125, 211, 252, 0.50);
        --sp-card-frost-border: rgba(186, 230, 253, 0.72);
        --sp-ground-drift: linear-gradient(to top, rgba(186, 230, 253, 0.55), rgba(255, 255, 255, 0));
      }
      html.dark {
        --sp-snow-cap-1: ${makeSnowCapUri(0, true)};
        --sp-snow-cap-2: ${makeSnowCapUri(1, true)};
        --sp-snow-cap-3: ${makeSnowCapUri(2, true)};
        --sp-snow-shadow: drop-shadow(0 3px 7px rgba(186, 230, 253, 0.32));
        --sp-frost-rim: rgba(186, 230, 253, 0.26);
        --sp-card-frost-border: rgba(186, 230, 253, 0.24);
        --sp-ground-drift: linear-gradient(to top, rgba(226, 232, 240, 0.14), rgba(15, 23, 42, 0));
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

      /* Asosiy kartalar ustida nafis, realistik qor uyumlari (test variantlariga tegmaydi) */
      #view-subjects > .glass-card,
      #subjects-grid > .glass-card,
      #topics-grid > .glass-card,
      #brain-hub > .glass-card,
      #brain-games-grid > .glass-card,
      #leaderboard-podium > .glass-card {
        position: relative;
        overflow: visible !important;
        border-top-color: var(--sp-card-frost-border);
      }

      @keyframes spSnowSettle {
        from { opacity: 0; transform: scaleY(0.3); }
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
        top: -6px;
        left: 6px;
        right: 6px;
        height: 12px;
        background-image: var(--sp-snow-cap-1);
        background-size: 100% 100%;
        background-repeat: no-repeat;
        pointer-events: none;
        z-index: 4;
        filter: var(--sp-snow-shadow);
        transform-origin: bottom center;
        animation: spSnowSettle 0.85s cubic-bezier(0.22, 1, 0.36, 1) both;
      }

      #subjects-grid > .glass-card:nth-child(3n+2)::before,
      #topics-grid > .glass-card:nth-child(3n+2)::before,
      #brain-games-grid > .glass-card:nth-child(3n+2)::before,
      #leaderboard-podium > .glass-card:nth-child(2)::before {
        background-image: var(--sp-snow-cap-2);
        height: 13px;
      }

      #subjects-grid > .glass-card:nth-child(3n)::before,
      #topics-grid > .glass-card:nth-child(3n)::before,
      #brain-games-grid > .glass-card:nth-child(3n)::before,
      #leaderboard-podium > .glass-card:nth-child(3)::before {
        background-image: var(--sp-snow-cap-3);
        height: 11px;
      }

      /* Logo box eniga to'liq mos kiyilgan realistik Qorbobo shapkasi */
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
        top: -14px;
        left: -4px;
        width: 44px;
        height: 27px;
        pointer-events: none;
        z-index: 8;
        filter: drop-shadow(0 3px 4px rgba(15, 23, 42, 0.32));
        transform-origin: 50% 85%;
        transition: transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
      }
      #btn-home:hover .sp-santa-hat {
        transform: rotate(-4deg) translateY(-1px);
      }

      /* StudyPrep harflari ustidagi mayin, boxsiz qor izi */
      #brand-title-text.sp-brand-snow {
        position: relative;
        display: inline-block;
        overflow: visible !important;
      }
      .sp-brand-snow-cap {
        position: absolute;
        top: -2px;
        left: 0;
        width: 100%;
        height: 7px;
        pointer-events: none;
        z-index: 5;
        filter: drop-shadow(0 1px 2px rgba(14, 116, 144, 0.25));
      }
    `;
    document.head.appendChild(style);
  }

  // 2) Logo ustiga eniga mos Qorbobo shapkasi + StudyPrep harflari ustiga mayin qor izi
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

      // 36px logo box eniga to'liq o'tiradigan (44x27), uchi o'ngga qayrilgan realistik Qorbobo shapkasi
      const hat = document.createElement('span');
      hat.className = 'sp-santa-hat';
      hat.setAttribute('aria-hidden', 'true');
      hat.innerHTML = `
        <svg viewBox="0 0 64 40" width="44" height="27" fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="spVelvet" x1="12" y1="30" x2="48" y2="4" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stop-color="#991B1B"/>
              <stop offset="35%" stop-color="#DC2626"/>
              <stop offset="72%" stop-color="#EF4444"/>
              <stop offset="100%" stop-color="#B91C1C"/>
            </linearGradient>
            <linearGradient id="spVelvetFold" x1="36" y1="8" x2="54" y2="24" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stop-color="#B91C1C"/>
              <stop offset="100%" stop-color="#7F1D1D"/>
            </linearGradient>
            <linearGradient id="spCuff" x1="0" y1="22" x2="0" y2="35" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stop-color="#FFFFFF"/>
              <stop offset="65%" stop-color="#F1F5F9"/>
              <stop offset="100%" stop-color="#CBD5E1"/>
            </linearGradient>
            <radialGradient id="spPom" cx="35%" cy="35%" r="65%">
              <stop offset="0%" stop-color="#FFFFFF"/>
              <stop offset="70%" stop-color="#E2E8F0"/>
              <stop offset="100%" stop-color="#94A3B8"/>
            </radialGradient>
          </defs>
          <!-- Shapkaning o'ngga qayrilgan uch qismi (orqa qatlam) -->
          <path d="M35 8 C47 6 56 12 56 22 C52 19 47 17 42 18 Z" fill="url(#spVelvetFold)"/>
          <!-- Shapkaning asosiy qizil gumbazi (logo eniga mos) -->
          <path d="M7 27 C10 12 22 3 37 5 C45 6 52 10 55 17 C49 12 42 12 37 15 C39 19 41 23 42 27 Z" fill="url(#spVelvet)"/>
          <!-- Yumshoq mato yorug'ligi -->
          <path d="M13 22 C16 12 25 6.5 36 7.5" stroke="rgba(255,255,255,0.34)" stroke-width="2" stroke-linecap="round"/>
          <!-- Qayrilgan uchidagi yumshoq pom-pom -->
          <circle cx="56.5" cy="23" r="5" fill="url(#spPom)"/>
          <!-- Logo tepasini quchoqlab turgan yumshoq oq mo'yna hoshiya -->
          <path d="M4 28 C4 24.2 8 22.8 14 23 C22 22.2 31 22.2 39 23 C45 23.2 48 24.8 48 28 C48 31.2 44.5 32.8 39 32.5 C31 31.8 21 31.8 13 32.5 C7.5 32.8 4 31.2 4 28 Z" fill="url(#spCuff)"/>
          <path d="M9 26.2 C18 25 32 25 43 26.2" stroke="#FFFFFF" stroke-width="1.3" stroke-linecap="round" opacity="0.85"/>
        </svg>
      `;
      wrap.appendChild(hat);
    }

    const brandText = document.getElementById('brand-title-text');
    if (brandText && !brandText.querySelector('.sp-brand-snow-cap')) {
      brandText.classList.add('sp-brand-snow');
      // Boxsiz, faqat baland harflar (S, t, d, P) tepasida mayin erib turgan 4 ta alohida qor parchasi
      const cap = document.createElement('span');
      cap.className = 'sp-brand-snow-cap';
      cap.setAttribute('aria-hidden', 'true');
      cap.innerHTML = `
        <svg viewBox="0 0 120 10" width="100%" height="7" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="spTxtSn" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.95"/>
              <stop offset="100%" stop-color="#BAE6FD" stop-opacity="0.78"/>
            </linearGradient>
          </defs>
          <!-- S harfi usti -->
          <path d="M2,7 C4,2.5 11,2 14,5.5 C11,6.8 6,7.2 2,7 Z" fill="url(#spTxtSn)"/>
          <!-- t harfi usti -->
          <path d="M22,6.5 C24,2.5 29,2.5 31,6 C28,7 24,7 22,6.5 Z" fill="url(#spTxtSn)"/>
          <!-- d harfi usti -->
          <path d="M44,6.5 C46.5,2 53,2 56,6 C52,7.2 47,7 44,6.5 Z" fill="url(#spTxtSn)"/>
          <!-- P harfi usti -->
          <path d="M72,6.8 C75,2 84,2 88,5.8 C84,7.2 76,7.2 72,6.8 Z" fill="url(#spTxtSn)"/>
        </svg>
      `;
      brandText.appendChild(cap);
    }
  }

  // 3) 6-qirrali haqiqiy kristall qor parchalari sprajtlarini oldindan chizish (60 FPS)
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

        // Asosiy kristall nuri
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -R);
        ctx.stroke();

        // Tashqi shoxchalar
        const b1 = R * 0.62;
        const len1 = R * 0.30;
        ctx.beginPath();
        ctx.moveTo(0, -b1);
        ctx.lineTo(-len1 * 0.8, -b1 - len1 * 0.65);
        ctx.moveTo(0, -b1);
        ctx.lineTo(len1 * 0.8, -b1 - len1 * 0.65);
        ctx.stroke();

        // Ichki nozik shoxchalar (variant 1 va 2 da)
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

      // Markaziy kristall nuqta
      ctx.fillStyle = isDark ? '#FFFFFF' : '#E0F2FE';
      ctx.beginPath();
      ctx.arc(0, 0, Math.max(1.2, sz * 0.06), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      sprites.push(c);
    });
    return sprites;
  }

  // 4) 2 qatlamli 60 FPS parallaks qor dvigateli (haqiqiy aylanuvchi kristallar + mayda qor donalari)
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
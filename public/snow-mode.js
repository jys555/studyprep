/**
 * StudyPrep Winter Snow Mode v4 (Apple Glassmorphism · Light & Dark Adaptive)
 * Maketdagi kabi chap va o'ng burchaklarda alohida hajmli qor uyumlari (::before + ::after),
 * cho'zilmaydigan tabiiy proporsiya, logoni to'smaydigan shapka va 6-qirrali kristall qor.
 * Deploy: public/snow-mode.js (Firebase Hosting)
 */
(function () {
  'use strict';
  if (window.__SP_SNOW_INIT__) return;
  window.__SP_SNOW_INIT__ = true;

  const REDUCED_MOTION = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const IS_MOBILE = window.innerWidth < 768;

  // 1) Maketdagi kabi alohida CHAP va O'NG burchak qor uyumlari (cho'zilmaydi — haqiqiy yumshoq hajmli shakl!)
  function makeCornerDriftUri(side, isDark) {
    const cTop = '#FFFFFF';
    const cMid = isDark ? '#E8F2FC' : '#EFF7FF';
    const cBot = isDark ? '#94B8D8' : '#A5D8F3';
    const cRim = isDark ? 'rgba(186,230,253,0.45)' : 'rgba(56,189,248,0.28)';

    // Chap burchak uyumi (140x36): chap rounded burchakdan pastga mayin oqib tushadi, o'ngga qarab silliq yo'qoladi
    const leftSvg =
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 36">` +
      `<defs>` +
      `<linearGradient id="sl" x1="0" y1="0" x2="0" y2="1">` +
      `<stop offset="0%" stop-color="${cTop}"/>` +
      `<stop offset="56%" stop-color="${cMid}"/>` +
      `<stop offset="100%" stop-color="${cBot}"/>` +
      `</linearGradient>` +
      `</defs>` +
      `<path d="M2,31 C1,20 3,12 10,8 C18,3.5 32,2 46,4.5 C57,6.5 65,10 78,8.5 C92,7 104,9.5 116,13 C124,15.5 130,17 134,18.5 C127,20.5 117,19.2 106,20.5 C92,22 81,25 66,22.2 C52,19.5 39,18.5 27,21.5 C16,24.2 8,27 2,31 Z" fill="url(#sl)" stroke="${cRim}" stroke-width="0.8"/>` +
      `<path d="M12,11 C22,5.8 36,4.6 48,7 C58,9 68,11.5 82,10.5 C95,9.6 106,12 117,15" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" opacity="${isDark ? '0.85' : '0.96'}"/>` +
      `</svg>`;

    // O'ng burchak uyumi (160x38): o'ng burchakda kattaroq, yumshoq 2 tepalikli qor to'plami, o'ng burchakdan pastga mayin egiladi
    const rightSvg =
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 38">` +
      `<defs>` +
      `<linearGradient id="sr" x1="0" y1="0" x2="0" y2="1">` +
      `<stop offset="0%" stop-color="${cTop}"/>` +
      `<stop offset="56%" stop-color="${cMid}"/>` +
      `<stop offset="100%" stop-color="${cBot}"/>` +
      `</linearGradient>` +
      `</defs>` +
      `<path d="M6,19 C14,14 26,11.5 38,12 C51,12.5 60,7.5 76,5.5 C92,3.5 106,6.5 118,5.5 C132,4.2 145,7 152,13 C157,17.5 159,24.5 158,33 C152,27 146,23 136,23.5 C124,24 114,27.5 98,24.5 C83,21.8 70,20.5 55,23 C41,25.2 28,22.2 16,21.5 C10,21.2 7,20.2 6,19 Z" fill="url(#sr)" stroke="${cRim}" stroke-width="0.8"/>` +
      `<path d="M22,15.5 C36,13.5 50,14 66,9.5 C80,6 96,7.5 114,7.8 C130,8 142,10.5 149,16.5" fill="none" stroke="#FFFFFF" stroke-width="2.1" stroke-linecap="round" opacity="${isDark ? '0.85' : '0.96'}"/>` +
      `</svg>`;

    return `url("data:image/svg+xml,${encodeURIComponent(side === 'left' ? leftSvg : rightSvg)}")`;
  }

  function injectStyles() {
    const style = document.createElement('style');
    style.id = 'sp-snow-mode-style';
    style.textContent = `
      :root {
        --sp-drift-l: ${makeCornerDriftUri('left', false)};
        --sp-drift-r: ${makeCornerDriftUri('right', false)};
        --sp-drift-shadow: drop-shadow(0 4px 6px rgba(14, 116, 144, 0.16));
        --sp-frost-rim: rgba(125, 211, 252, 0.50);
        --sp-ground-drift: linear-gradient(to top, rgba(186, 230, 253, 0.52), rgba(255, 255, 255, 0));
      }
      html.dark {
        --sp-drift-l: ${makeCornerDriftUri('left', true)};
        --sp-drift-r: ${makeCornerDriftUri('right', true)};
        --sp-drift-shadow: drop-shadow(0 4px 10px rgba(186, 230, 253, 0.28));
        --sp-frost-rim: rgba(186, 230, 253, 0.25);
        --sp-ground-drift: linear-gradient(to top, rgba(226, 232, 240, 0.12), rgba(15, 23, 42, 0));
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

      /* Asosiy kartalar: Fanlar, Mavzular, Brain Games va Leaderboard */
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
      }

      @keyframes spDriftPop {
        from { opacity: 0; transform: translateY(-2px) scaleY(0.5); }
        to   { opacity: 1; transform: translateY(0) scaleY(1); }
      }

      /* CHAP burchakdagi alohida yumshoq qor uyumi (cho'zilmaydi — o'rtada toza shisha ochiq qoladi!) */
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
        top: -9px;
        left: -2px;
        width: 112px;
        height: 29px;
        background-image: var(--sp-drift-l);
        background-size: contain;
        background-position: left top;
        background-repeat: no-repeat;
        pointer-events: none;
        z-index: 6;
        filter: var(--sp-drift-shadow);
        transform-origin: left top;
        animation: spDriftPop 0.8s cubic-bezier(0.22, 1, 0.36, 1) both;
      }

      /* O'NG burchakdagi alohida kattaroq yumshoq qor uyumi (maketdagi kabi asimmetrik muvozanat) */
      #view-subjects > .glass-card::after,
      #subjects-grid > .glass-card::after,
      #view-topics > .glass-card::after,
      #topics-grid > .glass-card::after,
      #brain-hub > .glass-card::after,
      #brain-games-grid > .glass-card::after,
      #leaderboard-list::after,
      #my-rank-card::after {
        content: '';
        position: absolute;
        top: -10px;
        right: -2px;
        width: 132px;
        height: 31px;
        background-image: var(--sp-drift-r);
        background-size: contain;
        background-position: right top;
        background-repeat: no-repeat;
        pointer-events: none;
        z-index: 6;
        filter: var(--sp-drift-shadow);
        transform-origin: right top;
        animation: spDriftPop 0.9s cubic-bezier(0.22, 1, 0.36, 1) both;
      }

      /* Ba'zi kartalarda tabiiy xilma-xillik: 2-kartada chap uyum biroz kichikroq, 3-kartada o'ng uyum asosiy */
      #subjects-grid > .glass-card:nth-child(2n)::before,
      #topics-grid > .glass-card:nth-child(2n)::before,
      #brain-games-grid > .glass-card:nth-child(2n)::before {
        width: 88px;
        height: 24px;
        top: -7px;
      }
      #subjects-grid > .glass-card:nth-child(3n)::after,
      #topics-grid > .glass-card:nth-child(3n)::after {
        width: 102px;
        height: 25px;
        top: -8px;
      }

      /* Podium kartalari tor bo'lgani uchun bitta ixcham uyum */
      #leaderboard-podium .glass-card::before {
        width: 72px;
        height: 20px;
        top: -6px;
        left: -1px;
      }

      @media (max-width: 640px) {
        #view-subjects > .glass-card::before,
        #subjects-grid > .glass-card::before,
        #view-topics > .glass-card::before,
        #topics-grid > .glass-card::before,
        #brain-hub > .glass-card::before,
        #brain-games-grid > .glass-card::before,
        #leaderboard-list::before,
        #my-rank-card::before {
          width: 86px;
          height: 23px;
          top: -7px;
        }
        #view-subjects > .glass-card::after,
        #subjects-grid > .glass-card::after,
        #view-topics > .glass-card::after,
        #topics-grid > .glass-card::after,
        #brain-hub > .glass-card::after,
        #brain-games-grid > .glass-card::after,
        #leaderboard-list::after,
        #my-rank-card::after {
          width: 104px;
          height: 25px;
          top: -8px;
        }
      }

      /* Logo tepa chetiga aniq o'tirgan (logoni to'smaydigan!) Qorbobo shapkasi */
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
        left: -2px;
        width: 40px;
        height: 20px;
        pointer-events: none;
        z-index: 8;
        filter: drop-shadow(0 2px 3px rgba(15, 23, 42, 0.28));
        transform-origin: 45% 90%;
        transition: transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
      }
      #btn-home:hover .sp-santa-hat {
        transform: rotate(-4deg) translateY(-1px);
      }

      /* StudyPrep yozuvi ustidagi tabiiy, hajmli mini qor uyumi (S va P harflari ustida) */
      #brand-title-text.sp-brand-snow:not(.hidden) {
        position: relative;
        display: inline-block;
        overflow: visible !important;
      }
      #brand-title-text.sp-brand-snow.hidden {
        display: none !important;
      }
      @media (min-width: 640px) {
        #brand-title-text.sp-brand-snow.sm\\:inline {
          display: inline-block !important;
        }
      }
      .sp-brand-drift {
        position: absolute;
        top: -2px;
        left: -1px;
        width: 30px;
        height: 10px;
        pointer-events: none;
        z-index: 5;
        filter: drop-shadow(0 1.5px 2px rgba(14, 116, 144, 0.24));
      }
      .sp-brand-drift-2 {
        position: absolute;
        top: -1px;
        left: 52px;
        width: 22px;
        height: 8px;
        pointer-events: none;
        z-index: 5;
        filter: drop-shadow(0 1.5px 2px rgba(14, 116, 144, 0.24));
      }
    `;
    document.head.appendChild(style);
  }

  // 2) Logo tepasiga logoni to'smaydigan Qorbobo shapkasi + StudyPrep ustiga 2 ta tabiiy mini qor uyumi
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

      // Pastki oq hoshiyasi faqat logo tepa 4-5px chetiga o'tiradi, ichidagi S logoni aslo to'smaydi!
      const hat = document.createElement('span');
      hat.className = 'sp-santa-hat';
      hat.setAttribute('aria-hidden', 'true');
      hat.innerHTML = `
        <svg viewBox="0 0 64 32" width="40" height="20" fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="spVelvet" x1="8" y1="24" x2="46" y2="2" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stop-color="#991B1B"/>
              <stop offset="40%" stop-color="#DC2626"/>
              <stop offset="78%" stop-color="#EF4444"/>
              <stop offset="100%" stop-color="#B91C1C"/>
            </linearGradient>
            <linearGradient id="spCuff" x1="0" y1="20" x2="0" y2="30" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stop-color="#FFFFFF"/>
              <stop offset="68%" stop-color="#F1F5F9"/>
              <stop offset="100%" stop-color="#CBD5E1"/>
            </linearGradient>
            <radialGradient id="spPom" cx="35%" cy="35%" r="65%">
              <stop offset="0%" stop-color="#FFFFFF"/>
              <stop offset="75%" stop-color="#E2E8F0"/>
              <stop offset="100%" stop-color="#94A3B8"/>
            </radialGradient>
          </defs>
          <!-- Qayrilgan uch orqa qismi -->
          <path d="M36 5 C48 4 56 10 57 19 C52 15.5 47 14 42 15 Z" fill="#991B1B"/>
          <!-- Asosiy qizil gumbaz (logo eniga mos) -->
          <path d="M6 23 C9 9 22 1.5 37 3 C46 4 53 8.5 56 14.5 C50 10.5 43 10.5 38 13 C41 16.5 44 19.5 46 23 Z" fill="url(#spVelvet)"/>
          <path d="M13 18 C16 9.5 25 4.8 36 5.5" stroke="rgba(255,255,255,0.35)" stroke-width="1.8" stroke-linecap="round"/>
          <!-- Qayrilgan uchidagi pom-pom -->
          <circle cx="57.5" cy="20" r="4.5" fill="url(#spPom)"/>
          <!-- Logo tepa qirrasini quchoqlovchi ixcham yumshoq mo'yna hoshiya -->
          <path d="M3 25 C3 21.6 7 20 13 20 C22 19.4 33 19.4 42 20 C48 20.2 51 22 51 25 C51 27.6 48 29 44 28.6 C34 27.4 20 27.4 10 28.6 C6 29 3 27.6 3 25 Z" fill="url(#spCuff)"/>
        </svg>
      `;
      wrap.appendChild(hat);
    }

    const brandText = document.getElementById('brand-title-text');
    if (brandText && !brandText.querySelector('.sp-brand-drift')) {
      brandText.classList.add('sp-brand-snow');

      const d1 = document.createElement('span');
      d1.className = 'sp-brand-drift';
      d1.setAttribute('aria-hidden', 'true');
      d1.innerHTML = `
        <svg viewBox="0 0 40 14" width="30" height="10" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="spBd1" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#FFFFFF"/>
              <stop offset="100%" stop-color="#BAE6FD"/>
            </linearGradient>
          </defs>
          <path d="M2,11 C3,5 9,2 17,3.5 C24,4.8 30,2.5 36,6.5 C38,8 38.5,10 37,11 C32,12 26,9.5 19,10.8 C12,12 6,10.5 2,11 Z" fill="url(#spBd1)"/>
        </svg>
      `;
      brandText.appendChild(d1);

      const d2 = document.createElement('span');
      d2.className = 'sp-brand-drift-2';
      d2.setAttribute('aria-hidden', 'true');
      d2.innerHTML = `
        <svg viewBox="0 0 30 12" width="22" height="8" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="spBd2" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#FFFFFF"/>
              <stop offset="100%" stop-color="#BAE6FD"/>
            </linearGradient>
          </defs>
          <path d="M2,9.5 C4,4 11,2 18,3.8 C24,5.2 27.5,7 28,9.5 C23,10.8 16,8.8 10,10 C6,10.8 3,10 2,9.5 Z" fill="url(#spBd2)"/>
        </svg>
      `;
      brandText.appendChild(d2);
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
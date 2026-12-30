/* StudyPrep Onboarding v26 — Zero-Flash Boot Splash & Synced rAF Ambient Carousel */
(function initStudyPrepOnboarding() {
  let bootStart = 0;
  let playStarted = false;
  let pendingGuestDismiss = false;
  let exitScheduled = false;
  const signedInBoot = document.documentElement.classList.contains('sp-boot-signed-in');
  let bootDismissed = signedInBoot;
  const _sp = document.getElementById('sp-boot-splash');

  function runGuestExit() {
    if (exitScheduled) return;
    exitScheduled = true;
    const splash = document.getElementById('sp-boot-splash');
    const stage = document.getElementById('auth-cards-stage');
    const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const minHold = reducedMotion ? 0 : 2150;
    const elapsed = bootStart > 0 ? (performance.now() - bootStart) : 0;
    const waitMs = Math.max(0, minHold - elapsed);

    if (stage) {
      stage.classList.add('is-pre');
      stage.classList.remove('is-ready');
    }

    setTimeout(() => {
      if (splash) splash.classList.add('is-exiting');
      if (stage) {
        setTimeout(() => {
          stage.classList.remove('is-pre');
          stage.classList.add('is-ready');
          if (typeof startCarouselCb === 'function') startCarouselCb();
        }, reducedMotion ? 0 : 180);
      }
      setTimeout(() => {
        if (splash) splash.classList.add('is-gone');
      }, reducedMotion ? 0 : 580);
    }, waitMs);
  }

  if (signedInBoot) {
    if (_sp) _sp.classList.add('is-gone');
  } else if (_sp) {
    let imgReady = false;
    const beginPlayingOnVisibleFrame = () => {
      if (playStarted || exitScheduled) return;
      if (document.visibilityState === 'hidden') return;
      playStarted = true;
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          if (exitScheduled) return;
          bootStart = performance.now();
          _sp.classList.add('is-playing');
          if (pendingGuestDismiss) runGuestExit();
        });
      });
    };
    const markImgReady = () => {
      if (imgReady) return;
      imgReady = true;
      if (document.visibilityState === 'hidden') {
        const onVis = () => {
          if (document.visibilityState !== 'hidden') {
            document.removeEventListener('visibilitychange', onVis);
            beginPlayingOnVisibleFrame();
          }
        };
        document.addEventListener('visibilitychange', onVis);
      } else {
        beginPlayingOnVisibleFrame();
      }
    };
    const bgImg = _sp.querySelector('.sp-boot-bg-img');
    if (bgImg && bgImg.complete && bgImg.naturalWidth > 0) {
      markImgReady();
    } else if (bgImg && typeof bgImg.decode === 'function') {
      bgImg.decode().then(markImgReady).catch(markImgReady);
      setTimeout(markImgReady, 450);
    } else {
      markImgReady();
    }
  }

  const slides = [
    {
      badge: 'Topic Quizzes',
      title: 'Study smarter for every exam',
      desc: 'Master core subjects with focused practice tests, instant explanations, and targeted error review.',
      glow: 'radial-gradient(circle at 28% 35%, rgba(124, 58, 237, 0.26), transparent 55%), radial-gradient(circle at 78% 72%, rgba(79, 70, 229, 0.20), transparent 52%)'
    },
    {
      badge: 'Brain Games',
      title: 'Sharpen your logic every day',
      desc: 'Take a quick study break with logic puzzles built to boost speed, focus, and pattern recognition.',
      glow: 'radial-gradient(circle at 28% 35%, rgba(56, 189, 248, 0.22), transparent 55%), radial-gradient(circle at 78% 72%, rgba(99, 102, 241, 0.22), transparent 52%)'
    },
    {
      badge: 'Weekly Cup',
      title: 'Compete across your campus',
      desc: 'Climb group, faculty, and university leaderboards and unlock 4-tier weekly championship badges.',
      glow: 'radial-gradient(circle at 28% 35%, rgba(245, 158, 11, 0.20), transparent 55%), radial-gradient(circle at 78% 72%, rgba(124, 58, 237, 0.22), transparent 52%)'
    },
    {
      badge: 'Progress & Streaks',
      title: 'Track your mastery in real time',
      desc: 'Monitor subject accuracy, daily study streaks, and recent attempts in one clean dashboard.',
      glow: 'radial-gradient(circle at 28% 35%, rgba(16, 185, 129, 0.20), transparent 55%), radial-gradient(circle at 78% 72%, rgba(79, 70, 229, 0.22), transparent 52%)'
    }
  ];

  let startCarouselCb = null;

  function dismissBootSplash(isLoggedIn) {
    const splash = document.getElementById('sp-boot-splash');
    if (isLoggedIn) {
      bootDismissed = true;
      exitScheduled = true;
      if (splash) splash.classList.add('is-gone');
      return;
    }
    if (bootDismissed) return;
    bootDismissed = true;

    if (splash && splash.classList.contains('is-gone')) {
      splash.classList.remove('is-gone');
    }

    // Wait until .is-playing has actually painted on a visible frame before starting the 2150ms hold
    if (bootStart > 0) {
      runGuestExit();
    } else {
      pendingGuestDismiss = true;
    }
  }

  // Expose resolver for onAuthStateChanged in index.html
  window.__spResolveBootSplash = dismissBootSplash;

  // Failsafe so boot curtain never gets stuck if Firebase is offline
  setTimeout(() => dismissBootSplash(false), 4500);

  function bootCarousel() {
    const modal = document.getElementById('auth-modal');
    const box = document.getElementById('auth-carousel');
    const stage = document.getElementById('auth-cards-stage');
    const ambientGlow = document.getElementById('auth-ambient-glow');
    if (!modal || !box) return;

    const cardBgs = Array.from(box.querySelectorAll('[data-auth-slide-bg]'));
    const ambientBgs = Array.from(document.querySelectorAll('[data-auth-ambient-bg]'));
    const storyBtns = Array.from(box.querySelectorAll('[data-auth-dot]'));
    const storyFills = storyBtns.map((btn) => btn.querySelector('.sp-onb-story-fill'));
    const copyWrap = document.getElementById('auth-slide-copy');
    const badgeEl = document.getElementById('auth-slide-badge');
    const titleEl = document.getElementById('auth-slide-title');
    const descEl = document.getElementById('auth-slide-desc');

    const SLIDE_MS = 5200;
    let cur = 0;
    let elapsed = 0;
    let lastTs = 0;
    let paused = false;
    let rafId = null;
    let copyTimer = null;

    function updateBars() {
      const pct = Math.min(1, Math.max(0, elapsed / SLIDE_MS));
      storyFills.forEach((fill, i) => {
        if (!fill) return;
        if (i < cur) fill.style.transform = 'scaleX(1)';
        else if (i === cur) fill.style.transform = `scaleX(${pct.toFixed(4)})`;
        else fill.style.transform = 'scaleX(0)';
      });
    }

    function stopLoop() {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      lastTs = 0;
    }

    function tick(ts) {
      if (modal.classList.contains('hidden')) {
        stopLoop();
        return;
      }
      if (!lastTs) lastTs = ts;
      const dt = Math.min(ts - lastTs, 120);
      lastTs = ts;

      if (!paused) {
        elapsed += dt;
        if (elapsed >= SLIDE_MS) {
          showSlide(cur + 1, false);
          return;
        }
        updateBars();
      }
      rafId = requestAnimationFrame(tick);
    }

    function startLoop() {
      stopLoop();
      if (modal.classList.contains('hidden')) return;
      lastTs = 0;
      rafId = requestAnimationFrame(tick);
    }

    function showSlide(idx, instantCopy) {
      cur = (idx + slides.length) % slides.length;
      elapsed = 0;

      cardBgs.forEach((img, i) => {
        img.classList.remove('is-active');
        if (i === cur) {
          void img.offsetWidth;
          img.classList.add('is-active');
        }
      });

      ambientBgs.forEach((img, i) => {
        img.classList.toggle('opacity-100', i === cur);
        img.classList.toggle('opacity-0', i !== cur);
      });

      storyBtns.forEach((btn, i) => {
        btn.setAttribute('aria-selected', i === cur ? 'true' : 'false');
      });

      const s = slides[cur];
      if (ambientGlow && s.glow) ambientGlow.style.background = s.glow;

      if (copyWrap) {
        if (copyTimer) { clearTimeout(copyTimer); copyTimer = null; }
        if (instantCopy) {
          if (badgeEl) badgeEl.textContent = s.badge;
          if (titleEl) titleEl.textContent = s.title;
          if (descEl) descEl.textContent = s.desc;
          copyWrap.classList.remove('opacity-0', 'translate-y-1.5');
        } else {
          copyWrap.classList.add('opacity-0', 'translate-y-1.5');
          copyTimer = setTimeout(() => {
            if (badgeEl) badgeEl.textContent = s.badge;
            if (titleEl) titleEl.textContent = s.title;
            if (descEl) descEl.textContent = s.desc;
            copyWrap.classList.remove('opacity-0', 'translate-y-1.5');
          }, 150);
        }
      }

      updateBars();
      startLoop();
    }

    startCarouselCb = () => showSlide(0, true);

    storyBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        paused = false;
        box.classList.remove('is-paused');
        showSlide(Number(btn.dataset.authDot || 0), false);
      });
    });

    let touchStartX = 0;
    box.addEventListener('pointerdown', (e) => {
      if (e.target.closest('[data-auth-dot]')) return;
      paused = true;
      box.classList.add('is-paused');
    });
    const releaseHold = () => {
      if (!paused) return;
      paused = false;
      box.classList.remove('is-paused');
    };
    window.addEventListener('pointerup', releaseHold);
    window.addEventListener('pointercancel', releaseHold);

    box.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches && e.changedTouches[0] ? e.changedTouches[0].clientX : 0;
    }, { passive: true });
    box.addEventListener('touchend', (e) => {
      const dx = (e.changedTouches && e.changedTouches[0] ? e.changedTouches[0].clientX : 0) - touchStartX;
      releaseHold();
      if (Math.abs(dx) > 42) showSlide(cur + (dx < 0 ? 1 : -1), false);
    }, { passive: true });

    let wasHidden = modal.classList.contains('hidden');
    const obs = new MutationObserver(() => {
      const isHidden = modal.classList.contains('hidden');
      if (wasHidden && !isHidden) {
        paused = false;
        box.classList.remove('is-paused');
        // If user logged out later (boot splash already gone), reveal immediately
        if (bootDismissed && stage) {
          stage.classList.remove('is-pre');
          stage.classList.add('is-ready');
          showSlide(0, true);
        }
      } else if (!wasHidden && isHidden) {
        stopLoop();
      }
      wasHidden = isHidden;
    });
    obs.observe(modal, { attributes: true, attributeFilter: ['class'] });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootCarousel);
  } else {
    bootCarousel();
  }
})();

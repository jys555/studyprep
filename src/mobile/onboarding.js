// StudyPrep Mobile Onboarding (<1024px) — Full-Bleed 4-Slide Story + CTA -> Quick Auth -> Email Auth
import {
  auth,
  googleProvider,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  signInWithPopup,
  signInWithRedirect,
  sendPasswordResetEmail
} from '../shared/firebase.js';
import { state, app } from '../shared/state.js';
import { sendEmailOtp, verifyEmailOtp } from '../shared/api.js';
import { lsGet, maskEmail } from '../shared/utils.js';

const SLIDES = [
  {
    src: '/assets/onboarding/slide-tests.webp',
    alt: 'Students practicing exam quizzes on campus',
    badge: 'Topic Quizzes',
    title: 'Study smarter for every exam',
    desc: 'Master core subjects with focused practice tests, instant explanations, and targeted error review.'
  },
  {
    src: '/assets/onboarding/slide-brain.webp',
    alt: 'Students solving daily logic brain games',
    badge: 'Brain Games',
    title: 'Sharpen your logic every day',
    desc: 'Take a quick study break with logic puzzles built to boost speed, focus, and pattern recognition.'
  },
  {
    src: '/assets/onboarding/slide-cup.webp',
    alt: 'Students competing in the Weekly Cup',
    badge: 'Weekly Cup',
    title: 'Compete across your campus',
    desc: 'Climb group, faculty, and university leaderboards and unlock 4-tier weekly championship badges.'
  },
  {
    src: '/assets/onboarding/slide-stats.webp',
    alt: 'Student tracking mastery progress and streaks',
    badge: 'Progress & Streaks',
    title: 'Track your mastery in real time',
    desc: 'Monitor subject accuracy, daily study streaks, and recent attempts in one clean dashboard.'
  }
];

const GOOGLE_SVG = `<svg class="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
  <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"/>
  <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"/>
  <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"/>
  <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"/>
</svg>`;

const MOBILE_ONBOARDING_HTML = `
  <div id="mob-onb-root" class="relative h-[100dvh] w-full flex flex-col justify-between overflow-hidden bg-[#060E20] text-[#DAE2FD] antialiased">
    <!-- Full-Bleed Crossfading Desktop Campus Photos -->
    <div class="absolute inset-0 z-0 pointer-events-none overflow-hidden">
      ${SLIDES.map((s, i) => `<img data-mob-slide="${i}" src="${s.src}" alt="${s.alt}"${i > 0 ? ' loading="lazy"' : ''} class="sp-mob-slide-img${i === 0 ? ' is-active' : ''}">`).join('\n      ')}
      <div class="sp-mob-scrim absolute inset-0"></div>
    </div>

    <!-- Top Safe Area: Story Progress Bars + Brand Mark + Live Counter -->
    <header class="sp-mob-top-safe relative z-20 px-4 pt-4 flex flex-col gap-4 select-none shrink-0">
      <div class="flex items-center gap-2" role="tablist" aria-label="Platform highlights">
        ${SLIDES.map((_, i) => `<button type="button" data-mob-dot="${i}" aria-label="Slide ${i + 1}" aria-selected="${i === 0 ? 'true' : 'false'}" class="flex-1 py-1.5 -my-1.5 flex items-center cursor-pointer"><span class="sp-mob-story-track"><span class="sp-mob-story-fill"></span></span></button>`).join('\n        ')}
      </div>

      <div class="flex items-center justify-between gap-2">
        <div class="flex items-center gap-2.5">
          <img src="/assets/logo-mark.svg" alt="StudyPrep" class="w-8 h-8 shrink-0">
          <span class="text-[18px] leading-[24px] font-bold tracking-[-0.15px] text-white">StudyPrep</span>
        </div>

        <div class="sp-mob-pill-glass px-3 py-1.5 rounded-full inline-flex items-center gap-2">
          <span class="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0"></span>
          <span id="mob-stat-users-val" class="font-mono-num text-[12px] leading-[16px] font-bold tracking-[0.1px] text-white tabular-nums">Campus Community</span>
        </div>
      </div>
    </header>

    <!-- Middle Interactive Story Tap Zone -->
    <div id="mob-story-tap-zone" class="relative z-10 flex-1 min-h-0 flex flex-col justify-end px-4 pb-6 pt-10 cursor-pointer select-none">
      <div id="mob-slide-copy" class="flex flex-col gap-2 transition-opacity duration-200">
        <div class="flex flex-wrap items-center gap-2">
          <span id="mob-slide-badge" class="text-[12px] leading-[14px] font-bold tracking-[0.2px] uppercase px-3 py-1 rounded-full bg-[#7C3AED]/45 border border-[#D2BBFF]/40 text-[#EDE0FF] backdrop-blur-md">Topic Quizzes</span>
          <span id="mob-stat-questions-val" class="font-mono-num text-[12px] leading-[16px] font-bold tracking-[0.1px] text-white sp-mob-pill-glass px-3 py-1 rounded-full tabular-nums">Quizzes · Brain Games</span>
        </div>
        <h1 id="mob-slide-title" class="text-[28px] leading-[34px] font-extrabold tracking-[-0.5px] text-white text-balance">Study smarter for every exam</h1>
        <p id="mob-slide-desc" class="text-[14px] leading-[21px] font-normal text-[#DAE2FD]/90 max-w-prose">Master core subjects with focused practice tests, instant explanations, and targeted error review.</p>
      </div>
    </div>

    <!-- STATE 0: Default Floating Primary CTA (Before opening Welcome back sheet) -->
    <div id="mob-cta-bar" class="sp-mob-bottom-safe relative z-20 px-6 pb-6 pt-1 flex justify-center shrink-0">
      <button id="mob-btn-get-started" type="button" class="sp-mob-btn-brand px-7 py-3.5 rounded-full text-white text-[14px] leading-[18px] font-bold inline-flex items-center justify-center gap-2 active:scale-[0.98] transition cursor-pointer">
        <span>Sign in / Get started</span>
        <span class="material-symbols-outlined text-[18px]" aria-hidden="true">keyboard_arrow_up</span>
      </button>
    </div>

    <!-- Bottom Frosted Dark-Glass Sheet (State 1: Quick Auth <-> State 2: Email Auth) -->
    <section id="mob-auth-sheet" aria-label="Sign in options" class="sp-mob-glass-sheet sp-mob-bottom-safe hidden relative z-20 rounded-t-[24px] px-6 pt-3 pb-6 flex-col gap-3 shrink-0 max-h-[82dvh] overflow-y-auto">
      <div class="w-10 h-1 rounded-full bg-white/25 mx-auto shrink-0"></div>

      <!-- STATE 1: Quick Auth -->
      <div id="mob-sheet-quick" class="flex flex-col gap-3">
        <div class="flex items-start justify-between gap-2">
          <div class="flex flex-col gap-0.5">
            <h2 class="text-[24px] leading-[30px] font-extrabold tracking-[-0.4px] text-white">Welcome back</h2>
            <p class="text-[12px] leading-[18px] font-medium text-[#CCC3D8]">Sign in to continue your study streak and rankings.</p>
          </div>
          <button id="mob-btn-close-auth" type="button" aria-label="Close" class="w-8 h-8 rounded-full sp-mob-pill-glass flex items-center justify-center text-[#DAE2FD] hover:text-white transition shrink-0 cursor-pointer">
            <span class="material-symbols-outlined text-[18px]" aria-hidden="true">close</span>
          </button>
        </div>

        <p id="mob-auth-error-quick" class="hidden text-xs font-medium text-rose-100 bg-rose-500/20 border border-rose-400/35 rounded-xl px-3.5 py-2"></p>

        <div class="flex flex-col gap-2.5">
          <button id="mob-btn-google-quick" type="button" class="sp-mob-btn-google w-full py-3 px-4 rounded-full text-[#131B2E] text-[14px] leading-[18px] font-bold flex items-center justify-center gap-2.5 active:scale-[0.99] transition cursor-pointer">
            ${GOOGLE_SVG}
            <span>Continue with Google</span>
          </button>

          <button id="mob-btn-open-email" type="button" class="sp-mob-btn-brand w-full py-3 px-4 rounded-full text-white text-[14px] leading-[18px] font-bold flex items-center justify-center gap-2 active:scale-[0.99] transition cursor-pointer">
            <span class="material-symbols-outlined text-[18px]" aria-hidden="true">mail</span>
            <span>Continue with Email</span>
          </button>
        </div>

        <p class="text-[12px] leading-[18px] font-medium text-center text-[#CCC3D8]">
          New here?
          <button id="mob-btn-quick-create" type="button" class="text-[#D2BBFF] font-bold hover:underline cursor-pointer ml-0.5">Create account</button>
          in 15 seconds
        </p>
      </div>

      <!-- STATE 2: Email Auth / Create Account (Desktop-matched labeled inputs) -->
      <div id="mob-sheet-email" class="hidden flex-col justify-between gap-3">
        <div class="flex items-center justify-between gap-2">
          <h2 id="mob-email-heading" class="text-[18px] leading-[24px] font-bold tracking-[-0.15px] text-white">Sign in</h2>
          <button id="mob-btn-back-quick" type="button" aria-label="Back" class="w-8 h-8 rounded-full sp-mob-pill-glass flex items-center justify-center text-[#DAE2FD] hover:text-white transition shrink-0 cursor-pointer">
            <span class="material-symbols-outlined text-[18px]" aria-hidden="true">arrow_back</span>
          </button>
        </div>

        <div id="mob-email-google-wrap" class="flex flex-col gap-3">
          <button id="mob-btn-google-email" type="button" class="sp-mob-btn-google w-full py-3 px-4 rounded-full text-[#131B2E] text-[14px] leading-[18px] font-bold flex items-center justify-center gap-2.5 active:scale-[0.99] transition cursor-pointer">
            ${GOOGLE_SVG}
            <span>Continue with Google</span>
          </button>

          <div class="relative flex items-center">
            <div class="flex-grow border-t border-white/15"></div>
            <span class="flex-shrink mx-3 text-[11px] font-medium text-white/50">or continue with email</span>
            <div class="flex-grow border-t border-white/15"></div>
          </div>
        </div>

        <form id="mob-auth-form" class="flex flex-col gap-3" novalidate>
          <!-- Register Step 1: Stacked First Name + Last Name -->
          <div id="mob-name-row" class="hidden flex flex-col gap-3">
            <div class="flex flex-col gap-1">
              <label for="mob-auth-first-name" class="text-xs font-semibold text-white/85">First name</label>
              <input id="mob-auth-first-name" type="text" autocomplete="given-name" placeholder="e.g. Jordan" class="sp-mob-input w-full rounded-xl px-3.5 py-2.5 text-sm">
            </div>
            <div class="flex flex-col gap-1">
              <label for="mob-auth-last-name" class="text-xs font-semibold text-white/85">Last name</label>
              <input id="mob-auth-last-name" type="text" autocomplete="family-name" placeholder="e.g. Taylor" class="sp-mob-input w-full rounded-xl px-3.5 py-2.5 text-sm">
            </div>
          </div>

          <!-- Login / Register Step 2: Stacked Email + Password -->
          <div id="mob-creds-row" class="flex flex-col gap-3">
            <div class="flex flex-col gap-1">
              <label for="mob-auth-email" class="text-xs font-semibold text-white/85">Email address</label>
              <input id="mob-auth-email" type="email" autocomplete="email" placeholder="you@university.edu" class="sp-mob-input w-full rounded-xl px-3.5 py-2.5 text-sm">
            </div>

            <div class="flex flex-col gap-1">
              <div class="flex items-center justify-between gap-2">
                <label for="mob-auth-password" class="text-xs font-semibold text-white/85">Password</label>
                <button id="mob-forgot-btn" type="button" class="text-xs font-semibold text-violet-300 hover:text-violet-200 hover:underline cursor-pointer">Forgot password?</button>
              </div>
              <div class="relative">
                <input id="mob-auth-password" type="password" minlength="6" autocomplete="current-password" placeholder="••••••••" class="sp-mob-input w-full rounded-xl pl-3.5 pr-11 py-2.5 text-sm">
                <button id="mob-toggle-pass" type="button" aria-label="Show password" class="absolute inset-y-0 right-0 px-3 flex items-center text-white/55 hover:text-white cursor-pointer">
                  <span id="mob-eye-icon" class="material-symbols-outlined text-[19px]" aria-hidden="true">visibility</span>
                </button>
              </div>
            </div>
          </div>

          <!-- Register Step 3: 6-digit Email OTP -->
          <div id="mob-otp-row" class="hidden flex flex-col gap-3">
            <p class="text-xs leading-relaxed text-white/75">
              Enter the 6-digit code sent to <span id="mob-otp-email-preview" class="font-semibold text-white"></span>.
            </p>
            <div class="flex flex-col gap-1">
              <label for="mob-auth-otp" class="text-xs font-semibold text-white/85">Verification code</label>
              <input id="mob-auth-otp" type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="000000" class="sp-mob-input w-full rounded-xl px-3.5 py-2.5 text-base font-bold tracking-[0.35em] text-center">
            </div>
            <div class="flex items-center justify-between gap-2 text-xs text-white/60">
              <span>Didn't receive the code?</span>
              <button id="mob-btn-otp-resend" type="button" class="font-semibold text-violet-300 hover:text-violet-200 hover:underline cursor-pointer disabled:opacity-50 disabled:pointer-events-none">Resend code</button>
            </div>
          </div>

          <p id="mob-auth-error" class="hidden text-xs font-medium text-rose-100 bg-rose-500/20 border border-rose-400/35 rounded-xl px-3.5 py-2"></p>

          <button id="mob-btn-auth-submit" type="submit" class="sp-mob-btn-brand w-full py-3 px-4 rounded-full text-white text-[14px] leading-[18px] font-bold active:scale-[0.99] transition cursor-pointer mt-0.5 disabled:opacity-60 disabled:pointer-events-none">
            <span id="mob-email-submit-label">Sign in</span>
          </button>
        </form>

        <p class="text-[12px] leading-[18px] font-medium text-center text-[#CCC3D8]">
          <span id="mob-mode-prefix">New here?</span>
          <button id="mob-btn-toggle-mode" type="button" class="text-[#D2BBFF] font-bold hover:underline cursor-pointer ml-1">Create account</button>
        </p>
      </div>
    </section>
  </div>
`;

function friendlyMobileAuthError(err) {
  const code = (err && err.code) || '';
  const map = {
    'auth/invalid-credential': 'Invalid email or password. Please try again.',
    'auth/wrong-password': 'Incorrect password. Please try again.',
    'auth/user-not-found': 'No account found with this email address.',
    'auth/invalid-email': 'Please enter a valid email address.',
    'auth/email-already-in-use': 'This email is already registered. Sign in instead.',
    'auth/weak-password': 'Password must be at least 6 characters long.',
    'auth/too-many-requests': 'Too many attempts. Please wait a moment and try again.',
    'auth/network-request-failed': 'Network error. Please check your connection.',
    'auth/popup-closed-by-user': 'Google sign-in window was closed.',
    'auth/user-disabled': 'This account has been temporarily disabled.'
  };
  return map[code] || 'Sign-in failed. Please check your details and try again.';
}

let cleanupFns = [];
let mounted = false;

export function syncMobileAuthCloseBtn() {
  // Close button in Welcome back sheet is always visible and returns to the primary CTA button.
}

export function mountMobileOnboarding() {
  if (mounted) return;
  const mountEl = document.getElementById('sp-mob-auth-mount');
  if (!mountEl) return;

  mounted = true;
  mountEl.innerHTML = MOBILE_ONBOARDING_HTML;
  cleanupFns = [];

  const authModal = document.getElementById('auth-modal');
  const root = document.getElementById('mob-onb-root');
  if (!root) return;

  // Hydrate live English counters from cache or current app stats
  try {
    const cached = JSON.parse(lsGet('studyprep_public_counts') || '{}');
    const uEl = document.getElementById('mob-stat-users-val');
    const qEl = document.getElementById('mob-stat-questions-val');
    const fmt = (n) => Number(n || 0).toLocaleString('en-US');
    if (uEl && Number(cached.users) > 0) uEl.textContent = `${fmt(cached.users)}+ students`;
    if (qEl && Number(cached.questions) > 0) qEl.textContent = `${fmt(cached.questions)}+ questions`;
  } catch (e) {}
  app.updateAuthOnboardingStats?.();

  // --- Story Carousel (rAF progress bars, tap left/right, swipe, hold-to-pause) ---
  const imgs = Array.from(root.querySelectorAll('[data-mob-slide]'));
  const dots = Array.from(root.querySelectorAll('[data-mob-dot]'));
  const fills = dots.map((d) => d.querySelector('.sp-mob-story-fill'));
  const copyWrap = document.getElementById('mob-slide-copy');
  const badgeEl = document.getElementById('mob-slide-badge');
  const titleEl = document.getElementById('mob-slide-title');
  const descEl = document.getElementById('mob-slide-desc');
  const tapZone = document.getElementById('mob-story-tap-zone');

  const SLIDE_MS = 5200;
  let cur = 0;
  let elapsed = 0;
  let lastTs = 0;
  let paused = false;
  let rafId = null;
  let copyTimer = null;

  function isVisible() {
    return Boolean(authModal && !authModal.classList.contains('hidden'));
  }

  function updateBars() {
    const pct = Math.min(1, Math.max(0, elapsed / SLIDE_MS));
    fills.forEach((fill, i) => {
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
    if (!isVisible()) {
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
    if (!isVisible()) return;
    lastTs = 0;
    rafId = requestAnimationFrame(tick);
  }

  function showSlide(idx, instantCopy) {
    cur = (idx + SLIDES.length) % SLIDES.length;
    elapsed = 0;
    imgs.forEach((img, i) => {
      img.classList.remove('is-active');
      if (i === cur) {
        void img.offsetWidth;
        img.classList.add('is-active');
      }
    });
    dots.forEach((btn, i) => {
      btn.setAttribute('aria-selected', i === cur ? 'true' : 'false');
    });

    const s = SLIDES[cur];
    if (copyWrap) {
      if (copyTimer) { clearTimeout(copyTimer); copyTimer = null; }
      if (instantCopy) {
        if (badgeEl) badgeEl.textContent = s.badge;
        if (titleEl) titleEl.textContent = s.title;
        if (descEl) descEl.textContent = s.desc;
        copyWrap.classList.remove('opacity-0');
      } else {
        copyWrap.classList.add('opacity-0');
        copyTimer = setTimeout(() => {
          if (badgeEl) badgeEl.textContent = s.badge;
          if (titleEl) titleEl.textContent = s.title;
          if (descEl) descEl.textContent = s.desc;
          copyWrap.classList.remove('opacity-0');
        }, 140);
      }
    }
    updateBars();
    startLoop();
  }

  dots.forEach((btn) => {
    btn.addEventListener('click', () => {
      paused = false;
      root.classList.remove('is-paused');
      showSlide(Number(btn.dataset.mobDot || 0), false);
    });
  });

  let touchStartX = 0;
  let touchSwiped = false;
  if (tapZone) {
    tapZone.addEventListener('pointerdown', () => {
      paused = true;
      root.classList.add('is-paused');
    });
    tapZone.addEventListener('touchstart', (e) => {
      touchSwiped = false;
      touchStartX = e.changedTouches?.[0]?.clientX || 0;
    }, { passive: true });
    tapZone.addEventListener('touchend', (e) => {
      const dx = (e.changedTouches?.[0]?.clientX || 0) - touchStartX;
      paused = false;
      root.classList.remove('is-paused');
      if (Math.abs(dx) > 42) {
        touchSwiped = true;
        showSlide(cur + (dx < 0 ? 1 : -1), false);
      }
    }, { passive: true });
    tapZone.addEventListener('click', (e) => {
      if (touchSwiped) { touchSwiped = false; return; }
      const rect = tapZone.getBoundingClientRect();
      const x = e.clientX - rect.left;
      showSlide(x < rect.width * 0.35 ? cur - 1 : cur + 1, false);
    });
  }

  const releaseHold = () => {
    if (!paused) return;
    paused = false;
    root.classList.remove('is-paused');
  };
  window.addEventListener('pointerup', releaseHold);
  window.addEventListener('pointercancel', releaseHold);
  cleanupFns.push(() => {
    window.removeEventListener('pointerup', releaseHold);
    window.removeEventListener('pointercancel', releaseHold);
  });

  // --- 3-State Flow: State 0 (CTA Pill) <-> State 1 (Welcome Back) <-> State 2 (Email/Register) ---
  const ctaBar = document.getElementById('mob-cta-bar');
  const getStartedBtn = document.getElementById('mob-btn-get-started');
  const authSheet = document.getElementById('mob-auth-sheet');
  const quickSheet = document.getElementById('mob-sheet-quick');
  const emailSheet = document.getElementById('mob-sheet-email');
  const openEmailBtn = document.getElementById('mob-btn-open-email');
  const quickCreateBtn = document.getElementById('mob-btn-quick-create');
  const backBtn = document.getElementById('mob-btn-back-quick');
  const toggleModeBtn = document.getElementById('mob-btn-toggle-mode');
  const modePrefix = document.getElementById('mob-mode-prefix');
  const nameRow = document.getElementById('mob-name-row');
  const emailHeading = document.getElementById('mob-email-heading');
  const googleWrap = document.getElementById('mob-email-google-wrap');
  const submitBtn = document.getElementById('mob-btn-auth-submit');
  const submitLabel = document.getElementById('mob-email-submit-label');
  const forgotBtn = document.getElementById('mob-forgot-btn');
  const firstNameInput = document.getElementById('mob-auth-first-name');
  const lastNameInput = document.getElementById('mob-auth-last-name');
  const credsRow = document.getElementById('mob-creds-row');
  const otpRow = document.getElementById('mob-otp-row');
  const otpEmailPreview = document.getElementById('mob-otp-email-preview');
  const otpInput = document.getElementById('mob-auth-otp');
  const otpResendBtn = document.getElementById('mob-btn-otp-resend');
  let mobRegStep = 1;
  let mobAuthBusy = false;
  let mobOtpTimerId = null;
  let mobOtpCountdown = 0;
  const emailInput = document.getElementById('mob-auth-email');
  const passInput = document.getElementById('mob-auth-password');
  const togglePass = document.getElementById('mob-toggle-pass');
  const eyeIcon = document.getElementById('mob-eye-icon');
  const quickErr = document.getElementById('mob-auth-error-quick');
  const formErr = document.getElementById('mob-auth-error');
  const formEl = document.getElementById('mob-auth-form');
  const closeBtn = document.getElementById('mob-btn-close-auth');

  let isRegister = false;

  function stopMobOtpTimer() {
    if (mobOtpTimerId) {
      clearInterval(mobOtpTimerId);
      mobOtpTimerId = null;
    }
    mobOtpCountdown = 0;
    if (otpResendBtn) {
      otpResendBtn.disabled = false;
      otpResendBtn.textContent = 'Resend code';
    }
  }

  function startMobOtpTimer(seconds = 60) {
    stopMobOtpTimer();
    if (!otpResendBtn) return;
    mobOtpCountdown = Math.max(1, Number(seconds) || 60);
    const render = () => {
      if (mobOtpCountdown <= 0) {
        stopMobOtpTimer();
        return;
      }
      otpResendBtn.disabled = true;
      otpResendBtn.textContent = `Resend in ${mobOtpCountdown}s`;
    };
    render();
    mobOtpTimerId = setInterval(() => {
      mobOtpCountdown -= 1;
      render();
    }, 1000);
  }

  function clearErrors() {
    if (quickErr) { quickErr.classList.add('hidden'); quickErr.textContent = ''; }
    if (formErr) { formErr.classList.add('hidden'); formErr.textContent = ''; }
  }

  function showBanner(el, msg, isSuccess = false) {
    if (!el) return;
    el.className = isSuccess
      ? 'text-xs font-medium text-emerald-100 bg-emerald-500/20 border border-emerald-400/35 rounded-xl px-3.5 py-2'
      : 'text-xs font-medium text-rose-100 bg-rose-500/20 border border-rose-400/35 rounded-xl px-3.5 py-2';
    el.textContent = msg;
    el.classList.remove('hidden');
  }

  function showCtaState() {
    clearErrors();
    stopMobOtpTimer();
    authSheet?.classList.add('hidden');
    authSheet?.classList.remove('flex', 'sp-mob-sheet-enter');
    emailSheet?.classList.add('hidden');
    emailSheet?.classList.remove('flex');
    quickSheet?.classList.remove('hidden');
    ctaBar?.classList.remove('hidden');
    ctaBar?.classList.add('flex');
  }

  function openQuickSheet() {
    clearErrors();
    stopMobOtpTimer();
    ctaBar?.classList.add('hidden');
    ctaBar?.classList.remove('flex');
    emailSheet?.classList.add('hidden');
    emailSheet?.classList.remove('flex');
    quickSheet?.classList.remove('hidden');
    authSheet?.classList.remove('hidden');
    authSheet?.classList.add('flex', 'sp-mob-sheet-enter');
  }

  function syncMobRegStep() {
    if (!isRegister) {
      nameRow?.classList.add('hidden');
      credsRow?.classList.remove('hidden');
      otpRow?.classList.add('hidden');
      googleWrap?.classList.remove('hidden');
      if (emailHeading) emailHeading.textContent = 'Sign in';
      if (submitLabel && !mobAuthBusy) submitLabel.textContent = 'Sign in';
      forgotBtn?.classList.remove('hidden');
      if (passInput) passInput.autocomplete = 'current-password';
      return;
    }
    googleWrap?.classList.add('hidden');
    forgotBtn?.classList.add('hidden');
    if (passInput) passInput.autocomplete = 'new-password';
    if (mobRegStep === 1) {
      nameRow?.classList.remove('hidden');
      credsRow?.classList.add('hidden');
      otpRow?.classList.add('hidden');
      if (emailHeading) emailHeading.textContent = 'Your name';
      if (submitLabel && !mobAuthBusy) submitLabel.textContent = 'Continue';
    } else if (mobRegStep === 2) {
      nameRow?.classList.add('hidden');
      credsRow?.classList.remove('hidden');
      otpRow?.classList.add('hidden');
      if (emailHeading) emailHeading.textContent = 'Create account';
      if (submitLabel && !mobAuthBusy) submitLabel.textContent = 'Send verification code';
    } else {
      nameRow?.classList.add('hidden');
      credsRow?.classList.add('hidden');
      otpRow?.classList.remove('hidden');
      if (otpEmailPreview) otpEmailPreview.textContent = maskEmail((emailInput?.value || '').trim());
      if (emailHeading) emailHeading.textContent = 'Verify your email';
      if (submitLabel && !mobAuthBusy) submitLabel.textContent = 'Verify & create account';
    }
  }

  function setRegisterMode(reg) {
    isRegister = Boolean(reg);
    mobRegStep = 1;
    stopMobOtpTimer();
    if (otpInput) otpInput.value = '';
    state.authMode = isRegister ? 'register' : 'login';
    clearErrors();
    if (isRegister) {
      if (modePrefix) modePrefix.textContent = 'Already have an account?';
      if (toggleModeBtn) toggleModeBtn.textContent = 'Sign in';
    } else {
      if (modePrefix) modePrefix.textContent = 'New here?';
      if (toggleModeBtn) toggleModeBtn.textContent = 'Create account';
    }
    syncMobRegStep();
  }

  function openEmailSheet(regMode) {
    setRegisterMode(regMode);
    ctaBar?.classList.add('hidden');
    ctaBar?.classList.remove('flex');
    authSheet?.classList.remove('hidden');
    authSheet?.classList.add('flex');
    quickSheet?.classList.add('hidden');
    emailSheet?.classList.remove('hidden');
    emailSheet?.classList.add('flex');
  }

  getStartedBtn?.addEventListener('click', openQuickSheet);
  closeBtn?.addEventListener('click', showCtaState);
  openEmailBtn?.addEventListener('click', () => openEmailSheet(false));
  quickCreateBtn?.addEventListener('click', () => openEmailSheet(true));
  backBtn?.addEventListener('click', () => {
    if (isRegister && mobRegStep === 3) {
      mobRegStep = 2;
      stopMobOtpTimer();
      if (otpInput) otpInput.value = '';
      clearErrors();
      syncMobRegStep();
      emailInput?.focus();
      return;
    }
    if (isRegister && mobRegStep === 2) {
      mobRegStep = 1;
      clearErrors();
      syncMobRegStep();
      firstNameInput?.focus();
      return;
    }
    openQuickSheet();
  });
  toggleModeBtn?.addEventListener('click', () => setRegisterMode(!isRegister));

  otpInput?.addEventListener('input', (e) => {
    e.target.value = String(e.target.value || '').replace(/\D/g, '').slice(0, 6);
  });

  otpResendBtn?.addEventListener('click', async () => {
    if (mobAuthBusy || mobOtpCountdown > 0) return;
    const email = (emailInput?.value || '').trim();
    const first = (firstNameInput?.value || '').trim();
    if (!email) return;
    clearErrors();
    otpResendBtn.disabled = true;
    otpResendBtn.textContent = 'Sending...';
    try {
      const res = await sendEmailOtp(email, first);
      startMobOtpTimer(res.cooldown || 60);
      showBanner(formErr, `If this email is eligible, a new verification code was sent to ${maskEmail(email)}.`, true);
      otpInput?.focus();
    } catch (err) {
      if (err.retryAfter) {
        startMobOtpTimer(err.retryAfter);
      } else {
        otpResendBtn.disabled = false;
        otpResendBtn.textContent = 'Resend code';
      }
      showBanner(formErr, err.message || 'Could not resend code. Please try again.', false);
    }
  });

  togglePass?.addEventListener('click', () => {
    if (!passInput || !eyeIcon) return;
    const isHidden = passInput.type === 'password';
    passInput.type = isHidden ? 'text' : 'password';
    eyeIcon.textContent = isHidden ? 'visibility_off' : 'visibility';
    togglePass.setAttribute('aria-label', isHidden ? 'Hide password' : 'Show password');
  });

  // Pause carousel when #auth-modal hides; restart cleanly in State 0 when shown
  if (authModal) {
    let wasHidden = authModal.classList.contains('hidden');
    const modalObs = new MutationObserver(() => {
      const nowHidden = authModal.classList.contains('hidden');
      if (wasHidden && !nowHidden) {
        paused = false;
        root.classList.remove('is-paused');
        showCtaState();
        showSlide(0, true);
      } else if (!wasHidden && nowHidden) {
        stopLoop();
        stopMobOtpTimer();
      }
      wasHidden = nowHidden;
    });
    modalObs.observe(authModal, { attributes: true, attributeFilter: ['class'] });
    cleanupFns.push(() => modalObs.disconnect());
  }

  // Restart slide 0 smoothly right as the cinematic boot splash fades out
  const splash = document.getElementById('sp-boot-splash');
  if (splash && !splash.classList.contains('is-gone')) {
    const splashObs = new MutationObserver(() => {
      if (splash.classList.contains('is-exiting') || splash.classList.contains('is-gone')) {
        if (isVisible()) showSlide(0, true);
        splashObs.disconnect();
      }
    });
    splashObs.observe(splash, { attributes: true, attributeFilter: ['class'] });
    cleanupFns.push(() => splashObs.disconnect());
  }

  if (isVisible()) showSlide(0, true);

  async function handleGoogleAuth(errTarget) {
    clearErrors();
    const isMobileTg = Boolean(window.Telegram?.WebApp?.initData) && /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
    try {
      if (isMobileTg) {
        await signInWithRedirect(auth, googleProvider);
        return;
      }
      await signInWithPopup(auth, googleProvider);
      authModal?.classList.add('hidden');
    } catch (err) {
      if (err?.code === 'auth/popup-blocked' || err?.code === 'auth/operation-not-supported-in-this-environment') {
        await signInWithRedirect(auth, googleProvider);
        return;
      }
      showBanner(errTarget, friendlyMobileAuthError(err), false);
    }
  }

  document.getElementById('mob-btn-google-quick')?.addEventListener('click', () => handleGoogleAuth(quickErr));
  document.getElementById('mob-btn-google-email')?.addEventListener('click', () => handleGoogleAuth(formErr));

  forgotBtn?.addEventListener('click', async () => {
    clearErrors();
    const email = (emailInput?.value || '').trim();
    if (!email) {
      showBanner(formErr, 'Enter your email address above first.', false);
      emailInput?.focus();
      return;
    }
    try {
      await sendPasswordResetEmail(auth, email);
      showBanner(formErr, `If an account exists for ${maskEmail(email)}, a password reset link has been sent (check your spam folder too).`, true);
    } catch (err) {
      if (err?.code === 'auth/user-not-found') {
        showBanner(formErr, `If an account exists for ${maskEmail(email)}, a password reset link has been sent (check your spam folder too).`, true);
      } else {
        showBanner(formErr, friendlyMobileAuthError(err), false);
      }
    }
  });

  formEl?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (mobAuthBusy) return;
    clearErrors();

    if (isRegister && mobRegStep === 1) {
      const first = (firstNameInput?.value || '').trim();
      const last = (lastNameInput?.value || '').trim();
      if (first.length < 2) {
        showBanner(formErr, 'Please enter your first name.', false);
        firstNameInput?.focus();
        return;
      }
      if (last.length < 2) {
        showBanner(formErr, 'Please enter your last name.', false);
        lastNameInput?.focus();
        return;
      }
      mobRegStep = 2;
      syncMobRegStep();
      emailInput?.focus();
      return;
    }

    const email = (emailInput?.value || '').trim();
    const pass = passInput?.value || '';
    const first = (firstNameInput?.value || '').trim();
    const last = (lastNameInput?.value || '').trim();
    const fullName = `${first} ${last}`.trim() || email.split('@')[0];

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      showBanner(formErr, 'Please enter a valid email address.', false);
      emailInput?.focus();
      return;
    }
    if (pass.length < 6) {
      showBanner(formErr, 'Password must be at least 6 characters long.', false);
      passInput?.focus();
      return;
    }

    // Register Step 2: send 6-digit Email OTP before moving to Step 3
    if (isRegister && mobRegStep === 2) {
      mobAuthBusy = true;
      if (submitBtn) submitBtn.disabled = true;
      if (submitLabel) submitLabel.textContent = 'Sending code...';
      try {
        const res = await sendEmailOtp(email, first);
        mobRegStep = 3;
        if (otpInput) otpInput.value = '';
        startMobOtpTimer(res.cooldown || 60);
        showBanner(formErr, `If this email is eligible, a verification code has been sent to ${maskEmail(email)} (check spam if needed).`, true);
      } catch (err) {
        if (err.retryAfter) {
          mobRegStep = 3;
          startMobOtpTimer(err.retryAfter);
        }
        showBanner(formErr, err.message || 'Could not send verification code. Please try again.', false);
      } finally {
        mobAuthBusy = false;
        if (submitBtn) submitBtn.disabled = false;
        syncMobRegStep();
        if (mobRegStep === 3) otpInput?.focus();
      }
      return;
    }

    // Register Step 3: verify 6-digit OTP on backend BEFORE creating Firebase account
    if (isRegister && mobRegStep === 3) {
      const code = String(otpInput?.value || '').replace(/\D/g, '').slice(0, 6);
      if (!/^\d{6}$/.test(code)) {
        showBanner(formErr, 'Please enter the 6-digit verification code.', false);
        otpInput?.focus();
        return;
      }
      mobAuthBusy = true;
      if (submitBtn) submitBtn.disabled = true;
      if (submitLabel) submitLabel.textContent = 'Verifying...';
      try {
        await verifyEmailOtp(email, code);
        if (submitLabel) submitLabel.textContent = 'Creating account...';
        const cred = await createUserWithEmailAndPassword(auth, email, pass);
        await updateProfile(cred.user, { displayName: fullName });
        mobRegStep = 1;
        stopMobOtpTimer();
        if (otpInput) otpInput.value = '';
        authModal?.classList.add('hidden');
      } catch (err) {
        if (err?.code === 'auth/email-already-in-use') {
          mobRegStep = 2;
          stopMobOtpTimer();
          showBanner(formErr, friendlyMobileAuthError(err), false);
        } else {
          showBanner(formErr, err?.code ? friendlyMobileAuthError(err) : (err?.message || 'Verification failed. Please try again.'), false);
        }
      } finally {
        mobAuthBusy = false;
        if (submitBtn) submitBtn.disabled = false;
        syncMobRegStep();
      }
      return;
    }

    // Returning Email/Password Login (no OTP required)
    mobAuthBusy = true;
    if (submitBtn) submitBtn.disabled = true;
    if (submitLabel) submitLabel.textContent = 'Signing in...';
    try {
      await signInWithEmailAndPassword(auth, email, pass);
      mobRegStep = 1;
      authModal?.classList.add('hidden');
    } catch (err) {
      showBanner(formErr, friendlyMobileAuthError(err), false);
    } finally {
      mobAuthBusy = false;
      if (submitBtn) submitBtn.disabled = false;
      syncMobRegStep();
    }
  });

  cleanupFns.push(() => {
    stopLoop();
    stopMobOtpTimer();
    if (copyTimer) { clearTimeout(copyTimer); copyTimer = null; }
  });
}

export function unmountMobileOnboarding() {
  if (!mounted) return;
  mounted = false;
  cleanupFns.forEach((fn) => { try { fn(); } catch (e) {} });
  cleanupFns = [];
  const mountEl = document.getElementById('sp-mob-auth-mount');
  if (mountEl) mountEl.innerHTML = '';
}
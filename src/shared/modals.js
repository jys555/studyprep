// Shared modals used across both Desktop (>=1024px) and Mobile (<1024px)
// Mounted synchronously before src/shared/*.js modules bind top-level DOM listeners.
import { coffeeCupIcon } from './utils.js';
export const SHARED_MODALS_HTML = `  <!-- Minimal Pre-Start / Resume Topic Modal (90s per question automatically) -->
  <div id="quiz-start-modal" class="hidden fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-md flex items-center justify-center p-4">
    <div class="glass-card rounded-2xl max-w-sm w-full p-5 fade-in">
      <div class="flex items-center justify-between mb-3">
        <div id="qs-meta-line" class="text-xs font-bold text-violet-600 dark:text-violet-400"></div>
        <button id="btn-close-qs" type="button" class="w-7 h-7 rounded-lg flex items-center justify-center glass-icon-btn text-slate-600 dark:text-slate-300 font-bold text-xs">✕</button>
      </div>

      <div id="qs-stats-row" class="hidden grid grid-cols-2 gap-2 mb-4 text-center">
        <div id="qs-progress-card" class="hidden p-2.5 rounded-xl glass-sub">
          <div id="qs-progress-val" class="text-sm font-extrabold text-slate-900 dark:text-white">0 / 0</div>
          <div id="qs-progress-sub" class="text-[11px] font-medium text-slate-500 dark:text-slate-400">Hozirgi holat</div>
        </div>
        <div id="qs-best-card" class="hidden p-2.5 rounded-xl bg-emerald-50/75 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800">
          <div id="qs-best-val" class="text-sm font-extrabold text-emerald-700 dark:text-emerald-300">0 / 0</div>
          <div class="text-[11px] font-medium text-emerald-600 dark:text-emerald-400">Eng yaxshi natija</div>
        </div>
      </div>

      <div id="qs-actions" class="space-y-2">
        <button id="btn-qs-resume" type="button" class="hidden w-full py-2.5 rounded-xl text-sm font-bold bg-violet-600 hover:bg-violet-700 text-white transition shadow-sm cursor-pointer">
          Davom ettirish
        </button>
        <button id="btn-qs-fresh" type="button" class="w-full py-2.5 rounded-xl text-sm font-bold bg-violet-600 hover:bg-violet-700 text-white transition shadow-sm cursor-pointer">
          Testni boshlash
        </button>
        <button id="btn-qs-wrong" type="button" class="hidden w-full py-2.5 rounded-xl text-sm font-bold bg-amber-50/85 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800/80 hover:bg-amber-100 dark:hover:bg-amber-950/70 transition cursor-pointer">
          Xatolarni mustahkamlash
        </button>
      </div>
    </div>
  </div>

  <!-- Finish Quiz Summary Modal -->
  <div id="finish-modal" class="hidden fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-md flex items-center justify-center p-4">
    <div class="glass-card rounded-2xl max-w-sm w-full p-6 text-center fade-in">
      <div class="w-12 h-12 rounded-2xl bg-emerald-100/80 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto mb-3">
        <svg class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.4"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"/></svg>
      </div>
      <h3 class="text-lg font-extrabold text-slate-900 dark:text-white">Test yakunlandi!</h3>
      <p id="finish-summary" class="text-sm text-slate-600 dark:text-slate-400 mt-2"></p>
      <div id="finish-sync-status" class="mt-2 text-xs font-semibold text-slate-500 dark:text-slate-400"></div>
      <div class="mt-5 space-y-2">
        <button id="btn-finish-wrong" type="button" class="hidden w-full py-2.5 rounded-xl text-sm font-bold bg-amber-50/85 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800 hover:bg-amber-100 transition">
          Faqat xatolarni qayta ishlash
        </button>
        <button id="btn-finish-exit" type="button" class="w-full py-2.5 rounded-xl text-sm font-bold bg-violet-600 hover:bg-violet-700 text-white transition shadow-sm">
          Mavzularga qaytish
        </button>
        <button id="btn-finish-retry" type="button" class="w-full py-2 rounded-xl text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 transition">
          Qayta boshlash
        </button>
      </div>
    </div>
  </div>

  <!-- Time Up Modal -->
  <div id="timeup-modal" class="hidden fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-md flex items-center justify-center p-4">
    <div class="glass-card rounded-2xl max-w-md w-full p-6 shadow-xl text-center fade-in">
      <div class="w-12 h-12 rounded-2xl bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center mx-auto mb-3">
        <svg class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
      </div>
      <h3 class="text-lg font-extrabold text-slate-900 dark:text-white">Ajratilgan vaqt tugadi!</h3>
      <p id="timeup-summary" class="text-sm text-slate-600 dark:text-slate-400 mt-2"></p>
      <div class="mt-5 flex gap-2">
        <button id="btn-timeup-close" type="button" class="flex-1 py-2.5 rounded-xl text-sm font-semibold bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition">Natijani ko‘rish</button>
        <button id="btn-timeup-retry" type="button" class="flex-1 py-2.5 rounded-xl text-sm font-bold bg-violet-600 hover:bg-violet-700 text-white transition">Qayta boshlash</button>
      </div>
    </div>
  </div>

  <!-- Auth Modal (Onboarding v26 — Theme-Invariant Frosted Glass, Crisp Ambient Photo, Bottom Carousel Bars) -->
  <div id="auth-modal" class="hidden fixed inset-0 z-50 overflow-hidden lg:overflow-y-auto flex items-center justify-center p-0 lg:p-6">
    <!-- Synchronized Full-Screen Ambient Campus Background -->
    <div id="auth-ambient-bg" class="hidden lg:block fixed inset-0 -z-10 overflow-hidden pointer-events-none bg-[#070B19]">
      <img data-auth-ambient-bg="0" src="/assets/onboarding/slide-tests.webp" alt="" class="sp-onb-ambient-img opacity-100">
      <img data-auth-ambient-bg="1" src="/assets/onboarding/slide-brain.webp" alt="" loading="lazy" class="sp-onb-ambient-img opacity-0">
      <img data-auth-ambient-bg="2" src="/assets/onboarding/slide-cup.webp" alt="" loading="lazy" class="sp-onb-ambient-img opacity-0">
      <img data-auth-ambient-bg="3" src="/assets/onboarding/slide-stats.webp" alt="" loading="lazy" class="sp-onb-ambient-img opacity-0">
      <div class="absolute inset-0 bg-gradient-to-br from-[#070B19]/64 via-[#0F122A]/50 to-[#070B19]/70"></div>
      <div id="auth-ambient-glow" class="sp-onb-ambient-glow" style="background: radial-gradient(circle at 28% 35%, rgba(124, 58, 237, 0.26), transparent 55%), radial-gradient(circle at 78% 72%, rgba(79, 70, 229, 0.20), transparent 52%);"></div>
    </div>

    <!-- Main Dual-Card Stage (Viewport-fit height, zero desktop scroll) -->
    <!-- Mobile-Only Onboarding & Quick Auth Mount Slot (<1024px) -->
    <div id="sp-mob-auth-mount" class="lg:hidden w-full min-h-[100dvh]"></div>

    <!-- Desktop Dual-Card Stage (>=1024px) -->
    <div id="auth-cards-stage" class="sp-onb-stage hidden lg:grid relative max-w-[1140px] xl:max-w-[1200px] w-full lg:grid-cols-12 gap-5 lg:gap-6 items-stretch my-auto">

      <!-- Left: Frosted Glassmorphism 4-Slide Showcase Card (7 cols) -->
      <section id="auth-carousel" class="sp-onb-showcase sp-onb-card-enter relative lg:col-span-7 rounded-[28px] overflow-hidden min-h-[420px] sm:min-h-[470px] lg:h-[min(560px,calc(100vh-56px))] flex flex-col justify-between p-6 sm:p-7 lg:p-8 select-none">
        <!-- Crossfading Slide Photos -->
        <div class="absolute inset-0 z-0 pointer-events-none overflow-hidden rounded-[28px]">
          <img data-auth-slide-bg="0" src="/assets/onboarding/slide-tests.webp" alt="" class="sp-onb-slide-img is-active">
          <img data-auth-slide-bg="1" src="/assets/onboarding/slide-brain.webp" alt="" loading="lazy" class="sp-onb-slide-img">
          <img data-auth-slide-bg="2" src="/assets/onboarding/slide-cup.webp" alt="" loading="lazy" class="sp-onb-slide-img">
          <img data-auth-slide-bg="3" src="/assets/onboarding/slide-stats.webp" alt="" loading="lazy" class="sp-onb-slide-img">
          <div class="sp-onb-photo-scrim absolute inset-0"></div>
        </div>

        <!-- Top: Backgroundless Vector Brand Mark -->
        <div class="relative z-10 flex items-center gap-2.5">
          <img src="/assets/logo-mark.svg" alt="StudyPrep" class="w-9 h-9 shrink-0">
          <span class="text-xl font-extrabold tracking-tight text-white drop-shadow-sm">StudyPrep</span>
        </div>

        <!-- Bottom: Slide Editorial Copy + Live Counters + Carousel Progress Bars -->
        <div class="relative z-10 flex flex-col gap-4 mt-auto pt-12">
          <div id="auth-slide-copy" class="flex flex-col gap-2 max-w-xl transition-all duration-300">
            <span id="auth-slide-badge" class="self-start px-3 py-1 rounded-full bg-violet-500/35 backdrop-blur-md border border-violet-300/40 text-violet-100 text-[11px] font-bold uppercase tracking-wider">Topic Quizzes</span>
            <h1 id="auth-slide-title" class="text-2xl sm:text-3xl lg:text-[34px] font-extrabold leading-[1.12] tracking-tight text-white drop-shadow-sm">Study smarter for every exam</h1>
            <p id="auth-slide-desc" class="text-xs sm:text-sm lg:text-[15px] text-white/85 leading-relaxed">Master core subjects with focused practice tests, instant explanations, and targeted error review.</p>
          </div>

          <div class="flex flex-wrap items-center gap-2.5">
            <span id="auth-stat-users" class="px-3.5 py-1.5 rounded-full bg-white text-[#5B11CC] text-xs font-extrabold inline-flex items-center gap-2 shadow-lg tabular-nums">
              <span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0"></span>
              <span id="auth-stat-users-val">Loading students...</span>
            </span>
            <span id="auth-stat-questions" class="px-3.5 py-1.5 rounded-full bg-white/15 backdrop-blur-md text-white border border-white/20 text-xs font-bold inline-flex items-center gap-1.5 tabular-nums">
              <span id="auth-stat-questions-val">Loading questions...</span>
            </span>
          </div>

          <!-- Carousel Progress Bars cleanly placed at the bottom -->
          <div id="auth-carousel-dots" class="flex items-center gap-2 pt-1" role="tablist" aria-label="Platform highlights">
            <button type="button" data-auth-dot="0" aria-label="Slide 1" class="flex-1 py-2 -my-2 flex items-center cursor-pointer"><span class="sp-onb-story-track"><span class="sp-onb-story-fill"></span></span></button>
            <button type="button" data-auth-dot="1" aria-label="Slide 2" class="flex-1 py-2 -my-2 flex items-center cursor-pointer"><span class="sp-onb-story-track"><span class="sp-onb-story-fill"></span></span></button>
            <button type="button" data-auth-dot="2" aria-label="Slide 3" class="flex-1 py-2 -my-2 flex items-center cursor-pointer"><span class="sp-onb-story-track"><span class="sp-onb-story-fill"></span></span></button>
            <button type="button" data-auth-dot="3" aria-label="Slide 4" class="flex-1 py-2 -my-2 flex items-center cursor-pointer"><span class="sp-onb-story-track"><span class="sp-onb-story-fill"></span></span></button>
          </div>
        </div>
      </section>

      <!-- Right: Proportional Theme-Invariant Frosted Dark-Glass Auth Card (5 cols) -->
      <section class="sp-onb-glass-card sp-onb-card-enter sp-onb-card-right relative lg:col-span-5 rounded-[28px] lg:h-[min(560px,calc(100vh-56px))] p-6 sm:p-8 lg:p-9 flex flex-col justify-center gap-4">
        <button id="btn-close-auth" type="button" aria-label="Close" class="absolute top-4 right-4 w-8 h-8 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 flex items-center justify-center text-white/75 hover:text-white transition cursor-pointer">
          <span class="material-symbols-outlined text-[18px]" aria-hidden="true">close</span>
        </button>

        <div class="space-y-1">
          <h2 id="auth-card-heading" class="text-2xl font-extrabold tracking-tight text-white">Welcome back</h2>
          <p id="auth-card-sub" class="text-xs sm:text-sm text-white/65">Sign in to continue your study streak and rankings.</p>
        </div>

        <div role="tablist" aria-label="Authentication mode" class="sp-onb-tabs grid grid-cols-2 p-1 rounded-2xl gap-1">
          <button id="tab-login" type="button" role="tab" aria-selected="true" class="sp-onb-tab-active py-2 rounded-xl text-xs font-bold transition cursor-pointer">Sign in</button>
          <button id="tab-register" type="button" role="tab" aria-selected="false" class="sp-onb-tab-idle py-2 rounded-xl text-xs font-bold transition cursor-pointer">Create account</button>
        </div>

        <button id="btn-google-signin" type="button" class="sp-onb-google-btn w-full py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2.5 transition cursor-pointer">
          <svg class="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
            <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"/>
            <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"/>
            <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"/>
            <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"/>
          </svg>
          <span>Continue with Google</span>
        </button>

        <div class="relative flex items-center">
          <div class="flex-grow border-t border-white/15"></div>
          <span class="flex-shrink mx-3 text-[11px] font-medium text-white/50">or continue with email</span>
          <div class="flex-grow border-t border-white/15"></div>
        </div>

        <form id="auth-form" class="flex flex-col gap-3" novalidate>
          <!-- Register Step 1: Stacked First Name + Last Name -->
          <div id="register-fields" class="hidden flex flex-col gap-3">
            <div class="flex flex-col gap-1">
              <label for="auth-first-name" class="text-xs font-semibold text-white/85">First name</label>
              <input id="auth-first-name" type="text" autocomplete="given-name" placeholder="e.g. Jordan" class="sp-onb-input w-full rounded-xl px-3.5 py-2.5 text-sm">
            </div>
            <div class="flex flex-col gap-1">
              <label for="auth-last-name" class="text-xs font-semibold text-white/85">Last name</label>
              <input id="auth-last-name" type="text" autocomplete="family-name" placeholder="e.g. Taylor" class="sp-onb-input w-full rounded-xl px-3.5 py-2.5 text-sm">
            </div>
            <input id="auth-group" type="hidden" value="">
          </div>

          <!-- Login / Register Step 2: Stacked Email + Password -->
          <div id="auth-creds-fields" class="flex flex-col gap-3">
            <div id="reg-step2-bar" class="hidden flex items-center justify-between gap-2 text-xs">
              <button id="btn-reg-step-back" type="button" class="inline-flex items-center gap-1 font-semibold text-violet-300 hover:text-violet-200 cursor-pointer">
                <span class="material-symbols-outlined text-[15px]" aria-hidden="true">arrow_back</span>
                <span>Edit name</span>
              </button>
              <span id="reg-step2-name-preview" class="text-white/70 font-medium truncate"></span>
            </div>

            <div class="flex flex-col gap-1">
              <label for="auth-email" class="text-xs font-semibold text-white/85">Email address</label>
              <input id="auth-email" type="email" autocomplete="email" placeholder="you@university.edu" class="sp-onb-input w-full rounded-xl px-3.5 py-2.5 text-sm">
            </div>

            <div class="flex flex-col gap-1">
              <div class="flex items-center justify-between gap-2">
                <label for="auth-password" class="text-xs font-semibold text-white/85">Password</label>
                <button id="btn-forgot-pass" type="button" class="text-xs font-semibold text-violet-300 hover:text-violet-200 hover:underline cursor-pointer">Forgot password?</button>
              </div>
              <div class="relative">
                <input id="auth-password" type="password" minlength="6" autocomplete="current-password" placeholder="••••••••" class="sp-onb-input w-full rounded-xl pl-3.5 pr-10 py-2.5 text-sm">
                <button id="btn-toggle-pass" type="button" aria-label="Show password" class="absolute inset-y-0 right-0 px-3 flex items-center text-white/55 hover:text-white cursor-pointer">
                  <svg id="eye-open" class="w-5 h-5 block" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path stroke-linecap="round" stroke-linejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg>
                  <svg id="eye-closed" class="w-5 h-5 hidden" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"/></svg>
                </button>
              </div>
            </div>
          </div>

          <!-- Register Step 3: 6-digit Email OTP -->
          <div id="reg-otp-fields" class="hidden flex flex-col gap-3">
            <div id="reg-step3-bar" class="flex items-center justify-between gap-2 text-xs">
              <button id="btn-reg-otp-back" type="button" class="inline-flex items-center gap-1 font-semibold text-violet-300 hover:text-violet-200 cursor-pointer">
                <span class="material-symbols-outlined text-[15px]" aria-hidden="true">arrow_back</span>
                <span>Change email</span>
              </button>
              <span id="reg-otp-email-preview" class="text-white/70 font-medium truncate"></span>
            </div>

            <p class="text-xs leading-relaxed text-white/70">
              We sent a 6-digit verification code to your email. Enter it below to finish creating your account.
            </p>

            <div class="flex flex-col gap-1">
              <label for="auth-otp-code" class="text-xs font-semibold text-white/85">Verification code</label>
              <input id="auth-otp-code" type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="000000" class="sp-onb-input w-full rounded-xl px-3.5 py-2.5 text-base font-bold tracking-[0.35em] text-center">
            </div>

            <div class="flex items-center justify-between gap-2 text-xs text-white/60">
              <span>Didn&apos;t receive the code?</span>
              <button id="btn-reg-otp-resend" type="button" class="font-semibold text-violet-300 hover:text-violet-200 hover:underline cursor-pointer disabled:opacity-50 disabled:pointer-events-none">Resend code</button>
            </div>
          </div>

          <p id="auth-error" class="hidden text-xs font-medium text-rose-100 bg-rose-500/20 border border-rose-400/35 rounded-xl px-3.5 py-2"></p>

          <button id="btn-auth-submit" type="submit" class="sp-onb-submit w-full py-2.5 rounded-xl text-sm font-bold transition mt-1 cursor-pointer disabled:opacity-60 disabled:pointer-events-none">
            Sign in
          </button>
        </form>
      </section>

    </div>
  </div>

  <!-- Logout Confirmation Modal -->
  <div id="logout-confirm-modal" class="hidden fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-sm flex items-center justify-center p-4">
    <div class="apple-glass rounded-3xl p-6 max-w-sm w-full text-center space-y-4 border border-white/60 dark:border-white/15 fade-in">
      <div class="w-12 h-12 mx-auto rounded-2xl bg-rose-500/15 text-[#BA1A1A] dark:text-rose-400 flex items-center justify-center">
        <span class="material-symbols-outlined text-[24px]" aria-hidden="true">logout</span>
      </div>
      <div class="space-y-1">
        <h3 class="text-base font-extrabold text-slate-900 dark:text-white">Hisobdan chiqmoqchimisiz?</h3>
        <p class="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">Natijalaringiz saqlangan — istalgan vaqtda qayta kirishingiz mumkin.</p>
      </div>
      <div class="flex items-center gap-2.5 pt-1">
        <button id="btn-logout-cancel" type="button" class="flex-1 py-2.5 rounded-xl glass-sub text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-violet-400/50 transition cursor-pointer">Bekor qilish</button>
        <button id="btn-logout-confirm" type="button" class="flex-1 py-2.5 rounded-xl bg-[#BA1A1A] hover:bg-red-700 text-white text-xs font-bold shadow-sm transition cursor-pointer">Chiqish</button>
      </div>
    </div>
  </div>

  <!-- Edit Profile Modal -->
  <div id="edit-profile-modal" class="hidden fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-md flex items-center justify-center p-4">
    <div class="bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border border-slate-200 dark:border-slate-700 rounded-2xl max-w-md w-full p-6 shadow-2xl fade-in">
      <div class="flex items-center justify-between mb-4">
        <h3 class="text-lg font-extrabold text-slate-900 dark:text-white">Profilni tahrirlash</h3>
        <button id="btn-close-edit-profile" type="button" class="w-8 h-8 rounded-lg flex items-center justify-center bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 font-bold">✕</button>
      </div>
      <form id="form-edit-profile" class="space-y-3">
        <div>
          <label for="edit-prof-first-name" class="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Ism</label>
          <input id="edit-prof-first-name" type="text" required autocomplete="given-name" class="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500">
        </div>
        <div>
          <label for="edit-prof-last-name" class="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Familiya</label>
          <input id="edit-prof-last-name" type="text" required autocomplete="family-name" class="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500">
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Yo‘nalish (Fakultet)</label>
          <select id="edit-prof-faculty" class="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"></select>
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Guruh (standart tanlov)</label>
          <select id="edit-prof-group" class="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"></select>
          <p id="edit-prof-lock-note" class="mt-1 text-[11px] text-slate-500 dark:text-slate-400">Guruhni 30 kunda 1 marta o‘zgartirish mumkin.</p>
        </div>
        <button type="submit" class="w-full py-2.5 rounded-xl text-sm font-bold bg-violet-600 hover:bg-violet-700 text-white transition shadow-sm">Saqlash</button>
      </form>
    </div>
  </div>


  <!-- Mandatory 2-Step Standard Onboarding Modal (Cyber University) -->
  <div id="onboarding-modal" class="hidden fixed inset-0 z-[60] bg-slate-950/75 backdrop-blur-md flex items-center justify-center p-4">
    <div class="glass-card rounded-2xl max-w-md w-full p-6 shadow-2xl fade-in max-h-[90vh] overflow-y-auto">
      <div class="flex items-center justify-between mb-2">
        <span id="onb-step-badge" class="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-violet-100 dark:bg-violet-950/70 text-violet-700 dark:text-violet-300">1 / 2-qadam</span>
        <button id="btn-onb-back" type="button" class="hidden text-xs font-bold text-slate-500 hover:text-slate-900 dark:hover:text-white">← Orqaga</button>
      </div>
      <h3 id="onb-title" class="text-lg font-extrabold text-slate-900 dark:text-white">Ta'lim yo‘nalishingizni tanlang</h3>
      <p id="onb-sub" class="text-xs text-slate-500 dark:text-slate-400 mt-1 mb-4">Sizning fanlaringiz va guruhlararo reytingingiz shu tanlov asosida shakllanadi.</p>

      <div id="onb-step-faculty" class="space-y-2"></div>

      <div id="onb-step-group" class="hidden space-y-3">
        <div id="onb-selected-fac-pill" class="text-xs font-bold text-violet-700 dark:text-violet-300"></div>
        <div id="onb-cohort-bar" class="hidden flex flex-wrap gap-1.5 mb-2.5"></div>
        <div id="onb-groups-grid" class="grid grid-cols-3 gap-2"></div>
      </div>

      <p id="onb-error" class="hidden mt-3 text-xs font-semibold text-rose-600 dark:text-rose-400"></p>
      <button id="btn-onb-save" type="button" class="hidden mt-4 w-full py-2.5 rounded-xl text-sm font-bold bg-violet-600 hover:bg-violet-700 text-white transition shadow-sm">
        Tasdiqlash va davom etish
      </button>
    </div>
  </div>

  <!-- Mandatory Telegram Bot Verification Gate (Botsiz no platform use, controlled by TG_BOT_ENABLED) -->
  <div id="tg-gate-modal" class="hidden fixed inset-0 z-[65] bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
    <div class="glass-card rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl fade-in border border-sky-400/35 space-y-5 text-center">
      <div class="w-16 h-16 mx-auto rounded-full bg-gradient-to-br from-[#2AABEE] to-[#229ED9] shadow-lg shadow-sky-500/30 flex items-center justify-center">
        <svg class="w-9 h-9 text-white -translate-x-[1px]" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/>
        </svg>
      </div>

      <div class="space-y-1.5">
        <h3 id="tg-gate-title" class="text-lg font-extrabold text-slate-900 dark:text-white">Telegram orqali tasdiqlang</h3>
        <p id="tg-gate-sub" class="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          Platformadan foydalanish uchun StudyPrep botida hisobingizni tasdiqlang.
        </p>
      </div>

      <div id="tg-gate-step1" class="space-y-2.5">
        <button id="btn-tg-gate-start" type="button" class="w-full py-3 rounded-xl bg-[#229ED9] hover:bg-[#1E8EC4] text-white text-sm font-bold transition shadow-sm cursor-pointer disabled:opacity-60">
          Telegram orqali tasdiqlash
        </button>
      </div>

      <div id="tg-gate-step2" class="hidden space-y-2.5">
        <p class="text-xs text-slate-500 dark:text-slate-400">
          Ochilgan Telegram botda <strong>Start</strong> tugmasini bosing, so‘ng shu yerga qaytib tekshiring.
        </p>
        <button id="btn-tg-gate-check" type="button" class="w-full py-3 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-bold transition shadow-sm cursor-pointer disabled:opacity-60">
          Tasdiqlashni tekshirish
        </button>
        <a id="tg-gate-deeplink" href="#" target="_blank" rel="noopener noreferrer" class="inline-flex items-center justify-center w-full py-2.5 rounded-xl glass-sub text-xs font-bold text-sky-600 dark:text-sky-300 hover:border-sky-400/60 transition">
          Botni qayta ochish ↗
        </a>
      </div>

      <p id="tg-gate-error" class="hidden text-xs font-medium text-rose-700 dark:text-rose-200 bg-rose-500/15 border border-rose-400/35 rounded-xl px-3.5 py-2"></p>

      <div class="pt-1 border-t border-slate-200/60 dark:border-white/10">
        <button id="btn-tg-gate-logout" type="button" class="text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 transition cursor-pointer">
          Hisobdan chiqish
        </button>
      </div>
    </div>
  </div>

  <!-- Support Modal -->
  <!-- Share a Coffee Modal (StudyPrep Brandbook: Violet-Indigo Apple Glassmorphism) -->
  <div id="coffee-modal" class="hidden fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-md flex items-center justify-center p-4">
    <div class="glass-card rounded-3xl max-w-md w-full p-6 sm:p-7 space-y-5 text-center relative shadow-2xl border border-violet-400/35 overflow-hidden">
      <div class="pointer-events-none absolute -top-20 left-1/2 -translate-x-1/2 w-56 h-56 rounded-full bg-violet-600/25 blur-3xl"></div>
      <button id="btn-close-coffee" type="button" aria-label="Yopish" class="absolute top-4 right-4 z-30 w-9 h-9 rounded-full glass-sub text-slate-500 hover:text-slate-900 dark:hover:text-white flex items-center justify-center text-sm font-bold transition cursor-pointer">✕</button>

      <div class="relative z-10 space-y-2.5 pt-1">
        <div class="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-amber-400/25 via-orange-400/20 to-amber-500/25 border border-amber-400/50 flex items-center justify-center shadow-lg shadow-amber-500/20">${coffeeCupIcon('w-10 h-10')}</div>
        <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-violet-500/15 border border-violet-400/30 text-[10px] font-extrabold tracking-wide uppercase text-violet-700 dark:text-violet-300">
          ✨ Reklamasiz · Bepul · Talabalar uchun
        </div>
        <h3 id="coffee-modal-title" class="text-xl font-extrabold text-slate-900 dark:text-white tracking-tight">Share a cup of COFFEE!</h3>
        <p id="coffee-modal-desc" class="text-sm leading-relaxed text-slate-600 dark:text-slate-300 max-w-sm mx-auto">StudyPrep barcha talabalar uchun bepul. Agar platforma dars va imtihonlaringizda foyda berayotgan bo‘lsa, platformani saqlab qolishda o‘z hissangizni qo‘shing. Kofe uchun rahmat ❤️</p>
      </div>

      <div class="relative z-10 pt-1">
        <button id="btn-coffee-go" type="button" class="w-full py-3.5 rounded-2xl text-sm font-extrabold bg-[#630ED4] hover:bg-[#7C3AED] text-white transition flex items-center justify-center gap-2 cursor-pointer">
          ${coffeeCupIcon('w-5 h-5')}<span>Kofe ulashish →</span>
        </button>
      </div>
    </div>
  </div>

  <div id="support-modal" class="hidden fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-md flex items-center justify-center p-4">
    <div class="glass-card rounded-2xl max-w-md w-full p-6 shadow-xl fade-in">
      <div class="flex items-center justify-between mb-4">
        <h3 class="text-lg font-extrabold text-slate-900 dark:text-white">Support / Admin bilan aloqa</h3>
        <button id="btn-close-support" type="button" class="w-8 h-8 rounded-lg flex items-center justify-center bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 font-bold">✕</button>
      </div>
      <div class="space-y-2.5">
        <a href="https://t.me/JYS_I" target="_blank" rel="noopener noreferrer" class="flex items-center justify-between p-3.5 rounded-xl bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800 hover:bg-sky-100 dark:hover:bg-sky-900/50 transition">
          <div>
            <div class="text-xs font-semibold text-sky-700 dark:text-sky-400">Telegram</div>
            <div class="text-sm font-extrabold text-slate-900 dark:text-white">@JYS_I</div>
          </div>
          <span class="text-xs font-bold text-sky-600 dark:text-sky-400">Ochish →</span>
        </a>
        <a href="mailto:jumanovyashnarbek55@gmail.com" class="flex items-center justify-between p-3.5 rounded-xl bg-violet-50 dark:bg-violet-950/40 border border-violet-200 dark:border-violet-800 hover:bg-violet-100 dark:hover:bg-violet-900/50 transition">
          <div class="min-w-0">
            <div class="text-xs font-semibold text-violet-700 dark:text-violet-400">Gmail</div>
            <div class="text-sm font-extrabold text-slate-900 dark:text-white truncate">jumanovyashnarbek55@gmail.com</div>
          </div>
          <span class="text-xs font-bold text-violet-600 dark:text-violet-400 shrink-0 ml-2">Yozish →</span>
        </a>
      </div>
    </div>
  </div>

  <!-- Mix Topics Modal (With Balanced Random Question Count) -->
  <div id="mix-modal" class="hidden fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-md flex items-center justify-center p-4">
    <div class="glass-card rounded-2xl max-w-lg w-full p-6 shadow-xl fade-in">
      <div class="flex items-center justify-between mb-3">
        <h3 class="text-lg font-extrabold text-slate-900 dark:text-white">Mavzularni aralashtirish</h3>
        <button id="btn-close-mix" type="button" class="w-8 h-8 rounded-lg flex items-center justify-center bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 font-bold">✕</button>
      </div>
      <div id="mix-topics-list" class="space-y-2 max-h-56 overflow-y-auto mb-4"></div>

      <div id="mix-filter-wrap" class="hidden mb-4 p-1.5 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 grid grid-cols-2 gap-1.5">
        <button type="button" data-mix-mode="all" class="mix-mode-btn py-2 px-3 rounded-lg text-xs font-bold transition bg-[#630ED4] text-white">Barcha savollar</button>
        <button type="button" data-mix-mode="masalalar" class="mix-mode-btn py-2 px-3 rounded-lg text-xs font-bold transition text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white">Faqat masalalar</button>
      </div>

      <div class="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 mb-4 space-y-2.5">
        <div class="flex items-center justify-between gap-3">
          <label for="mix-q-count" class="text-xs font-bold text-slate-700 dark:text-slate-300">Savollar soni:</label>
          <input id="mix-q-count" type="number" min="1" value="30" class="w-24 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-sm font-bold text-center focus:outline-none focus:ring-2 focus:ring-violet-500">
        </div>
        <div class="flex flex-wrap gap-1.5">
          <button type="button" data-mix-preset="15" class="mix-preset-btn px-2.5 py-1 rounded-lg text-xs font-semibold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-violet-400 transition">15 ta</button>
          <button type="button" data-mix-preset="25" class="mix-preset-btn px-2.5 py-1 rounded-lg text-xs font-semibold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-violet-400 transition">25 ta</button>
          <button type="button" data-mix-preset="35" class="mix-preset-btn px-2.5 py-1 rounded-lg text-xs font-semibold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-violet-400 transition">35 ta</button>
          <button type="button" data-mix-preset="50" class="mix-preset-btn px-2.5 py-1 rounded-lg text-xs font-semibold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-violet-400 transition">50 ta</button>
          <button type="button" data-mix-preset="all" class="mix-preset-btn px-2.5 py-1 rounded-lg text-xs font-semibold bg-violet-50 dark:bg-violet-950/60 text-violet-700 dark:text-violet-300 border border-violet-200 dark:border-violet-800 hover:bg-violet-100 transition">Hammasi</button>
        </div>
      </div>

      <div class="flex items-center justify-between text-xs font-semibold text-slate-600 dark:text-slate-400 mb-4 px-1">
        <span id="mix-summary">0 ta savol · 0 daqiqa</span>
        <button id="btn-mix-toggle-all" type="button" class="text-violet-600 dark:text-violet-400 hover:underline">Barchasini belgilash</button>
      </div>
      <button id="btn-start-mix" type="button" class="w-full py-2.5 rounded-xl text-sm font-bold bg-violet-600 hover:bg-violet-700 text-white transition shadow-sm">
        Aralash testni boshlash
      </button>
    </div>
  </div>

  <!-- Glossary Modal -->
  <!-- Announcements / Notifications Modal -->
  <div id="announcements-modal" class="hidden fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-md flex items-center justify-center p-4">
    <div class="glass-card rounded-2xl max-w-lg w-full max-h-[82vh] flex flex-col shadow-xl fade-in">
      <div class="px-6 py-4 border-b border-slate-200/70 dark:border-slate-800/70 flex items-center justify-between">
        <div class="flex items-center gap-2">
          <svg class="w-5 h-5 text-violet-600 dark:text-violet-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"/></svg>
          <h2 class="text-lg font-extrabold text-slate-900 dark:text-white">Xabarlar</h2>
        </div>
        <button id="btn-close-announcements" type="button" class="w-8 h-8 rounded-lg flex items-center justify-center glass-sub text-slate-600 dark:text-slate-300 font-bold">✕</button>
      </div>
      <div id="announcements-body" class="p-5 overflow-y-auto space-y-3 text-sm"></div>
    </div>
  </div>

  <div id="glossary-modal" class="hidden fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-md flex items-center justify-center p-4">
    <div class="glass-card rounded-2xl max-w-2xl w-full max-h-[85vh] flex flex-col shadow-xl">
      <div class="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
        <h2 id="glossary-title" class="text-lg font-extrabold text-slate-900 dark:text-white">Tezkor konspekt</h2>
        <button id="btn-close-glossary" type="button" class="w-8 h-8 rounded-lg flex items-center justify-center bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 font-bold">✕</button>
      </div>
      <div id="glossary-body" class="p-6 overflow-y-auto space-y-3 text-sm"></div>
    </div>
  </div>
`;

const mainWrap = document.getElementById('sp-main-wrap');
if (mainWrap && !document.getElementById('auth-modal')) {
  mainWrap.insertAdjacentHTML('afterend', SHARED_MODALS_HTML);
}
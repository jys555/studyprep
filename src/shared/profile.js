import { auth, googleProvider, COFFEE_CONFIG, trackEvent, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, updateProfile, signInWithPopup, signInWithRedirect, getRedirectResult, sendPasswordResetEmail } from './firebase.js';
import { state, sp2, app } from './state.js';
import { sendEmailOtp, verifyEmailOtp, sendSoftEmailOtp, verifySoftEmailOtp, createTgVerifyLink, checkTgVerifyStatus } from './api.js';
import { escapeHtml, friendlyAuthError, getInitials, formatSubjectCode, lsSet, maskEmail } from './utils.js';

const authModal = document.getElementById('auth-modal');
const regFields = document.getElementById('register-fields');
const authSubmitBtn = document.getElementById('btn-auth-submit');
const authErr = document.getElementById('auth-error');

let regStep = 1;
let authBusy = false;
let desktopOtpTimerId = null;
let desktopOtpCountdown = 0;

function showAuthBanner(msg, isSuccess = false) {
  if (!authErr) return;
  authErr.className = isSuccess
    ? 'text-xs font-medium text-emerald-100 bg-emerald-500/20 border border-emerald-400/35 rounded-xl px-3.5 py-2'
    : 'text-xs font-medium text-rose-100 bg-rose-500/20 border border-rose-400/35 rounded-xl px-3.5 py-2';
  authErr.textContent = msg;
  authErr.classList.remove('hidden');
}

function stopDesktopOtpTimer() {
  if (desktopOtpTimerId) {
    clearInterval(desktopOtpTimerId);
    desktopOtpTimerId = null;
  }
  desktopOtpCountdown = 0;
  const resendBtn = document.getElementById('btn-reg-otp-resend');
  if (resendBtn) {
    resendBtn.disabled = false;
    resendBtn.textContent = 'Resend code';
  }
}

function startDesktopOtpTimer(seconds = 60) {
  stopDesktopOtpTimer();
  const resendBtn = document.getElementById('btn-reg-otp-resend');
  if (!resendBtn) return;
  desktopOtpCountdown = Math.max(1, Number(seconds) || 60);
  const render = () => {
    if (desktopOtpCountdown <= 0) {
      stopDesktopOtpTimer();
      return;
    }
    resendBtn.disabled = true;
    resendBtn.textContent = `Resend in ${desktopOtpCountdown}s`;
  };
  render();
  desktopOtpTimerId = setInterval(() => {
    desktopOtpCountdown -= 1;
    render();
  }, 1000);
}

function syncDesktopRegStep() {
  const credsWrap = document.getElementById('auth-creds-fields');
  const otpWrap = document.getElementById('reg-otp-fields');
  const step2Bar = document.getElementById('reg-step2-bar');
  const preview = document.getElementById('reg-step2-name-preview');
  const otpEmailPreview = document.getElementById('reg-otp-email-preview');
  const forgotBtn = document.getElementById('btn-forgot-pass');
  const passInp = document.getElementById('auth-password');

  if (state.authMode !== 'register') {
    regFields?.classList.add('hidden');
    credsWrap?.classList.remove('hidden');
    otpWrap?.classList.add('hidden');
    step2Bar?.classList.add('hidden');
    forgotBtn?.classList.remove('hidden');
    if (passInp) passInp.autocomplete = 'current-password';
    if (authSubmitBtn && !authBusy) authSubmitBtn.textContent = 'Sign in';
    return;
  }

  forgotBtn?.classList.add('hidden');
  if (passInp) passInp.autocomplete = 'new-password';

  if (regStep === 1) {
    regFields?.classList.remove('hidden');
    credsWrap?.classList.add('hidden');
    otpWrap?.classList.add('hidden');
    step2Bar?.classList.add('hidden');
    if (authSubmitBtn && !authBusy) authSubmitBtn.textContent = 'Continue';
  } else if (regStep === 2) {
    regFields?.classList.add('hidden');
    credsWrap?.classList.remove('hidden');
    otpWrap?.classList.add('hidden');
    step2Bar?.classList.remove('hidden');
    const fn = (document.getElementById('auth-first-name')?.value || '').trim();
    const ln = (document.getElementById('auth-last-name')?.value || '').trim();
    if (preview) preview.textContent = `${fn} ${ln}`.trim();
    if (authSubmitBtn && !authBusy) authSubmitBtn.textContent = 'Send verification code';
  } else {
    regFields?.classList.add('hidden');
    credsWrap?.classList.add('hidden');
    otpWrap?.classList.remove('hidden');
    step2Bar?.classList.add('hidden');
    const email = (document.getElementById('auth-email')?.value || '').trim();
    if (otpEmailPreview) otpEmailPreview.textContent = maskEmail(email);
    if (authSubmitBtn && !authBusy) authSubmitBtn.textContent = 'Verify & create account';
  }
}

function setAuthMode(mode) {
  state.authMode = mode;
  regStep = 1;
  stopDesktopOtpTimer();
  const otpInp = document.getElementById('auth-otp-code');
  if (otpInp) otpInp.value = '';
  authErr.classList.add('hidden');
  const tabLogin = document.getElementById('tab-login');
  const tabReg = document.getElementById('tab-register');
  const heading = document.getElementById('auth-card-heading');
  const sub = document.getElementById('auth-card-sub');
  const activeCls = 'sp-onb-tab-active py-2.5 rounded-xl text-xs font-bold transition cursor-pointer';
  const idleCls = 'sp-onb-tab-idle py-2.5 rounded-xl text-xs font-bold transition cursor-pointer';
  if (mode === 'register') {
    if (heading) heading.textContent = 'Create your account';
    if (sub) sub.textContent = 'Join your campus community and start practicing today.';
    tabReg.className = activeCls;
    tabLogin.className = idleCls;
    tabReg.setAttribute('aria-selected', 'true');
    tabLogin.setAttribute('aria-selected', 'false');
  } else {
    if (heading) heading.textContent = 'Welcome back';
    if (sub) sub.textContent = 'Sign in to continue your study streak and rankings.';
    tabLogin.className = activeCls;
    tabReg.className = idleCls;
    tabLogin.setAttribute('aria-selected', 'true');
    tabReg.setAttribute('aria-selected', 'false');
  }
  syncDesktopRegStep();
}

document.getElementById('btn-reg-step-back')?.addEventListener('click', () => {
  regStep = 1;
  authErr.classList.add('hidden');
  syncDesktopRegStep();
  document.getElementById('auth-first-name')?.focus();
});
document.getElementById('btn-reg-otp-back')?.addEventListener('click', () => {
  regStep = 2;
  stopDesktopOtpTimer();
  const otpInp = document.getElementById('auth-otp-code');
  if (otpInp) otpInp.value = '';
  authErr.classList.add('hidden');
  syncDesktopRegStep();
  document.getElementById('auth-email')?.focus();
});
document.getElementById('auth-otp-code')?.addEventListener('input', (e) => {
  e.target.value = String(e.target.value || '').replace(/\D/g, '').slice(0, 6);
});
document.getElementById('btn-reg-otp-resend')?.addEventListener('click', async () => {
  if (authBusy || desktopOtpCountdown > 0) return;
  const email = (document.getElementById('auth-email')?.value || '').trim();
  const first = (document.getElementById('auth-first-name')?.value || '').trim();
  const resendBtn = document.getElementById('btn-reg-otp-resend');
  if (!email) return;
  authErr.classList.add('hidden');
  if (resendBtn) {
    resendBtn.disabled = true;
    resendBtn.textContent = 'Sending...';
  }
  try {
    const res = await sendEmailOtp(email, first);
    startDesktopOtpTimer(res.cooldown || 60);
    showAuthBanner(`If this email is eligible, a new verification code was sent to ${maskEmail(email)}.`, true);
    document.getElementById('auth-otp-code')?.focus();
  } catch (err) {
    if (err.retryAfter) {
      startDesktopOtpTimer(err.retryAfter);
    } else if (resendBtn) {
      resendBtn.disabled = false;
      resendBtn.textContent = 'Resend code';
    }
    showAuthBanner(err.message || 'Could not resend code. Please try again.', false);
  }
});
document.getElementById('btn-close-auth').addEventListener('click', () => {
  if (!state.user) return;
  stopDesktopOtpTimer();
  authModal.classList.add('hidden');
});
document.getElementById('tab-login').addEventListener('click', () => setAuthMode('login'));
document.getElementById('tab-register').addEventListener('click', () => setAuthMode('register'));

document.getElementById('btn-toggle-pass').addEventListener('click', () => {
  const inp = document.getElementById('auth-password');
  const isHidden = inp.type === 'password';
  inp.type = isHidden ? 'text' : 'password';
  document.getElementById('eye-open').classList.toggle('hidden', isHidden);
  document.getElementById('eye-closed').classList.toggle('hidden', !isHidden);
});

document.getElementById('btn-forgot-pass').addEventListener('click', async () => {
  authErr.classList.add('hidden');
  const email = document.getElementById('auth-email').value.trim();
  if (!email) {
    showAuthBanner('Enter your email address above first.', false);
    return;
  }
  const neutralMsg = `If an account exists for ${maskEmail(email)}, a password reset link has been sent (check your spam folder too).`;
  try {
    await sendPasswordResetEmail(auth, email);
    showAuthBanner(neutralMsg, true);
  } catch (err) {
    if (err?.code === 'auth/user-not-found') {
      showAuthBanner(neutralMsg, true);
    } else {
      showAuthBanner(friendlyAuthError(err), false);
    }
  }
});

getRedirectResult(auth).then(async (res) => {
  if (res?.user) {
    authModal.classList.add('hidden');
  }
}).catch((err) => {
  if (err?.code) {
    showAuthBanner(friendlyAuthError(err), false);
  }
});

document.getElementById('btn-google-signin').addEventListener('click', async () => {
  authErr.classList.add('hidden');
  authErr.textContent = '';
  const isMobileTg = Boolean(window.Telegram?.WebApp?.initData) && /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
  try {
    if (isMobileTg) {
      await signInWithRedirect(auth, googleProvider);
      return;
    }
    await signInWithPopup(auth, googleProvider);
    authModal.classList.add('hidden');
  } catch (err) {
    if (err.code === 'auth/popup-blocked' || err.code === 'auth/operation-not-supported-in-this-environment') {
      await signInWithRedirect(auth, googleProvider);
      return;
    }
    showAuthBanner(friendlyAuthError(err), false);
  }
});

document.getElementById('auth-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  if (authBusy) return;
  authErr.classList.add('hidden');

  if (state.authMode === 'register' && regStep === 1) {
    const first = (document.getElementById('auth-first-name')?.value || '').trim();
    const last = (document.getElementById('auth-last-name')?.value || '').trim();
    if (first.length < 2) {
      showAuthBanner('Please enter your first name.', false);
      document.getElementById('auth-first-name')?.focus();
      return;
    }
    if (last.length < 2) {
      showAuthBanner('Please enter your last name.', false);
      document.getElementById('auth-last-name')?.focus();
      return;
    }
    regStep = 2;
    syncDesktopRegStep();
    document.getElementById('auth-email')?.focus();
    return;
  }

  const email = (document.getElementById('auth-email')?.value || '').trim();
  const pass = document.getElementById('auth-password')?.value || '';
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    showAuthBanner('Please enter a valid email address.', false);
    document.getElementById('auth-email')?.focus();
    return;
  }
  if (pass.length < 6) {
    showAuthBanner('Password must be at least 6 characters long.', false);
    document.getElementById('auth-password')?.focus();
    return;
  }

  const first = (document.getElementById('auth-first-name')?.value || '').trim();
  const last = (document.getElementById('auth-last-name')?.value || '').trim();
  const fullName = `${first} ${last}`.trim() || email.split('@')[0];

  // Register Step 2: send 6-digit Email OTP before moving to Step 3
  if (state.authMode === 'register' && regStep === 2) {
    authBusy = true;
    if (authSubmitBtn) {
      authSubmitBtn.disabled = true;
      authSubmitBtn.textContent = 'Sending code...';
    }
    try {
      const res = await sendEmailOtp(email, first);
      regStep = 3;
      const otpInp = document.getElementById('auth-otp-code');
      if (otpInp) otpInp.value = '';
      startDesktopOtpTimer(res.cooldown || 60);
      showAuthBanner(`If this email is eligible, a verification code has been sent to ${maskEmail(email)} (check spam if needed).`, true);
    } catch (err) {
      if (err.retryAfter) {
        regStep = 3;
        startDesktopOtpTimer(err.retryAfter);
      }
      showAuthBanner(err.message || 'Could not send verification code. Please try again.', false);
    } finally {
      authBusy = false;
      if (authSubmitBtn) authSubmitBtn.disabled = false;
      syncDesktopRegStep();
      if (regStep === 3) document.getElementById('auth-otp-code')?.focus();
    }
    return;
  }

  // Register Step 3: verify 6-digit OTP on backend BEFORE creating Firebase account
  if (state.authMode === 'register' && regStep === 3) {
    const otpInp = document.getElementById('auth-otp-code');
    const code = String(otpInp?.value || '').replace(/\D/g, '').slice(0, 6);
    if (!/^\d{6}$/.test(code)) {
      showAuthBanner('Please enter the 6-digit verification code.', false);
      otpInp?.focus();
      return;
    }
    authBusy = true;
    if (authSubmitBtn) {
      authSubmitBtn.disabled = true;
      authSubmitBtn.textContent = 'Verifying...';
    }
    try {
      await verifyEmailOtp(email, code);
      if (authSubmitBtn) authSubmitBtn.textContent = 'Creating account...';
      const cred = await createUserWithEmailAndPassword(auth, email, pass);
      await updateProfile(cred.user, { displayName: fullName });
      regStep = 1;
      stopDesktopOtpTimer();
      if (otpInp) otpInp.value = '';
      authModal.classList.add('hidden');
    } catch (err) {
      if (err?.code === 'auth/email-already-in-use') {
        regStep = 2;
        stopDesktopOtpTimer();
        showAuthBanner(friendlyAuthError(err), false);
      } else {
        showAuthBanner(err?.code ? friendlyAuthError(err) : (err?.message || 'Verification failed. Please try again.'), false);
      }
    } finally {
      authBusy = false;
      if (authSubmitBtn) authSubmitBtn.disabled = false;
      syncDesktopRegStep();
    }
    return;
  }

  // Returning Email/Password Login (no OTP required)
  authBusy = true;
  if (authSubmitBtn) {
    authSubmitBtn.disabled = true;
    authSubmitBtn.textContent = 'Signing in...';
  }
  try {
    await signInWithEmailAndPassword(auth, email, pass);
    regStep = 1;
    authModal.classList.add('hidden');
  } catch (err) {
    showAuthBanner(friendlyAuthError(err), false);
  } finally {
    authBusy = false;
    if (authSubmitBtn) authSubmitBtn.disabled = false;
    syncDesktopRegStep();
  }
});

function openLogoutConfirm() {
  document.getElementById('logout-confirm-modal')?.classList.remove('hidden');
}
const closeLogoutConfirm = () => document.getElementById('logout-confirm-modal')?.classList.add('hidden');

document.getElementById('btn-logout-cancel')?.addEventListener('click', closeLogoutConfirm);
document.getElementById('logout-confirm-modal')?.addEventListener('click', (e) => {
  if (e.target.id === 'logout-confirm-modal') closeLogoutConfirm();
});
document.getElementById('btn-logout-confirm')?.addEventListener('click', async () => {
  closeLogoutConfirm();
  app.stopTimer();
  try {
    localStorage.removeItem('studyprep_user_cache');
    localStorage.removeItem('studyprep_profile_v2_cache');
    localStorage.removeItem('studyprep_ann_last_seen');
  } catch (e) {}
  if (typeof sp2 !== 'undefined') {
    sp2.profile = null; sp2.myRanks = null; sp2.rankings = null; sp2.rankingsAt = 0; sp2.sprintSession = null;
  }
  stopSoftVerifyTimer();
  softVerifyState.step = 'idle';
  softVerifyState.msg = '';
  tgVerifyState.step = 'idle';
  tgVerifyState.deepLink = '';
  tgVerifyState.msg = '';
  document.getElementById('tg-gate-modal')?.classList.add('hidden');
  await signOut(auth);
});

const openSupport = () => {
  profileMenu.classList.add('hidden');
  document.getElementById('support-modal').classList.remove('hidden');
};
document.getElementById('btn-close-support').addEventListener('click', () => {
  document.getElementById('support-modal').classList.add('hidden');
});

const openCoffeeModal = (source = 'home_footer') => {
  const tEl = document.getElementById('coffee-modal-title');
  const dEl = document.getElementById('coffee-modal-desc');
  if (tEl) tEl.textContent = COFFEE_CONFIG.title;
  if (dEl) dEl.textContent = COFFEE_CONFIG.desc;
  document.getElementById('coffee-modal')?.classList.remove('hidden');
  trackEvent('coffee_open', { source });
};
const closeCoffeeModal = () => document.getElementById('coffee-modal')?.classList.add('hidden');
document.getElementById('btn-close-coffee')?.addEventListener('click', (e) => {
  e.preventDefault();
  e.stopPropagation();
  closeCoffeeModal();
});
document.getElementById('btn-coffee-go')?.addEventListener('click', () => {
  trackEvent('coffee_link_click', { target: 'taps' });
  const tgApp = window.Telegram?.WebApp;
  if (tgApp && typeof tgApp.openLink === 'function') {
    tgApp.openLink(COFFEE_CONFIG.url);
  } else {
    window.open(COFFEE_CONFIG.url, '_blank', 'noopener,noreferrer');
  }
});

function openEditProfileModal() {
  if (!state.user) return;
  const nameParts = String(state.user.name || '').trim().split(/\s+/).filter(Boolean);
  const fInp = document.getElementById('edit-prof-first-name');
  const lInp = document.getElementById('edit-prof-last-name');
  if (fInp) fInp.value = nameParts[0] || '';
  if (lInp) lInp.value = nameParts.slice(1).join(' ');
  const facSel = document.getElementById('edit-prof-faculty');
  if (facSel && state.user.faculty) facSel.value = state.user.faculty;
  if (typeof renderEditGroupOptions === 'function') renderEditGroupOptions(state.user.faculty || '', state.user.group || '');
  document.getElementById('edit-prof-group').value = state.user.group || '';
  const noteEl = document.getElementById('edit-prof-lock-note');
  if (noteEl) {
    noteEl.className = 'text-[11px] text-slate-500 dark:text-slate-400';
    noteEl.textContent = 'Guruhni 30 kunda faqat 1 marta o‘zgartirish mumkin.';
  }
  document.getElementById('edit-profile-modal').classList.remove('hidden');
}
document.getElementById('btn-close-edit-profile').addEventListener('click', () => {
  document.getElementById('edit-profile-modal').classList.add('hidden');
});
document.getElementById('form-edit-profile').addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!state.user) return;
  const first = (document.getElementById('edit-prof-first-name')?.value || '').trim();
  const last = (document.getElementById('edit-prof-last-name')?.value || '').trim();
  const newName = `${first} ${last}`.trim();
  const newGroup = document.getElementById('edit-prof-group').value.trim();
  const noteEl = document.getElementById('edit-prof-lock-note');
  try {
    const res = await app.sp2Fetch('/api/profile', {
      method: 'POST',
      authRequired: true,
      body: { displayName: newName, groupCode: newGroup }
    });
    sp2.profile = res.user;
        lsSet('studyprep_profile_v2_cache', JSON.stringify(sp2.profile));
    state.user.name = res.user.display_name;
    state.user.group = res.user.group_code;
    state.user.faculty = res.user.faculty_code;
    lsSet('studyprep_user_cache', JSON.stringify(state.user));
    document.documentElement.classList.add('sp-boot-signed-in');
    if (auth.currentUser) {
      try { await updateProfile(auth.currentUser, { displayName: newName }); } catch (err) {}
    }
    document.getElementById('edit-profile-modal').classList.add('hidden');
    sp2.rankingsAt = 0;
    app.updateNavbar();
    updateDailyBarUI();
    app.renderSubjects();
    if (state.view === 'leaderboard') app.loadLeaderboardV2(true);
  } catch (err) {
    if (noteEl) {
      noteEl.textContent = err.message || 'Saqlashda xatolik';
      noteEl.className = 'mt-1 text-[11px] font-semibold text-rose-600 dark:text-rose-400';
    }
  }
});

// Mix Topics Modal (with Balanced Question Count Sampling & Masalalar Filter)
let mixFilterMode = 'all';


function populateEditProfileSelects() {
  const facSel = document.getElementById('edit-prof-faculty');
  const grpSel = document.getElementById('edit-prof-group');
  if (!facSel || !grpSel) return;
  const curFac = sp2.profile?.faculty_code || sp2.config.faculties[0]?.code || 'CYB';
  facSel.innerHTML = sp2.config.faculties.map((f) =>
    `<option value="${escapeHtml(f.code)}">${escapeHtml(f.code)} — ${escapeHtml(f.name)}</option>`
  ).join('');
  facSel.value = curFac;
  renderEditGroupOptions(curFac, sp2.profile?.group_code || '');
}

function renderEditGroupOptions(facCode, selectedGroup = '') {
  const grpSel = document.getElementById('edit-prof-group');
  if (!grpSel) return;
  const list = sp2.config.groups.filter((g) => g.faculty_code === facCode);
  grpSel.innerHTML = list.map((g) =>
    `<option value="${escapeHtml(g.code)}">${escapeHtml(g.code)}</option>`
  ).join('');
  if (selectedGroup && list.some((g) => g.code === selectedGroup)) {
    grpSel.value = selectedGroup;
  }
}

document.getElementById('edit-prof-faculty')?.addEventListener('change', (e) => {
  renderEditGroupOptions(e.target.value);
});

function updateDailyBarUI() {
  const streakEl = document.getElementById('hub-streak-days');
  const pillEl = document.getElementById('hub-streak-pill');
  const iconEl = document.getElementById('hub-streak-icon');
  const p = sp2.profile;
  const getUzDay = (offset = 0) => new Date(Date.now() + 5 * 3600 * 1000 + offset * 86400 * 1000).toISOString().slice(0, 10);
  const todayUz = getUzDay(0);
  const yesterdayUz = getUzDay(-1);
  const lastDay = p?.last_active_day || '';
  const todaySessions = (lastDay === todayUz) ? Number(p?.daily_sessions_today || 0) : 0;
  const lit = todaySessions >= 1;
  const effectiveStreak = (lastDay === todayUz || lastDay === yesterdayUz) ? Number(p?.streak_days || 0) : 0;
  if (streakEl) streakEl.textContent = effectiveStreak;
  if (pillEl) {
    pillEl.className = lit
      ? 'glass-card rounded-2xl p-3.5 sm:px-4 sm:py-3.5 flex flex-col lg:flex-row items-center lg:justify-between gap-1.5 lg:gap-3 text-center lg:text-left border-amber-400/60 shadow-sm shadow-amber-500/15 transition-all'
      : 'glass-card rounded-2xl p-3.5 sm:px-4 sm:py-3.5 flex flex-col lg:flex-row items-center lg:justify-between gap-1.5 lg:gap-3 text-center lg:text-left transition-all';
    pillEl.title = lit ? `Streak yonmoqda (${todaySessions})` : 'Bugun hali sessiya ishlanmagan';
  }
  if (iconEl) {
    iconEl.className = lit
      ? 'material-symbols-outlined text-[20px] text-amber-500 dark:text-amber-400 transition-all'
      : 'material-symbols-outlined text-[20px] grayscale opacity-60 transition-all';
  }
  // Profil menyusida Cyber Unvon va Kuboklar Javonini yangilash
  const R = window.SPRewards || null;
  document.querySelectorAll('.subj-scope-btn').forEach((btn) => {
    const active = (btn.dataset.subjScope || 'mine') === sp2.subjScope;
    btn.className = active
      ? 'subj-scope-btn px-3.5 py-1.5 rounded-lg text-xs font-bold bg-[#630ED4] text-white transition'
      : 'subj-scope-btn px-3.5 py-1.5 rounded-lg text-xs font-bold text-slate-600 dark:text-slate-300 transition';
  });
  if (typeof updateAppShell === 'function') app.updateAppShell();
  if (state.view === 'profile' && typeof renderProfileView === 'function') renderProfileView();
}

document.addEventListener('click', (e) => {
  const btn = e.target.closest('.subj-scope-btn');
  if (!btn) return;
  sp2.subjScope = btn.dataset.subjScope || 'mine';
  lsSet('studyprep_subj_scope', sp2.subjScope);
  updateDailyBarUI();
  app.renderSubjects();
});

// Mandatory 2-Step Onboarding Modal logic
function openOnboardingModal() {
  const modal = document.getElementById('onboarding-modal');
  if (!modal) return;
  sp2.onbFaculty = null;
  sp2.onbGroup = null;
  renderOnboardingStep1();
  modal.classList.remove('hidden');
}

function renderOnboardingStep1() {
  document.getElementById('onb-step-badge').textContent = '1 / 2-qadam';
  document.getElementById('onb-title').textContent = 'Ta\'lim yo‘nalishingizni tanlang';
  document.getElementById('onb-sub').textContent = 'Sizning fanlaringiz va guruhlararo reytingingiz shu tanlov asosida shakllanadi.';
  document.getElementById('btn-onb-back').classList.add('hidden');
  document.getElementById('onb-step-faculty').classList.remove('hidden');
  document.getElementById('onb-step-group').classList.add('hidden');
  document.getElementById('btn-onb-save').classList.add('hidden');
  document.getElementById('onb-error').classList.add('hidden');

  const wrap = document.getElementById('onb-step-faculty');
  wrap.innerHTML = sp2.config.faculties.map((f) => `
    <button type="button" data-onb-fac="${escapeHtml(f.code)}" class="w-full text-left px-4 py-3 rounded-xl border border-slate-200/80 dark:border-slate-700/80 bg-white/80 dark:bg-slate-800/80 hover:border-violet-500 hover:bg-violet-50/70 dark:hover:bg-violet-950/50 transition flex items-center justify-between gap-2">
      <div>
        <span class="font-extrabold text-violet-700 dark:text-violet-300 text-sm">${escapeHtml(f.code)}</span>
        <span class="text-sm font-semibold text-slate-800 dark:text-slate-100 ml-1.5">${escapeHtml(f.name)}</span>
      </div>
      <span class="text-slate-400 text-sm">→</span>
    </button>
  `).join('');

  wrap.querySelectorAll('[data-onb-fac]').forEach((b) => {
    b.addEventListener('click', () => {
      sp2.onbFaculty = b.dataset.onbFac;
      sp2.onbGroup = null;
      renderOnboardingStep2();
    });
  });
}

function renderOnboardingStep2() {
  const facObj = sp2.config.faculties.find((f) => f.code === sp2.onbFaculty);
  document.getElementById('onb-step-badge').textContent = '2 / 2-qadam';
  document.getElementById('onb-title').textContent = 'Guruhingizni tanlang';
  const subEl = document.getElementById('onb-sub');
  subEl.className = 'mt-2 text-xs font-semibold text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800/70 rounded-xl px-3 py-2';
  subEl.textContent = '⚠️ Diqqat: Guruh faqat bir marta tanlanadi va 30 kun davomida o‘zgartirib bo‘lmaydi. O‘z rasmiy guruhingizni aniq belgilang.';
  document.getElementById('btn-onb-back').classList.remove('hidden');
  document.getElementById('onb-step-faculty').classList.add('hidden');
  document.getElementById('onb-step-group').classList.remove('hidden');
  document.getElementById('onb-selected-fac-pill').textContent = facObj ? `${facObj.code} — ${facObj.name}` : sp2.onbFaculty;
  document.getElementById('onb-error').classList.add('hidden');

  const facGroups = sp2.config.groups.filter((g) => g.faculty_code === sp2.onbFaculty);
  const cohortYears = [...new Set(facGroups.map((g) => Number(g.cohort_year || 26)))].sort((a, b) => b - a);
  if (!sp2.onbCohort || !cohortYears.includes(sp2.onbCohort)) sp2.onbCohort = cohortYears[0] || 26;
  const cohortBar = document.getElementById('onb-cohort-bar');
  if (cohortBar) {
    if (cohortYears.length > 1) {
      cohortBar.classList.remove('hidden');
      cohortBar.innerHTML = cohortYears.map((yr) => {
        const cMeta = (sp2.config.cohorts || []).find((c) => Number(c.year_code) === yr);
        const lbl = cMeta ? cMeta.label : `${yr}-qabul`;
        const active = sp2.onbCohort === yr;
        return `<button type="button" data-onb-cohort="${yr}" class="px-3 py-1 rounded-lg text-xs font-bold transition ${
          active ? 'bg-[#630ED4] text-white' : 'glass-sub text-slate-600 dark:text-slate-300'
        }">${escapeHtml(lbl)}</button>`;
      }).join('');
      cohortBar.querySelectorAll('[data-onb-cohort]').forEach((b) => {
        b.addEventListener('click', () => {
          sp2.onbCohort = Number(b.dataset.onbCohort);
          sp2.onbGroup = null;
          document.getElementById('btn-onb-save')?.classList.add('hidden');
          renderOnboardingStep2();
        });
      });
    } else {
      cohortBar.classList.add('hidden');
      cohortBar.innerHTML = '';
    }
  }
  const groups = facGroups.filter((g) => Number(g.cohort_year || 26) === sp2.onbCohort);
  const grid = document.getElementById('onb-groups-grid');
  grid.innerHTML = groups.map((g) => {
    const active = sp2.onbGroup === g.code;
    return `
      <button type="button" data-onb-grp="${escapeHtml(g.code)}" class="py-2.5 px-2 rounded-xl text-xs sm:text-sm font-extrabold border transition ${
        active
          ? 'bg-violet-600 text-white border-violet-600 shadow-sm'
          : 'bg-white/80 dark:bg-slate-800/80 text-slate-800 dark:text-slate-100 border-slate-200/80 dark:border-slate-700 hover:border-violet-500'
      }">${escapeHtml(g.code)}</button>`;
  }).join('');

  grid.querySelectorAll('[data-onb-grp]').forEach((b) => {
    b.addEventListener('click', () => {
      sp2.onbGroup = b.dataset.onbGrp;
      renderOnboardingStep2();
      const saveBtn = document.getElementById('btn-onb-save');
      saveBtn.classList.remove('hidden');
      saveBtn.textContent = `${sp2.onbGroup} — Tasdiqlash`;
    });
  });
}

document.getElementById('btn-onb-back')?.addEventListener('click', () => renderOnboardingStep1());
document.getElementById('btn-onb-save')?.addEventListener('click', async () => {
  if (!sp2.onbGroup || !state.user) return;
  const btn = document.getElementById('btn-onb-save');
  const errEl = document.getElementById('onb-error');
  btn.disabled = true;
  btn.textContent = 'Saqlanmoqda...';
  errEl.classList.add('hidden');
  try {
    const tgId = window.Telegram?.WebApp?.initDataUnsafe?.user?.id || null;
    const res = await app.sp2Fetch('/api/profile', {
      method: 'POST',
      authRequired: true,
      body: {
        displayName: state.user.name || state.user.email || 'Talaba',
        groupCode: sp2.onbGroup,
        tgInitData: window.Telegram?.WebApp?.initData || ''
      }
    });
    sp2.profile = res.user;
        lsSet('studyprep_profile_v2_cache', JSON.stringify(sp2.profile));
    state.user.group = res.user.group_code;
    state.user.faculty = res.user.faculty_code;
    lsSet('studyprep_user_cache', JSON.stringify(state.user));
    document.getElementById('onboarding-modal').classList.add('hidden');
    populateEditProfileSelects();
    updateDailyBarUI();
    app.renderAll?.();
    syncTgGateModal();
    sp2.rankingsAt = 0;
    if (state.view === 'leaderboard') app.loadLeaderboardV2(true);
  } catch (e) {
    errEl.textContent = e.message || 'Saqlashda xatolik';
    errEl.classList.remove('hidden');
  } finally {
    btn.disabled = false;
    btn.textContent = `${sp2.onbGroup} — Tasdiqlash`;
  }
});


function renderProfileView() {
  if (!state.user) return;
  const p = sp2.profile || {};
  const R = window.SPRewards || null;
  const initials = getInitials(state.user.name, state.user.email);

  const avatarSlot = document.getElementById('prof-avatar-slot');
  if (avatarSlot) {
    const coreAvatar = state.user.photoURL
      ? `<img src="${escapeHtml(state.user.photoURL)}" alt="" referrerpolicy="no-referrer" class="w-16 h-16 rounded-full object-cover ring-4 ring-violet-100 dark:ring-violet-950/80 shadow-md">`
      : `<div class="w-16 h-16 rounded-full bg-gradient-to-br from-[#7C3AED] to-[#4F46E5] text-white flex items-center justify-center font-extrabold text-xl ring-4 ring-violet-100 dark:ring-violet-950/80 shadow-md">${escapeHtml(initials)}</div>`;
    avatarSlot.innerHTML = (R && R.wrapAvatarWithAura) ? R.wrapAvatarWithAura(coreAvatar, p.active_aura) : coreAvatar;
  }

  const nameEl = document.getElementById('prof-name');
  const metaEl = document.getElementById('prof-meta-line');
  if (nameEl) nameEl.textContent = state.user.name || 'Talaba';
  if (metaEl) {
    metaEl.textContent = state.user.email || '';
  }

  const cr = (R && R.getCyberRank) ? R.getCyberRank(p.trophy_power || 0) : { label: 'Cyber Talaba' };
  const rankBadge = document.getElementById('prof-rank-badge');
  if (rankBadge) rankBadge.textContent = cr.label;

  const tgBadge = document.getElementById('prof-tg-badge');
  if (tgBadge) {
    if (p.tg_verified || p.tg_chat_id) {
      const cleanTgUser = String(p.tg_username || '').trim().replace(/^@/, '');
      const tgLabel = cleanTgUser ? `@${cleanTgUser}` : 'Telegram';
      tgBadge.innerHTML = `<svg class="w-3.5 h-3.5 shrink-0 text-[#229ED9]" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/></svg><span>${escapeHtml(tgLabel)}</span>`;
      tgBadge.classList.remove('hidden');
    } else {
      tgBadge.classList.add('hidden');
      tgBadge.innerHTML = '';
    }
  }

  let localAns = 0, localCorr = 0;
  Object.values(state.progressByTopic || {}).forEach((prog) => {
    const vals = Object.values(prog?.answers || {});
    localAns += vals.length;
    localCorr += vals.filter((x) => x && x.isCorrect).length;
  });
  const totalAns = Math.max(Number(p.lifetime_answered || state.lifetimeAnswered || 0), localAns);
  const totalCorr = Math.max(Number(p.lifetime_correct || state.lifetimeCorrect || 0), localCorr);
  const accuracy = totalAns > 0 ? Math.round((totalCorr / totalAns) * 100) : 0;
  const totalPts = Number(p.total_points ?? totalCorr);
  const streakDays = app.getEffectiveStreakDays();

  const ptsEl = document.getElementById('prof-stat-points');
  const strEl = document.getElementById('prof-stat-streak');
  const accEl = document.getElementById('prof-stat-accuracy');
  if (ptsEl) ptsEl.textContent = totalPts.toLocaleString('uz-UZ').replace(/,/g, ' ');
  if (strEl) strEl.textContent = `${streakDays} kun`;
  if (accEl) accEl.textContent = `${accuracy}%`;

  renderSoftEmailVerifyBanner();

  // Profile always shows only the student's own subjects (Fanlarim)
  const myFac = p.faculty_code || state.user?.faculty || null;
  const activeSem = Number(sp2.subjSemester || 1);
  const mySubjects = myFac
    ? state.subjects.filter((s) => Number(s.semester || 1) === activeSem && (!Array.isArray(s.faculties) || !s.faculties.length || s.faculties.includes('ALL') || s.faculties.includes(myFac)))
    : state.subjects;
  const mySubjectIds = new Set(mySubjects.map((s) => s.id));

  // Subject Mastery (Exact Stitch clean bars: title + "77% (184/240)" + h-2.5 bar)
  const masteryEl = document.getElementById('prof-mastery-list');
  if (masteryEl) {
    if (!mySubjects.length) {
      masteryEl.innerHTML = `<p class="text-xs text-slate-500 dark:text-slate-400">Hozircha fanlar topilmadi.</p>`;
    } else {
      masteryEl.innerHTML = mySubjects.map((subj) => {
        const metas = state.topicMetas.filter((t) => t.subjectId === subj.id);
        let sq = 0, sans = 0;
        metas.forEach((t) => {
          sq += (t.questionCount || 0);
          sans += Object.keys(state.progressByTopic[t.id]?.answers || {}).length;
        });
        const pct = sq ? Math.min(100, Math.round((sans / sq) * 100)) : 0;
        return `
          <button type="button" data-prof-subject="${escapeHtml(subj.id)}" class="w-full text-left flex flex-col gap-1.5 group cursor-pointer">
            <div class="flex items-center justify-between gap-2 text-xs font-bold">
              <span class="text-slate-900 dark:text-white group-hover:text-[#630ED4] dark:group-hover:text-violet-300 transition truncate">${escapeHtml(subj.title)}</span>
              <span class="font-mono-num text-[#630ED4] dark:text-violet-300 shrink-0 tabular-nums">${pct}% (${sans}/${sq})</span>
            </div>
            <div class="w-full h-2.5 bg-slate-200/80 dark:bg-slate-800 rounded-full overflow-hidden">
              <div class="h-full bg-[#630ED4] dark:bg-violet-400 rounded-full transition-all duration-300" style="width: ${pct}%"></div>
            </div>
          </button>`;
      }).join('');
    }
  }

  // Recent Attempts (filtered to student's own subjects)
  const recentEl = document.getElementById('prof-recent-list');
  if (recentEl) {
    const items = [];
    for (const [topicId, prog] of Object.entries(state.progressByTopic || {})) {
      const ansVals = Object.values(prog?.answers || {});
      if (!ansVals.length) continue;
      const meta = state.topicMetas.find((t) => t.id === topicId);
      if (!meta || (myFac && !mySubjectIds.has(meta.subjectId))) continue;
      const subj = state.subjects.find((s) => s.id === meta.subjectId);
      const correct = ansVals.filter((x) => x && x.isCorrect).length;
      const total = Number(meta.questionCount || ansVals.length || 1);
      const ts = typeof prog.updatedAt === 'number' ? prog.updatedAt : (Date.parse(prog.updatedAt || '') || Number(prog.deadlineAt || 0));
      items.push({ topicId, meta, subj, answered: ansVals.length, correct, total, ts });
    }
    items.sort((a, b) => b.ts - a.ts);
    if (!items.length) {
      recentEl.innerHTML = `<div class="p-4 rounded-xl glass-sub text-xs text-slate-500 dark:text-slate-400 text-center">Hali birorta mavzu ishlanmagan. Fanlar bo‘limidan test boshlang!</div>`;
    } else {
      recentEl.innerHTML = items.slice(0, 6).map((it) => {
        const done = it.answered >= it.total;
        const acc = Math.round((it.correct / Math.max(1, it.answered)) * 100);
        const badgeCls = done
          ? 'bg-[#047857] text-white'
          : 'bg-violet-100 dark:bg-violet-950/70 text-[#630ED4] dark:text-violet-300';
        const badgeTxt = done ? `${acc}%` : `${it.answered}/${it.total}`;
        const subMeta = [it.subj ? formatSubjectCode(it.subj) : '', done ? 'Yakunlangan' : 'Jarayonda'].filter(Boolean).join(' · ');
        return `
          <button type="button" data-prof-topic="${escapeHtml(it.topicId)}" class="w-full text-left glass-sub rounded-xl p-3 flex items-center justify-between gap-2.5 hover:border-[#630ED4]/50 dark:hover:border-violet-400/50 transition cursor-pointer">
            <div class="flex flex-col min-w-0">
              <span class="text-xs font-bold text-slate-900 dark:text-white truncate">${escapeHtml(it.meta.title)}</span>
              <span class="text-[11px] text-slate-500 dark:text-slate-400 truncate">${escapeHtml(subMeta)}</span>
            </div>
            <span class="px-2.5 py-0.5 rounded-full font-mono-num text-xs font-bold tabular-nums shrink-0 ${badgeCls}">${badgeTxt}</span>
          </button>`;
      }).join('');
    }
  }
}

const softVerifyState = {
  step: 'idle', // 'idle' | 'code' | 'done'
  busy: false,
  countdown: 0,
  timerId: null,
  msg: '',
  msgOk: false
};

function stopSoftVerifyTimer() {
  if (softVerifyState.timerId) {
    clearInterval(softVerifyState.timerId);
    softVerifyState.timerId = null;
  }
  softVerifyState.countdown = 0;
}

function startSoftVerifyTimer(seconds = 60) {
  stopSoftVerifyTimer();
  softVerifyState.countdown = Math.max(1, Number(seconds) || 60);
  const tick = () => {
    const btn = document.getElementById('btn-prof-verify-resend');
    if (softVerifyState.countdown <= 0) {
      stopSoftVerifyTimer();
      if (btn) { btn.disabled = false; btn.textContent = 'Qayta yuborish'; }
      return;
    }
    if (btn) { btn.disabled = true; btn.textContent = `Qayta yuborish (${softVerifyState.countdown}s)`; }
  };
  tick();
  softVerifyState.timerId = setInterval(() => {
    softVerifyState.countdown -= 1;
    tick();
  }, 1000);
}

function renderSoftEmailVerifyBanner() {
  const slot = document.getElementById('prof-email-verify-slot');
  if (!slot) return;
  const email = state.user?.email || '';
  const isVerified = Boolean(state.user?.emailVerified || sp2.profile?.email_verified);
  if (!email || !sp2.profile || (isVerified && softVerifyState.step !== 'done')) {
    slot.classList.add('hidden');
    slot.innerHTML = '';
    return;
  }
  slot.classList.remove('hidden');
  if (softVerifyState.step === 'done') {
    slot.innerHTML = `
      <div class="glass-card rounded-2xl p-4 border border-emerald-400/40 bg-emerald-500/10 flex items-center gap-3">
        <span class="material-symbols-outlined text-[22px] text-emerald-500 shrink-0" aria-hidden="true">verified</span>
        <p class="text-xs sm:text-sm font-bold text-emerald-700 dark:text-emerald-300">Email muvaffaqiyatli tasdiqlandi! Barcha ballaringiz va natijalaringiz saqlanib qoldi.</p>
      </div>`;
    return;
  }

  const masked = escapeHtml(maskEmail(email));
  const bannerHtml = softVerifyState.msg
    ? `<p class="text-xs font-medium rounded-xl px-3 py-2 ${softVerifyState.msgOk ? 'text-emerald-700 dark:text-emerald-200 bg-emerald-500/15 border border-emerald-400/35' : 'text-rose-700 dark:text-rose-200 bg-rose-500/15 border border-rose-400/35'}">${escapeHtml(softVerifyState.msg)}</p>`
    : '';

  if (softVerifyState.step === 'idle') {
    slot.innerHTML = `
      <div class="glass-card rounded-2xl p-4 sm:p-5 border border-amber-400/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
        <div class="flex items-start gap-3 min-w-0">
          <span class="material-symbols-outlined text-[22px] text-amber-500 shrink-0 mt-0.5" aria-hidden="true">mark_email_unread</span>
          <div class="min-w-0">
            <h4 class="text-sm font-extrabold text-slate-900 dark:text-white">Emailingiz hali tasdiqlanmagan</h4>
            <p class="text-xs text-slate-600 dark:text-slate-400 mt-0.5">${masked} manzilini 6 xonali kod bilan tasdiqlang — barcha natijalaringiz 100% saqlanadi.</p>
          </div>
        </div>
        <button id="btn-prof-verify-send" type="button" ${softVerifyState.busy ? 'disabled' : ''} class="shrink-0 px-4 py-2 rounded-xl bg-[#630ED4] hover:bg-[#520bb3] text-white text-xs font-bold transition cursor-pointer disabled:opacity-60">
          ${softVerifyState.busy ? 'Yuborilmoqda...' : 'Emailni tasdiqlash'}
        </button>
      </div>
      ${bannerHtml ? `<div class="mt-2">${bannerHtml}</div>` : ''}`;
    return;
  }

  slot.innerHTML = `
    <div class="glass-card rounded-2xl p-4 sm:p-5 border border-violet-400/40 flex flex-col gap-3">
      <div class="flex items-start justify-between gap-2">
        <div>
          <h4 class="text-sm font-extrabold text-slate-900 dark:text-white">Tasdiqlash kodini kiriting</h4>
          <p class="text-xs text-slate-600 dark:text-slate-400 mt-0.5">${masked} manziliga yuborilgan 6 xonali kodni kiriting.</p>
        </div>
        <button id="btn-prof-verify-resend" type="button" ${softVerifyState.countdown > 0 ? 'disabled' : ''} class="text-xs font-bold text-[#630ED4] dark:text-violet-300 hover:underline cursor-pointer disabled:opacity-50 shrink-0">
          ${softVerifyState.countdown > 0 ? `Qayta yuborish (${softVerifyState.countdown}s)` : 'Qayta yuborish'}
        </button>
      </div>
      <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
        <input id="prof-verify-otp-input" type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="000000" class="glass-sub flex-1 rounded-xl px-3.5 py-2 text-sm font-bold tracking-[0.35em] text-center text-slate-900 dark:text-white">
        <button id="btn-prof-verify-submit" type="button" ${softVerifyState.busy ? 'disabled' : ''} class="px-5 py-2 rounded-xl bg-[#630ED4] hover:bg-[#520bb3] text-white text-xs font-bold transition cursor-pointer disabled:opacity-60">
          ${softVerifyState.busy ? 'Tekshirilmoqda...' : 'Tasdiqlash'}
        </button>
      </div>
      ${bannerHtml}
    </div>`;
}

async function handleSoftVerifySend() {
  if (softVerifyState.busy || softVerifyState.countdown > 0) return;
  softVerifyState.busy = true;
  softVerifyState.msg = '';
  renderSoftEmailVerifyBanner();
  try {
    const res = await sendSoftEmailOtp();
    softVerifyState.step = 'code';
    softVerifyState.msg = '6 xonali tasdiqlash kodi pochtangizga yuborildi (Spam papkasini ham tekshiring).';
    softVerifyState.msgOk = true;
    startSoftVerifyTimer(res.cooldown || 60);
  } catch (err) {
    if (err.retryAfter) {
      softVerifyState.step = 'code';
      startSoftVerifyTimer(err.retryAfter);
    }
    softVerifyState.msg = err.message || 'Kod yuborib bo‘lmadi. Qayta urinib ko‘ring.';
    softVerifyState.msgOk = false;
  } finally {
    softVerifyState.busy = false;
    renderSoftEmailVerifyBanner();
    if (softVerifyState.step === 'code') document.getElementById('prof-verify-otp-input')?.focus();
  }
}

async function handleSoftVerifySubmit() {
  if (softVerifyState.busy) return;
  const inp = document.getElementById('prof-verify-otp-input');
  const code = String(inp?.value || '').replace(/\D/g, '').slice(0, 6);
  if (!/^\d{6}$/.test(code)) {
    softVerifyState.msg = 'Iltimos, 6 xonali kodni to‘liq kiriting.';
    softVerifyState.msgOk = false;
    renderSoftEmailVerifyBanner();
    document.getElementById('prof-verify-otp-input')?.focus();
    return;
  }
  softVerifyState.busy = true;
  softVerifyState.msg = '';
  renderSoftEmailVerifyBanner();
  try {
    const res = await verifySoftEmailOtp(code);
    stopSoftVerifyTimer();
    if (res.user) {
      sp2.profile = res.user;
    } else if (sp2.profile) {
      sp2.profile.email_verified = true;
    }
    if (sp2.profile) lsSet('studyprep_profile_v2_cache', JSON.stringify(sp2.profile));
    softVerifyState.step = 'done';
  } catch (err) {
    softVerifyState.msg = err.message || 'Kod noto‘g‘ri. Qayta urinib ko‘ring.';
    softVerifyState.msgOk = false;
  } finally {
    softVerifyState.busy = false;
    renderSoftEmailVerifyBanner();
  }
}


const tgVerifyState = {
  step: 'idle', // 'idle' | 'waiting'
  busy: false,
  deepLink: '',
  msg: ''
};

function isTgGatePending() {
  return Boolean(
    state.user &&
    sp2.config?.tgBotEnabled &&
    !window.Telegram?.WebApp?.initData &&
    !sp2.profile
  );
}

function isTgGateBlocked() {
  if (!state.user || !sp2.config?.tgBotEnabled) return false;
  if (window.Telegram?.WebApp?.initData) return false;
  if (!sp2.profile || Number(sp2.profile.profile_v || 0) < 2) return false;
  return !sp2.profile.tg_verified;
}

function syncTgGateModal() {
  const modal = document.getElementById('tg-gate-modal');
  if (!modal) return;
  const onbOpen = !document.getElementById('onboarding-modal')?.classList.contains('hidden');
  if (!isTgGateBlocked() || onbOpen) {
    modal.classList.add('hidden');
    return;
  }

  modal.classList.remove('hidden');
  const titleEl = document.getElementById('tg-gate-title');
  const subEl = document.getElementById('tg-gate-sub');
  const step1 = document.getElementById('tg-gate-step1');
  const step2 = document.getElementById('tg-gate-step2');
  const startBtn = document.getElementById('btn-tg-gate-start');
  const checkBtn = document.getElementById('btn-tg-gate-check');
  const deepLinkEl = document.getElementById('tg-gate-deeplink');
  const errEl = document.getElementById('tg-gate-error');

  const isReactivate = Boolean(sp2.profile?.tg_chat_id);
  if (titleEl) {
    titleEl.textContent = isReactivate ? 'Botni qayta faollashtiring' : 'Telegram orqali tasdiqlang';
  }
  if (subEl) {
    subEl.textContent = isReactivate
      ? 'StudyPrep Telegram boti to‘xtatilgan. Davom etish uchun botda qayta Start bosing — barcha natijalaringiz saqlanib qoladi.'
      : 'Platformadan foydalanish uchun StudyPrep botida hisobingizni tasdiqlang.';
  }

  const isWaiting = tgVerifyState.step === 'waiting' && Boolean(tgVerifyState.deepLink);
  step1?.classList.toggle('hidden', isWaiting);
  step2?.classList.toggle('hidden', !isWaiting);

  if (startBtn) {
    startBtn.disabled = tgVerifyState.busy;
    startBtn.textContent = tgVerifyState.busy
      ? 'Tayyorlanmoqda...'
      : (isReactivate ? 'Botni qayta faollashtirish' : 'Telegram orqali tasdiqlash');
  }
  if (checkBtn) {
    checkBtn.disabled = tgVerifyState.busy;
    checkBtn.textContent = tgVerifyState.busy ? 'Tekshirilmoqda...' : 'Tasdiqlashni tekshirish';
  }
  if (deepLinkEl && tgVerifyState.deepLink) {
    deepLinkEl.href = tgVerifyState.deepLink;
  }
  if (errEl) {
    if (tgVerifyState.msg) {
      errEl.textContent = tgVerifyState.msg;
      errEl.classList.remove('hidden');
    } else {
      errEl.textContent = '';
      errEl.classList.add('hidden');
    }
  }
}

async function handleTgGateStart() {
  if (tgVerifyState.busy) return;
  tgVerifyState.busy = true;
  tgVerifyState.msg = '';
  syncTgGateModal();
  try {
    const res = await createTgVerifyLink();
    if (res.alreadyVerified || res.tgVerified) {
      if (sp2.profile) {
        sp2.profile.tg_verified = true;
        lsSet('studyprep_profile_v2_cache', JSON.stringify(sp2.profile));
      }
      tgVerifyState.step = 'idle';
      tgVerifyState.deepLink = '';
      app.renderAll?.();
    } else if (res.deepLink) {
      tgVerifyState.deepLink = res.deepLink;
      tgVerifyState.step = 'waiting';
      window.open(res.deepLink, '_blank', 'noopener,noreferrer');
    }
  } catch (err) {
    tgVerifyState.msg = err.message || 'Havola yaratib bo‘lmadi. Qayta urinib ko‘ring.';
  } finally {
    tgVerifyState.busy = false;
    syncTgGateModal();
  }
}

async function handleTgGateCheck() {
  if (tgVerifyState.busy) return;
  tgVerifyState.busy = true;
  tgVerifyState.msg = '';
  syncTgGateModal();
  try {
    const res = await checkTgVerifyStatus();
    if (res.tgVerified) {
      if (sp2.profile) {
        sp2.profile.tg_verified = true;
        if (res.tgChatId) sp2.profile.tg_chat_id = res.tgChatId;
        lsSet('studyprep_profile_v2_cache', JSON.stringify(sp2.profile));
      }
      tgVerifyState.step = 'idle';
      tgVerifyState.deepLink = '';
      app.renderAll?.();
    } else {
      tgVerifyState.msg = 'Hali tasdiqlanmadi. Avval Telegram botda Start tugmasini bosing, keyin qayta tekshiring.';
    }
  } catch (err) {
    tgVerifyState.msg = err.message || 'Tekshirib bo‘lmadi. Qayta urinib ko‘ring.';
  } finally {
    tgVerifyState.busy = false;
    syncTgGateModal();
  }
}

export function initProfile() {
  Object.assign(app, {
    setAuthMode, openLogoutConfirm, openEditProfileModal,
    populateEditProfileSelects, renderEditGroupOptions, updateDailyBarUI,
    openOnboardingModal, renderOnboardingStep1, renderOnboardingStep2,
    renderProfileView, openCoffeeModal, syncTgGateModal, isTgGateBlocked, isTgGatePending
  });

  document.getElementById('btn-tg-gate-start')?.addEventListener('click', handleTgGateStart);
  document.getElementById('btn-tg-gate-check')?.addEventListener('click', handleTgGateCheck);
  document.getElementById('btn-tg-gate-logout')?.addEventListener('click', () => {
    document.getElementById('btn-logout-confirm')?.click();
  });

  const profileView = document.getElementById('view-profile');
  profileView?.addEventListener('input', (e) => {
    if (e.target && e.target.id === 'prof-verify-otp-input') {
      e.target.value = String(e.target.value || '').replace(/\D/g, '').slice(0, 6);
    }
  });
  profileView?.addEventListener('click', (e) => {
    if (e.target.closest('#prof-btn-edit')) { openEditProfileModal(); return; }
    if (e.target.closest('#prof-btn-logout')) { openLogoutConfirm(); return; }
    if (e.target.closest('#prof-btn-install')) { app.openInstallFlow?.('profile_mobile'); return; }
    if (e.target.closest('#prof-btn-coffee')) { openCoffeeModal('profile_mobile'); return; }
    if (e.target.closest('#btn-prof-verify-send') || e.target.closest('#btn-prof-verify-resend')) { handleSoftVerifySend(); return; }
    if (e.target.closest('#btn-prof-verify-submit')) { handleSoftVerifySubmit(); return; }
    const subjBtn = e.target.closest('[data-prof-subject]');
    if (subjBtn) { app.openSubject(subjBtn.dataset.profSubject); return; }
    const topicBtn = e.target.closest('[data-prof-topic]');
    if (topicBtn) { app.openQuizStartModal(topicBtn.dataset.profTopic); }
  });
}
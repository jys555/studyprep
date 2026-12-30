import { db, collection, getDocs, query, orderBy, limit, onSnapshot } from './firebase.js';
import { announcementsState, app } from './state.js';
import { escapeHtml, formatAnnDate, lsGet, lsSet } from './utils.js';

function updateAnnBadge() {
  const badge = document.getElementById('ann-badge');
  const wrap = document.getElementById('ann-badge-wrap');
  const bellBtn = document.getElementById('btn-open-announcements');
  if (!badge || !wrap) return;
  const lastSeen = Number(lsGet('studyprep_ann_last_seen') || 0);
  const unread = announcementsState.cache.filter((a) => Number(a.createdAtMs || 0) > lastSeen).length;
  const sbBadge = document.getElementById('sb-ann-badge');
  const sbWrap = document.getElementById('sb-ann-badge-wrap');
  const sbBell = document.getElementById('sb-btn-announcements');
  if (unread > 0) {
    const txt = unread > 9 ? '9+' : String(unread);
    badge.textContent = txt;
    wrap.classList.remove('hidden');
    if (bellBtn) bellBtn.classList.add('ring-2', 'ring-rose-400/50');
    if (sbBadge) sbBadge.textContent = txt;
    if (sbWrap) sbWrap.classList.remove('hidden');
    if (sbBell) sbBell.classList.add('ring-2', 'ring-rose-400/50');
  } else {
    wrap.classList.add('hidden');
    if (bellBtn) bellBtn.classList.remove('ring-2', 'ring-rose-400/50');
    if (sbWrap) sbWrap.classList.add('hidden');
    if (sbBell) sbBell.classList.remove('ring-2', 'ring-rose-400/50');
  }
}

async function loadAnnouncements(force = false) {
  if (!force && announcementsState.cache.length && Date.now() - announcementsState.fetchedAt < 120000) {
    updateAnnBadge();
    return;
  }
  try {
    const snap = await getDocs(query(collection(db, 'announcements'), orderBy('createdAtMs', 'desc'), limit(20)));
    const list = [];
    snap.forEach((d) => list.push({ id: d.id, ...d.data() }));
    announcementsState.cache = list;
    announcementsState.fetchedAt = Date.now();
    updateAnnBadge();
    app.renderAdminAnnouncements?.();
  } catch (e) {}
}

function renderAnnouncementsModal() {
  const body = document.getElementById('announcements-body');
  if (!announcementsState.cache.length) {
    body.innerHTML = `<div class="text-center py-8 text-slate-500 dark:text-slate-400">Hozircha yangi xabarlar yo'q.</div>`;
    return;
  }
  body.innerHTML = announcementsState.cache.map((a) => `
    <div class="glass-sub rounded-xl p-4 space-y-1.5">
      <div class="flex items-start justify-between gap-2">
        <h3 class="font-bold text-slate-900 dark:text-white text-sm sm:text-base">${escapeHtml(a.title || "Xabar")}</h3>
        <span class="text-[11px] font-medium text-slate-500 dark:text-slate-400 shrink-0">${escapeHtml(formatAnnDate(a.createdAtMs))}</span>
      </div>
      <p class="text-xs sm:text-sm text-slate-700 dark:text-slate-300 whitespace-pre-line leading-relaxed">${escapeHtml(a.body || "")}</p>
    </div>
  `).join("");
}


try { window.Telegram?.WebApp?.ready?.(); } catch (e) {}

function subscribeAnnouncements() {
  try {
    const q = query(collection(db, 'announcements'), orderBy('createdAtMs', 'desc'), limit(20));
    onSnapshot(q, (snap) => {
      const list = [];
      snap.forEach((d) => list.push({ id: d.id, ...d.data() }));
      announcementsState.cache = list;
      announcementsState.fetchedAt = Date.now();
      updateAnnBadge();
      app.renderAdminAnnouncements?.();
      if (!document.getElementById('announcements-modal').classList.contains('hidden')) {
        renderAnnouncementsModal();
      }
    });
  } catch (e) {
    loadAnnouncements(true);
  }
}


export function openAnnouncementsModal() {
  document.getElementById('announcements-modal')?.classList.remove('hidden');
  const maxMs = announcementsState.cache.reduce((m, a) => Math.max(m, Number(a.createdAtMs || 0)), Date.now());
  lsSet('studyprep_ann_last_seen', String(maxMs));
  updateAnnBadge();
  renderAnnouncementsModal();
  loadAnnouncements(false).then(() => renderAnnouncementsModal());
}

export function initAnnouncements() {
  Object.assign(app, {
    updateAnnBadge, loadAnnouncements, renderAnnouncementsModal,
    subscribeAnnouncements, openAnnouncementsModal
  });

  document.getElementById('btn-close-announcements')?.addEventListener('click', () => {
    document.getElementById('announcements-modal')?.classList.add('hidden');
  });
  document.getElementById('announcements-modal')?.addEventListener('click', (e) => {
    if (e.target.id === 'announcements-modal') e.target.classList.add('hidden');
  });
}

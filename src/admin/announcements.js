import { db, doc, setDoc, deleteDoc, serverTimestamp } from '../shared/firebase.js';
import { state, sp2, isAdmin, announcementsState, app } from '../shared/state.js';
import { escapeHtml, formatAnnDate, lsSet } from '../shared/utils.js';

export function initAdminAnnouncements({ showAdminMsg }) {
  function renderAdminAnnouncements() {
    const box = document.getElementById('admin-announcements-list');
    if (!box) return;
    if (!announcementsState.cache.length) {
      box.innerHTML = `<p class="text-xs text-slate-500 dark:text-slate-400">Hozircha saytga joylangan xabarlar yo'q.</p>`;
      return;
    }
    box.innerHTML = announcementsState.cache.map((a) => `
      <div class="glass-sub rounded-xl p-3.5 flex items-start justify-between gap-3">
        <div class="min-w-0">
          <div class="flex items-center gap-2 flex-wrap">
            <span class="font-bold text-sm text-slate-900 dark:text-white">${escapeHtml(a.title || "Xabar")}</span>
            <span class="text-[11px] text-slate-500 dark:text-slate-400">${escapeHtml(formatAnnDate(a.createdAtMs))}</span>
          </div>
          <p class="text-xs text-slate-600 dark:text-slate-300 mt-1 whitespace-pre-line">${escapeHtml(a.body || "")}</p>
        </div>
        <button type="button" data-del-ann="${escapeHtml(a.id)}" class="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-800 shrink-0">O'chirish</button>
      </div>
    `).join("");
    box.querySelectorAll("[data-del-ann]").forEach((btn) => {
      btn.addEventListener('click', async () => {
        if (!isAdmin()) return;
        try {
          await deleteDoc(doc(db, 'announcements', btn.dataset.delAnn));
          await app.loadAnnouncements(true);
          showAdminMsg("Xabar o'chirildi.", true);
        } catch (err) {
          showAdminMsg("O'chirishda xatolik: " + err.message, false);
        }
      });
    });
  }

  const annTgChk = document.getElementById('ann-send-tg');
  const annWorkerWrap = document.getElementById('ann-worker-wrap');

  annTgChk.addEventListener('change', () => {
    annWorkerWrap.classList.toggle('hidden', !annTgChk.checked);
  });
  document.getElementById('btn-refresh-ann-admin')?.addEventListener('click', () => app.loadAnnouncements(true));

  let lastTgDeliveryReport = null;
  let tgReportFilter = 'all';

  function renderTgAudienceStats(stats) {
    const box = document.getElementById('ann-audience-box');
    if (!box || !stats) return;
    const scope = stats.groupCode || stats.facultyCode || 'Barcha foydalanuvchilar';
    box.classList.remove('hidden');
    box.innerHTML = `<div class="font-bold text-emerald-700 dark:text-emerald-300">→ ${escapeHtml(scope)}: <b>${stats.reachable || 0}</b> ta Telegram obunachiga yuboriladi</div>`;
  }

  function renderTgDeliveryReport() {
    const wrap = document.getElementById('tg-delivery-report');
    if (!wrap || !lastTgDeliveryReport) return;
    wrap.classList.remove('hidden');
    const rep = lastTgDeliveryReport;
    document.getElementById('tg-report-summary').innerHTML = `
      <div class="rounded-xl p-2.5 bg-slate-100/80 dark:bg-slate-800/80 text-center">
        <div class="text-[11px] text-slate-500">Jami</div>
        <div class="text-base font-extrabold text-slate-900 dark:text-white">${rep.total}</div>
      </div>
      <div class="rounded-xl p-2.5 bg-emerald-50/90 dark:bg-emerald-950/50 text-center">
        <div class="text-[11px] text-emerald-600 dark:text-emerald-400">Yetib bordi</div>
        <div class="text-base font-extrabold text-emerald-700 dark:text-emerald-300">${rep.sent}</div>
      </div>
      <div class="rounded-xl p-2.5 bg-amber-50/90 dark:bg-amber-950/50 text-center">
        <div class="text-[11px] text-amber-600 dark:text-amber-400">Blok / /start yo'q</div>
        <div class="text-base font-extrabold text-amber-700 dark:text-amber-300">${rep.blocked}</div>
      </div>
      <div class="rounded-xl p-2.5 bg-rose-50/90 dark:bg-rose-950/50 text-center">
        <div class="text-[11px] text-rose-600 dark:text-rose-400">Xato</div>
        <div class="text-base font-extrabold text-rose-700 dark:text-rose-300">${rep.failed}</div>
      </div>
    `;
    const notSentAll = (rep.results || []).filter((r) => r.status !== 'sent');
    const failedBar = document.getElementById('tg-report-failed-bar');
    const listEl = document.getElementById('tg-report-list');
    if (!notSentAll.length) {
      if (failedBar) failedBar.classList.add('hidden');
      listEl.innerHTML = '<div class="text-xs font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50/80 dark:bg-emerald-950/40 rounded-xl px-3 py-3 text-center">Barcha obunachilarga xabar muvaffaqiyatli yetib bordi!</div>';
      return;
    }
    if (failedBar) failedBar.classList.remove('hidden');
    const q = (document.getElementById('tg-report-search')?.value || '').trim().toLowerCase();
    const filtered = notSentAll.filter((r) => {
      if (q) {
        const hay = `${r.name || ''} ${r.username || ''} ${r.chatId || ''} ${r.reason || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    if (!filtered.length) {
      listEl.innerHTML = '<div class="text-xs text-slate-500 text-center py-4">Qidiruv bo\'yicha yetib bormagan yozuv topilmadi.</div>';
      return;
    }
    listEl.innerHTML = filtered.map((r) => {
      const badge = r.status === 'blocked'
        ? '<span class="px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-100 dark:bg-amber-900/60 text-amber-700 dark:text-amber-300">Blok / 403</span>'
        : '<span class="px-2 py-0.5 rounded-md text-[10px] font-bold bg-rose-100 dark:bg-rose-900/60 text-rose-700 dark:text-rose-300">Xato</span>';
      const uname = r.username ? `@${escapeHtml(r.username)} · ` : '';
      return `
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-1 px-3 py-2 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white/60 dark:bg-slate-900/50 text-xs">
          <div class="min-w-0">
            <div class="font-bold text-slate-800 dark:text-slate-100 truncate">${escapeHtml(r.name || ('ID ' + r.chatId))}</div>
            <div class="text-[11px] text-slate-500 dark:text-slate-400 truncate">${uname}ID: ${escapeHtml(r.chatId)}</div>
          </div>
          <div class="flex items-center gap-2 shrink-0">
            <span class="text-[11px] text-slate-500 dark:text-slate-400 max-w-[200px] truncate" title="${escapeHtml(r.reason || '')}">${escapeHtml(r.reason || '')}</span>
            ${badge}
          </div>
        </div>
      `;
    }).join('');
  }

  document.getElementById('btn-check-tg-audience')?.addEventListener('click', async () => {
    if (!isAdmin()) return;
    const facultyCode = document.getElementById('ann-tg-faculty')?.value || null;
    const groupCode = (document.getElementById('ann-tg-group')?.value || '').trim().toUpperCase() || null;
    const b = document.getElementById('btn-check-tg-audience');
    b.disabled = true;
    b.textContent = '...';
    try {
      const data = await app.sp2Fetch('/api/broadcast', {
        method: 'POST',
        authRequired: true,
        body: { action: 'list', facultyCode, groupCode }
      });
      renderTgAudienceStats(data.stats);
    } catch (err) {
      showAdminMsg("Xatolik: " + (err.message || err), false);
    } finally {
      b.disabled = false;
      b.textContent = 'Soni';
    }
  });

  document.querySelectorAll('.tg-rep-flt').forEach((btnEl) => {
    btnEl.addEventListener('click', () => {
      tgReportFilter = btnEl.dataset.filter || 'all';
      document.querySelectorAll('.tg-rep-flt').forEach((x) => {
        const active = x === btnEl;
        x.className = active
          ? 'tg-rep-flt px-2.5 py-1 rounded-lg text-xs font-bold bg-violet-600 text-white'
          : 'tg-rep-flt px-2.5 py-1 rounded-lg text-xs font-bold bg-slate-200/80 dark:bg-slate-800 text-slate-700 dark:text-slate-300';
      });
      renderTgDeliveryReport();
    });
  });
  document.getElementById('tg-report-search')?.addEventListener('input', () => renderTgDeliveryReport());
  document.getElementById('btn-close-tg-report')?.addEventListener('click', () => {
    document.getElementById('tg-delivery-report')?.classList.add('hidden');
  });
  document.getElementById('btn-export-tg-report')?.addEventListener('click', () => {
    if (!lastTgDeliveryReport) return;
    const rows = [['ChatID', 'Ism', 'Username', 'Holat', 'Sabab']];
    for (const r of (lastTgDeliveryReport.results || []).filter((x) => x.status !== 'sent')) {
      rows.push([r.chatId || '', r.name || '', r.username || '', r.status || '', r.reason || '']);
    }
    const csvSafe = (v) => { const s = String(v ?? ''); return /^[=+\-@]/.test(s) ? "'" + s : s; };
    const csv = rows.map((row) => row.map((v) => '"' + csvSafe(v).replace(/"/g, '""') + '"').join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'telegram_hisobot_' + Date.now() + '.csv';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });

  document.getElementById('form-send-announcement')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!isAdmin()) return;
    const title = document.getElementById('ann-title').value.trim();
    const body = document.getElementById('ann-body').value.trim();
    const sendSite = document.getElementById('ann-send-site').checked;
    const sendTg = annTgChk.checked;
    if (!sendSite && !sendTg) {
      showAdminMsg("Kamida bitta manzilni tanlang (Sayt yoki Telegram bot).", false);
      return;
    }
    const btn = document.getElementById('btn-submit-announcement');
    btn.disabled = true;
    btn.textContent = "Yuborilmoqda...";
    const parts = [];
    try {
      if (sendSite) {
        const id = "ann_" + Date.now();
        await setDoc(doc(db, 'announcements', id), {
          id, title, body, createdAtMs: Date.now(), createdAt: serverTimestamp(), author: state.user.email
        });
        parts.push("Saytga joylandi");
        await app.loadAnnouncements(true);
      }
      if (sendTg) {
        const facultyCode = document.getElementById('ann-tg-faculty')?.value || null;
        const groupCode = (document.getElementById('ann-tg-group')?.value || '').trim().toUpperCase() || null;
        const res = await app.sp2Fetch('/api/broadcast', {
          method: 'POST',
          authRequired: true,
          body: { action: 'send', title, text: body, facultyCode, groupCode }
        });
        const failedList = (res.failed || []).map((f) => ({
          chatId: f.chatId || '',
          name: f.name || '',
          username: f.group || '',
          status: /blocked|deactivated|not found/i.test(f.reason || '') ? 'blocked' : 'failed',
          reason: f.reason || ''
        }));
        const blockedCount = failedList.filter((x) => x.status === 'blocked').length;
        lastTgDeliveryReport = {
          total: res.total || 0,
          sent: res.sent || 0,
          blocked: blockedCount,
          failed: Math.max(0, (res.failedCount || 0) - blockedCount),
          results: failedList
        };
        renderTgDeliveryReport();
        parts.push(`Telegram bot: ${res.sent || 0}/${res.total || 0} yuborildi`);
      }
      document.getElementById('ann-title').value = "";
      document.getElementById('ann-body').value = "";
      showAdminMsg("Muvaffaqiyatli! " + parts.join(" · "), true);
    } catch (err) {
      showAdminMsg("Xatolik: " + (err.message || err), false);
    } finally {
      btn.disabled = false;
      btn.textContent = "Xabarni yuborish";
    }
  });

  app.renderAdminAnnouncements = renderAdminAnnouncements;
  return { renderAdminAnnouncements };
}
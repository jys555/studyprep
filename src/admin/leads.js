import { state, sp2, isAdmin, app } from '../shared/state.js';
import { escapeHtml } from '../shared/utils.js';

export function initAdminLeads() {
  async function loadAdminLeads(queryStr = '') {
    const listEl = document.getElementById('admin-leads-list');
    if (!listEl || !isAdmin()) return;
    listEl.innerHTML = `<div class="py-4 text-center text-xs text-slate-500">Yuklanmoqda...</div>`;
    try {
      const url = queryStr ? `/api/admin-lead?q=${encodeURIComponent(queryStr)}` : '/api/admin-lead';
      const data = await app.sp2Fetch(url, { authRequired: true });
      const users = data.users || [];
      if (!users.length) {
        listEl.innerHTML = `<div class="py-4 text-center text-xs text-slate-500">${queryStr ? 'Talaba topilmadi.' : 'Hozircha Lead tayinlanmagan. Yuqoridan talaba qidiring.'}</div>`;
        return;
      }
      listEl.innerHTML = users.map((u) => {
        const suggested = u.lead_badge || (u.faculty_code ? `${u.faculty_code}${u.cohort_year || 26}` : 'CEN26');
        return `
          <div class="py-2.5 flex flex-wrap items-center justify-between gap-2">
            <div class="min-w-0">
              <div class="text-xs font-bold text-slate-900 dark:text-white truncate">${escapeHtml(u.display_name || u.email || 'Talaba')} ${u.lead_badge ? `<span class="ml-1 px-1.5 py-0.5 rounded bg-amber-100 dark:bg-amber-950/70 text-amber-700 dark:text-amber-300 text-[10px] font-extrabold">✦ Lead ${escapeHtml(u.lead_badge)}</span>` : ''}</div>
              <div class="text-[11px] text-slate-500 truncate">${escapeHtml(u.group_code || 'Guruhsiz')} · ${escapeHtml(u.email || '')}</div>
            </div>
            <div class="flex items-center gap-1.5 shrink-0">
              <input type="text" data-lead-input="${escapeHtml(u.uid)}" value="${escapeHtml(suggested)}" placeholder="CEN26" class="w-20 px-2 py-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold uppercase text-center">
              <button type="button" data-lead-save="${escapeHtml(u.uid)}" class="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold">Saqlash</button>
              ${u.lead_badge ? `<button type="button" data-lead-remove="${escapeHtml(u.uid)}" class="px-2 py-1 rounded-lg bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 text-[11px] font-bold">✕</button>` : ''}
            </div>
          </div>`;
      }).join('');

      listEl.querySelectorAll('[data-lead-save]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const uid = btn.dataset.leadSave;
          const inp = listEl.querySelector(`[data-lead-input="${uid}"]`);
          const badge = (inp?.value || '').trim().toUpperCase();
          btn.disabled = true;
          try {
            await app.sp2Fetch('/api/admin-lead', { method: 'POST', authRequired: true, body: { uid, leadBadge: badge } });
            sp2.rankingsAt = 0;
            loadAdminLeads(document.getElementById('admin-lead-search')?.value.trim() || '');
          } catch (e) {
            alert(e.message || 'Xatolik');
          } finally {
            btn.disabled = false;
          }
        });
      });

      listEl.querySelectorAll('[data-lead-remove]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const uid = btn.dataset.leadRemove;
          btn.disabled = true;
          try {
            await app.sp2Fetch('/api/admin-lead', { method: 'POST', authRequired: true, body: { uid, leadBadge: null } });
            sp2.rankingsAt = 0;
            loadAdminLeads(document.getElementById('admin-lead-search')?.value.trim() || '');
          } catch (e) {
            alert(e.message || 'Xatolik');
          } finally {
            btn.disabled = false;
          }
        });
      });
    } catch (e) {
      listEl.innerHTML = `<div class="py-4 text-center text-xs text-rose-500">${escapeHtml(e.message || 'Xatolik')}</div>`;
    }
  }

  document.getElementById('btn-admin-lead-search')?.addEventListener('click', () => {
    loadAdminLeads(document.getElementById('admin-lead-search')?.value.trim() || '');
  });
  document.getElementById('admin-lead-search')?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') loadAdminLeads(e.target.value.trim());
  });
  document.getElementById('btn-admin-leads-refresh')?.addEventListener('click', () => {
    const inp = document.getElementById('admin-lead-search');
    if (inp) inp.value = '';
    loadAdminLeads('');
  });

  app.loadAdminLeads = loadAdminLeads;
  return { loadAdminLeads };
}

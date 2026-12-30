import { isAdmin } from '../shared/state.js';
import { ADMIN_VIEW_HTML, ADMIN_MODALS_HTML } from './template.js';
import { initAdminCrud } from './crud.js';
import { initAdminAnnouncements } from './announcements.js';
import { initAdminLeads } from './leads.js';
import { initAdminBillboard } from './billboard.js';
import { initAdminBotCommands } from './bot-commands.js';

let mounted = false;

export function mountAdminPanel() {
  if (mounted || !isAdmin()) return;
  mounted = true;

  const mountPoint = document.getElementById('admin-mount-point');
  if (mountPoint) mountPoint.outerHTML = ADMIN_VIEW_HTML;

  const modalsWrap = document.createElement('div');
  modalsWrap.id = 'admin-modals-root';
  modalsWrap.innerHTML = ADMIN_MODALS_HTML;
  document.body.appendChild(modalsWrap);

  const crud = initAdminCrud();
  initAdminAnnouncements({ showAdminMsg: crud.showAdminMsg });
  initAdminBotCommands({ showAdminMsg: crud.showAdminMsg });
  initAdminLeads();
  initAdminBillboard({ showAdminMsg: crud.showAdminMsg });
}

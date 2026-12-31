import { db, doc, getDoc, setDoc, serverTimestamp } from '../shared/firebase.js';
import { isAdmin } from '../shared/state.js';
import { escapeHtml } from '../shared/utils.js';

const WEB_APP_URL = `${(typeof window !== 'undefined' && window.location?.origin) ? window.location.origin : ''}/`;
const INSTALL_APP_URL = `${WEB_APP_URL}?install=1`;

export const DEFAULT_BOT_COMMANDS = {
  start: {
    text: `Assalomu alaykum! StudyPrep botiga xush kelibsiz 👋\n\n🌐 [StudyPrep Web (PC uchun ideal)](${WEB_APP_URL})\n📲 [Ilovani o‘rnatish](${INSTALL_APP_URL})\n\nHisobingizni tasdiqlash uchun saytdagi «Telegram orqali tasdiqlash» tugmasi orqali kiring.`,
    showButtons: true
  },
  start_linked: {
    text: `✅ Hisobingiz tasdiqlangan va faol. StudyPrep platformasidan foydalanishingiz mumkin.\n\n🌐 [StudyPrep Web (PC uchun ideal)](${WEB_APP_URL})\n📲 [Ilovani o‘rnatish](${INSTALL_APP_URL})`,
    showButtons: true
  },
  verify_success: {
    text: `✅ Hisobingiz muvaffaqiyatli tasdiqlandi! Endi saytga qaytib «Tasdiqlashni tekshirish» tugmasini bosing.\n\n📲 [Ilovani o‘rnatish](${INSTALL_APP_URL})`,
    showButtons: true
  }
};

const BUILTIN_LABELS = {
  start: 'Yangi / ulanmagan user /start bosganda',
  start_linked: 'Ulangan user /start bosganda',
  verify_success: 'Tasdiqlash muvaffaqiyatli bo‘lganda'
};

function renderPreviewHtml(raw) {
  return escapeHtml(raw || '')
    .replace(/\[([^\]\n]+)\]\(((?:https?|tg):\/\/[^\s)]+)\)/gi, (_, label, url) => {
      return `<a href="${url}" target="_blank" rel="noopener noreferrer" class="text-[#630ED4] dark:text-violet-300 underline font-semibold hover:opacity-80">${label}</a>`;
    })
    .replace(/\*\*([^\n*][^*]*?)\*\*/g, '<strong class="text-slate-900 dark:text-white">$1</strong>');
}

function normalizeCmdKey(raw) {
  return String(raw || '')
    .trim()
    .replace(/^\/+/, '')
    .toLowerCase()
    .replace(/[^a-z0-9_]/g, '')
    .slice(0, 32);
}

export function initAdminBotCommands({ showAdminMsg }) {
  const form = document.getElementById('form-adm-bot-cmd');
  const cmdInput = document.getElementById('adm-bot-cmd-name');
  const textInput = document.getElementById('adm-bot-cmd-text');
  const btnsChk = document.getElementById('adm-bot-cmd-btns');
  const listEl = document.getElementById('adm-bot-cmd-list');
  const cancelBtn = document.getElementById('btn-adm-bot-cmd-cancel');
  const formTitle = document.getElementById('adm-bot-cmd-form-title');
  if (!form || !listEl) return;

  let commandsMap = {
    start: { ...DEFAULT_BOT_COMMANDS.start },
    start_linked: { ...DEFAULT_BOT_COMMANDS.start_linked },
    verify_success: { ...DEFAULT_BOT_COMMANDS.verify_success }
  };
  let editingKey = null;

  function resetForm() {
    editingKey = null;
    form.reset();
    if (cmdInput) cmdInput.readOnly = false;
    if (btnsChk) btnsChk.checked = true;
    if (formTitle) formTitle.textContent = 'Buyruq qo‘shish / tahrirlash';
    cancelBtn?.classList.add('hidden');
  }

  function startEdit(key) {
    const item = commandsMap[key];
    if (!item) return;
    editingKey = key;
    if (cmdInput) {
      cmdInput.value = `/${key}`;
      cmdInput.readOnly = Boolean(BUILTIN_LABELS[key]);
    }
    if (textInput) textInput.value = item.text || '';
    if (btnsChk) btnsChk.checked = item.showButtons !== false;
    if (formTitle) formTitle.textContent = `/${key} buyrug‘ini tahrirlash`;
    cancelBtn?.classList.remove('hidden');
    textInput?.focus();
  }

  function renderList() {
    const keys = Object.keys(commandsMap).sort((a, b) => {
      const aBuilt = BUILTIN_LABELS[a] ? 0 : 1;
      const bBuilt = BUILTIN_LABELS[b] ? 0 : 1;
      if (aBuilt !== bBuilt) return aBuilt - bBuilt;
      return a.localeCompare(b);
    });
    if (!keys.length) {
      listEl.innerHTML = `<p class="text-xs text-slate-500 dark:text-slate-400">Hozircha buyruqlar yo‘q.</p>`;
      return;
    }
    listEl.innerHTML = keys.map((key) => {
      const item = commandsMap[key];
      const isBuiltin = Boolean(BUILTIN_LABELS[key]);
      return `
        <div class="glass-sub rounded-xl p-3.5 flex items-start justify-between gap-3">
          <div class="min-w-0 flex-1">
            <div class="flex items-center gap-2 flex-wrap">
              <span class="font-mono text-xs font-extrabold px-2 py-0.5 rounded-md bg-violet-500/15 text-[#630ED4] dark:text-violet-300">/${escapeHtml(key)}</span>
              ${isBuiltin ? `<span class="text-[11px] font-semibold text-slate-500 dark:text-slate-400">${escapeHtml(BUILTIN_LABELS[key])}</span>` : ''}
              ${item.showButtons !== false ? `<span class="text-[10px] font-bold px-1.5 py-0.5 rounded bg-sky-500/15 text-sky-700 dark:text-sky-300">${key === 'verify_success' ? '+ Ilovani o‘rnatish' : '+ Ilovani o‘rnatish / Web'}</span>` : ''}
            </div>
            <p class="text-xs text-slate-600 dark:text-slate-300 mt-1.5 whitespace-pre-line break-words">${renderPreviewHtml(item.text || '')}</p>
          </div>
          <div class="flex items-center gap-1.5 shrink-0">
            <button type="button" data-bot-cmd-edit="${escapeHtml(key)}" class="px-2.5 py-1.5 rounded-lg text-xs font-bold glass-sub text-[#630ED4] dark:text-violet-300 hover:bg-violet-500/10 transition cursor-pointer">Tahrirlash</button>
            ${isBuiltin
              ? `<button type="button" data-bot-cmd-reset="${escapeHtml(key)}" class="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-slate-200/80 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-300/80 dark:hover:bg-slate-700 transition cursor-pointer">Standart</button>`
              : `<button type="button" data-bot-cmd-del="${escapeHtml(key)}" class="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-800 transition cursor-pointer">O‘chirish</button>`}
          </div>
        </div>`;
    }).join('');
  }

  async function persistCommands(successMsg) {
    if (!isAdmin()) return;
    await setDoc(doc(db, 'stats', 'bot_commands'), {
      commands: commandsMap,
      updatedAt: serverTimestamp()
    }, { merge: true });
    renderList();
    showAdminMsg(successMsg, true);
  }

  async function loadBotCommands() {
    try {
      const snap = await getDoc(doc(db, 'stats', 'bot_commands'));
      if (snap.exists()) {
        const data = snap.data()?.commands || {};
        commandsMap = {
          start: { ...DEFAULT_BOT_COMMANDS.start },
          start_linked: { ...DEFAULT_BOT_COMMANDS.start_linked },
          verify_success: { ...DEFAULT_BOT_COMMANDS.verify_success }
        };
        for (const [k, v] of Object.entries(data)) {
          const cleanKey = normalizeCmdKey(k);
          if (!cleanKey || cleanKey === 'unlink') continue;
          if (v && typeof v.text === 'string' && v.text.trim()) {
            commandsMap[cleanKey] = {
              text: v.text.trim(),
              showButtons: v.showButtons !== false
            };
          }
        }
      }
    } catch (e) {
      console.warn('loadBotCommands:', e.message);
    }
    renderList();
  }

  listEl.addEventListener('click', async (e) => {
    const editBtn = e.target.closest('[data-bot-cmd-edit]');
    if (editBtn) {
      startEdit(editBtn.dataset.botCmdEdit);
      return;
    }
    const resetBtn = e.target.closest('[data-bot-cmd-reset]');
    if (resetBtn) {
      const key = resetBtn.dataset.botCmdReset;
      if (!DEFAULT_BOT_COMMANDS[key]) return;
      commandsMap[key] = { ...DEFAULT_BOT_COMMANDS[key] };
      try {
        await persistCommands(`/${key} standart matnga qaytarildi.`);
        if (editingKey === key) resetForm();
      } catch (err) {
        showAdminMsg('Saqlashda xatolik: ' + err.message, false);
      }
      return;
    }
    const delBtn = e.target.closest('[data-bot-cmd-del]');
    if (delBtn) {
      const key = delBtn.dataset.botCmdDel;
      if (BUILTIN_LABELS[key]) return;
      delete commandsMap[key];
      try {
        await persistCommands(`/${key} buyrug‘i o‘chirildi.`);
        if (editingKey === key) resetForm();
      } catch (err) {
        showAdminMsg('O‘chirishda xatolik: ' + err.message, false);
      }
    }
  });

  cancelBtn?.addEventListener('click', resetForm);

  form.addEventListener('click', (e) => { 
    const ins = e.target.closest('[data-bot-insert]');
    if (!ins || !textInput) return;
    const kind = ins.dataset.botInsert;
    const snippet = kind === 'web'
      ? `🌐 [StudyPrep Web (PC uchun ideal)](${WEB_APP_URL})`
      : (kind === 'install'
        ? `📲 [Ilovani o‘rnatish](${INSTALL_APP_URL})`
        : '[Havola matni](https://)');
    const start = textInput.selectionStart ?? textInput.value.length;
    const end = textInput.selectionEnd ?? start;
    textInput.value = textInput.value.slice(0, start) + snippet + textInput.value.slice(end);
    const caret = start + snippet.length;
    textInput.setSelectionRange(caret, caret);
    textInput.focus();
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!isAdmin()) return;
    const key = normalizeCmdKey(cmdInput?.value);
    const text = String(textInput?.value || '').trim();
    if (!key) return showAdminMsg('Buyruq nomini kiriting (masalan: /help yoki /web).', false);
    if (key === 'unlink') return showAdminMsg('/unlink tizim buyrug‘i — uni o‘zgartirib bo‘lmaydi.', false);
    if (!text) return showAdminMsg('Javob matnini kiriting.', false);

    if (editingKey && editingKey !== key && !BUILTIN_LABELS[editingKey]) {
      delete commandsMap[editingKey];
    }
    commandsMap[key] = {
      text: text.slice(0, 3500),
      showButtons: Boolean(btnsChk?.checked)
    };
    try {
      await persistCommands(`/${key} buyrug‘i saqlandi (bot 20 soniya ichida yangilanadi).`);
      resetForm();
    } catch (err) {
      showAdminMsg('Saqlashda xatolik: ' + err.message, false);
    }
  });

  loadBotCommands();
}

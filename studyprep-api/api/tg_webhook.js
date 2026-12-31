import crypto from 'node:crypto';
import { sbRest } from './_lib/supabase.js';
import { PROJECT_ID, APP_URL } from './_lib/auth.js';

const VERIFY_START_RE = /^\/start(?:@\w+)?\s+verify_([0-9a-f]{32})$/i;
const UNLINK_RE = /^\/unlink(?:@\w+)?$/i;
const GENERIC_CMD_RE = /^\/([a-z0-9_]{1,32})(?:@\w+)?(?:\s|$)/i;

const FIRESTORE_BOT_CMD_URL = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents/stats/bot_commands`;

const INSTALL_APP_URL = `${APP_URL}?install=1`;

const DEFAULT_WEB_MARKUP = {
  inline_keyboard: [[
    { text: '📲 Ilovani o‘rnatish', url: INSTALL_APP_URL },
    { text: '🌐 Web (PC)', url: APP_URL }
  ]]
};

const INSTALL_ONLY_MARKUP = {
  inline_keyboard: [[
    { text: '📲 Ilovani o‘rnatish', url: INSTALL_APP_URL }
  ]]
};

const DEFAULT_BOT_COMMANDS = {
  start: {
    text: `Assalomu alaykum! StudyPrep botiga xush kelibsiz 👋\n\n🌐 [StudyPrep Web (PC uchun ideal)](${APP_URL})\n📲 [Ilovani o‘rnatish](${INSTALL_APP_URL})\n\nHisobingizni tasdiqlash uchun saytdagi «Telegram orqali tasdiqlash» tugmasi orqali kiring.`,
    showButtons: true
  },
  start_linked: {
    text: `✅ Hisobingiz tasdiqlangan va faol. StudyPrep platformasidan foydalanishingiz mumkin.\n\n🌐 [StudyPrep Web (PC uchun ideal)](${APP_URL})\n📲 [Ilovani o‘rnatish](${INSTALL_APP_URL})`,
    showButtons: true
  },
  verify_success: {
    text: `✅ Hisobingiz muvaffaqiyatli tasdiqlandi! Endi saytga qaytib «Tasdiqlashni tekshirish» tugmasini bosing.\n\n📲 [Ilovani o‘rnatish](${INSTALL_APP_URL})`,
    showButtons: true
  }
};

function formatTelegramHtml(raw) {
  const escaped = String(raw || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
  return escaped
    .replace(/\[([^\]\n]+)\]\(((?:https?|tg):\/\/[^\s)]+)\)/gi, (_, label, url) => {
      const safeUrl = url.replace(/"/g, '&quot;');
      return `<a href="${safeUrl}">${label}</a>`;
    })
    .replace(/\*\*([^\n*][^*]*?)\*\*/g, '<b>$1</b>');
}

let botCmdCache = null;
let botCmdCacheAt = 0;

async function loadBotCommands() {
  const now = Date.now();
  if (botCmdCache && (now - botCmdCacheAt) < 20000) return botCmdCache;
  const merged = {
    start: { ...DEFAULT_BOT_COMMANDS.start },
    start_linked: { ...DEFAULT_BOT_COMMANDS.start_linked },
    verify_success: { ...DEFAULT_BOT_COMMANDS.verify_success }
  };
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 2500);
    const resp = await fetch(FIRESTORE_BOT_CMD_URL, { signal: ctrl.signal }).finally(() => clearTimeout(timer));
    if (resp.ok) {
      const docJson = await resp.json();
      const entries = docJson?.fields?.commands?.mapValue?.fields || {};
      for (const [rawKey, val] of Object.entries(entries)) {
        const key = String(rawKey || '').trim().toLowerCase().replace(/[^a-z0-9_]/g, '').slice(0, 32);
        if (!key || key === 'unlink') continue;
        const f = val?.mapValue?.fields || {};
        const txt = typeof f.text?.stringValue === 'string' ? f.text.stringValue.trim() : '';
        if (!txt) continue;
        const showButtons = f.showButtons?.booleanValue !== false;
        merged[key] = { text: txt, showButtons };
      }
    }
  } catch (e) {}
  botCmdCache = merged;
  botCmdCacheAt = now;
  return merged;
}

async function sendTelegramMessage(chatId, text, extra = {}) {
  if (!process.env.BOT_TOKEN) return;
  await fetch(`https://api.telegram.org/bot${process.env.BOT_TOKEN}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: chatId,
      text: formatTelegramHtml(text),
      parse_mode: 'HTML',
      link_preview_options: { is_disabled: true },
      ...extra
    })
  }).catch(() => {});
}

async function handleVerifyDeepLink(chatId, token, username = '') {
  const tgBotEnabled = String(process.env.TG_BOT_ENABLED || '').trim().toLowerCase() === 'true';
  if (!tgBotEnabled) {
    await sendTelegramMessage(chatId, '✅ Hisobingiz tasdiqlangan. StudyPrep platformasidan foydalanishingiz mumkin.');
    return;
  }

  const rows = await sbRest(
    `tg_link_tokens?token=eq.${encodeURIComponent(token)}&consumed_at=is.null&select=token,uid,expires_at&limit=1`
  );
  const row = Array.isArray(rows) && rows[0] ? rows[0] : null;
  if (!row) {
    await sendTelegramMessage(chatId, 'Bu tasdiqlash havolasi eskirgan yoki allaqachon ishlatilgan. Saytdan yangi havola oling.');
    return;
  }

  const nowIso = new Date().toISOString();
  if (new Date(row.expires_at).getTime() < Date.now()) {
    await sbRest(`tg_link_tokens?token=eq.${encodeURIComponent(token)}`, {
      method: 'PATCH',
      body: { consumed_at: nowIso }
    }).catch(() => {});
    await sendTelegramMessage(chatId, 'Tasdiqlash havolasining muddati tugagan (10 daqiqa). Saytdan qaytadan bosing.');
    return;
  }

  // Prevent linking the same Telegram account to multiple StudyPrep users
  const conflicting = await sbRest(
    `users?tg_chat_id=eq.${encodeURIComponent(chatId)}&uid=neq.${encodeURIComponent(row.uid)}&select=uid&limit=1`
  );
  if (Array.isArray(conflicting) && conflicting.length > 0) {
    await sendTelegramMessage(
      chatId,
      'Bu Telegram hisobi allaqachon boshqa StudyPrep akkauntiga ulangan.\n\nAgar bu siz bo‘lmasangiz yoki eski hisobni uzmoqchi bo‘lsangiz, /unlink buyrug‘ini yuboring va saytdan qayta tasdiqlang.'
    );
    return;
  }

  await Promise.all([
    sbRest(`tg_link_tokens?token=eq.${encodeURIComponent(token)}`, {
      method: 'PATCH',
      body: { consumed_at: nowIso }
    }),
    sbRest(`users?uid=eq.${encodeURIComponent(row.uid)}`, {
      method: 'PATCH',
      body: {
        tg_chat_id: chatId,
        tg_username: username || null,
        tg_verified: true,
        updated_at: nowIso
      }
    })
  ]);

  const cmds = await loadBotCommands();
  const vEntry = cmds.verify_success || DEFAULT_BOT_COMMANDS.verify_success;
  await sendTelegramMessage(
    chatId,
    vEntry.text,
    vEntry.showButtons !== false ? { reply_markup: INSTALL_ONLY_MARKUP } : {}
  );
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(200).json({ ok: true, service: 'studyprep-tg-webhook' });
  }

  const secret = process.env.TG_WEBHOOK_SECRET || '';
  if (secret) {
    const hdr = String(req.headers['x-telegram-bot-api-secret-token'] || '');
    const a = Buffer.from(hdr);
    const b = Buffer.from(secret);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      return res.status(401).json({ ok: false, error: 'Unauthorized' });
    }
  }

  try {
    const update = req.body || {};

    // 1. Real-time Stop & Block / Unblock detection via Telegram my_chat_member webhook
    const mcm = update.my_chat_member;
    if (mcm && mcm.chat && typeof mcm.chat.id === 'number' && mcm.chat.type === 'private') {
      const chatId = String(mcm.chat.id);
      const newStatus = String(mcm.new_chat_member?.status || '').toLowerCase();
      const nowIso = new Date().toISOString();
      if (newStatus === 'kicked' || newStatus === 'left') {
        await sbRest(`users?tg_chat_id=eq.${encodeURIComponent(chatId)}`, {
          method: 'PATCH',
          prefer: 'return=minimal',
          body: { tg_verified: false, updated_at: nowIso }
        }).catch((e) => console.error('tg-webhook kick patch error:', e.message));
      } else if (newStatus === 'member') {
        await sbRest(`users?tg_chat_id=eq.${encodeURIComponent(chatId)}&tg_verified=eq.false`, {
          method: 'PATCH',
          prefer: 'return=minimal',
          body: { tg_verified: true, updated_at: nowIso }
        }).catch((e) => console.error('tg-webhook member patch error:', e.message));
      }
      return res.status(200).json({ ok: true });
    }

    const msg = update.message;
    if (msg && msg.chat && typeof msg.chat.id === 'number' && msg.chat.type === 'private') {
      const chatId = String(msg.chat.id);
      const firstName = String(msg.from?.first_name || '').slice(0, 120);
      const username = String(msg.from?.username || '').trim().replace(/^@/, '').slice(0, 64);
      const nowIso = new Date().toISOString();

      await sbRest('bot_subscribers?on_conflict=chat_id', {
        method: 'POST',
        prefer: 'resolution=merge-duplicates,return=minimal',
        body: {
          chat_id: chatId,
          first_name: firstName,
          username,
          updated_at: nowIso
        }
      });

      const text = typeof msg.text === 'string' ? msg.text.trim() : '';
      const verifyMatch = text.match(VERIFY_START_RE);
      if (verifyMatch) {
        await handleVerifyDeepLink(chatId, verifyMatch[1].toLowerCase(), username);
      } else if (UNLINK_RE.test(text)) {
        const unlinked = await sbRest(`users?tg_chat_id=eq.${encodeURIComponent(chatId)}`, {
          method: 'PATCH',
          prefer: 'return=representation',
          body: { tg_chat_id: null, tg_username: null, tg_verified: false, updated_at: nowIso }
        }).catch(() => []);
        if (Array.isArray(unlinked) && unlinked.length > 0) {
          await sendTelegramMessage(
            chatId,
            '✅ Telegram hisobingiz eski StudyPrep akkauntidan uzildi. Endi yangi akkauntingizdan «Telegram orqali tasdiqlash» tugmasi orqali ulanishingiz mumkin.'
          );
        } else {
          await sendTelegramMessage(chatId, 'Bu Telegram hisobi hozircha hech qanday StudyPrep akkauntiga ulanmagan.');
        }
      } else if (text.startsWith('/start')) {
        const linkedRows = await sbRest(
          `users?tg_chat_id=eq.${encodeURIComponent(chatId)}&select=uid,tg_verified,tg_username&limit=1`
        ).catch(() => []);
        const linked = Array.isArray(linkedRows) && linkedRows[0] ? linkedRows[0] : null;
        if (linked) {
          const patch = {};
          if (!linked.tg_verified) patch.tg_verified = true;
          if (username && linked.tg_username !== username) patch.tg_username = username;
          if (Object.keys(patch).length > 0) {
            patch.updated_at = nowIso;
            await sbRest(`users?uid=eq.${encodeURIComponent(linked.uid)}`, {
              method: 'PATCH',
              prefer: 'return=minimal',
              body: patch
            }).catch(() => {});
          }
          if (!linked.tg_verified) {
            await sendTelegramMessage(
              chatId,
              `✅ Hisobingiz qayta tasdiqlandi! Saytga qaytib «Tasdiqlashni tekshirish» tugmasini bosing — barcha natijalaringiz saqlangan.\n\nStudyPrep web, best on pc — ${APP_URL}`,
              { reply_markup: DEFAULT_WEB_MARKUP }
            );
          } else {
            const cmds = await loadBotCommands();
            const reply = cmds.start_linked || DEFAULT_BOT_COMMANDS.start_linked;
            await sendTelegramMessage(
              chatId,
              reply.text,
              reply.showButtons ? { reply_markup: DEFAULT_WEB_MARKUP } : {}
            );
          }
        } else {
          const cmds = await loadBotCommands();
          const reply = cmds.start || DEFAULT_BOT_COMMANDS.start;
          await sendTelegramMessage(
            chatId,
            reply.text,
            reply.showButtons ? { reply_markup: DEFAULT_WEB_MARKUP } : {}
          );
        }
      } else {
        const cmdMatch = text.match(GENERIC_CMD_RE);
        if (cmdMatch) {
          const cmdKey = cmdMatch[1].toLowerCase();
          if (cmdKey !== 'start' && cmdKey !== 'start_linked' && cmdKey !== 'unlink') {
            const cmds = await loadBotCommands();
            const custom = cmds[cmdKey];
            if (custom?.text) {
              await sendTelegramMessage(
                chatId,
                custom.text,
                custom.showButtons ? { reply_markup: DEFAULT_WEB_MARKUP } : {}
              );
            }
          }
        }
      }
    }
  } catch (err) {
    console.error('tg-webhook error:', err.message);
  }

  return res.status(200).json({ ok: true });
}

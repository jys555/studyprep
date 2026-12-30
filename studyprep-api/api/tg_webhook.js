import crypto from 'node:crypto';
import { sbRest } from './_lib/supabase.js';

const VERIFY_START_RE = /^\/start(?:@\w+)?\s+verify_([0-9a-f]{32})$/i;
const UNLINK_RE = /^\/unlink(?:@\w+)?$/i;

async function sendTelegramMessage(chatId, text) {
  if (!process.env.BOT_TOKEN) return;
  await fetch(`https://api.telegram.org/bot${process.env.BOT_TOKEN}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: chatId, text })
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

  await sendTelegramMessage(
    chatId,
    '✅ Hisobingiz muvaffaqiyatli tasdiqlandi! Endi saytga qaytib «Tasdiqlashni tekshirish» tugmasini bosing.'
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
              '✅ Hisobingiz qayta tasdiqlandi! Saytga qaytib «Tasdiqlashni tekshirish» tugmasini bosing — barcha natijalaringiz saqlangan.'
            );
          } else {
            await sendTelegramMessage(
              chatId,
              '✅ Hisobingiz tasdiqlangan va faol. StudyPrep platformasidan foydalanishingiz mumkin.'
            );
          }
        } else {
          await sendTelegramMessage(
            chatId,
            'Assalomu alaykum! Hisobingizni tasdiqlash uchun StudyPrep saytidagi «Telegram orqali tasdiqlash» tugmasi orqali kiring.'
          );
        }
      }
    }
  } catch (err) {
    console.error('tg-webhook error:', err.message);
  }

  return res.status(200).json({ ok: true });
}

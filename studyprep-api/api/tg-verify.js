import crypto from 'node:crypto';
import { setCors, verifyFirebaseToken, safeError } from './_lib/auth.js';
import { sbRest } from './_lib/supabase.js';

const TOKEN_TTL_MS = 10 * 60 * 1000; // 10 minutes

function isTgBotEnabled() {
  return String(process.env.TG_BOT_ENABLED || '').trim().toLowerCase() === 'true';
}

export default async function handler(req, res) {
  if (setCors(req, res)) return;

  if (req.method !== 'GET' && req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  try {
    const authUser = await verifyFirebaseToken(req);

    if (req.method === 'GET') {
      const rows = await sbRest(`users?uid=eq.${encodeURIComponent(authUser.uid)}&select=tg_verified,tg_chat_id&limit=1`);
      const row = Array.isArray(rows) && rows[0] ? rows[0] : null;
      res.setHeader('Cache-Control', 'private, no-store');
      return res.status(200).json({
        ok: true,
        tgBotEnabled: isTgBotEnabled(),
        tgVerified: Boolean(row?.tg_verified),
        tgChatId: row?.tg_chat_id || null
      });
    }

    if (!isTgBotEnabled()) {
      return res.status(503).json({
        ok: false,
        disabled: true,
        error: 'Telegram tasdiqlash hozircha o‘chirilgan.'
      });
    }

    const botUsername = String(process.env.TG_BOT_USERNAME || '').trim().replace(/^@/, '');
    if (!botUsername) {
      return res.status(500).json({
        ok: false,
        error: 'Telegram bot nomi (TG_BOT_USERNAME) sozlanmagan.'
      });
    }

    const existingRows = await sbRest(`users?uid=eq.${encodeURIComponent(authUser.uid)}&select=tg_verified,tg_chat_id&limit=1`);
    const existing = Array.isArray(existingRows) && existingRows[0] ? existingRows[0] : null;
    if (existing?.tg_verified) {
      res.setHeader('Cache-Control', 'private, no-store');
      return res.status(200).json({ ok: true, alreadyVerified: true, tgVerified: true });
    }

    const token = crypto.randomBytes(16).toString('hex');
    const now = Date.now();
    const nowIso = new Date(now).toISOString();
    const expiresIso = new Date(now + TOKEN_TTL_MS).toISOString();

    await sbRest(`tg_link_tokens?uid=eq.${encodeURIComponent(authUser.uid)}&consumed_at=is.null`, {
      method: 'PATCH',
      body: { consumed_at: nowIso }
    });

    await sbRest('tg_link_tokens', {
      method: 'POST',
      prefer: 'return=minimal',
      body: {
        token,
        uid: authUser.uid,
        expires_at: expiresIso
      }
    });

    res.setHeader('Cache-Control', 'private, no-store');
    return res.status(200).json({
      ok: true,
      deepLink: `https://t.me/${botUsername}?start=verify_${token}`,
      expiresIn: Math.floor(TOKEN_TTL_MS / 1000)
    });
  } catch (err) {
    return res.status(err.status || 500).json({ ok: false, error: safeError(err) });
  }
}

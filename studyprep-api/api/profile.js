import { setCors, verifyFirebaseToken, verifyTelegramInitData, safeError, isTgBotEnabled } from './_lib/auth.js';
import { sbRest } from './_lib/supabase.js';

export default async function handler(req, res) {
  if (setCors(req, res)) return;
  try {
    const authUser = await verifyFirebaseToken(req);

    if (req.method === 'GET') {
      const [rows, progressRows] = await Promise.all([
        sbRest(`users?uid=eq.${encodeURIComponent(authUser.uid)}&select=*`),
        sbRest(`topic_progress?uid=eq.${encodeURIComponent(authUser.uid)}&select=topic_id,best_score,sessions_done,answered_ids,wrong_ids,updated_at`)
      ]);
      let userRow = rows[0] || null;
      if (userRow) {
        const patch = {};
        if (!userRow.email_verified && authUser.emailVerified) patch.email_verified = true;
        if (userRow.tg_chat_id && !userRow.tg_username) {
          const subRows = await sbRest(`bot_subscribers?chat_id=eq.${encodeURIComponent(userRow.tg_chat_id)}&select=username&limit=1`).catch(() => []);
          const subUser = String(subRows?.[0]?.username || '').trim().replace(/^@/, '').slice(0, 64);
          if (subUser) patch.tg_username = subUser;
        }
        if (Object.keys(patch).length > 0) {
          patch.updated_at = new Date().toISOString();
          const patched = await sbRest(`users?uid=eq.${encodeURIComponent(authUser.uid)}`, {
            method: 'PATCH',
            prefer: 'return=representation',
            body: patch
          }).catch(() => null);
          if (Array.isArray(patched) && patched[0]) userRow = patched[0];
        }
      }
      res.setHeader('Cache-Control', 'private, no-store');
      return res.status(200).json({
        ok: true,
        user: userRow,
        progress: Array.isArray(progressRows) ? progressRows : [],
        tgBotEnabled: isTgBotEnabled()
      });
    }

    if (req.method !== 'POST') {
      return res.status(405).json({ ok: false, error: 'Method not allowed' });
    }

    const body = req.body || {};
    const { displayName, groupCode, tgInitData, ackReward } = body;
    if (ackReward === true) {
      await sbRest(`users?uid=eq.${encodeURIComponent(authUser.uid)}`, {
        method: 'PATCH',
        body: { unseen_reward: null, updated_at: new Date().toISOString() }
      });
      res.setHeader('Cache-Control', 'private, no-store');
      return res.status(200).json({ ok: true, acknowledged: true });
    }

    if (displayName !== undefined && typeof displayName !== 'string') {
      return res.status(400).json({ ok: false, error: 'Ism matn ko\'rinishida bo\'lishi shart' });
    }
    if (groupCode !== undefined && typeof groupCode !== 'string') {
      return res.status(400).json({ ok: false, error: 'Guruh kodi noto\'g\'ri' });
    }

    const existingRows = await sbRest(`users?uid=eq.${encodeURIComponent(authUser.uid)}&select=*`);
    const existing = existingRows[0] || null;

    let groupRow = null;
    if (groupCode && groupCode.trim()) {
      const cleanGroup = groupCode.trim();
      const gRows = await sbRest(`groups?code=eq.${encodeURIComponent(cleanGroup)}&is_active=eq.true&select=code,faculty_code,cohort_year`);
      groupRow = gRows[0] || null;
      if (!groupRow) {
        return res.status(400).json({ ok: false, error: 'Bunday standart guruh topilmadi' });
      }
      if (existing && existing.profile_v === 2 && existing.group_code !== groupRow.code) {
        if (existing.group_locked_until && new Date(existing.group_locked_until) > new Date() && !authUser.isAdmin) {
          return res.status(403).json({
            ok: false,
            error: 'Guruhni 30 kunda faqat 1 marta o\'zgartirish mumkin'
          });
        }
      }
    }

    // Only accept tg_chat_id when cryptographically signed by Telegram WebApp initData.
    // Never silently overwrite an existing linked tg_chat_id with a different Telegram account,
    // and never bind a tg_chat_id that is already linked to another StudyPrep user.
    let verifiedTgId = existing?.tg_chat_id || null;
    let verifiedTgUsername = existing?.tg_username || null;
    let isTgVerified = Boolean(existing?.tg_verified);
    if (typeof tgInitData === 'string' && tgInitData.length > 0) {
      const tgUser = verifyTelegramInitData(tgInitData, process.env.BOT_TOKEN || '');
      if (tgUser && /^\d{4,20}$/.test(tgUser.id)) {
        const cleanTgUsername = tgUser.username
          ? String(tgUser.username).trim().replace(/^@/, '').slice(0, 64)
          : null;
        if (!existing?.tg_chat_id) {
          const conflicting = await sbRest(
            `users?tg_chat_id=eq.${encodeURIComponent(tgUser.id)}&uid=neq.${encodeURIComponent(authUser.uid)}&select=uid&limit=1`
          ).catch(() => []);
          if (!Array.isArray(conflicting) || conflicting.length === 0) {
            verifiedTgId = tgUser.id;
            if (cleanTgUsername) verifiedTgUsername = cleanTgUsername;
            isTgVerified = true;
          }
        } else if (String(existing.tg_chat_id) === String(tgUser.id)) {
          if (cleanTgUsername) verifiedTgUsername = cleanTgUsername;
          isTgVerified = true;
        }
      }
    }

    const lockUntil = new Date(Date.now() + 30 * 86400 * 1000).toISOString();
    const cleanName = (typeof displayName === 'string' && displayName.trim())
      ? displayName.trim().slice(0, 60)
      : (existing?.display_name || authUser.name || 'Talaba').slice(0, 60);

    let isEmailVerified = Boolean(existing?.email_verified || authUser.emailVerified);
    if (!isEmailVerified && authUser.email) {
      const recentCutoff = new Date(Date.now() - 15 * 60 * 1000).toISOString();
      const verifiedOtps = await sbRest(
        `email_otps?email=eq.${encodeURIComponent(authUser.email)}&code_hash=neq.existing_account_notice&consumed_at=gte.${encodeURIComponent(recentCutoff)}&select=id&limit=1`
      ).catch(() => []);
      if (Array.isArray(verifiedOtps) && verifiedOtps.length > 0) {
        isEmailVerified = true;
      }
    }

    const payload = {
      uid: authUser.uid,
      display_name: cleanName,
      email: authUser.email || existing?.email || null,
      email_verified: isEmailVerified,
      photo_url: authUser.picture || existing?.photo_url || null,
      is_admin: authUser.isAdmin,
      tg_chat_id: verifiedTgId,
      tg_username: verifiedTgUsername,
      tg_verified: isTgVerified,
      updated_at: new Date().toISOString()
    };

    if (groupRow) {
      payload.faculty_code = groupRow.faculty_code;
      payload.cohort_year = groupRow.cohort_year;
      payload.group_code = groupRow.code;
      payload.profile_v = 2;
      if (!existing || existing.group_code !== groupRow.code) {
        payload.group_locked_until = lockUntil;
      }
    }

    const saved = await sbRest('users', {
      method: 'POST',
      prefer: 'resolution=merge-duplicates,return=representation',
      body: payload
    });

    res.setHeader('Cache-Control', 'private, no-store');
    res.status(200).json({ ok: true, user: saved[0] });
  } catch (err) {
    res.status(err.status || 500).json({ ok: false, error: safeError(err) });
  }
}

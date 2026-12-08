import { setCors, verifyFirebaseToken, verifyTelegramInitData, safeError } from './_lib/auth.js';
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
      res.setHeader('Cache-Control', 'private, no-store');
      return res.status(200).json({
        ok: true,
        user: rows[0] || null,
        progress: Array.isArray(progressRows) ? progressRows : []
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

    // Only accept tg_chat_id when cryptographically signed by Telegram WebApp initData
    let verifiedTgId = existing?.tg_chat_id || null;
    if (typeof tgInitData === 'string' && tgInitData.length > 0) {
      const tgUser = verifyTelegramInitData(tgInitData, process.env.BOT_TOKEN || '');
      if (tgUser && /^\d{4,20}$/.test(tgUser.id)) {
        verifiedTgId = tgUser.id;
      }
    }

    const lockUntil = new Date(Date.now() + 30 * 86400 * 1000).toISOString();
    const cleanName = (typeof displayName === 'string' && displayName.trim())
      ? displayName.trim().slice(0, 60)
      : (existing?.display_name || authUser.name || 'Talaba').slice(0, 60);

    const payload = {
      uid: authUser.uid,
      display_name: cleanName,
      email: authUser.email || existing?.email || null,
      photo_url: authUser.picture || existing?.photo_url || null,
      is_admin: authUser.isAdmin,
      tg_chat_id: verifiedTgId,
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

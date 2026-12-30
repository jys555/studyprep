import { setCors, verifyCronOrAdmin, getIsoWeekId, getPrevIsoWeekId, escHtml, safeError } from './_lib/auth.js';
import { sbRpc, sbRest } from './_lib/supabase.js';

export default async function handler(req, res) {
  if (setCors(req, res)) return;
  if (req.method !== 'GET' && req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  try {
    await verifyCronOrAdmin(req);

    const requestedWeek = String(req.query?.weekId || req.body?.weekId || '');
    const uzNow = new Date(Date.now() + 5 * 3600 * 1000);
    const isSundayEvening = uzNow.getUTCDay() === 0 && uzNow.getUTCHours() >= 18;
    const defaultWeekId = isSundayEvening ? getIsoWeekId() : getPrevIsoWeekId();
    const weekId = /^\d{4}-W\d{2}$/.test(requestedWeek) ? requestedWeek : defaultWeekId;

    const data = await sbRpc('finalize_weekly_cup', { p_week_id: weekId });
    if (data?.alreadyFinalized) {
      return res.status(200).json({ ok: true, weekId, alreadyFinalized: true });
    }

    let telegramSent = 0;
    const botToken = process.env.BOT_TOKEN;
    const uniTop = data?.universityTop3 || [];
    const grpTop = data?.groupsTop3 || [];
    const facTop = data?.facultiesTop3 || [];

    if (botToken && uniTop.length > 0 && req.query?.notify !== 'false') {
      const medals = ['🥇', '🥈', '🥉'];
      const lines = [
        `<b>🏆 Haftalik Kubok (${escHtml(weekId)}) yakunlandi!</b>\n`,
        `<b>Universitet Top-3 (Imperator Toji + 7 kunlik Aura):</b>`,
        ...uniTop.map((u, i) =>
          `${medals[i] || '👑'} <b>${escHtml(u.display_name)}</b> (${escHtml(u.group_code || u.faculty_code || '')}) — ${u.points} ball`
        )
      ];
      if (grpTop.length > 0) {
        lines.push('', `🏆 <b>Hafta Guruhi:</b> ${escHtml(grpTop[0].group_code)} (o'rtacha ${grpTop[0].points} · ${grpTop[0].active_users} faol)`);
      }
      if (facTop.length > 0) {
        lines.push(`🏆 <b>Hafta Yo'nalishi:</b> ${escHtml(facTop[0].display_name)} (o'rtacha ${facTop[0].points} · ${facTop[0].active_users} faol)`);
      }
      lines.push('', `Yangi hafta 0 dan boshlandi — bu hafta sizning navbatingiz! 🚀`);
      const text = lines.join('\n');

      const chatSet = new Set();
      const userRows = await sbRest('users?select=tg_chat_id&tg_chat_id=not.is.null&limit=5000');
      for (const u of (userRows || [])) {
        const cid = String(u.tg_chat_id || '').trim();
        if (cid) chatSet.add(cid);
      }
      try {
        const subRows = await sbRest('bot_subscribers?select=chat_id&limit=5000');
        for (const s of (subRows || [])) {
          const cid = String(s.chat_id || '').trim();
          if (cid) chatSet.add(cid);
        }
      } catch (_) {}

      const recipients = Array.from(chatSet);
      const blockedChatIds = [];
      const CHUNK = 25;
      for (let i = 0; i < recipients.length; i += CHUNK) {
        const slice = recipients.slice(i, i + CHUNK);
        await Promise.all(slice.map(async (chatId) => {
          try {
            const r = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                chat_id: chatId,
                text,
                parse_mode: 'HTML',
                disable_web_page_preview: true
              })
            });
            const j = await r.json();
            if (j.ok) {
              telegramSent += 1;
            } else if (j.error_code === 403 || r.status === 403) {
              blockedChatIds.push(chatId);
            }
          } catch (_) {}
        }));
        if (i + CHUNK < recipients.length) await new Promise((r) => setTimeout(r, 1100));
      }

      if (blockedChatIds.length > 0) {
        const nowIso = new Date().toISOString();
        const uniqueBlocked = Array.from(new Set(blockedChatIds)).filter((id) => /^\d{4,20}$/.test(id));
        for (let i = 0; i < uniqueBlocked.length; i += 100) {
          const batch = uniqueBlocked.slice(i, i + 100).join(',');
          await sbRest(`users?tg_chat_id=in.(${batch})`, {
            method: 'PATCH',
            prefer: 'return=minimal',
            body: { tg_verified: false, updated_at: nowIso }
          }).catch(() => {});
        }
      }
    }

    res.status(200).json({ ok: true, weekId, alreadyFinalized: false, telegramSent, data });
  } catch (err) {
    res.status(err.status || 500).json({ ok: false, error: safeError(err) });
  }
}

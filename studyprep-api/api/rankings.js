import { setCors, verifyFirebaseToken, getIsoWeekId, safeError, assertTgVerified } from './_lib/auth.js';
import { sbRpc, sbRest } from './_lib/supabase.js';

export default async function handler(req, res) {
  if (setCors(req, res)) return;
  if (req.method !== 'GET') return res.status(405).json({ ok: false, error: 'Method not allowed' });
  try {
    const mode = String(req.query?.mode || 'tests').toLowerCase();
    const scope = String(req.query?.scope || 'snapshot').toLowerCase();

    if (mode === 'brain') {
      if (scope === 'game') {
        const gameId = String(req.query?.gameId || '').trim();
        if (!/^[a-z0-9-]{2,40}$/.test(gameId)) {
          return res.status(400).json({ ok: false, error: 'Noto\'g\'ri gameId' });
        }
        const data = await sbRpc('get_game_leaders', { p_game_id: gameId, p_limit: 10 });
        res.setHeader('Cache-Control', 'public, s-maxage=20, stale-while-revalidate=40');
        return res.status(200).json({ ok: true, ...data });
      }

      if (scope === 'me') {
        const authUser = await verifyFirebaseToken(req);
        await assertTgVerified(authUser.uid);
        const me = await sbRpc('get_brain_user_ranks', { p_uid: authUser.uid });
        res.setHeader('Cache-Control', 'private, no-store');
        return res.status(200).json({ ok: true, mode: 'brain', me });
      }

      const rawCohort = req.query?.cohort;
      const cohortNum = rawCohort !== undefined && /^\d{2}$/.test(String(rawCohort))
        ? Number(rawCohort)
        : null;
      const snapshot = await sbRpc('get_brain_rankings_snapshot', { p_cohort_year: cohortNum });
      res.setHeader('Cache-Control', 'public, s-maxage=25, stale-while-revalidate=50');
      return res.status(200).json({ ok: true, ...snapshot });
    }

    // Default: Academic Tests rankings
    const rawWeek = req.query?.weekId;
    const weekId = rawWeek && /^\d{4}-W\d{2}$/.test(String(rawWeek)) ? String(rawWeek) : getIsoWeekId();

    if (scope === 'me') {
      const authUser = await verifyFirebaseToken(req);
      await assertTgVerified(authUser.uid);
      const me = await sbRpc('get_user_ranks', { p_uid: authUser.uid, p_week_id: weekId });
      res.setHeader('Cache-Control', 'private, no-store');
      return res.status(200).json({ ok: true, weekId, me });
    }

    const rawCohort = req.query?.cohort;
    const cohortNum = rawCohort !== undefined && /^\d{2}$/.test(String(rawCohort))
      ? Number(rawCohort)
      : null;

    const [snapshot, usersRows, botRows] = await Promise.all([
      sbRpc('get_rankings_snapshot', {
        p_week_id: weekId,
        p_cohort_year: cohortNum
      }),
      sbRest('users?select=tg_chat_id&limit=5000').catch(() => []),
      sbRest('bot_subscribers?select=chat_id&limit=5000').catch(() => [])
    ]);

    const uList = Array.isArray(usersRows) ? usersRows : [];
    const bList = Array.isArray(botRows) ? botRows : [];
    const linkedChats = new Set();
    for (const row of uList) {
      if (row?.tg_chat_id !== null && row?.tg_chat_id !== undefined && row?.tg_chat_id !== '') {
        linkedChats.add(String(row.tg_chat_id));
      }
    }
    let botOnlyCount = 0;
    const seenBotChats = new Set();
    for (const row of bList) {
      if (row?.chat_id === null || row?.chat_id === undefined || row?.chat_id === '') continue;
      const cid = String(row.chat_id);
      if (!linkedChats.has(cid) && !seenBotChats.has(cid)) {
        seenBotChats.add(cid);
        botOnlyCount += 1;
      }
    }
    const uniqueTotal = uList.length + botOnlyCount;

    if (snapshot && typeof snapshot === 'object' && uniqueTotal > 0) {
      const baseStats = snapshot.stats && typeof snapshot.stats === 'object' ? snapshot.stats : {};
      snapshot.stats = {
        ...baseStats,
        totalAllUsers: Math.max(Number(baseStats.totalAllUsers || 0), uniqueTotal)
      };
    }

    res.setHeader('Cache-Control', 'public, s-maxage=30, stale-while-revalidate=60');
    res.status(200).json({ ok: true, ...snapshot });
  } catch (err) {
    res.status(err.status || 500).json({ ok: false, ...(err.code ? { code: err.code } : {}), error: safeError(err) });
  }
}

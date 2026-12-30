import { setCors, verifyFirebaseToken, getIsoWeekId, getUzDateStr, safeError, isTgBotEnabled } from './_lib/auth.js';
import { sbRest } from './_lib/supabase.js';

export default async function handler(req, res) {
  if (setCors(req, res)) return;
  if (req.method !== 'POST') return res.status(405).json({ ok: false, error: 'Method not allowed' });

  try {
    const authUser = await verifyFirebaseToken(req);
    const body = req.body || {};
    const { topicId, correctCount, answeredCount } = body;
    const answeredIds = Array.isArray(body.answeredIds) ? body.answeredIds : [];
    const wrongIds = Array.isArray(body.wrongIds) ? body.wrongIds : [];

    if (typeof topicId !== 'string' || !/^[a-zA-Z0-9_-]{2,80}$/.test(topicId)) {
      return res.status(400).json({ ok: false, error: 'Mavzu identifikatori noto\'g\'ri' });
    }
    if (!Number.isInteger(correctCount) || !Number.isInteger(answeredCount)) {
      return res.status(400).json({ ok: false, error: 'Sessiya sonlari butun son bo\'lishi shart' });
    }
    if (answeredCount < 1 || answeredCount > 200 || correctCount < 0 || correctCount > answeredCount) {
      return res.status(400).json({ ok: false, error: 'Ball chegaradan tashqarida' });
    }

    // Atomic 10-second anti-spam lock + server-side Telegram verification gate (0 extra DB round-trip)
    const nowIso = new Date().toISOString();
    const cutoffIso = new Date(Date.now() - 10000).toISOString();
    const tgFilter = isTgBotEnabled() ? '&tg_verified=eq.true' : '';
    const lockedRows = await sbRest(
      `users?uid=eq.${encodeURIComponent(authUser.uid)}&profile_v=gte.2&group_code=not.is.null${tgFilter}&or=(last_submit_at.is.null,last_submit_at.lt.${encodeURIComponent(cutoffIso)})`,
      {
        method: 'PATCH',
        prefer: 'return=representation',
        body: { last_submit_at: nowIso }
      }
    );

    const user = Array.isArray(lockedRows) ? lockedRows[0] : null;
    if (!user) {
      const check = await sbRest(`users?uid=eq.${encodeURIComponent(authUser.uid)}&select=profile_v,group_code,tg_verified,last_submit_at`);
      const u0 = check[0];
      if (!u0 || u0.profile_v < 2 || !u0.group_code) {
        return res.status(400).json({ ok: false, error: 'Avval yo\'nalish va guruhingizni tanlang' });
      }
      if (isTgBotEnabled() && !u0.tg_verified) {
        return res.status(403).json({
          ok: false,
          code: 'TG_VERIFY_REQUIRED',
          error: 'Platformadan foydalanish uchun avval Telegram bot orqali tasdiqlang'
        });
      }
      return res.status(429).json({ ok: false, error: 'Juda tez so\'rov yuborildi, 10 soniya kuting' });
    }

    const isSprint = body.mode === 'sprint' || topicId.startsWith('sprint_');
    let scoreDelta = 0;

    if (!isSprint) {
      const pRows = await sbRest(
        `topic_progress?uid=eq.${encodeURIComponent(authUser.uid)}&topic_id=eq.${encodeURIComponent(topicId)}&select=*`
      );
      const prev = pRows[0];
      const prevBest = prev?.best_score || 0;
      const newBest = Math.max(prevBest, correctCount);
      scoreDelta = Math.max(0, newBest - prevBest);

      const cleanAnsIds = answeredIds.filter((x) => typeof x === 'number' || typeof x === 'string').slice(0, 200);
      const cleanWrgIds = wrongIds.filter((x) => typeof x === 'number' || typeof x === 'string').slice(0, 200);
      const mergedAnswered = Array.from(new Set([...(prev?.answered_ids || []), ...cleanAnsIds])).slice(0, 250);
      const cleanWrong = Array.from(new Set(cleanWrgIds)).slice(0, 200);

      await sbRest('topic_progress', {
        method: 'POST',
        prefer: 'resolution=merge-duplicates',
        body: {
          uid: authUser.uid,
          topic_id: topicId,
          best_score: newBest,
          sessions_done: (prev?.sessions_done || 0) + 1,
          answered_ids: mergedAnswered,
          wrong_ids: cleanWrong,
          updated_at: nowIso
        }
      });
    }

    const today = getUzDateStr();
    const yesterday = getUzDateStr(new Date(Date.now() - 86400 * 1000));
    let newStreak = user.streak_days || 0;
    let dailyToday = user.daily_sessions_today || 0;

    if (user.last_active_day === today) {
      dailyToday += 1;
    } else if (user.last_active_day === yesterday) {
      newStreak += 1;
      dailyToday = 1;
    } else {
      newStreak = 1;
      dailyToday = 1;
    }

    const updatedUser = await sbRest(`users?uid=eq.${encodeURIComponent(authUser.uid)}`, {
      method: 'PATCH',
      prefer: 'return=representation',
      body: {
        total_correct: (user.total_correct || 0) + scoreDelta,
        lifetime_correct: (user.lifetime_correct || 0) + correctCount,
        lifetime_answered: (user.lifetime_answered || 0) + answeredCount,
        streak_days: newStreak,
        best_streak: Math.max(user.best_streak || 0, newStreak),
        last_active_day: today,
        daily_sessions_today: dailyToday,
        updated_at: nowIso
      }
    });

    // Weekly points: capped at 30 sessions/day & max 60 pts/session to stop automated farming
    const weekId = getIsoWeekId();
    const weeklyCredit = dailyToday <= 30 ? Math.min(correctCount, 60) : 0;
    if (!user.is_admin && weeklyCredit > 0) {
      const wRows = await sbRest(
        `weekly_scores?week_id=eq.${encodeURIComponent(weekId)}&uid=eq.${encodeURIComponent(authUser.uid)}&select=*`
      );
      const prevW = wRows[0];
      await sbRest('weekly_scores', {
        method: 'POST',
        prefer: 'resolution=merge-duplicates',
        body: {
          week_id: weekId,
          uid: authUser.uid,
          cohort_year: user.cohort_year || 26,
          faculty_code: user.faculty_code,
          group_code: user.group_code,
          points: (prevW?.points || 0) + weeklyCredit,
          sessions_count: (prevW?.sessions_count || 0) + 1,
          updated_at: nowIso
        }
      });
    }

    res.status(200).json({
      ok: true,
      weekId,
      scoreDelta,
      streakDays: newStreak,
      dailySessionsToday: dailyToday,
      user: updatedUser[0]
    });
  } catch (err) {
    res.status(err.status || 500).json({ ok: false, error: safeError(err) });
  }
}

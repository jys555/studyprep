import { sbRest } from './_lib/supabase.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(200).json({ ok: true, service: 'studyprep-tg-webhook' });
  }

  // Ixtiyoriy: agar Vercel'da TG_WEBHOOK_SECRET o'rnatilgan bo'lsa, Telegram sarlavhasini tekshiradi
  const secret = process.env.TG_WEBHOOK_SECRET;
  if (secret && req.headers['x-telegram-bot-api-secret-token'] !== secret) {
    return res.status(401).json({ ok: false, error: 'Unauthorized' });
  }

  try {
    const update = req.body || {};
    const msg = update.message;

    if (msg && msg.chat && msg.chat.id && msg.chat.type === 'private') {
      const chatId = String(msg.chat.id);
      const firstName = String(msg.from?.first_name || '').slice(0, 120);
      const username = String(msg.from?.username || '').slice(0, 64);

      // Har qanday /start (yoki shaxsiy xabar) da obunachini Supabase bot_subscribers ga upsert qilamiz
      await sbRest('bot_subscribers?on_conflict=chat_id', {
        method: 'POST',
        prefer: 'resolution=merge-duplicates,return=minimal',
        body: {
          chat_id: chatId,
          first_name: firstName,
          username,
          updated_at: new Date().toISOString()
        }
      });

      if (msg.text && msg.text.startsWith('/start') && process.env.BOT_TOKEN) {
        await fetch(`https://api.telegram.org/bot${process.env.BOT_TOKEN}/sendMessage`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            chat_id: chatId,
            text: 'Assalomu alaykum! StudyPrep bildirishnomalariga ulandingiz.'
          })
        });
      }
    }
  } catch (err) {
    console.error('tg-webhook error:', err.message);
  }

  // Telegram qayta urinish sikliga tushmasligi uchun doim 200 qaytaramiz
  return res.status(200).json({ ok: true });
}
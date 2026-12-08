import { setCors, safeError } from './_lib/auth.js';
import { sbRest } from './_lib/supabase.js';

export default async function handler(req, res) {
  if (setCors(req, res)) return;
  if (req.method !== 'GET') return res.status(405).json({ ok: false, error: 'Method not allowed' });
  try {
    const facs = await sbRest('faculties?select=code&limit=1');
    res.status(200).json({ ok: true, db: 'alive', sample: facs?.length || 0, ts: new Date().toISOString() });
  } catch (err) {
    res.status(500).json({ ok: false, error: safeError(err) });
  }
}

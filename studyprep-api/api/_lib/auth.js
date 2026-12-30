import crypto from 'node:crypto';
import { sbRest } from './supabase.js';

const ALLOWED_ORIGINS = [
  'https://study-prep-b9f71.web.app',
  'https://study-prep-b9f71.firebaseapp.com',
  'http://localhost:5000',
  'http://127.0.0.1:5000'
];
const PREVIEW_ORIGIN_RE = /^https:\/\/study-prep-b9f71--[a-z0-9-]+\.web\.app$/;

export const PROJECT_ID = process.env.FIREBASE_PROJECT_ID || 'study-prep-b9f71';
export const APP_URL = `${ALLOWED_ORIGINS[0]}/`;
const ADMIN_EMAIL = (process.env.ADMIN_EMAIL || 'jumanovyashnarbek55@gmail.com').toLowerCase();

let cachedCerts = null;
let certsExpiresAt = 0;

export function setCors(req, res) {
  const origin = req.headers.origin || '';
  if (ALLOWED_ORIGINS.includes(origin) || PREVIEW_ORIGIN_RE.test(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
  } else {
    res.setHeader('Access-Control-Allow-Origin', ALLOWED_ORIGINS[0]);
  }
  res.setHeader('Vary', 'Origin');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return true;
  }
  return false;
}

export function escHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function safeError(err, fallback = 'Ichki server xatoligi') {
  if (err && err.status && err.status < 500 && err.message) return err.message;
  return fallback;
}

export function isTgBotEnabled() {
  return String(process.env.TG_BOT_ENABLED || '').trim().toLowerCase() === 'true';
}

export async function assertTgVerified(uid) {
  if (!isTgBotEnabled()) return;
  const rows = await sbRest(`users?uid=eq.${encodeURIComponent(uid)}&select=tg_verified`);
  if (!rows?.[0]?.tg_verified) {
    const err = new Error('Platformadan foydalanish uchun avval Telegram bot orqali tasdiqlang');
    err.status = 403;
    err.code = 'TG_VERIFY_REQUIRED';
    throw err;
  }
}

export function verifyTelegramInitData(initDataStr, botToken) {
  if (!initDataStr || typeof initDataStr !== 'string' || !botToken) return null;
  try {
    const params = new URLSearchParams(initDataStr);
    const hash = params.get('hash');
    if (!hash || !/^[0-9a-f]{64}$/i.test(hash)) return null;
    const authDate = Number(params.get('auth_date') || 0);
    const now = Math.floor(Date.now() / 1000);
    if (!authDate || Math.abs(now - authDate) > 86400) return null;

    params.delete('hash');
    const dataCheckString = Array.from(params.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([k, v]) => `${k}=${v}`)
      .join('\n');

    const secretKey = crypto.createHmac('sha256', 'WebAppData').update(botToken).digest();
    const expected = crypto.createHmac('sha256', secretKey).update(dataCheckString).digest('hex');
    const a = Buffer.from(hash.toLowerCase(), 'hex');
    const b = Buffer.from(expected.toLowerCase(), 'hex');
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;

    const userJson = params.get('user');
    if (!userJson) return null;
    const user = JSON.parse(userJson);
    if (!user || !user.id) return null;
    return { id: String(user.id), username: user.username || '', firstName: user.first_name || '' };
  } catch {
    return null;
  }
}

async function getGoogleCerts(forceRefresh = false) {
  if (!forceRefresh && cachedCerts && Date.now() < certsExpiresAt) return cachedCerts;
  const r = await fetch('https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com');
  if (!r.ok) throw new Error('Google sertifikatlarini olib bo\'lmadi');
  cachedCerts = await r.json();
  certsExpiresAt = Date.now() + 3600 * 1000;
  return cachedCerts;
}

function b64urlToBuf(str) {
  const pad = '='.repeat((4 - (str.length % 4)) % 4);
  return Buffer.from(str.replace(/-/g, '+').replace(/_/g, '/') + pad, 'base64');
}

export async function verifyFirebaseToken(req) {
  const auth = req.headers.authorization || '';
  if (!auth.startsWith('Bearer ')) {
    const err = new Error('Avtorizatsiya tokeni topilmadi');
    err.status = 401;
    throw err;
  }
  const token = auth.slice(7).trim();
  const parts = token.split('.');
  if (parts.length !== 3) {
    const err = new Error('Noto\'g\'ri JWT formati');
    err.status = 401;
    throw err;
  }

  let header, payload, sig;
  try {
    header = JSON.parse(b64urlToBuf(parts[0]).toString('utf8'));
    payload = JSON.parse(b64urlToBuf(parts[1]).toString('utf8'));
    sig = b64urlToBuf(parts[2]);
  } catch {
    const err = new Error('JWT tuzilmasi yaroqsiz');
    err.status = 401;
    throw err;
  }

  if (!header || header.alg !== 'RS256' || !header.kid) {
    const err = new Error('JWT algoritmi qo\'llab-quvvatlanmaydi');
    err.status = 401;
    throw err;
  }

  let certs = await getGoogleCerts(false);
  let pem = certs[header.kid];
  if (!pem) {
    // Google key rotation: force-refresh once before rejecting
    certs = await getGoogleCerts(true);
    pem = certs[header.kid];
  }
  if (!pem) {
    const err = new Error('JWT kaliti mos kelmadi');
    err.status = 401;
    throw err;
  }

  const verifier = crypto.createVerify('RSA-SHA256');
  verifier.update(`${parts[0]}.${parts[1]}`);
  verifier.end();
  if (!verifier.verify(pem, sig)) {
    const err = new Error('JWT imzosi yaroqsiz');
    err.status = 401;
    throw err;
  }

  const now = Math.floor(Date.now() / 1000);
  if (payload.aud !== PROJECT_ID || payload.iss !== `https://securetoken.google.com/${PROJECT_ID}`) {
    const err = new Error('JWT loyiha identifikatori mos emas');
    err.status = 401;
    throw err;
  }
  if (!payload.sub || !payload.exp || payload.exp <= now || (payload.iat && payload.iat > now + 300)) {
    const err = new Error('Sessiya muddati tugagan, qayta kiring');
    err.status = 401;
    throw err;
  }

  const email = (payload.email || '').toLowerCase();
  return {
    uid: payload.sub,
    email,
    emailVerified: Boolean(payload.email_verified),
    name: payload.name || '',
    picture: payload.picture || '',
    isAdmin: Boolean(payload.email_verified && email === ADMIN_EMAIL)
  };
}

export async function verifyCronOrAdmin(req) {
  const cronSecret = process.env.CRON_SECRET || '';
  const auth = req.headers.authorization || '';
  if (cronSecret && auth.startsWith('Bearer ')) {
    const token = auth.slice(7).trim();
    const a = Buffer.from(token);
    const b = Buffer.from(cronSecret);
    if (a.length === b.length && crypto.timingSafeEqual(a, b)) {
      return { mode: 'cron', isAdmin: true };
    }
  }
  const authUser = await verifyFirebaseToken(req);
  if (!authUser.isAdmin) {
    const err = new Error('Faqat Vercel Cron yoki Admin ruxsatiga ega');
    err.status = 403;
    throw err;
  }
  return { mode: 'admin', isAdmin: true, uid: authUser.uid };
}

export function getIsoWeekId(date = new Date()) {
  const uz = new Date(date.getTime() + 5 * 3600 * 1000);
  const d = new Date(Date.UTC(uz.getUTCFullYear(), uz.getUTCMonth(), uz.getUTCDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

export function getPrevIsoWeekId(date = new Date()) {
  return getIsoWeekId(new Date(date.getTime() - 7 * 86400 * 1000));
}

export function getUzDateStr(date = new Date()) {
  const uz = new Date(date.getTime() + 5 * 3600 * 1000);
  return uz.toISOString().slice(0, 10);
}

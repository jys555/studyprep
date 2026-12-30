import crypto from 'node:crypto';
import { setCors, escHtml, verifyFirebaseToken } from './_lib/auth.js';
import { sbRest } from './_lib/supabase.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const OTP_RE = /^\d{6}$/;

const OTP_TTL_MS = 10 * 60 * 1000;        // 10 minutes
const RESEND_COOLDOWN_MS = 60 * 1000;     // 60 seconds per email
const MAX_EMAIL_PER_HOUR = 5;             // max 5 OTP emails per address / hour
const MAX_IP_PER_HOUR = 15;               // max 15 OTP emails per IP / hour
const MAX_VERIFY_ATTEMPTS = 5;            // max 5 wrong guesses per code

function getOtpSecret() {
  const secret = process.env.OTP_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY || '';
  if (!secret) throw new Error('OTP secret is not configured');
  return secret;
}

function hmacHex(value) {
  return crypto.createHmac('sha256', getOtpSecret()).update(value).digest('hex');
}

function getClientIp(req) {
  const xff = req.headers['x-forwarded-for'];
  if (typeof xff === 'string' && xff.trim()) {
    return xff.split(',')[0].trim();
  }
  const realIp = req.headers['x-real-ip'];
  if (typeof realIp === 'string' && realIp.trim()) {
    return realIp.trim();
  }
  return req.socket?.remoteAddress || 'unknown';
}

function normalizeEmail(raw) {
  return String(raw || '').trim().toLowerCase();
}

function buildOtpEmailHtml(code, firstName) {
  const greeting = firstName ? `Hi ${escHtml(firstName)},` : 'Hi there,';
  return `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background-color:#0b1326;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#dae2fd;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#0b1326;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:460px;background-color:#131b2e;border:1px solid rgba(255,255,255,0.10);border-radius:20px;padding:32px 28px;">
          <tr>
            <td style="font-size:18px;font-weight:800;letter-spacing:-0.3px;color:#ffffff;padding-bottom:18px;">
              StudyPrep
            </td>
          </tr>
          <tr>
            <td style="font-size:14px;line-height:22px;color:#c7d2fe;padding-bottom:16px;">
              ${greeting}<br>
              Use the 6-digit verification code below to verify your email address on StudyPrep.
            </td>
          </tr>
          <tr>
            <td align="center" style="padding:16px 0 20px;">
              <div style="display:inline-block;background-color:#1d2742;border:1px solid rgba(167,139,250,0.45);border-radius:14px;padding:16px 28px;font-size:32px;font-weight:800;letter-spacing:8px;color:#ffffff;font-family:'SFMono-Regular',Consolas,'Liberation Mono',Menlo,monospace;">
                ${escHtml(code)}
              </div>
            </td>
          </tr>
          <tr>
            <td style="font-size:12px;line-height:19px;color:#94a3b8;padding-bottom:8px;">
              This code expires in <strong style="color:#e2e8f0;">10 minutes</strong>. If you didn&apos;t request this, you can safely ignore this email.
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function buildExistingAccountHtml() {
  return `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background-color:#0b1326;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#dae2fd;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#0b1326;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:460px;background-color:#131b2e;border:1px solid rgba(255,255,255,0.10);border-radius:20px;padding:32px 28px;">
          <tr>
            <td style="font-size:18px;font-weight:800;letter-spacing:-0.3px;color:#ffffff;padding-bottom:18px;">
              StudyPrep
            </td>
          </tr>
          <tr>
            <td style="font-size:14px;line-height:22px;color:#c7d2fe;padding-bottom:14px;">
              Someone tried to create a new StudyPrep account using this email address.
            </td>
          </tr>
          <tr>
            <td style="font-size:13px;line-height:21px;color:#94a3b8;\">
              An account with this email already exists. If this was you, please return to StudyPrep and <strong style="color:#e2e8f0;">Sign in</strong> (or use <strong style="color:#e2e8f0;">Forgot password</strong>). If it wasn&apos;t you, no action is needed.
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

async function sendViaBrevo({ toEmail, firstName, subject, textContent, htmlContent }) {
  const apiKey = (process.env.BREVO_API_KEY || '').trim();
  const senderEmail = (process.env.BREVO_SENDER_EMAIL || '').trim();
  const senderName = (process.env.BREVO_SENDER_NAME || 'StudyPrep').trim();

  if (!apiKey || !senderEmail) {
    const err = new Error('Email verification service is not configured yet.');
    err.status = 500;
    throw err;
  }

  const safeFirst = String(firstName || '').trim().slice(0, 60);
  const recipient = safeFirst ? { email: toEmail, name: safeFirst } : { email: toEmail };

  const resp = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: {
      accept: 'application/json',
      'content-type': 'application/json',
      'api-key': apiKey
    },
    body: JSON.stringify({
      sender: { email: senderEmail, name: senderName },
      to: [recipient],
      subject,
      textContent,
      htmlContent
    })
  });

  if (!resp.ok) {
    const detail = await resp.text().catch(() => '');
    console.error('Brevo API error:', resp.status, detail.slice(0, 300));
    const err = new Error('Could not send verification email. Please check your email address and try again.');
    err.status = 502;
    throw err;
  }
}

async function checkRateLimits(email, ipHash, now) {
  const oneHourAgoIso = new Date(now - 3600 * 1000).toISOString();
  const encEmail = encodeURIComponent(email);
  const encIp = encodeURIComponent(ipHash);

  const [recentByEmail, recentByIp] = await Promise.all([
    sbRest(`email_otps?email=eq.${encEmail}&created_at=gte.${encodeURIComponent(oneHourAgoIso)}&select=id,created_at&order=created_at.desc&limit=${MAX_EMAIL_PER_HOUR + 1}`),
    sbRest(`email_otps?ip_hash=eq.${encIp}&created_at=gte.${encodeURIComponent(oneHourAgoIso)}&select=id&limit=${MAX_IP_PER_HOUR + 1}`)
  ]);

  if (Array.isArray(recentByEmail) && recentByEmail.length > 0) {
    const lastMs = new Date(recentByEmail[0].created_at).getTime();
    const elapsed = now - lastMs;
    if (Number.isFinite(elapsed) && elapsed < RESEND_COOLDOWN_MS) {
      const retryAfter = Math.max(1, Math.ceil((RESEND_COOLDOWN_MS - elapsed) / 1000));
      return {
        status: 429,
        payload: {
          ok: false,
          error: `Please wait ${retryAfter}s before requesting a new code.`,
          retryAfter
        }
      };
    }
    if (recentByEmail.length >= MAX_EMAIL_PER_HOUR) {
      return {
        status: 429,
        payload: {
          ok: false,
          error: 'Too many verification emails sent to this address. Please try again in an hour.'
        }
      };
    }
  }

  if (Array.isArray(recentByIp) && recentByIp.length >= MAX_IP_PER_HOUR) {
    return {
      status: 429,
      payload: {
        ok: false,
        error: 'Too many verification requests from this network. Please try again later.'
      }
    };
  }

  return null;
}

async function issueAndSendOtp(req, res, { email, firstName, checkExistingAccount }) {
  const ipHash = hmacHex(`ip:${getClientIp(req)}`).slice(0, 32);
  const now = Date.now();
  const encEmail = encodeURIComponent(email);

  const [limitErr, existingUsers] = await Promise.all([
    checkRateLimits(email, ipHash, now),
    checkExistingAccount
      ? sbRest(`users?email=eq.${encEmail}&select=uid&limit=1`).catch(() => [])
      : Promise.resolve([])
  ]);

  if (limitErr) {
    return res.status(limitErr.status).json(limitErr.payload);
  }

  const nowIso = new Date(now).toISOString();
  const expiresIso = new Date(now + OTP_TTL_MS).toISOString();

  // OWASP anti-enumeration: for new-account signup, if account already exists,
  // send a neutral security notice to the mailbox owner and return the same 200 shape.
  if (checkExistingAccount && Array.isArray(existingUsers) && existingUsers.length > 0) {
    const noticeRow = await sbRest('email_otps', {
      method: 'POST',
      prefer: 'return=representation',
      body: {
        email,
        code_hash: 'existing_account_notice',
        ip_hash: ipHash,
        attempts: MAX_VERIFY_ATTEMPTS,
        expires_at: nowIso,
        consumed_at: nowIso
      }
    });
    const noticeId = Array.isArray(noticeRow) && noticeRow[0] ? noticeRow[0].id : null;
    try {
      await sendViaBrevo({
        toEmail: email,
        firstName: '',
        subject: 'StudyPrep sign-up attempt',
        textContent: 'Someone tried to create a StudyPrep account using this email address. You already have an account — please sign in or reset your password. If this was not you, you can ignore this email.',
        htmlContent: buildExistingAccountHtml()
      });
    } catch (err) {
      if (noticeId !== null) {
        await sbRest(`email_otps?id=eq.${encodeURIComponent(String(noticeId))}`, { method: 'DELETE' }).catch(() => {});
      }
      return res.status(err.status || 502).json({
        ok: false,
        error: err.message || 'Could not send verification email. Please try again.'
      });
    }
    return res.status(200).json({
      ok: true,
      expiresIn: Math.floor(OTP_TTL_MS / 1000),
      cooldown: Math.floor(RESEND_COOLDOWN_MS / 1000)
    });
  }

  const code = String(crypto.randomInt(100000, 1000000));
  const codeHash = hmacHex(`otp:${email}:${code}`);

  await sbRest(`email_otps?email=eq.${encEmail}&consumed_at=is.null`, {
    method: 'PATCH',
    body: { consumed_at: nowIso }
  });

  const inserted = await sbRest('email_otps', {
    method: 'POST',
    prefer: 'return=representation',
    body: {
      email,
      code_hash: codeHash,
      ip_hash: ipHash,
      attempts: 0,
      expires_at: expiresIso
    }
  });

  const rowId = Array.isArray(inserted) && inserted[0] ? inserted[0].id : null;

  try {
    await sendViaBrevo({
      toEmail: email,
      firstName,
      subject: `${code} is your StudyPrep verification code`,
      textContent: `Your StudyPrep verification code is ${code}. It expires in 10 minutes. If you did not request this, you can ignore this email.`,
      htmlContent: buildOtpEmailHtml(code, firstName)
    });
  } catch (err) {
    if (rowId !== null) {
      await sbRest(`email_otps?id=eq.${encodeURIComponent(String(rowId))}`, { method: 'DELETE' }).catch(() => {});
    }
    return res.status(err.status || 502).json({
      ok: false,
      error: err.message || 'Could not send verification email. Please try again.'
    });
  }

  return res.status(200).json({
    ok: true,
    expiresIn: Math.floor(OTP_TTL_MS / 1000),
    cooldown: Math.floor(RESEND_COOLDOWN_MS / 1000)
  });
}

async function verifyOtpCode(email, code) {
  if (!OTP_RE.test(code)) {
    return { ok: false, status: 400, error: 'Please enter the 6-digit verification code.' };
  }

  const encEmail = encodeURIComponent(email);
  const rows = await sbRest(
    `email_otps?email=eq.${encEmail}&consumed_at=is.null&select=id,code_hash,attempts,expires_at&order=created_at.desc&limit=1`
  );

  const row = Array.isArray(rows) && rows[0] ? rows[0] : null;
  if (!row) {
    return { ok: false, status: 400, error: 'No active verification code found. Please request a new code.' };
  }

  const nowIso = new Date().toISOString();
  const idEnc = encodeURIComponent(String(row.id));

  if (new Date(row.expires_at).getTime() < Date.now()) {
    await sbRest(`email_otps?id=eq.${idEnc}`, { method: 'PATCH', body: { consumed_at: nowIso } });
    return { ok: false, status: 400, error: 'Verification code has expired. Please request a new code.' };
  }

  const currentAttempts = Number(row.attempts || 0);
  if (currentAttempts >= MAX_VERIFY_ATTEMPTS) {
    await sbRest(`email_otps?id=eq.${idEnc}`, { method: 'PATCH', body: { consumed_at: nowIso } });
    return { ok: false, status: 429, error: 'Too many invalid attempts. Please request a new code.' };
  }

  const expectedHash = hmacHex(`otp:${email}:${code}`);
  const actualBuf = Buffer.from(String(row.code_hash || ''), 'hex');
  const expectedBuf = Buffer.from(expectedHash, 'hex');
  const isMatch = actualBuf.length === expectedBuf.length && crypto.timingSafeEqual(actualBuf, expectedBuf);

  if (!isMatch) {
    const nextAttempts = currentAttempts + 1;
    const locked = nextAttempts >= MAX_VERIFY_ATTEMPTS;
    await sbRest(`email_otps?id=eq.${idEnc}`, {
      method: 'PATCH',
      body: locked ? { attempts: nextAttempts, consumed_at: nowIso } : { attempts: nextAttempts }
    });
    if (locked) {
      return { ok: false, status: 429, error: 'Too many invalid attempts. Please request a new code.' };
    }
    const left = MAX_VERIFY_ATTEMPTS - nextAttempts;
    return {
      ok: false,
      status: 400,
      error: `Incorrect code. ${left} ${left === 1 ? 'attempt' : 'attempts'} remaining.`
    };
  }

  await sbRest(`email_otps?id=eq.${idEnc}`, { method: 'PATCH', body: { consumed_at: nowIso } });
  return { ok: true };
}

export default async function handler(req, res) {
  if (setCors(req, res)) return;
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method not allowed.' });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    const action = String(body.action || '').trim().toLowerCase();

    if (action === 'send') {
      const email = normalizeEmail(body.email);
      if (!email || email.length > 160 || !EMAIL_RE.test(email)) {
        return res.status(400).json({ ok: false, error: 'Please enter a valid email address.' });
      }
      const firstName = String(body.firstName || '').trim().slice(0, 60);
      return await issueAndSendOtp(req, res, { email, firstName, checkExistingAccount: true });
    }

    if (action === 'verify') {
      const email = normalizeEmail(body.email);
      const code = String(body.code || '').trim();
      if (!email || email.length > 160 || !EMAIL_RE.test(email)) {
        return res.status(400).json({ ok: false, error: 'Please enter a valid email address.' });
      }
      const check = await verifyOtpCode(email, code);
      if (!check.ok) return res.status(check.status).json({ ok: false, error: check.error });
      return res.status(200).json({ ok: true, verified: true });
    }

    // Authenticated soft verification for existing unverified accounts (preserves all results/UID)
    if (action === 'soft_send') {
      const authUser = await verifyFirebaseToken(req);
      const email = normalizeEmail(authUser.email);
      if (!email || !EMAIL_RE.test(email)) {
        return res.status(400).json({ ok: false, error: 'No valid email address found on this account.' });
      }
      const firstName = String(authUser.name || '').trim().split(/\s+/)[0] || '';
      return await issueAndSendOtp(req, res, { email, firstName, checkExistingAccount: false });
    }

    if (action === 'soft_verify') {
      const authUser = await verifyFirebaseToken(req);
      const email = normalizeEmail(authUser.email);
      const code = String(body.code || '').trim();
      if (!email || !EMAIL_RE.test(email)) {
        return res.status(400).json({ ok: false, error: 'No valid email address found on this account.' });
      }
      const check = await verifyOtpCode(email, code);
      if (!check.ok) return res.status(check.status).json({ ok: false, error: check.error });

      const updated = await sbRest(`users?uid=eq.${encodeURIComponent(authUser.uid)}`, {
        method: 'PATCH',
        prefer: 'return=representation',
        body: { email_verified: true, updated_at: new Date().toISOString() }
      });
      return res.status(200).json({
        ok: true,
        verified: true,
        user: Array.isArray(updated) && updated[0] ? updated[0] : null
      });
    }

    return res.status(400).json({ ok: false, error: 'Invalid OTP action.' });
  } catch (err) {
    if (err && err.status && err.status < 500 && err.message) {
      return res.status(err.status).json({ ok: false, error: err.message });
    }
    console.error('email-otp error:', err?.message || err);
    return res.status(500).json({
      ok: false,
      error: 'Verification service is temporarily unavailable. Please try again.'
    });
  }
}

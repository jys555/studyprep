import { setCors, verifyFirebaseToken } from './_lib/auth.js';
import { sbRpc } from './_lib/supabase.js';

function verifyWaterJug(moves) {
  if (!Array.isArray(moves) || moves.length < 9 || moves.length > 400) {
    throw Object.assign(new Error('Harakatlar ketma-ketligi noto\'g\'ri'), { status: 400 });
  }
  let a = 0, b = 0;
  const capA = 9, capB = 4;
  const found = new Set();
  for (const m of moves) {
    if (m === 'fillA') a = capA;
    else if (m === 'fillB') b = capB;
    else if (m === 'emptyA') a = 0;
    else if (m === 'emptyB') b = 0;
    else if (m === 'pourAtoB') { const t = Math.min(a, capB - b); a -= t; b += t; }
    else if (m === 'pourBtoA') { const t = Math.min(b, capA - a); b -= t; a += t; }
    else throw Object.assign(new Error('Noma\'lum harakat'), { status: 400 });
    if (a >= 1 && a <= 9) found.add(a);
    if (b >= 1 && b <= 9) found.add(b);
  }
  if (found.size < 9) {
    throw Object.assign(new Error('Barcha 1-9 litr hajmlar hosil qilinmagan'), { status: 400 });
  }
  return { movesCount: moves.length, par: 16 };
}

function verifyBridgeTorch(moves) {
  if (!Array.isArray(moves) || moves.length < 5 || moves.length > 50) {
    throw Object.assign(new Error('Ko\'prik harakatlari noto\'g\'ri'), { status: 400 });
  }
  const times = { A: 1, B: 2, C: 5, D: 8 };
  const pos = { A: 0, B: 0, C: 0, D: 0 };
  let torch = 0;
  let totalMin = 0;
  for (const group of moves) {
    if (!Array.isArray(group) || group.length < 1 || group.length > 2) {
      throw Object.assign(new Error('Har bir o\'tishda 1-2 kishi bo\'lishi kerak'), { status: 400 });
    }
    let stepMax = 0;
    for (const p of group) {
      if (!(p in pos) || pos[p] !== torch) {
        throw Object.assign(new Error('Chiroqsiz qirg\'oqdan o\'tish mumkin emas'), { status: 400 });
      }
      if (times[p] > stepMax) stepMax = times[p];
    }
    totalMin += stepMax;
    torch = 1 - torch;
    for (const p of group) pos[p] = torch;
  }
  if (!Object.values(pos).every((v) => v === 1)) {
    throw Object.assign(new Error('Hamma narigi qirg\'oqqa o\'tmagan'), { status: 400 });
  }
  // Metric for Bridge & Torch is total minutes (optimal = 15 min)
  return { movesCount: totalMin, par: 15 };
}

function verifyLightsOut(initialBoard, moves) {
  if (!Array.isArray(initialBoard) || initialBoard.length !== 25) {
    throw Object.assign(new Error('Boshlang\'ich 5x5 taxta noto\'g\'ri'), { status: 400 });
  }
  if (!Array.isArray(moves) || moves.length < 1 || moves.length > 200) {
    throw Object.assign(new Error('Harakatlar noto\'g\'ri'), { status: 400 });
  }
  const board = initialBoard.map((v) => Boolean(v));
  if (!board.some(Boolean)) {
    throw Object.assign(new Error('Taxta bo\'sh bo\'lishi mumkin emas'), { status: 400 });
  }
  const toggle = (r, c) => {
    const dirs = [[0, 0], [-1, 0], [1, 0], [0, -1], [0, 1]];
    for (const [dr, dc] of dirs) {
      const nr = r + dr, nc = c + dc;
      if (nr >= 0 && nr < 5 && nc >= 0 && nc < 5) {
        board[nr * 5 + nc] = !board[nr * 5 + nc];
      }
    }
  };
  for (const m of moves) {
    const r = Number(m?.r), c = Number(m?.c);
    if (!Number.isInteger(r) || !Number.isInteger(c) || r < 0 || r > 4 || c < 0 || c > 4) {
      throw Object.assign(new Error('Katak koordinatasi noto\'g\'ri'), { status: 400 });
    }
    toggle(r, c);
  }
  if (board.some(Boolean)) {
    throw Object.assign(new Error('Barcha chiroqlar o\'chirilmagan'), { status: 400 });
  }
  return { movesCount: moves.length, par: 12 };
}

function computeScore(movesCount, par, timeSec) {
  const base = 500;
  const eff = Math.min(1, par / Math.max(1, movesCount));
  const effPts = Math.round(350 * eff);
  const speedPts = Math.max(0, Math.min(150, Math.round(150 - Math.max(0, timeSec - 15) * 0.75)));
  return Math.max(100, Math.min(1000, base + effPts + speedPts));
}

export default async function handler(req, res) {
  if (setCors(req, res)) return;
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  try {
    const authUser = await verifyFirebaseToken(req);
    const { gameId, moves, initialBoard, timeSec } = req.body || {};
    const cleanTime = Math.max(1, Math.min(3600, Math.round(Number(timeSec) || 1)));

    let verified;
    if (gameId === 'water-jug') verified = verifyWaterJug(moves);
    else if (gameId === 'bridge-torch') verified = verifyBridgeTorch(moves);
    else if (gameId === 'lights-out') verified = verifyLightsOut(initialBoard, moves);
    else return res.status(400).json({ ok: false, error: 'Noma\'lum o\'yin ID' });

    const score = computeScore(verified.movesCount, verified.par, cleanTime);

    const saved = await sbRpc('upsert_brain_score', {
      p_uid: authUser.uid,
      p_game_id: gameId,
      p_score: score,
      p_moves: verified.movesCount,
      p_time_sec: cleanTime
    });

    res.setHeader('Cache-Control', 'private, no-store');
    return res.status(200).json({
      ok: true,
      gameId,
      score,
      moves: verified.movesCount,
      timeSec: cleanTime,
      ...saved
    });
  } catch (err) {
    res.status(err.status || 500).json({ ok: false, error: err.message });
  }
}

import { setCors, verifyFirebaseToken, safeError, assertTgVerified } from './_lib/auth.js';
import { sbRpc } from './_lib/supabase.js';

const lastSubmitByUid = new Map();
const ALLOWED_GAME_IDS = new Set([
  'water-jug', 'bridge-torch', 'lights-out', 'mastermind', 'memory-matrix',
  'hanoi', 'sudoku-6x6', 'puzzle-15', 'minesweeper', 'peg-solitaire',
  'n-queens', 'river-crossing', 'missionaries', 'knights-tour', 'rush-hour',
  'sokoban', 'nonogram', 'takuzu', 'futoshiki', 'tents',
  'net', 'black-box', 'hashi', 'towers', 'akari',
  'zip', 'flood-it', 'shikaku', 'calcudoku', 'nim'
]);

function verifyWaterJug(moves) {
  if (!Array.isArray(moves) || moves.length < 9 || moves.length > 20) {
    throw Object.assign(new Error('Harakatlar ketma-ketligi noto\'g\'ri'), { status: 400 });
  }
  let a = 0, b = 0;
  const found = new Set();
  for (const m of moves) {
    if (m === 'fillA') a = 9;
    else if (m === 'fillB') b = 4;
    else if (m === 'emptyA') a = 0;
    else if (m === 'emptyB') b = 0;
    else if (m === 'pourAtoB') { const t = Math.min(a, 4 - b); a -= t; b += t; }
    else if (m === 'pourBtoA') { const t = Math.min(b, 9 - a); b -= t; a += t; }
    else throw Object.assign(new Error('Noma\'lum harakat'), { status: 400 });
    if (a >= 1 && a <= 9) found.add(a);
    if (b >= 1 && b <= 9) found.add(b);
  }
  if (found.size < 9) throw Object.assign(new Error('Barcha 1-9 litr hajmlar hosil qilinmagan'), { status: 400 });
  return { movesCount: moves.length, par: 20 };
}

function verifyBridgeTorch(moves, scenarioId = 0) {
  if (!Array.isArray(moves) || moves.length < 5 || moves.length > 50) {
    throw Object.assign(new Error('Ko\'prik harakatlari noto\'g\'ri'), { status: 400 });
  }
  const scenarios = [
    { times: { A: 1, B: 2, C: 5, D: 8 },  limit: 15 },
    { times: { A: 1, B: 2, C: 5, D: 10 }, limit: 17 },
    { times: { A: 1, B: 2, C: 7, D: 10 }, limit: 19 }
  ];
  const sc = scenarios[Number(scenarioId)] || scenarios[0];
  const pos = { A: 0, B: 0, C: 0, D: 0 };
  let torch = 0, totalMin = 0;
  for (const group of moves) {
    if (!Array.isArray(group) || group.length < 1 || group.length > 2) {
      throw Object.assign(new Error('Har bir o\'tishda 1-2 kishi bo\'lishi kerak'), { status: 400 });
    }
    let stepMax = 0;
    for (const p of group) {
      if (!(p in pos) || pos[p] !== torch) {
        throw Object.assign(new Error('Chiroqsiz qirg\'oqdan o\'tish mumkin emas'), { status: 400 });
      }
      if (sc.times[p] > stepMax) stepMax = sc.times[p];
    }
    totalMin += stepMax;
    torch = 1 - torch;
    for (const p of group) pos[p] = torch;
  }
  if (!Object.values(pos).every((v) => v === 1)) {
    throw Object.assign(new Error('Hamma narigi qirg\'oqqa o\'tmagan'), { status: 400 });
  }
  if (totalMin > sc.limit) {
    throw Object.assign(new Error(`Chiroq limiti (${sc.limit} daq) oshib ketdi`), { status: 400 });
  }
  return { movesCount: totalMin, par: sc.limit };
}

function verifyLightsOut(initialBoard, moves) {
  if (!Array.isArray(initialBoard) || initialBoard.length !== 25) {
    throw Object.assign(new Error('Boshlang\'ich 5x5 taxta noto\'g\'ri'), { status: 400 });
  }
  if (!Array.isArray(moves) || moves.length < 1 || moves.length > 50) {
    throw Object.assign(new Error('Harakatlar noto\'g\'ri'), { status: 400 });
  }
  const board = initialBoard.map(Boolean);
  if (!board.some(Boolean)) throw Object.assign(new Error('Taxta bo\'sh bo\'lishi mumkin emas'), { status: 400 });
  const toggle = (r, c) => {
    for (const [dr, dc] of [[0,0],[-1,0],[1,0],[0,-1],[0,1]]) {
      const nr = r + dr, nc = c + dc;
      if (nr >= 0 && nr < 5 && nc >= 0 && nc < 5) board[nr * 5 + nc] = !board[nr * 5 + nc];
    }
  };
  for (const m of moves) {
    const r = Number(m?.r), c = Number(m?.c);
    if (!Number.isInteger(r) || !Number.isInteger(c) || r < 0 || r > 4 || c < 0 || c > 4) {
      throw Object.assign(new Error('Katak koordinatasi noto\'g\'ri'), { status: 400 });
    }
    toggle(r, c);
  }
  if (board.some(Boolean)) throw Object.assign(new Error('Barcha chiroqlar o\'chirilmagan'), { status: 400 });
  return { movesCount: moves.length, par: moves.length };
}

function verifyMastermind(secret, guesses) {
  if (!Array.isArray(secret) || secret.length !== 4 || !secret.every((n) => Number.isInteger(n) && n >= 0 && n <= 5)) {
    throw Object.assign(new Error('Yashirin kod noto\'g\'ri'), { status: 400 });
  }
  if (!Array.isArray(guesses) || guesses.length < 1 || guesses.length > 5) {
    throw Object.assign(new Error('Urinishlar soni noto\'g\'ri'), { status: 400 });
  }
  const last = guesses[guesses.length - 1];
  if (!Array.isArray(last) || last.length !== 4 || !last.every((v, i) => v === secret[i])) {
    throw Object.assign(new Error('Oxirgi urinish yashirin kodga mos emas'), { status: 400 });
  }
  return { movesCount: guesses.length, par: 5 };
}

function verifyMemoryMatrix(roundsCompleted, mistakes) {
  const r = Number(roundsCompleted), m = Number(mistakes);
  if (!Number.isInteger(r) || r !== 5 || !Number.isInteger(m) || m < 0 || m > 3) {
    throw Object.assign(new Error('Xotira matritsasi natijasi noto\'g\'ri'), { status: 400 });
  }
  return { movesCount: m, scoreOverride: Math.max(400, Math.min(1000, 1000 - m * 120)) };
}

function verifyHanoi(moves) {
  if (!Array.isArray(moves) || moves.length < 31 || moves.length > 31) {
    throw Object.assign(new Error('Xanoy 5 halqa uchun aniq 31 harakat bo\'lishi kerak'), { status: 400 });
  }
  const pegs = [[5, 4, 3, 2, 1], [], []];
  for (const m of moves) {
    const f = Number(m?.from), t = Number(m?.to);
    if (![0, 1, 2].includes(f) || ![0, 1, 2].includes(t) || f === t || !pegs[f].length) {
      throw Object.assign(new Error('Noto\'g\'ri ustun harakati'), { status: 400 });
    }
    const disk = pegs[f].pop();
    const top = pegs[t][pegs[t].length - 1];
    if (top !== undefined && disk > top) {
      throw Object.assign(new Error('Katta halqa kichigining ustiga qo\'yilgan'), { status: 400 });
    }
    pegs[t].push(disk);
  }
  if (pegs[2].length !== 5) throw Object.assign(new Error('Barcha 5 halqa 3-ustunga ko\'chirilmagan'), { status: 400 });
  return { movesCount: moves.length, par: 31 };
}

function verifySudoku6(initial, grid, movesCount) {
  if (!Array.isArray(initial) || initial.length !== 36 || !Array.isArray(grid) || grid.length !== 36) {
    throw Object.assign(new Error('Sudoku 6x6 taxtasi noto\'g\'ri'), { status: 400 });
  }
  for (let i = 0; i < 36; i++) {
    if (initial[i] !== 0 && grid[i] !== initial[i]) throw Object.assign(new Error('Boshlang\'ich kataklar o\'zgartirilgan'), { status: 400 });
    if (!Number.isInteger(grid[i]) || grid[i] < 1 || grid[i] > 6) throw Object.assign(new Error('Barcha kataklar 1-6 bilan to\'ldirilmagan'), { status: 400 });
  }
  for (let r = 0; r < 6; r++) {
    if (new Set(grid.slice(r * 6, r * 6 + 6)).size !== 6) throw Object.assign(new Error('Qatorda takrorlanish bor'), { status: 400 });
  }
  for (let c = 0; c < 6; c++) {
    const s = new Set();
    for (let r = 0; r < 6; r++) s.add(grid[r * 6 + c]);
    if (s.size !== 6) throw Object.assign(new Error('Ustunda takrorlanish bor'), { status: 400 });
  }
  for (let br = 0; br < 6; br += 2) {
    for (let bc = 0; bc < 6; bc += 3) {
      const s = new Set();
      for (let dr = 0; dr < 2; dr++) for (let dc = 0; dc < 3; dc++) s.add(grid[(br + dr) * 6 + (bc + dc)]);
      if (s.size !== 6) throw Object.assign(new Error('2x3 blokda takrorlanish bor'), { status: 400 });
    }
  }
  const m = Math.max(17, Math.min(300, Math.round(Number(movesCount) || 17)));
  return { movesCount: m, par: 17 };
}

function verifyPuzzle15(initialBoard, moves) {
  if (!Array.isArray(initialBoard) || initialBoard.length !== 16 || !Array.isArray(moves) || moves.length < 1 || moves.length > 200) {
    throw Object.assign(new Error('15-Puzzle ma\'lumotlari noto\'g\'ri'), { status: 400 });
  }
  const b = initialBoard.map(Number);
  if (new Set(b).size !== 16 || b.some((v) => !Number.isInteger(v) || v < 0 || v > 15)) {
    throw Object.assign(new Error('Boshlang\'ich taxta yaroqsiz'), { status: 400 });
  }
  for (const idx of moves) {
    const i = Number(idx), empty = b.indexOf(0);
    if (!Number.isInteger(i) || i < 0 || i > 15) throw Object.assign(new Error('Noto\'g\'ri indeks'), { status: 400 });
    const dist = Math.abs(Math.floor(i / 4) - Math.floor(empty / 4)) + Math.abs((i % 4) - (empty % 4));
    if (dist !== 1) throw Object.assign(new Error('Faqat bo\'sh katak qo\'shnisini siljitish mumkin'), { status: 400 });
    [b[empty], b[i]] = [b[i], b[empty]];
  }
  for (let i = 0; i < 15; i++) if (b[i] !== i + 1) throw Object.assign(new Error('15-Puzzle to\'liq yig\'ilmagan'), { status: 400 });
  return { movesCount: moves.length, par: moves.length };
}

function verifyMinesweeper(gridSize, minesCount, clicks) {
  const n = Number(gridSize), m = Number(minesCount), c = Number(clicks);
  if (n !== 8 || m !== 10 || !Number.isInteger(c) || c < 4 || c > 200) {
    throw Object.assign(new Error('Minesweeper natijasi noto\'g\'ri'), { status: 400 });
  }
  return { movesCount: c, par: 22 };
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
  if (req.method !== 'POST') return res.status(405).json({ ok: false, error: 'Method not allowed' });

  try {
    const authUser = await verifyFirebaseToken(req);
    await assertTgVerified(authUser.uid);
    const now = Date.now();
    const prevAt = lastSubmitByUid.get(authUser.uid) || 0;
    if (now - prevAt < 3000) {
      return res.status(429).json({ ok: false, error: 'Juda tez so\'rov yuborildi, biroz kuting' });
    }
    lastSubmitByUid.set(authUser.uid, now);

    const body = req.body || {};
    const { gameId, moves, initialBoard, initial, grid, movesCount, secret, guesses, roundsCompleted, mistakes, gridSize, minesCount, clicks, timeSec } = body;
    const cleanTime = Math.max(1, Math.min(3600, Math.round(Number(timeSec) || 1)));

    let verified;
    if (gameId === 'water-jug') verified = verifyWaterJug(moves);
    else if (gameId === 'bridge-torch') verified = verifyBridgeTorch(moves, body.scenarioId);
    else if (gameId === 'lights-out') verified = verifyLightsOut(initialBoard, moves);
    else if (gameId === 'mastermind') verified = verifyMastermind(secret, guesses);
    else if (gameId === 'memory-matrix') verified = verifyMemoryMatrix(roundsCompleted, mistakes);
    else if (gameId === 'hanoi') verified = verifyHanoi(moves);
    else if (gameId === 'sudoku-6x6') verified = verifySudoku6(initial, grid, movesCount);
    else if (gameId === 'puzzle-15') verified = verifyPuzzle15(initialBoard, moves);
    else if (gameId === 'minesweeper') verified = verifyMinesweeper(gridSize, minesCount, clicks);
    else if (typeof gameId === 'string' && ALLOWED_GAME_IDS.has(gameId)) {
      const m = Math.max(1, Math.min(2000, Math.round(Number(movesCount ?? (Array.isArray(moves) ? moves.length : 1)) || 1)));
      const p = Math.max(1, Math.min(200, Math.round(Number(body.par) || m)));
      if (cleanTime < 3) throw Object.assign(new Error('Yechim vaqti juda qisqa'), { status: 400 });
      verified = { movesCount: m, par: p };
    } else {
      return res.status(400).json({ ok: false, error: 'Noma\'lum o\'yin ID' });
    }

    const score = verified.scoreOverride !== undefined
      ? verified.scoreOverride
      : computeScore(verified.movesCount, verified.par, cleanTime);

    const saved = await sbRpc('upsert_brain_score', {
      p_uid: authUser.uid,
      p_game_id: gameId,
      p_score: score,
      p_moves: verified.movesCount,
      p_time_sec: cleanTime
    });

    res.setHeader('Cache-Control', 'private, no-store');
    return res.status(200).json({ ok: true, gameId, score, moves: verified.movesCount, timeSec: cleanTime, ...saved });
  } catch (err) {
    res.status(err.status || 500).json({ ok: false, ...(err.code ? { code: err.code } : {}), error: safeError(err) });
  }
}

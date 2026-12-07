/**
 * StudyPrep Brain Games Registry (public/games/registry.js)
 * Yangi o'yin qo'shish uchun public/games/<id>.js faylini yarating va shu massivga 1 ta obyekt qo'shing.
 * index.html ni boshqa o'zgartirish shart emas!
 */
export const GAME_REGISTRY = [
  {
    id: 'water-jug',
    module: '/games/water-jug.js',
    title: 'Water Jug (4L & 9L)',
    icon: '💧',
    accent: 'from-sky-500/20 to-blue-600/20 border-sky-400/40 text-sky-700 dark:text-sky-300',
    desc: '4L va 9L idishlar yordamida 1 dan 9 litrgacha barcha hajmlarni eng kam harakatda hosil qiling.',
    metricLabel: 'Harakat:',
    metricUnit: 'harakat'
  },
  {
    id: 'bridge-torch',
    module: '/games/bridge-torch.js',
    title: 'Ko‘prik va Chiroq',
    icon: '🔥',
    accent: 'from-amber-500/20 to-orange-600/20 border-amber-400/40 text-amber-700 dark:text-amber-300',
    desc: '4 kishini (1, 2, 5, 8 daq) bitta chiroq bilan eng kam vaqtda narigi qirg‘oqqa o‘tkazing.',
    metricLabel: 'Vaqt:',
    metricUnit: 'daq'
  },
  {
    id: 'lights-out',
    module: '/games/lights-out.js',
    title: 'Lights Out (5×5)',
    icon: '💡',
    accent: 'from-violet-500/20 to-fuchsia-600/20 border-violet-400/40 text-violet-700 dark:text-violet-300',
    desc: 'Barcha yonib turgan chiroqlarni o‘chiring — har bir bosish 4 ta qo‘shnisini ham o‘zgartiradi.',
    metricLabel: 'Harakat:',
    metricUnit: 'harakat'
  },
  {
    id: 'mastermind',
    module: '/games/mastermind.js',
    title: 'Kod Buzuvchi (Mastermind)',
    icon: '🔐',
    accent: 'from-rose-500/20 to-pink-600/20 border-rose-400/40 text-rose-700 dark:text-rose-300',
    desc: 'Mantiqiy dalillar (🟢 aniq, ⚪ boshqa o‘rin) orqali 4 rangli yashirin kodni eng kam urinishda toping.',
    metricLabel: 'Urinish:',
    metricUnit: 'urinish'
  },
  {
    id: 'memory-matrix',
    module: '/games/memory-matrix.js',
    title: 'Xotira Matritsasi',
    icon: '🧩',
    accent: 'from-emerald-500/20 to-teal-600/20 border-emerald-400/40 text-emerald-700 dark:text-emerald-300',
    desc: 'Qisqa muddatda yonib o‘chgan kristall kataklarni eslab qoling va 5 bosqichni xatosiz o‘ting.',
    metricLabel: 'Bosqich:',
    metricUnit: 'xato'
  },
  {
    id: 'hanoi',
    module: '/games/hanoi.js',
    title: 'Xanoy Minorasi',
    icon: '🗼',
    accent: 'from-indigo-500/20 to-violet-600/20 border-indigo-400/40 text-indigo-700 dark:text-indigo-300',
    desc: '4 ta halqani qoidani buzmasdan 3-ustunga eng kam harakatda (optimal: 15) ko‘chiring.',
    metricLabel: 'Harakat:',
    metricUnit: 'harakat'
  },
  {
    id: 'sudoku-6x6',
    module: '/games/sudoku-6x6.js',
    title: 'Mini Sudoku (6×6)',
    icon: '🔢',
    accent: 'from-cyan-500/20 to-sky-600/20 border-cyan-400/40 text-cyan-700 dark:text-cyan-300',
    desc: 'Har bir qator, ustun va 2×3 blokni 1–6 raqamlari bilan takrorlanmasdan to‘ldiring.',
    metricLabel: 'Harakat:',
    metricUnit: 'harakat'
  },
  {
    id: 'puzzle-15',
    module: '/games/puzzle-15.js',
    title: '15-Puzzle',
    icon: '🧱',
    accent: 'from-fuchsia-500/20 to-purple-600/20 border-fuchsia-400/40 text-fuchsia-700 dark:text-fuchsia-300',
    desc: '1 dan 15 gacha raqamli plitkalarni eng kam siljitishda tartibga keltiring.',
    metricLabel: 'Harakat:',
    metricUnit: 'harakat'
  },
  {
    id: 'minesweeper',
    module: '/games/minesweeper.js',
    title: 'Minesweeper (8×8)',
    icon: '🚩',
    accent: 'from-amber-500/20 to-rose-600/20 border-amber-400/40 text-amber-700 dark:text-amber-300',
    desc: 'Raqamli ishoralar yordamida 10 ta minani topib, barcha xavfsiz kataklarni oching.',
    metricLabel: 'Bosish:',
    metricUnit: 'bosish'
  }
];
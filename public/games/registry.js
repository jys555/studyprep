/**
 * StudyPrep Brain Games Registry (public/games/registry.js)
 * Minimalistic, aniq va lo'nda qoidalar — faqat «❓ Qoida» kartochkasida ko'rinadi.
 */
export const GAME_REGISTRY = [
  {
    id: 'water-jug',
    module: '/games/water-jug.js',
    title: 'Water Jug (4L & 9L)',
    icon: '💧',
    accent: 'from-sky-500/20 to-blue-600/20 border-sky-400/40 text-sky-700 dark:text-sky-300',
    desc: '1–9L hajmlarni aniq 20 harakatda hosil qiling.',
    metricLabel: 'Harakat:',
    metricUnit: 'harakat',
    rules: [
      'Maqsad: 9L va 4L idishlarda 1L dan 9L gacha barcha 9 ta hajmni hosil qilish.',
      'Cheklov: aniq BFS optimal 20 harakat. Oshib ketsa — Game Over.'
    ]
  },
  {
    id: 'bridge-torch',
    module: '/games/bridge-torch.js',
    title: 'Ko‘prik va Chiroq',
    icon: '🔥',
    accent: 'from-amber-500/20 to-orange-600/20 border-amber-400/40 text-amber-700 dark:text-amber-300',
    desc: 'Hammani chiroq o‘chishidan oldin o‘tkazing.',
    metricLabel: 'Vaqt:',
    metricUnit: 'daq',
    rules: [
      'Bir vaqtda 1–2 kishi chiroq (🔥) bilan o‘tadi; sekinroq odamning vaqti hisoblanadi.',
      'Cheklov: chiroq faqat aniq optimal vaqt (15 / 17 / 19 daq) yonadi. Oshib ketsa — Game Over.'
    ]
  },
  {
    id: 'lights-out',
    module: '/games/lights-out.js',
    title: 'Lights Out (5×5)',
    icon: '💡',
    accent: 'from-violet-500/20 to-fuchsia-600/20 border-violet-400/40 text-violet-700 dark:text-violet-300',
    desc: 'Chiroqlarni aniq optimal bosishda o‘chiring.',
    metricLabel: 'Harakat:',
    metricUnit: 'harakat',
    rules: [
      'Har bir bosish o‘sha katak va 4 ta qo‘shnisini teskari holatga o‘tkazadi.',
      'Cheklov: har bir taxtaning aniq GF(2) optimal bosish soni. Oshsa — Game Over.'
    ]
  },
  {
    id: 'mastermind',
    module: '/games/mastermind.js',
    title: 'Kod Buzuvchi',
    icon: '🔐',
    accent: 'from-rose-500/20 to-pink-600/20 border-rose-400/40 text-rose-700 dark:text-rose-300',
    desc: '4 rangli yashirin kodni 5 urinishda toping.',
    metricLabel: 'Urinish:',
    metricUnit: 'urinish',
    rules: [
      '🟢 — rang ham, o‘rni ham aniq; ⚪ — rang bor, o‘rni boshqa; kulrang — yo‘q.',
      'Cheklov: Knuth optimal 5 ta urinish. Topilmasa — Game Over.'
    ]
  },
  {
    id: 'memory-matrix',
    module: '/games/memory-matrix.js',
    title: 'Xotira Matritsasi',
    icon: '🧩',
    accent: 'from-emerald-500/20 to-teal-600/20 border-emerald-400/40 text-emerald-700 dark:text-emerald-300',
    desc: '5 bosqichni 3 ta jon bilan eslab qoling.',
    metricLabel: 'Bosqich:',
    metricUnit: 'xato',
    rules: [
      'Yonib o‘chgan binafsha kataklarni xotiradan bosing (5 bosqich: 3×3 → 5×5).',
      'Cheklov: ❤️ 3 ta jon. 3-xatoda — Game Over.'
    ]
  },
  {
    id: 'hanoi',
    module: '/games/hanoi.js',
    title: 'Xanoy Minorasi',
    icon: '🗼',
    accent: 'from-indigo-500/20 to-violet-600/20 border-indigo-400/40 text-indigo-700 dark:text-indigo-300',
    desc: '4 halqani aniq 15 harakatda 3-ustunga o‘tkazing.',
    metricLabel: 'Harakat:',
    metricUnit: 'harakat',
    rules: [
      'Katta halqani kichigining ustiga qo‘yish mumkin emas; maqsad — barchasini 3-ustunga yig‘ish.',
      'Cheklov: qat’iy optimal 15 harakat (2⁴−1). Oshib ketsa — Game Over.'
    ]
  },
  {
    id: 'sudoku-6x6',
    module: '/games/sudoku-6x6.js',
    title: 'Mini Sudoku (6×6)',
    icon: '🔢',
    accent: 'from-cyan-500/20 to-sky-600/20 border-cyan-400/40 text-cyan-700 dark:text-cyan-300',
    desc: '6×6 taxtani 3 ta jon bilan to‘ldiring.',
    metricLabel: 'Jon:',
    metricUnit: 'harakat',
    rules: [
      'Har bir qator, ustun va 2×3 blokda 1–6 raqamlari takrorlanmasligi shart.',
      'Cheklov: ❤️ 3 ta jon. Har bir noto‘g‘ri raqam −1 jon; 3-xatoda — Game Over.'
    ]
  },
  {
    id: 'puzzle-15',
    module: '/games/puzzle-15.js',
    title: '15-Puzzle',
    icon: '🧱',
    accent: 'from-fuchsia-500/20 to-purple-600/20 border-fuchsia-400/40 text-fuchsia-700 dark:text-fuchsia-300',
    desc: '1–15 plitkalarni aniq optimal harakatda tering.',
    metricLabel: 'Harakat:',
    metricUnit: 'harakat',
    rules: [
      'Bo‘sh katak yonidagi raqamni bosib 1–15 tartibini hosil qiling (yashil = to‘g‘ri joy).',
      'Cheklov: har taxtaning aniq IDA* eng qisqa yo‘li. Limit tugasa — Game Over.'
    ]
  },
  {
    id: 'minesweeper',
    module: '/games/minesweeper.js',
    title: 'Minesweeper (8×8)',
    icon: '🚩',
    accent: 'from-amber-500/20 to-rose-600/20 border-amber-400/40 text-amber-700 dark:text-amber-300',
    desc: '10 minani aylanib, 54 katakni oching.',
    metricLabel: 'Bosish:',
    metricUnit: 'bosish',
    rules: [
      'Raqam atrofidagi 8 katakdagi minalar sonini bildiradi; «🚩 Bayroq» bilan minani belgilang.',
      'Cheklov: 1-bosish xavfsiz; minaga bosilsa — darhol Game Over.'
    ]
  },
  {
    id: 'peg-solitaire',
    module: '/games/peg-solitaire.js',
    title: 'Peg Solitaire (15)',
    icon: '🔺',
    accent: 'from-blue-500/20 to-indigo-600/20 border-blue-400/40 text-blue-700 dark:text-blue-300',
    desc: 'Toshlarni sakratib atigi 1 ta tosh qoldiring.',
    metricLabel: 'Tosh:',
    metricUnit: 'harakat',
    rules: [
      'Toshni qo‘shni tosh ustidan yashil bo‘sh teshikka sakrating — o‘rtadagi tosh o‘chadi.',
      'Cheklov: yurish qolmay 2+ tosh qolib ketsa — Game Over (faqat 1 tosh = G‘alaba).'
    ]
  },
  {
    id: 'n-queens',
    module: '/games/n-queens.js',
    title: '6-Malika (N-Queens)',
    icon: '👑',
    accent: 'from-violet-500/20 to-purple-600/20 border-violet-400/40 text-violet-700 dark:text-violet-300',
    desc: '6 malikani aniq 6 qo‘yishda joylashtiring.',
    metricLabel: 'Urinish:',
    metricUnit: 'harakat',
    rules: [
      '6×6 taxtaga bir-birini (qator, ustun, diagonal) urmaydigan 6 ta malika (👑) qo‘ying.',
      'Cheklov: aniq 6 ta qo‘yish (xatosiz). Limit tugasa — Game Over.'
    ]
  },
  {
    id: 'river-crossing',
    module: '/games/river-crossing.js',
    title: 'Bo‘ri, Echki va Karam',
    icon: '🛶',
    accent: 'from-emerald-500/20 to-cyan-600/20 border-emerald-400/40 text-emerald-700 dark:text-emerald-300',
    desc: 'Barchasini aniq 7 yurishda xavfsiz o‘tkazing.',
    metricLabel: 'Yurish:',
    metricUnit: 'yurish',
    rules: [
      'Qayiqda dehqon + ko‘pi bilan 1 yuk; dehqonsiz Bo‘ri+Echki yoki Echki+Karam qolsa yeyiladi.',
      'Cheklov: qat’iy optimal 7 yurish. Xavfli holat yoki 7 yurish oshsa — Game Over.'
    ]
  },
  {
    id: 'missionaries',
    module: '/games/missionaries.js',
    title: '3 Olim va 3 Qaroqchi',
    icon: '⛵',
    accent: 'from-sky-500/20 to-indigo-600/20 border-sky-400/40 text-sky-700 dark:text-sky-300',
    desc: '6 kishini aniq 11 yurishda xavfsiz o‘tkazing.',
    metricLabel: 'Yurish:',
    metricUnit: 'yurish',
    rules: [
      'Qayiqda 1–2 kishi suzadi; qaysi qirg‘oqda qaroqchilar olimlardan ko‘p bo‘lsa (olim ≥ 1) — mag‘lubiyat.',
      'Cheklov: aniq BFS optimal 11 yurish. Xavfli holat yoki 11 yurish oshsa — Game Over.'
    ]
  },
  {
    id: 'knights-tour',
    module: '/games/knights-tour.js',
    title: 'Ot Yurishi (5×5)',
    icon: '♞',
    accent: 'from-violet-500/20 to-emerald-600/20 border-violet-400/40 text-violet-700 dark:text-violet-300',
    desc: 'Shaxmat oti bilan 25 katakni 1 martadan bosing.',
    metricLabel: 'Katak:',
    metricUnit: 'yurish',
    rules: [
      'Ot faqat «L» shaklida yashil bo‘sh kataklarga sakraydi; har bir katak faqat 1 marta bosiladi.',
      'Cheklov: aniq 24 sakrash (25/25). Bo‘sh yurish qolmasa — Game Over.'
    ]
  },
  {
    id: 'rush-hour',
    module: '/games/rush-hour.js',
    title: 'Tirbandlik (6×6)',
    icon: '🚗',
    accent: 'from-rose-500/20 to-amber-600/20 border-rose-400/40 text-rose-700 dark:text-rose-300',
    desc: 'Qizil mashinani aniq BFS harakatda chiqaring.',
    metricLabel: 'Harakat:',
    metricUnit: 'harakat',
    rules: [
      'Mashinani tanlab o‘z yo‘nalishi bo‘ylab siljiting; maqsad — qizil mashinani o‘ng chiqishga olib borish.',
      'Cheklov: har bosqichning aniq BFS optimal harakati (8 / 12). Limit tugasa — Game Over.'
    ]
  },
  {
    id: 'sokoban',
    module: '/games/sokoban.js',
    title: 'Omborchi (Sokoban)',
    icon: '📦',
    accent: 'from-amber-500/20 to-yellow-600/20 border-amber-400/40 text-amber-700 dark:text-amber-300',
    desc: 'Qutilarni aniq BFS qadamda nishonlarga itaring.',
    metricLabel: 'Qadam:',
    metricUnit: 'qadam',
    rules: [
      'Qutilarni faqat oldinga itarish mumkin (tortib bo‘lmaydi); barcha qutilarni 🎯 nishonga joylang.',
      'Cheklov: har bosqichning aniq BFS minimal qadami (11 / 10 / 19). Limit tugasa — Game Over.'
    ]
  },
  {
    id: 'nonogram',
    module: '/games/nonogram.js',
    title: 'Nonogram (5×5)',
    icon: '🖼️',
    accent: 'from-fuchsia-500/20 to-violet-600/20 border-fuchsia-400/40 text-fuchsia-700 dark:text-fuchsia-300',
    desc: 'Raqamlar bo‘yicha yashirin 5×5 rasmni oching.',
    metricLabel: 'Jon:',
    metricUnit: 'xato',
    rules: [
      'Qator va ustun raqamlari ketma-ket bo‘yalgan kataklar uzunligini bildiradi (yagona yechimli).',
      'Cheklov: ❤️ 3 ta jon. Bo‘sh katakni bo‘yash −1 jon; 3-xatoda — Game Over.'
    ]
  },
  {
    id: 'takuzu',
    module: '/games/takuzu.js',
    title: 'Binarnik (6×6)',
    icon: '0️⃣',
    accent: 'from-cyan-500/20 to-blue-600/20 border-cyan-400/40 text-cyan-700 dark:text-cyan-300',
    desc: '0 va 1 larni mantiqiy qoidada joylashtiring.',
    metricLabel: 'Jon:',
    metricUnit: 'xato',
    rules: [
      'Har qator/ustunda aniq 3 ta «0» va 3 ta «1»; yonma-yon 3 ta bir xil raqam va bir xil qator/ustun taqiqlanadi.',
      'Cheklov: ❤️ 3 ta jon. Noto‘g‘ri raqam −1 jon; 3-xatoda — Game Over.'
    ]
  },
  {
    id: 'futoshiki',
    module: '/games/futoshiki.js',
    title: 'Tengsizlik (4×4)',
    icon: '⚖️',
    accent: 'from-indigo-500/20 to-sky-600/20 border-indigo-400/40 text-indigo-700 dark:text-indigo-300',
    desc: '1–4 raqamlarini ‹ va › shartlari bilan tering.',
    metricLabel: 'Jon:',
    metricUnit: 'xato',
    rules: [
      'Har qator va ustunda 1–4 takrorlanmasin hamda kataklar orasidagi ‹, ›, ∧, ∨ tengsizliklar bajarilsin.',
      'Cheklov: ❤️ 3 ta jon. Noto‘g‘ri raqam −1 jon; 3-xatoda — Game Over.'
    ]
  },
  {
    id: 'tents',
    module: '/games/tents.js',
    title: 'Chodirlar va Daraxtlar',
    icon: '⛺',
    accent: 'from-emerald-500/20 to-lime-600/20 border-emerald-400/40 text-emerald-700 dark:text-emerald-300',
    desc: 'Har daraxt yoniga 1 tadan chodir joylashtiring.',
    metricLabel: 'Jon:',
    metricUnit: 'xato',
    rules: [
      'Har 🌲 daraxtga yonma-yon (gorizontal/vertikal) 1 ta ⛺ chodir mos keladi; chodirlar diagonal ham tegmaydi.',
      'Cheklov: qator/ustun soniga mos yagona yechim · ❤️ 3 ta jon. 3-xatoda — Game Over.'
    ]
  },
  {
    id: 'net',
    module: '/games/net.js',
    title: 'Tarmoqni Ula (Net)',
    icon: '🌐',
    accent: 'from-sky-500/20 to-cyan-600/20 border-sky-400/40 text-sky-700 dark:text-sky-300',
    desc: 'Kabellarni aniq minimal burishda tarmoqqa ulang.',
    metricLabel: 'Burish:',
    metricUnit: 'burish',
    rules: [
      'Katakni bosib kabelni 90° soat yo‘nalishida buring; markaziy serverdan barcha 25 tugun ulanishi shart.',
      'Cheklov: har taxtaning aniq minimal burishlar soni (zaxirasiz). Oshib ketsa — Game Over.'
    ]
  },
  {
    id: 'black-box',
    module: '/games/black-box.js',
    title: 'Qora Quti (Black Box)',
    icon: '🔬',
    accent: 'from-slate-500/20 to-violet-600/20 border-violet-400/40 text-violet-700 dark:text-violet-300',
    desc: 'Lazer nurlari orqali 4 ta yashirin atomni toping.',
    metricLabel: 'Lazer:',
    metricUnit: 'lazer',
    rules: [
      'Chetdagi nuqtadan lazer oting: H = atomga urildi, R = qaytdi, raqamlar = kirish/chiqish juftligi.',
      'Cheklov: maksimal 12 lazer. 4 atomni belgilab «Tekshirish» bosing; xato bo‘lsa — Game Over.'
    ]
  },
  {
    id: 'hashi',
    module: '/games/hashi.js',
    title: 'Orollar va Ko‘priklar',
    icon: '🌉',
    accent: 'from-blue-500/20 to-sky-600/20 border-sky-400/40 text-sky-700 dark:text-sky-300',
    desc: 'Orollarni raqamiga mos ko‘priklar bilan bog‘lang.',
    metricLabel: 'Jon:',
    metricUnit: 'xato',
    rules: [
      '2 ta orolni ketma-ket bosib 1–2 ta ko‘prik torting; barcha orollar yagona tarmoqda bog‘lanishi shart.',
      'Cheklov: yagona yechimli taxta · ❤️ 3 ta jon. Noto‘g‘ri ko‘prik −1 jon; 3-xatoda — Game Over.'
    ]
  },
  {
    id: 'towers',
    module: '/games/towers.js',
    title: 'Osmono‘parlar (4×4)',
    icon: '🏙️',
    accent: 'from-amber-500/20 to-orange-600/20 border-amber-400/40 text-amber-700 dark:text-amber-300',
    desc: 'Chetdagi ko‘rinish soniga mos 1–4 binolarni tering.',
    metricLabel: 'Jon:',
    metricUnit: 'xato',
    rules: [
      'Qator/ustunda 1–4 takrorlanmasin; chetdagi raqam shu tomondan nechta bino ko‘rinishini bildiradi.',
      'Cheklov: yagona yechimli taxta · ❤️ 3 ta jon. 3-xatoda — Game Over.'
    ]
  },
  {
    id: 'akari',
    module: '/games/akari.js',
    title: 'Chiroqlar (Akari 5×5)',
    icon: '🔦',
    accent: 'from-yellow-500/20 to-amber-600/20 border-amber-400/40 text-amber-700 dark:text-amber-300',
    desc: 'Barcha kataklarni to‘qnashuvsiz lampalar bilan yoriting.',
    metricLabel: 'Jon:',
    metricUnit: 'xato',
    rules: [
      'Qora devordagi raqam qo‘shni lampalar sonini bildiradi; lampalar bir-birini yoritmasligi shart.',
      'Cheklov: yagona yechimli taxta · ❤️ 3 ta jon. 3-xatoda — Game Over.'
    ]
  },
  {
    id: 'zip',
    module: '/games/zip.js',
    title: 'Ketma-ket Zanjir (Zip)',
    icon: '🔗',
    accent: 'from-violet-500/20 to-indigo-600/20 border-violet-400/40 text-violet-700 dark:text-violet-300',
    desc: 'Raqamlarni bog‘lab barcha 25 katakdan 1 marta o‘ting.',
    metricLabel: 'Katak:',
    metricUnit: 'qadam',
    rules: [
      '1 dan boshlab qo‘shni kataklar orqali barcha raqamlarni tartib bilan ulang va 25/25 katakni to‘ldiring.',
      'Cheklov: aniq 24 qadam. Tartib buzilsa yoki yo‘l berkilsa — darhol Game Over.'
    ]
  },
  {
    id: 'flood-it',
    module: '/games/flood-it.js',
    title: 'Rang To‘lqini (6×6)',
    icon: '🎨',
    accent: 'from-pink-500/20 to-rose-600/20 border-pink-400/40 text-pink-700 dark:text-pink-300',
    desc: '6×6 maydonni aniq BFS harakatda bir rangga keltiring.',
    metricLabel: 'Harakat:',
    metricUnit: 'harakat',
    rules: [
      'Pastdan rang tanlab yuqori-chap burchakdagi hududni kengaytiring va butun taxtani birlashtiring.',
      'Cheklov: har bosqichning aniq BFS optimal harakati (7 / 8 / 9). Limit tugasa — Game Over.'
    ]
  },
  {
    id: 'shikaku',
    module: '/games/shikaku.js',
    title: 'To‘rtburchaklar (5×5)',
    icon: '📐',
    accent: 'from-emerald-500/20 to-teal-600/20 border-emerald-400/40 text-emerald-700 dark:text-emerald-300',
    desc: 'Taxtani raqamiga teng yuzali to‘rtburchaklarga bo‘ling.',
    metricLabel: 'Jon:',
    metricUnit: 'xato',
    rules: [
      'To‘rtburchakning 2 qarama-qarshi burchagini bosing; har blokda 1 raqam va yuzasi shu raqamga teng bo‘lsin.',
      'Cheklov: yagona yechimli taxta · ❤️ 3 ta jon. 3-xatoda — Game Over.'
    ]
  },
  {
    id: 'calcudoku',
    module: '/games/calcudoku.js',
    title: 'Arifmetik (Calcudoku)',
    icon: '🧮',
    accent: 'from-indigo-500/20 to-purple-600/20 border-indigo-400/40 text-indigo-700 dark:text-indigo-300',
    desc: '1–4 raqamlarini +, −, ×, ÷ shartlari bilan tering.',
    metricLabel: 'Jon:',
    metricUnit: 'xato',
    rules: [
      'Qator va ustunda 1–4 takrorlanmasin; har rangli blokdagi sonlar burchakdagi amal natijasini bersin.',
      'Cheklov: yagona yechimli taxta · ❤️ 3 ta jon. 3-xatoda — Game Over.'
    ]
  },
  {
    id: 'nim',
    module: '/games/nim.js',
    title: 'Nim (XOR Strategiya)',
    icon: '🔥',
    accent: 'from-orange-500/20 to-rose-600/20 border-orange-400/40 text-orange-700 dark:text-orange-300',
    desc: 'Optimal XOR AI ga qarshi oxirgi cho‘pni oling.',
    metricLabel: 'Holat:',
    metricUnit: 'yurish',
    rules: [
      'Istalgan bitta qatordan cho‘p bosib (o‘ngdagi barchasi olinadi) navbat bilan oling; oxirgi cho‘pni olgan yutadi.',
      'Cheklov: AI optimal Sprague–Grundy (XOR = 0) algoritmida o‘ynaydi. AI oxirgi cho‘pni olsa — Game Over.'
    ]
  }
];

/**
 * StudyPrep Brain Games Registry (public/games/registry.js)
 * Har bir o'yin uchun aniq qoidalar (rules) va maslahat (tip) — «❓ Qoida» oynasida ko'rinadi.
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
    metricUnit: 'harakat',
    rules: [
      'Sizda belgisiz 9 litrlik va 4 litrlik ikkita idish bor.',
      'Idishni to‘liq to‘ldirish, bo‘shatish yoki biridan ikkinchisiga quyish mumkin.',
      'Maqsad: pastdagi 1L dan 9L gacha bo‘lgan barcha 9 ta hajmni kamida bir marta idishda hosil qilish (avtomatik yashil yonadi).',
      'Qancha kam harakatda barcha 9 hajmni topsangiz, ball shuncha yuqori bo‘ladi.'
    ]
  },
  {
    id: 'bridge-torch',
    module: '/games/bridge-torch.js',
    title: 'Ko‘prik va Chiroq',
    icon: '🔥',
    accent: 'from-amber-500/20 to-orange-600/20 border-amber-400/40 text-amber-700 dark:text-amber-300',
    desc: 'Chiroq o‘chishidan oldin barcha 4 kishini narigi qirg‘oqqa o‘tkazing (optimal algoritm talab qilinadi).',
    metricLabel: 'Vaqt:',
    metricUnit: 'daq',
    rules: [
      'Qorong‘i ko‘prikdan bir vaqtda ko‘pi bilan 2 kishi va albatta chiroq (🔥) bilan o‘ta oladi.',
      'Ikki kishi birga o‘tganda ularning SEKINROQ yuradiganining vaqti hisoblanadi (masalan, 1 daq va 8 daq birga o‘tsa → 8 daq).',
      'Chiroq narigi qirg‘oqda qolsa, uni qaytarib olib kelish uchun kimdir qaytishi shart.',
      'Chiroq faqat aniq optimal vaqt (masalan, 15 daqiqa) yonadi — oddiy "eng tezkorni qayta-qayta yuborish" usuli bilan vaqt yetmaydi! Eng sekin ikki kishini (C va D) birga o‘tkazish yo‘lini toping.'
    ]
  },
  {
    id: 'lights-out',
    module: '/games/lights-out.js',
    title: 'Lights Out (5×5)',
    icon: '💡',
    accent: 'from-violet-500/20 to-fuchsia-600/20 border-violet-400/40 text-violet-700 dark:text-violet-300',
    desc: 'Barcha yonib turgan chiroqlarni o‘chiring — har bir bosish 4 ta qo‘shnisini ham o‘zgartiradi.',
    metricLabel: 'Harakat:',
    metricUnit: 'harakat',
    rules: [
      'Istalgan katakni bossangiz, o‘sha katak hamda uning tepa, past, chap va o‘ng qo‘shnilari teskari holatga o‘tadi (yongan o‘chadi, o‘chgan yonadi).',
      'Maqsad: 5×5 taxtadagi BARCHA sariq chiroqlarni o‘chirish.',
      'Maslahat: "Chase the Lights" usuli — 1-qatordagi yongan chiroqlarni o‘chirish uchun 2-qatorda ularning tagidagi kataklarni bosing va pastga tushing.'
    ]
  },
  {
    id: 'mastermind',
    module: '/games/mastermind.js',
    title: 'Kod Buzuvchi (Mastermind)',
    icon: '🔐',
    accent: 'from-rose-500/20 to-pink-600/20 border-rose-400/40 text-rose-700 dark:text-rose-300',
    desc: 'Mantiqiy dalillar (🟢 aniq, ⚪ boshqa o‘rin) orqali 4 rangli yashirin kodni 10 urinishda toping.',
    metricLabel: 'Urinish:',
    metricUnit: 'urinish',
    rules: [
      'Kompyuter 6 ta rangdan 4 talik yashirin kod tuzgan (ranglar takrorlanishi mumkin).',
      'Pastdan 4 ta rang tanlab «Tekshirish» tugmasini bosing (olib tashlash uchun tanlangan rangni bosing).',
      'O‘ng tarafdagi 4 ta kichik nuqta javobingizni baholaydi: 🟢 yashil = rang ham, o‘rni ham to‘g‘ri; ⚪ oq = bu rang kodda bor, lekin boshqa o‘rinda; kulrang = bunday rang yo‘q.',
      'Nuqtalar qaysi aniq ustunga tegishli ekanini ko‘rsatmaydi — ularni solishtirib deduksiya orqali 4 ta 🟢 ga yeting.'
    ]
  },
  {
    id: 'memory-matrix',
    module: '/games/memory-matrix.js',
    title: 'Xotira Matritsasi',
    icon: '🧩',
    accent: 'from-emerald-500/20 to-teal-600/20 border-emerald-400/40 text-emerald-700 dark:text-emerald-300',
    desc: 'Qisqa muddatda yonib o‘chgan kristall kataklarni eslab qoling va 5 bosqichni xatosiz o‘ting.',
    metricLabel: 'Bosqich:',
    metricUnit: 'xato',
    rules: [
      'Har bir bosqich boshida bir nechta binafsha katak 1.5–2 soniya yonib, keyin o‘chadi.',
      'O‘chgandan so‘ng aynan o‘sha kataklarni xotiradan bosing (to‘g‘ri katak yashil, xato katak qizil yonadi).',
      'O‘yin 5 ta bosqichdan iborat (3×3 dan 5×5 gacha murakkablashadi).',
      'Qancha kam xato qilsangiz, yakuniy ball shuncha yuqori bo‘ladi (0 xato = 1000 ball).'
    ]
  },
  {
    id: 'hanoi',
    module: '/games/hanoi.js',
    title: 'Xanoy Minorasi',
    icon: '🗼',
    accent: 'from-indigo-500/20 to-violet-600/20 border-indigo-400/40 text-indigo-700 dark:text-indigo-300',
    desc: '4 ta halqani qoidani buzmasdan 3-ustunga eng kam harakatda (optimal: 15) ko‘chiring.',
    metricLabel: 'Harakat:',
    metricUnit: 'harakat',
    rules: [
      'Avval halqa olmoqchi bo‘lgan ustunni bosing (eng tepa halqa ko‘tariladi), keyin qo‘ymoqchi bo‘lgan ustunni bosing.',
      'Qoida: bir vaqtda faqat 1 ta eng tepa halqa ko‘chiriladi va KATTA halqani KICHIK halqa ustiga qo‘yish taqiqlanadi.',
      'Maqsad: barcha 4 ta halqani 3-ustunga (🎯) yig‘ish. Eng qisqa yechim — 15 harakat.'
    ]
  },
  {
    id: 'sudoku-6x6',
    module: '/games/sudoku-6x6.js',
    title: 'Mini Sudoku (6×6)',
    icon: '🔢',
    accent: 'from-cyan-500/20 to-sky-600/20 border-cyan-400/40 text-cyan-700 dark:text-cyan-300',
    desc: 'Har bir qator, ustun va 2×3 blokni 1–6 raqamlari bilan takrorlanmasdan to‘ldiring.',
    metricLabel: 'Harakat:',
    metricUnit: 'harakat',
    rules: [
      'Bo‘sh katakni bosing va pastdagi paneldan 1 dan 6 gacha raqam tanlang (✕ — o‘chirish).',
      'Har bir gorizontal qatorda, har bir vertikal ustunda va har bir 2×3 blokda 1–6 raqamlari faqat 1 martadan qatnashishi shart.',
      'Agar takrorlanish bo‘lsa, katak darhol qizil rangda ogohlantiradi.'
    ]
  },
  {
    id: 'puzzle-15',
    module: '/games/puzzle-15.js',
    title: '15-Puzzle',
    icon: '🧱',
    accent: 'from-fuchsia-500/20 to-purple-600/20 border-fuchsia-400/40 text-fuchsia-700 dark:text-fuchsia-300',
    desc: '1 dan 15 gacha raqamli plitkalarni eng kam siljitishda tartibga keltiring.',
    metricLabel: 'Harakat:',
    metricUnit: 'harakat',
    rules: [
      'Bo‘sh katakning yonidagi (tepa, past, chap, o‘ng) istalgan raqamni bossangiz, u bo‘sh joyga siljiydi.',
      'Maqsad: chapdan o‘ngga, yuqoridan pastga 1, 2, 3 ... 15 tartibini hosil qilish (bo‘sh joy eng pastki o‘ng burchakda qoladi).',
      'O‘zining to‘g‘ri joyiga tushgan raqamlar avtomatik yashil rangda yonadi.'
    ]
  },
  {
    id: 'minesweeper',
    module: '/games/minesweeper.js',
    title: 'Minesweeper (8×8)',
    icon: '🚩',
    accent: 'from-amber-500/20 to-rose-600/20 border-amber-400/40 text-amber-700 dark:text-amber-300',
    desc: 'Raqamli ishoralar yordamida 10 ta minani topib, barcha xavfsiz kataklarni oching.',
    metricLabel: 'Bosish:',
    metricUnit: 'bosish',
    rules: [
      '8×8 taxtada 10 ta mina yashiringan. Birinchi bosish doim xavfsiz — u bo‘sh hududni ochib beradi.',
      'Katakdagi raqam (1, 2, 3...) uning atrofidagi 8 ta qo‘shni katak ichida nechta mina borligini bildiradi.',
      'Mina bor deb bilgan katakni belgilash uchun tepada «🚩 Bayroq» rejimiga o‘ting (kompyuterda o‘ng tugma bilan ham qo‘ysa bo‘ladi).',
      'Maqsad: minaga bosmasdan barcha 54 ta xavfsiz katakni ochib chiqish.'
    ]
  }
,
  {
    id: 'peg-solitaire',
    module: '/games/peg-solitaire.js',
    title: 'Uchburchakli Peg Solitaire',
    icon: '🔺',
    accent: 'from-blue-500/20 to-indigo-600/20 border-blue-400/40 text-blue-700 dark:text-blue-300',
    desc: '15 teshikli uchburchakda toshlarni bir-birining ustidan sakratib, atigi 1 ta tosh qoldiring.',
    metricLabel: 'Qoldi:',
    metricUnit: 'harakat',
    rules: [
      'Biror ko‘k toshni bosing — u qayerga sakray olishi yashil yonib ko‘rinadi.',
      'Tosh qo‘shni toshning ustidan bo‘sh teshikka sakraganda, ustidan sakralgan o‘rtadagi tosh o‘yindan chiqadi.',
      'Maqsad: doskada atigi 1 ta tosh qoldirish (13 ta sakrash).',
      '«✦ Yangi» tugmasi bilan boshlang‘ich bo‘sh teshik joyini o‘zgartirish mumkin.'
    ]
  },
  {
    id: 'n-queens',
    module: '/games/n-queens.js',
    title: '6-Malika (N-Queens)',
    icon: '👑',
    accent: 'from-violet-500/20 to-purple-600/20 border-violet-400/40 text-violet-700 dark:text-violet-300',
    desc: '6×6 shaxmat taxtasiga bir-birini urmaydigan 6 ta malikani joylashtiring.',
    metricLabel: 'Malika:',
    metricUnit: 'harakat',
    rules: [
      'Bo‘sh katakni bosib malika (👑) qo‘ying, qayta bossangiz olib tashlanadi.',
      'Shaxmat qoidasiga ko‘ra, hech qaysi ikki malika bir xil qatorda, bir xil ustunda yoki bir diagonalda turmasligi shart.',
      'Agar ikki malika bir-birini ursa, ular darhol qizil rangda ogohlantiradi.',
      'Maqsad: barcha 6 ta malikani qizil ogohlantirishsiz joylashtirish.'
    ]
  },
  {
    id: 'river-crossing',
    module: '/games/river-crossing.js',
    title: 'Bo‘ri, Echki va Karam',
    icon: '🛶',
    accent: 'from-emerald-500/20 to-cyan-600/20 border-emerald-400/40 text-emerald-700 dark:text-emerald-300',
    desc: 'Dehqon bitta qayiqda bo‘ri, echki va karamni bir-birini yemasdan narigi qirg‘oqqa o‘tkazishi kerak.',
    metricLabel: 'Yurish:',
    metricUnit: 'yurish',
    rules: [
      'Qayiqda dehqon (👨‍🌾) bilan birga ko‘pi bilan 1 ta yuk (🐺 Bo‘ri, 🐐 Echki yoki 🥬 Karam) sig‘adi. Dehqon yolg‘iz ham suzishi mumkin.',
      'Taqiq 1: Dehqonsiz 🐺 Bo‘ri va 🐐 Echkini bir qirg‘oqda yolg‘iz qoldirib bo‘lmaydi.',
      'Taqiq 2: Dehqonsiz 🐐 Echki va 🥬 Karamni bir qirg‘oqda yolg‘iz qoldirib bo‘lmaydi.',
      'Maqsad: barchasini o‘ng qirg‘oqqa xavfsiz o‘tkazish (eng qisqa yechim — 7 yurish).'
    ]
  }
];

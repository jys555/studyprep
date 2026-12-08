/**
 * StudyPrep Brain Games Registry (public/games/registry.js)
 * 30 ta mantiqiy o'yin — aniq, batafsil va misollarsiz qoidalar.
 */
export const GAME_REGISTRY = [
  {
    id: 'water-jug',
    module: '/games/water-jug.js',
    title: 'Water Jug (4L & 9L)',
    icon: '💧',
    accent: 'from-sky-500/20 to-blue-600/20 border-sky-400/40 text-sky-700 dark:text-sky-300',
    desc: '9L va 4L idishlardan foydalanib, 1L dan 9L gacha barcha 9 ta hajmni 20 harakatda hosil qiling.',
    metricLabel: 'Harakat:',
    metricUnit: 'harakat',
    rules: [
      'Har yurishda idishni to‘liq to‘ldirish, to‘liq bo‘shatish yoki biridan ikkinchisiga quyish mumkin.',
      'Istalgan idishda 1L dan 9L gacha hajm hosil bo‘lganda pastdagi tegishli belgi yonadi; barcha 9 hajmni aniq 20 harakat ichida yig‘ish talab etiladi.'
    ]
  },
  {
    id: 'bridge-torch',
    module: '/games/bridge-torch.js',
    title: 'Ko‘prik va Chiroq',
    icon: '🔥',
    accent: 'from-amber-500/20 to-orange-600/20 border-amber-400/40 text-amber-700 dark:text-amber-300',
    desc: '4 kishini bitta chiroq bilan belgilangan optimal vaqt ichida narigi qirg‘oqqa o‘tkazing.',
    metricLabel: 'Vaqt:',
    metricUnit: 'daq',
    rules: [
      'Ko‘prikdan bir vaqtda 1 yoki 2 kishi faqat chiroq (🔥) bilan o‘ta oladi; juftlik o‘tganda sekinroq odamning vaqti sarflanadi.',
      'Keyingi guruh o‘tishi uchun chiroq narigi qirg‘oqdan qaytib olib kelinishi shart.'
    ]
  },
  {
    id: 'lights-out',
    module: '/games/lights-out.js',
    title: 'Lights Out (5×5)',
    icon: '💡',
    accent: 'from-violet-500/20 to-fuchsia-600/20 border-violet-400/40 text-violet-700 dark:text-violet-300',
    desc: 'Barcha yonib turgan chiroqlarni aniq minimal bosishlar sonida o‘chiring.',
    metricLabel: 'Harakat:',
    metricUnit: 'harakat',
    rules: [
      'Katakni bosish o‘sha katak va uning tepa, past, chap, o‘ng qo‘shnilarini teskari holatga o‘tkazadi.'
    ]
  },
  {
    id: 'mastermind',
    module: '/games/mastermind.js',
    title: 'Kod Buzuvchi',
    icon: '🔐',
    accent: 'from-rose-500/20 to-pink-600/20 border-rose-400/40 text-rose-700 dark:text-rose-300',
    desc: '4 rangli yashirin kodni 5 urinishda mantiqiy ishoralar orqali aniqlang.',
    metricLabel: 'Urinish:',
    metricUnit: 'urinish',
    rules: [
      '4 ta rang tanlab «Tekshirish» bosing; yashirin kodda ranglar takrorlanishi mumkin.',
      '🟢 — rang va o‘rni aniq mos; ⚪ — rang kodda bor, lekin o‘rni boshqa; kulrang — rang kodda mavjud emas.'
    ]
  },
  {
    id: 'memory-matrix',
    module: '/games/memory-matrix.js',
    title: 'Xotira Matritsasi',
    icon: '🧩',
    accent: 'from-emerald-500/20 to-teal-600/20 border-emerald-400/40 text-emerald-700 dark:text-emerald-300',
    desc: 'Qisqa yonib o‘chadigan kataklar o‘rnini eslab qoling va 5 bosqichni yakunlang.',
    metricLabel: '',
    metricUnit: 'xato',
    rules: [
      'Har bosqich boshida yongan binafsha kataklar joyini eslab qoling va o‘chganidan so‘ng ularni xotiradan bosing.'
    ]
  },
  {
    id: 'hanoi',
    module: '/games/hanoi.js',
    title: 'Xanoy Minorasi',
    icon: '🗼',
    accent: 'from-indigo-500/20 to-violet-600/20 border-indigo-400/40 text-indigo-700 dark:text-indigo-300',
    desc: '5 ta halqani 31 harakatda qoidani buzmasdan 3-ustunga ko‘chiring.',
    metricLabel: 'Harakat:',
    metricUnit: 'harakat',
    rules: [
      'Bir harakatda faqat ustun tepasidagi bitta halqani ko‘chirish mumkin; katta halqani kichikroq halqa ustiga qo‘yib bo‘lmaydi.'
    ]
  },
  {
    id: 'sudoku-6x6',
    module: '/games/sudoku-6x6.js',
    title: 'Mini Sudoku (6×6)',
    icon: '🔢',
    accent: 'from-cyan-500/20 to-sky-600/20 border-cyan-400/40 text-cyan-700 dark:text-cyan-300',
    desc: 'Bo‘sh kataklarni 1–6 raqamlari bilan takrorlamasdan to‘ldiring.',
    metricLabel: '',
    metricUnit: 'harakat',
    rules: [
      'Har bir qator, ustun va 2×3 blokda 1 dan 6 gacha raqamlar faqat bir martadan qatnashishi shart.'
    ]
  },
  {
    id: 'puzzle-15',
    module: '/games/puzzle-15.js',
    title: '15-Puzzle',
    icon: '🧱',
    accent: 'from-fuchsia-500/20 to-purple-600/20 border-fuchsia-400/40 text-fuchsia-700 dark:text-fuchsia-300',
    desc: 'Raqamli plitkalarni optimal qisqa yo‘lda 1 dan 15 gacha tartibga keltiring.',
    metricLabel: 'Harakat:',
    metricUnit: 'harakat',
    rules: [
      'Bo‘sh katakka yonma-yon turgan plitkani bosib siljiting va 1–15 ketma-ketligini yig‘ing.'
    ]
  },
  {
    id: 'minesweeper',
    module: '/games/minesweeper.js',
    title: 'Minesweeper (8×8)',
    icon: '🚩',
    accent: 'from-amber-500/20 to-rose-600/20 border-amber-400/40 text-amber-700 dark:text-amber-300',
    desc: 'Raqamli ishoralar asosida 10 ta minani chetlab, barcha 54 ta xavfsiz katakni oching.',
    metricLabel: 'Bosish:',
    metricUnit: 'bosish',
    rules: [
      'Ochilgan katakdagi raqam uning atrofidagi 8 katakda nechta mina joylashganini bildiradi.',
      'Minalarni «🚩 Bayroq» rejimida belgilang; birinchi bosilgan katak doimo xavfsiz.'
    ]
  },
  {
    id: 'peg-solitaire',
    module: '/games/peg-solitaire.js',
    title: 'Peg Solitaire (15)',
    icon: '🔺',
    accent: 'from-blue-500/20 to-indigo-600/20 border-blue-400/40 text-blue-700 dark:text-blue-300',
    desc: 'Toshlarni bir-birining ustidan sakratib, taxtada yagona tosh qoldiring.',
    metricLabel: 'Tosh:',
    metricUnit: 'harakat',
    rules: [
      'Toshni tanlang va qo‘shni tosh ustidan bo‘sh teshikka sakrating; ustidan o‘tilgan tosh taxtadan o‘chadi.'
    ]
  },
  {
    id: 'n-queens',
    module: '/games/n-queens.js',
    title: '8-Malika (N-Queens)',
    icon: '👑',
    accent: 'from-violet-500/20 to-purple-600/20 border-violet-400/40 text-violet-700 dark:text-violet-300',
    desc: '8×8 shaxmat taxtasiga bir-birini urmaydigan 8 ta malikani xatosiz joylashtiring.',
    metricLabel: 'Urinish:',
    metricUnit: 'harakat',
    rules: [
      'Hech qaysi ikki malika bir qator, bir ustun yoki bir diagonalda joylashmasligi shart.'
    ]
  },
  {
    id: 'river-crossing',
    module: '/games/river-crossing.js',
    title: 'Bo‘ri, Echki va Karam',
    icon: '🛶',
    accent: 'from-emerald-500/20 to-cyan-600/20 border-emerald-400/40 text-emerald-700 dark:text-emerald-300',
    desc: 'Dehqon, bo‘ri, echki va karamni 7 yurishda xavfsiz narigi qirg‘oqqa o‘tkazing.',
    metricLabel: 'Yurish:',
    metricUnit: 'yurish',
    rules: [
      'Qayiqda dehqon bilan birga ko‘pi bilan bitta yuk suzadi.',
      'Dehqonsiz Bo‘ri bilan Echki yoki Echki bilan Karam bir qirg‘oqda qolmasligi shart.'
    ]
  },
  {
    id: 'missionaries',
    module: '/games/missionaries.js',
    title: '3 Olim va 3 Qaroqchi',
    icon: '⛵',
    accent: 'from-sky-500/20 to-indigo-600/20 border-sky-400/40 text-sky-700 dark:text-sky-300',
    desc: '3 olim va 3 qaroqchini 11 yurishda xavfsiz narigi qirg‘oqqa o‘tkazing.',
    metricLabel: 'Yurish:',
    metricUnit: 'yurish',
    rules: [
      'Qayiqda 1 yoki 2 kishi suzadi.',
      'Olimlar mavjud bo‘lgan qirg‘oqda qaroqchilar soni olimlardan ko‘p bo‘lib qolmasligi shart.'
    ]
  },
  {
    id: 'knights-tour',
    module: '/games/knights-tour.js',
    title: 'Ot Yurishi (6×6)',
    icon: '♞',
    accent: 'from-violet-500/20 to-emerald-600/20 border-violet-400/40 text-violet-700 dark:text-violet-300',
    desc: 'Shaxmat oti bilan 6×6 taxtaning barcha 36 katagidan bir martadan o‘ting.',
    metricLabel: 'Katak:',
    metricUnit: 'yurish',
    rules: [
      'Ot faqat «L» shaklida bo‘sh kataklarga sakraydi; har bir katakka faqat bir marta tushish mumkin.'
    ]
  },
  {
    id: 'rush-hour',
    module: '/games/rush-hour.js',
    title: 'Tirbandlik (6×6)',
    icon: '🚗',
    accent: 'from-rose-500/20 to-amber-600/20 border-rose-400/40 text-rose-700 dark:text-rose-300',
    desc: 'Yo‘lni ochib, qizil mashinani minimal harakatda o‘ng chiqishga olib chiqing.',
    metricLabel: 'Harakat:',
    metricUnit: 'harakat',
    rules: [
      'Mashinani tanlang va faqat o‘z yo‘nalishi bo‘ylab bo‘sh katakka siljiting.',
      'Bitta mashinani istalgan masofaga uzluksiz surish bitta harakat hisoblanadi.'
    ]
  },
  {
    id: 'sokoban',
    module: '/games/sokoban.js',
    title: 'Omborchi (Sokoban)',
    icon: '📦',
    accent: 'from-amber-500/20 to-yellow-600/20 border-amber-400/40 text-amber-700 dark:text-amber-300',
    desc: 'Barcha qutilarni minimal qadamlarda 🎯 nishon kataklarga itarib joylang.',
    metricLabel: 'Qadam:',
    metricUnit: 'qadam',
    rules: [
      'Qutilarni faqat oldinga itarish mumkin; tortib olish yoki ikki qutini baravar surish taqiqlanadi.'
    ]
  },
  {
    id: 'nonogram',
    module: '/games/nonogram.js',
    title: 'Nonogram (8×8)',
    icon: '🖼️',
    accent: 'from-fuchsia-500/20 to-violet-600/20 border-fuchsia-400/40 text-fuchsia-700 dark:text-fuchsia-300',
    desc: 'Qator va ustun raqamlariga muvofiq 8×8 kataklarni bo‘yab yashirin shaklni tiklang.',
    metricLabel: 'Chiziq:',
    metricUnit: 'harakat',
    rules: [
      'Chetdagi raqamlar o‘sha qator yoki ustundagi uzluksiz bo‘yalgan kataklar guruhlarining uzunligini tartib bilan bildiradi; guruhlar orasida kamida bitta bo‘sh katak bo‘ladi.',
      'Kataklarni erkin bo‘yash va o‘chirish, bo‘sh kataklarni «✕ Belgilash» bilan ajratish mumkin; to‘g‘ri terilgan qator/ustun raqami yashil yonadi.'
    ]
  },
  {
    id: 'takuzu',
    module: '/games/takuzu.js',
    title: 'Binarnik (8×8)',
    icon: '0️⃣',
    accent: 'from-cyan-500/20 to-blue-600/20 border-cyan-400/40 text-cyan-700 dark:text-cyan-300',
    desc: '8×8 taxtani 0 va 1 raqamlari bilan tenglik va takrorlanmaslik qoidalari asosida to‘ldiring.',
    metricLabel: 'Katak:',
    metricUnit: 'harakat',
    rules: [
      'Har qator va ustunda aniq 4 ta «0» va 4 ta «1» bo‘lishi shart; katakni bosib 0, 1 yoki bo‘sh holatga almashtiring.',
      'Ketma-ket 3 ta bir xil raqam va bir-biriga aynan o‘xshash 2 ta qator yoki ustun bo‘lishi taqiqlanadi; buzilgan qoida qizil ko‘rsatiladi.'
    ]
  },
  {
    id: 'futoshiki',
    module: '/games/futoshiki.js',
    title: 'Tengsizlik (5×5)',
    icon: '⚖️',
    accent: 'from-indigo-500/20 to-sky-600/20 border-indigo-400/40 text-indigo-700 dark:text-indigo-300',
    desc: '1–5 raqamlarini qator/ustunda takrorlamay va ‹ › tengsizlik belgilariga mos joylashtiring.',
    metricLabel: 'Katak:',
    metricUnit: 'harakat',
    rules: [
      'Har qator va ustunda 1 dan 5 gacha raqamlar faqat bir martadan qatnashadi; raqamlarni erkin yozish va «✕» bilan o‘chirish mumkin.',
      'Qo‘shni kataklar orasidagi ‹, ›, ∧, ∨ belgilari kichik va katta son munosabatini belgilaydi; zid kelgan kataklar qizil yonadi.'
    ]
  },
  {
    id: 'tents',
    module: '/games/tents.js',
    title: 'Chodirlar va Daraxtlar (7×7)',
    icon: '⛺',
    accent: 'from-emerald-500/20 to-lime-600/20 border-emerald-400/40 text-emerald-700 dark:text-emerald-300',
    desc: 'Qator va ustun sonlariga mos ravishda har 🌲 daraxt yoniga 1 tadan ⛺ chodir joylashtiring.',
    metricLabel: 'Chodir:',
    metricUnit: 'harakat',
    rules: [
      'Har bir daraxtga gorizontal yoki vertikal qo‘shni bitta chodir juftlanadi; chetdagi raqam shu qator/ustundagi chodirlar sonini bildiradi.',
      'Ikki chodir bir-biriga yonma-yon ham, diagonal ham tegmasligi shart; chodir va maysa belgilarini erkin qo‘yib-o‘chirish mumkin.'
    ]
  },
  {
    id: 'net',
    module: '/games/net.js',
    title: 'Tarmoqni Ula (7×7)',
    icon: '🌐',
    accent: 'from-sky-500/20 to-cyan-600/20 border-sky-400/40 text-sky-700 dark:text-sky-300',
    desc: 'Kabellarni minimal 90° burishda markaziy serverga barcha 49 tugunni ulang.',
    metricLabel: 'Burish:',
    metricUnit: 'burish',
    rules: [
      'Katakni bosish kabelni 90° soat yo‘nalishida buradi; markaziy serverga ulangan tugunlar ko‘k rangda yonadi.'
    ]
  },
  {
    id: 'black-box',
    module: '/games/black-box.js',
    title: 'Qora Quti (8×8)',
    icon: '🔬',
    accent: 'from-slate-500/20 to-violet-600/20 border-violet-400/40 text-violet-700 dark:text-violet-300',
    desc: 'Chetdan lazer yuborib, nur burilishiga qarab 8×8 quti ichidagi 5 ta yashirin atomni aniqlang.',
    metricLabel: 'Lazer:',
    metricUnit: 'lazer',
    rules: [
      'Chetdagi nuqtani bosing: H — nur atomga urilib yutildi; R — nur qaytdi; bir xil raqamlar — nur kirgan va chiqqan nuqtalar.',
      '5 ta atom o‘rnini ichkarida belgilab «Tekshirish» tugmasini bosing.'
    ]
  },
  {
    id: 'hashi',
    module: '/games/hashi.js',
    title: 'Orollar va Ko‘priklar (7×7)',
    icon: '🌉',
    accent: 'from-blue-500/20 to-sky-600/20 border-sky-400/40 text-sky-700 dark:text-sky-300',
    desc: '7×7 maydondagi orollarni raqamiga teng ko‘priklar bilan yagona bog‘langan tarmoqqa ulang.',
    metricLabel: 'Orol:',
    metricUnit: 'harakat',
    rules: [
      'Bir qator yoki ustundagi 2 orolni ketma-ket bosib 1 ta, 2 ta ko‘prik torting yoki olib tashlang; ko‘priklar boshqa ko‘prik va orollarni kesib o‘tmaydi.',
      'Har oroldan chiquvchi ko‘priklar soni uning raqamiga teng bo‘lishi va barcha orollar yagona bog‘langan graf hosil qilishi shart.'
    ]
  },
  {
    id: 'towers',
    module: '/games/towers.js',
    title: 'Osmono‘parlar (5×5)',
    icon: '🏙️',
    accent: 'from-amber-500/20 to-orange-600/20 border-amber-400/40 text-amber-700 dark:text-amber-300',
    desc: '5×5 kataklarga 1–5 qavatli binolarni chetdagi ko‘rinish sonlariga mos joylashtiring.',
    metricLabel: 'Katak:',
    metricUnit: 'harakat',
    rules: [
      'Har qator va ustunda 1 dan 5 gacha bino balandliklari faqat bir martadan qatnashadi; balandroq bino o‘z ortidagi pastroq binolarni to‘sadi.',
      'Tashqi chetdagi raqam shu tomondan qaraganda nechta bino ko‘rinishini bildiradi; raqamlarni erkin yozib «✕» bilan o‘chirish mumkin.'
    ]
  },
  {
    id: 'akari',
    module: '/games/akari.js',
    title: 'Chiroqlar (Akari 7×7)',
    icon: '🔦',
    accent: 'from-yellow-500/20 to-amber-600/20 border-amber-400/40 text-amber-700 dark:text-amber-300',
    desc: 'Oq kataklarga 💡 lampa joylab butun 7×7 maydonni to‘qnashuvsiz yoriting.',
    metricLabel: 'Yorug‘:',
    metricUnit: 'harakat',
    rules: [
      'Har bir lampa o‘z qatori va ustunini qora devorgacha to‘liq yoritadi; hech qaysi ikki lampa bir-birini yoritmasligi shart.',
      'Qora devordagi raqam unga tepa, past, chap va o‘ngdan tegib turgan lampalar sonini bildiradi; lampa va «· Belgi» erkin qo‘yib-o‘chiriladi.'
    ]
  },
  {
    id: 'zip',
    module: '/games/zip.js',
    title: 'Ketma-ket Zanjir (6×6)',
    icon: '🔗',
    accent: 'from-violet-500/20 to-indigo-600/20 border-violet-400/40 text-violet-700 dark:text-violet-300',
    desc: '1 dan 7 gacha raqamlarni tartib bilan bog‘lab, devorlarni aylanib barcha 36 katakdan o‘ting.',
    metricLabel: 'Katak:',
    metricUnit: 'qadam',
    rules: [
      '1 dan boshlab qo‘shni kataklar orqali uzluksiz chiziq torting va barcha 36 katakni bir martadan to‘ldirib oxirgi raqamda yakunlang.',
      'Sariq qalin devorlardan o‘tib bo‘lmaydi; oxirgi katakdan oldingisini bosib orqaga qaytish mumkin.'
    ]
  },
  {
    id: 'flood-it',
    module: '/games/flood-it.js',
    title: 'Rang To‘lqini (10×10)',
    icon: '🎨',
    accent: 'from-pink-500/20 to-rose-600/20 border-pink-400/40 text-pink-700 dark:text-pink-300',
    desc: 'Yuqori-chap burchak rangini o‘zgartirib, butun maydonni minimal harakatda bir rangga keltiring.',
    metricLabel: 'Harakat:',
    metricUnit: 'harakat',
    rules: [
      'Pastdan rang tanlang — yuqori-chap burchakdagi bir xil rangli hudud shu rangga o‘tib, unga tutash bir xil rangli kataklarni qo‘shib oladi.'
    ]
  },
  {
    id: 'shikaku',
    module: '/games/shikaku.js',
    title: 'To‘rtburchaklar (7×7)',
    icon: '📐',
    accent: 'from-emerald-500/20 to-teal-600/20 border-emerald-400/40 text-emerald-700 dark:text-emerald-300',
    desc: '7×7 taxtani har birining yuzasi ichidagi raqamga teng to‘rtburchaklarga to‘liq bo‘ling.',
    metricLabel: 'Katak:',
    metricUnit: 'harakat',
    rules: [
      'To‘rtburchak chizish uchun uning ikki qarama-qarshi burchagini ketma-ket bosing; mavjud to‘rtburchakni bosib o‘chirish mumkin.',
      'Har to‘rtburchak ichida roppa-rosa bitta raqam bo‘lishi va uning kataklari soni shu raqamga teng bo‘lishi shart.'
    ]
  },
  {
    id: 'calcudoku',
    module: '/games/calcudoku.js',
    title: 'Arifmetik (Calcudoku 5×5)',
    icon: '🧮',
    accent: 'from-indigo-500/20 to-purple-600/20 border-indigo-400/40 text-indigo-700 dark:text-indigo-300',
    desc: '5×5 kataklarga 1–5 raqamlarini qator/ustunda takrorlamay va blok amallariga mos tering.',
    metricLabel: 'Katak:',
    metricUnit: 'harakat',
    rules: [
      'Har qator va ustunda 1 dan 5 gacha raqamlar faqat bir martadan qatnashadi; raqamlarni erkin yozib «✕» bilan o‘chirish mumkin.',
      'Har rangli blok ichidagi sonlar burchakda ko‘rsatilgan +, −, × yoki ÷ amalining aniq natijasini berishi shart.'
    ]
  },
  {
    id: 'nim',
    module: '/games/nim.js',
    title: 'Nim (XOR Strategiya)',
    icon: '🔥',
    accent: 'from-orange-500/20 to-rose-600/20 border-orange-400/40 text-orange-700 dark:text-orange-300',
    desc: 'Optimal matematik AI ga qarshi navbat bilan cho‘p oling — oxirgi cho‘pni olgan yutadi.',
    metricLabel: 'Holat:',
    metricUnit: 'yurish',
    rules: [
      'O‘z navbatingizda bitta qatordan istalgan cho‘pni bosing — shu cho‘p va undan o‘ngdagi barchasi olinadi.',
      'Oxirgi cho‘pni olgan tomon g‘olib bo‘ladi; AI har yurishda optimal XOR strategiyasida o‘ynaydi.'
    ]
  }
];

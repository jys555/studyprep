// Admin Panel DOM — mounted ONLY when isAdmin() === true
export const ADMIN_VIEW_HTML = `    <!-- VIEW 5: FULL DEDICATED ADMIN PAGE -->
    <section id="view-admin" class="hidden fade-in space-y-4 sm:space-y-6">
      <!-- Admin Section Tabs -->
      <div class="grid grid-cols-5 sm:flex sm:flex-wrap gap-1.5 sm:gap-2">
        <button type="button" data-admin-tab="subjects" class="admin-tab px-2 py-1.5 sm:px-4 sm:py-2 rounded-full text-[11px] sm:text-sm font-bold bg-[#630ED4] text-white text-center whitespace-nowrap truncate transition cursor-pointer">1. Fanlar</button>
        <button type="button" data-admin-tab="topics" class="admin-tab px-2 py-1.5 sm:px-4 sm:py-2 rounded-full text-[11px] sm:text-sm font-bold glass-sub text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white text-center whitespace-nowrap truncate transition cursor-pointer">2. Mavzular</button>
        <button type="button" data-admin-tab="questions" class="admin-tab px-2 py-1.5 sm:px-4 sm:py-2 rounded-full text-[11px] sm:text-sm font-bold glass-sub text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white text-center whitespace-nowrap truncate transition cursor-pointer">3. Savollar</button>
        <button type="button" data-admin-tab="announcements" class="admin-tab px-2 py-1.5 sm:px-4 sm:py-2 rounded-full text-[11px] sm:text-sm font-bold glass-sub text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white text-center whitespace-nowrap truncate transition cursor-pointer">4. Xabarlar</button>
        <button type="button" data-admin-tab="billboard" class="admin-tab px-2 py-1.5 sm:px-4 sm:py-2 rounded-full text-[11px] sm:text-sm font-bold glass-sub text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white text-center whitespace-nowrap truncate transition cursor-pointer">5. Bildboard</button>
      </div>

      <!-- Ambassadorlar (Lead) boshqaruvi -->
      <div class="glass-card rounded-2xl p-5 sm:p-6 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 class="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">Ambassadorlar (Lead) boshqaruvi</h2>
            <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Talabalarga kurs-yo‘nalish lider nishonini berish (CEN26, SWE26, CYB26)</p>
          </div>
          <button id="btn-admin-leads-refresh" type="button" class="px-3.5 py-1.5 rounded-full glass-sub text-xs font-bold text-[#630ED4] dark:text-violet-300 hover:border-violet-400/50 transition cursor-pointer">Liderlar ro‘yxati</button>
        </div>
        <div class="flex items-center gap-2">
          <input id="admin-lead-search" type="text" placeholder="Ism, email yoki guruh (masalan CEN26-101)..." class="flex-1 min-w-0 px-4 py-2 rounded-full border border-slate-300/80 dark:border-slate-700 bg-white/90 dark:bg-slate-800/90 text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#630ED4]">
          <button id="btn-admin-lead-search" type="button" class="px-5 py-2 rounded-full bg-[#630ED4] hover:bg-[#7C3AED] text-white text-xs sm:text-sm font-bold transition shrink-0 cursor-pointer">Qidirish</button>
        </div>
        <div id="admin-leads-list" class="divide-y divide-slate-200/60 dark:divide-slate-800/70 max-h-72 overflow-y-auto"></div>
      </div>

      <div id="admin-msg" class="hidden text-xs sm:text-sm font-semibold px-4 py-3 rounded-xl border glass-card fade-in"></div>

      <!-- ADMIN TAB 1: SUBJECTS CRUD (12-col 5/7 Split) -->
      <div id="admin-sec-subjects" class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form id="form-subj-crud" class="lg:col-span-5 lg:sticky lg:top-20 glass-card rounded-2xl p-5 space-y-3.5 h-fit">
          <div class="flex items-center justify-between gap-2">
            <h3 id="subj-form-title" class="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">Yangi fan qo‘shish</h3>
            <button id="btn-subj-cancel" type="button" class="hidden text-xs font-bold text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer">Bekor qilish</button>
          </div>
          <div>
            <label class="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">Fan nomi</label>
            <input id="adm-subj-title" type="text" required placeholder="Kompyuter arxitekturasi" class="w-full px-3.5 py-2 rounded-xl border border-slate-300/80 dark:border-slate-700 bg-white/90 dark:bg-slate-800/90 text-sm focus:outline-none focus:ring-2 focus:ring-[#630ED4]">
          </div>
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">Fan ID</label>
              <input id="adm-subj-id" type="text" required placeholder="comp-arch" class="w-full px-3.5 py-2 rounded-xl border border-slate-300/80 dark:border-slate-700 bg-white/90 dark:bg-slate-800/90 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#630ED4]">
            </div>
            <div>
              <label class="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">Semestr</label>
              <select id="adm-subj-semester" class="w-full px-3 py-2 rounded-xl border border-slate-300/80 dark:border-slate-700 bg-white/90 dark:bg-slate-800/90 text-sm focus:outline-none focus:ring-2 focus:ring-[#630ED4]">
                <option value="1">1-semestr</option><option value="2">2-semestr</option>
                <option value="3">3-semestr</option><option value="4">4-semestr</option>
                <option value="5">5-semestr</option><option value="6">6-semestr</option>
                <option value="7">7-semestr</option><option value="8">8-semestr</option>
              </select>
            </div>
          </div>
          <div>
            <label class="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">Kod</label>
            <input id="adm-subj-code" type="text" required placeholder="IT · 1-sem" class="w-full px-3.5 py-2 rounded-xl border border-slate-300/80 dark:border-slate-700 bg-white/90 dark:bg-slate-800/90 text-sm focus:outline-none focus:ring-2 focus:ring-[#630ED4]">
          </div>
          <div>
            <label class="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1.5">Yo‘nalishlar</label>
            <div class="flex flex-wrap gap-1.5" id="adm-subj-facs-wrap">
              <label class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full glass-sub text-xs font-bold cursor-pointer"><input type="checkbox" class="adm-subj-fac accent-[#630ED4]" value="ALL" checked> ALL</label>
              <label class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full glass-sub text-xs font-bold cursor-pointer"><input type="checkbox" class="adm-subj-fac accent-[#630ED4]" value="CYB"> CYB</label>
              <label class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full glass-sub text-xs font-bold cursor-pointer"><input type="checkbox" class="adm-subj-fac accent-[#630ED4]" value="CEN"> CEN</label>
              <label class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full glass-sub text-xs font-bold cursor-pointer"><input type="checkbox" class="adm-subj-fac accent-[#630ED4]" value="INS"> INS</label>
              <label class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full glass-sub text-xs font-bold cursor-pointer"><input type="checkbox" class="adm-subj-fac accent-[#630ED4]" value="SWE"> SWE</label>
              <label class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full glass-sub text-xs font-bold cursor-pointer"><input type="checkbox" class="adm-subj-fac accent-[#630ED4]" value="ECO"> ECO</label>
              <label class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full glass-sub text-xs font-bold cursor-pointer"><input type="checkbox" class="adm-subj-fac accent-[#630ED4]" value="MNG"> MNG</label>
              <label class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full glass-sub text-xs font-bold cursor-pointer"><input type="checkbox" class="adm-subj-fac accent-[#630ED4]" value="LAW"> LAW</label>
            </div>
          </div>
          <div>
            <label class="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">Qisqa tavsif</label>
            <textarea id="adm-subj-desc" rows="2" placeholder="Fan tavsifi..." class="w-full px-3.5 py-2 rounded-xl border border-slate-300/80 dark:border-slate-700 bg-white/90 dark:bg-slate-800/90 text-sm focus:outline-none focus:ring-2 focus:ring-[#630ED4]"></textarea>
          </div>
          <button type="submit" class="w-full py-2.5 rounded-full text-sm font-bold bg-[#630ED4] hover:bg-[#7C3AED] text-white transition cursor-pointer">Saqlash</button>
        </form>
        <div class="lg:col-span-7 space-y-2.5">
          <div class="glass-card rounded-2xl px-3.5 py-2.5 flex items-center justify-between gap-2.5">
            <div class="flex items-center gap-2 flex-1 min-w-0">
              <span class="material-symbols-outlined text-[18px] text-slate-400 shrink-0">search</span>
              <input id="adm-subj-search" type="search" autocomplete="off" placeholder="Fan nomi yoki ID bo‘yicha qidirish..." class="bg-transparent border-0 p-0 text-xs font-medium text-slate-900 dark:text-white placeholder:text-slate-400 focus:ring-0 focus:outline-none w-full">
            </div>
            <span id="adm-subj-count" class="px-2.5 py-0.5 rounded-full glass-sub font-mono text-[11px] font-bold text-[#630ED4] dark:text-violet-300 shrink-0">0 ta</span>
          </div>
          <div id="admin-subjects-list" class="max-h-[calc(100vh-235px)] overflow-y-auto pr-1 space-y-2"></div>
        </div>
      </div>

      <!-- ADMIN TAB 2: TOPICS CRUD (12-col 5/7 Split) -->
      <div id="admin-sec-topics" class="hidden grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form id="form-topic-crud" class="lg:col-span-5 lg:sticky lg:top-20 glass-card rounded-2xl p-5 space-y-3.5 h-fit">
          <div class="flex items-center justify-between gap-2">
            <h3 id="topic-form-title" class="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">Yangi mavzu qo‘shish</h3>
            <button id="btn-topic-cancel" type="button" class="hidden text-xs font-bold text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer">Bekor qilish</button>
          </div>
          <div>
            <label class="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">Fan</label>
            <select id="adm-topic-subj" required class="w-full px-3.5 py-2 rounded-xl border border-slate-300/80 dark:border-slate-700 bg-white/90 dark:bg-slate-800/90 text-sm focus:outline-none focus:ring-2 focus:ring-[#630ED4]"></select>
          </div>
          <div>
            <label class="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">Mavzu nomi</label>
            <input id="adm-topic-title" type="text" required placeholder="Mavzu nomi" class="w-full px-3.5 py-2 rounded-xl border border-slate-300/80 dark:border-slate-700 bg-white/90 dark:bg-slate-800/90 text-sm focus:outline-none focus:ring-2 focus:ring-[#630ED4]">
          </div>
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">Mavzu ID</label>
              <input id="adm-topic-id" type="text" required placeholder="it-03" class="w-full px-3.5 py-2 rounded-xl border border-slate-300/80 dark:border-slate-700 bg-white/90 dark:bg-slate-800/90 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#630ED4]">
            </div>
            <div>
              <label class="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">Badge</label>
              <input id="adm-topic-badge" type="text" required placeholder="3-mavzu · Test" class="w-full px-3.5 py-2 rounded-xl border border-slate-300/80 dark:border-slate-700 bg-white/90 dark:bg-slate-800/90 text-sm focus:outline-none focus:ring-2 focus:ring-[#630ED4]">
            </div>
          </div>
          <div>
            <label class="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">Qisqa tavsif</label>
            <textarea id="adm-topic-desc" rows="2" placeholder="Mavzu tavsifi..." class="w-full px-3.5 py-2 rounded-xl border border-slate-300/80 dark:border-slate-700 bg-white/90 dark:bg-slate-800/90 text-sm focus:outline-none focus:ring-2 focus:ring-[#630ED4]"></textarea>
          </div>
          <button type="submit" class="w-full py-2.5 rounded-full text-sm font-bold bg-[#630ED4] hover:bg-[#7C3AED] text-white transition cursor-pointer">Saqlash</button>
        </form>
        <div class="lg:col-span-7 space-y-3">
          <div class="glass-card rounded-2xl px-3.5 py-2.5 flex flex-wrap items-center gap-2">
            <select id="adm-topic-filter-subj" class="px-3 py-1.5 rounded-xl border border-slate-300/80 dark:border-slate-700 bg-white/90 dark:bg-slate-800/90 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#630ED4] max-w-[190px]"></select>
            <div class="flex items-center gap-1.5 flex-1 min-w-[150px] glass-sub px-2.5 py-1.5 rounded-xl">
              <span class="material-symbols-outlined text-[16px] text-slate-400 shrink-0">search</span>
              <input id="adm-topic-search" type="search" autocomplete="off" placeholder="Mavzu qidirish..." class="bg-transparent border-0 p-0 text-xs font-medium text-slate-900 dark:text-white placeholder:text-slate-400 focus:ring-0 focus:outline-none w-full">
            </div>
            <span id="adm-topic-count" class="px-2.5 py-0.5 rounded-full glass-sub font-mono text-[11px] font-bold text-[#630ED4] dark:text-violet-300 shrink-0">0 ta</span>
          </div>
          <div id="admin-topics-list" class="max-h-[calc(100vh-235px)] overflow-y-auto pr-1 space-y-2"></div>
        </div>
      </div>

      <!-- ADMIN TAB 3: QUESTIONS & GLOSSARY CRUD -->
      <div id="admin-sec-questions" class="hidden space-y-5">
        <div class="glass-card rounded-2xl p-3.5 flex flex-wrap items-center gap-2.5">
          <select id="adm-q-subj-filter" aria-label="Fan tanlash" class="px-3 py-2 rounded-xl border border-slate-300/80 dark:border-slate-700 bg-white/90 dark:bg-slate-800/90 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-[#630ED4] max-w-[210px]"></select>
          <select id="adm-q-topic" aria-label="Mavzu tanlash" class="flex-1 min-w-[200px] px-3.5 py-2 rounded-xl border border-slate-300/80 dark:border-slate-700 bg-white/90 dark:bg-slate-800/90 text-xs sm:text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#630ED4]"></select>
          <div class="flex gap-1 p-1 glass-sub rounded-full shrink-0">
            <button id="btn-subtab-q" type="button" class="px-3.5 py-1.5 rounded-full text-xs font-bold bg-[#630ED4] text-white transition cursor-pointer">Savollar (<span id="adm-q-count">0</span>)</button>
            <button id="btn-subtab-g" type="button" class="px-3.5 py-1.5 rounded-full text-xs font-bold text-slate-600 dark:text-slate-300 transition cursor-pointer">Konspekt (<span id="adm-g-count">0</span>)</button>
          </div>
        </div>

        <!-- Questions Sub-tab -->
        <div id="adm-panel-q" class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div class="lg:col-span-5 lg:sticky lg:top-20 space-y-4">
            <form id="form-q-crud" class="glass-card rounded-2xl p-5 space-y-3">
              <div class="flex items-center justify-between">
                <h2 id="q-form-title" class="text-base font-extrabold text-slate-900 dark:text-white">Yangi savol qo‘shish</h2>
                <button id="btn-q-cancel" type="button" class="hidden text-xs font-semibold text-slate-500 hover:underline">Bekor qilish</button>
              </div>
              <input id="adm-q-edit-id" type="hidden" value="">
              <div>
                <label class="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Bo‘lim nomi</label>
                <input id="adm-q-cat" type="text" required placeholder="Asoslar" class="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-800/80 text-sm">
              </div>
              <div>
                <label class="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Savol matni</label>
                <textarea id="adm-q-text" rows="2" required placeholder="Savolni yozing..." class="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-800/80 text-sm"></textarea>
              </div>
              <div class="space-y-2">
                <input id="adm-q-a" type="text" required placeholder="Variant A" class="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-800/80 text-sm">
                <input id="adm-q-b" type="text" required placeholder="Variant B" class="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-800/80 text-sm">
                <input id="adm-q-c" type="text" required placeholder="Variant C" class="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-800/80 text-sm">
                <input id="adm-q-d" type="text" required placeholder="Variant D" class="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-800/80 text-sm">
              </div>
              <div>
                <label class="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">To‘g‘ri javob</label>
                <select id="adm-q-ans" class="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-800/80 text-sm">
                  <option value="0">A</option>
                  <option value="1">B</option>
                  <option value="2">C</option>
                  <option value="3">D</option>
                </select>
              </div>
              <div>
                <label class="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Izoh (Explanation)</label>
                <textarea id="adm-q-exp" rows="2" required placeholder="Tushuntirish..." class="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-800/80 text-sm"></textarea>
              </div>
              <button type="submit" class="w-full py-2.5 rounded-xl text-sm font-bold bg-violet-600 hover:bg-violet-700 text-white transition">Savolni saqlash</button>
            </form>

            <div class="glass-card rounded-2xl p-5 space-y-2">
              <div class="text-xs font-bold uppercase tracking-wider text-slate-500">JSON massivdan qo‘shish</div>
              <textarea id="adm-q-json" rows="3" placeholder='[{"catLabel":"Asoslar","q":"...","opts":["A","B","C","D"],"ans":0,"exp":"..."}]' class="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-800/80 text-xs font-mono"></textarea>
              <button id="btn-import-json" type="button" class="w-full py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white transition">JSON dan import qilish</button>
            </div>
          </div>

          <div class="lg:col-span-7 space-y-2.5">
            <div class="glass-card rounded-2xl px-3.5 py-2.5 flex flex-wrap items-center gap-2">
              <div class="flex items-center gap-1.5 flex-1 min-w-[160px] glass-sub px-2.5 py-1.5 rounded-xl">
                <span class="material-symbols-outlined text-[16px] text-slate-400 shrink-0">search</span>
                <input id="adm-q-search" type="search" autocomplete="off" placeholder="Savol yoki javobdan qidirish..." class="bg-transparent border-0 p-0 text-xs font-medium text-slate-900 dark:text-white placeholder:text-slate-400 focus:ring-0 focus:outline-none w-full">
              </div>
              <select id="adm-q-cat-filter" class="px-3 py-1.5 rounded-xl border border-slate-300/80 dark:border-slate-700 bg-white/90 dark:bg-slate-800/90 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#630ED4] max-w-[180px]">
                <option value="all">Barcha bo‘limlar</option>
              </select>
            </div>
            <div id="admin-questions-list" class="max-h-[calc(100vh-260px)] overflow-y-auto pr-1 space-y-2.5"></div>
          </div>
        </div>

        <!-- Glossary Sub-tab -->
        <div id="adm-panel-g" class="hidden grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <form id="form-g-crud" class="lg:col-span-5 lg:sticky lg:top-20 glass-card rounded-2xl p-5 space-y-3 h-fit">
            <div class="flex items-center justify-between">
              <h2 id="g-form-title" class="text-base font-extrabold text-slate-900 dark:text-white">Yangi atama</h2>
              <button id="btn-g-cancel" type="button" class="hidden text-xs font-semibold text-slate-500 hover:underline">Bekor qilish</button>
            </div>
            <input id="adm-g-edit-idx" type="hidden" value="">
            <div>
              <label class="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Atama</label>
              <input id="adm-g-term" type="text" required placeholder="RAM" class="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-800/80 text-sm">
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Ta’rif</label>
              <textarea id="adm-g-def" rows="3" required placeholder="Tezkor xotira..." class="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-800/80 text-sm"></textarea>
            </div>
            <button type="submit" class="w-full py-2.5 rounded-full text-sm font-bold bg-[#630ED4] hover:bg-[#7C3AED] text-white transition cursor-pointer">Saqlash</button>
          </form>
          <div class="lg:col-span-7 space-y-2.5">
            <div id="admin-glossary-list" class="max-h-[calc(100vh-240px)] overflow-y-auto pr-1 space-y-2"></div>
          </div>
        </div>
      </div>

      <!-- ADMIN TAB 4: ANNOUNCEMENTS (SITE + TELEGRAM BOT) -->
      <div id="admin-sec-announcements" class="hidden grid grid-cols-1 lg:grid-cols-5 gap-6">
        <form id="form-send-announcement" class="lg:col-span-2 glass-card rounded-2xl p-5 space-y-3.5 h-fit">
          <h2 class="text-base font-extrabold text-slate-900 dark:text-white">Xabar yuborish</h2>
          <div>
            <label class="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Sarlavha</label>
            <input id="ann-title" type="text" required placeholder="Masalan: Yangi fan qo'shildi!" class="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-800/80 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500">
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Xabar matni</label>
            <textarea id="ann-body" rows="4" required placeholder="Foydalanuvchilarga yuboriladigan matn..." class="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-800/80 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"></textarea>
          </div>
          <div class="space-y-2 pt-1">
            <label class="flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 cursor-pointer">
              <input id="ann-send-site" type="checkbox" checked class="w-4 h-4 rounded text-violet-600 focus:ring-violet-500">
              Saytdagi Xabarlar bo'limiga joylash
            </label>
            <label class="flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 cursor-pointer">
              <input id="ann-send-tg" type="checkbox" class="w-4 h-4 rounded text-sky-600 focus:ring-sky-500">
              Telegram botga ham yuborish
            </label>
          </div>
          <div id="ann-worker-wrap" class="hidden space-y-2.5">
            <div class="grid grid-cols-2 gap-2">
              <div>
                <label class="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">Yo‘nalish (ixtiyoriy)</label>
                <select id="ann-tg-faculty" class="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-800/80 text-xs font-semibold">
                  <option value="">Barchasi</option>
                  <option value="CYB">CYB</option><option value="CEN">CEN</option>
                  <option value="INS">INS</option><option value="SWE">SWE</option>
                  <option value="ECO">ECO</option><option value="MNG">MNG</option>
                  <option value="LAW">LAW</option>
                </select>
              </div>
              <div>
                <label class="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">Guruh (ixtiyoriy)</label>
                <div class="flex gap-1.5">
                  <input id="ann-tg-group" type="text" placeholder="CEN26-101" class="w-full min-w-0 px-2.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-800/80 text-xs font-semibold uppercase">
                  <button id="btn-check-tg-audience" type="button" class="shrink-0 px-3 py-2 rounded-xl text-xs font-bold bg-sky-600 hover:bg-sky-700 text-white transition">Soni</button>
                </div>
              </div>
            </div>
            <div id="ann-audience-box" class="hidden rounded-xl border border-sky-200 dark:border-sky-800/70 bg-sky-50/70 dark:bg-sky-950/40 p-2.5 text-xs"></div>
          </div>
          <button id="btn-submit-announcement" type="submit" class="w-full py-2.5 rounded-xl text-sm font-bold bg-violet-600 hover:bg-violet-700 text-white transition shadow-sm">
            Xabarni yuborish
          </button>
        </form>
        <div class="lg:col-span-3 space-y-5">
          <!-- Telegram Broadcast Delivery Report (Persistent - Failed/Blocked Focus) -->
          <div id="tg-delivery-report" class="hidden glass-card rounded-2xl p-5 space-y-3.5">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <h2 class="text-base font-extrabold text-slate-900 dark:text-white">Telegram yuborish hisoboti</h2>
              <div class="flex items-center gap-2">
                <button id="btn-export-tg-report" type="button" class="px-2.5 py-1 rounded-lg text-xs font-bold bg-slate-200/80 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-300/80 dark:hover:bg-slate-700 transition">Bormaganlar CSV</button>
                <button id="btn-close-tg-report" type="button" class="text-xs font-bold text-slate-500 hover:text-slate-700 dark:hover:text-slate-300">Yopish</button>
              </div>
            </div>
            <div id="tg-report-summary" class="grid grid-cols-2 sm:grid-cols-4 gap-2"></div>
            <div id="tg-report-failed-bar" class="flex flex-wrap items-center justify-between gap-2">
              <div class="text-xs font-bold text-rose-600 dark:text-rose-400">Yetib bormaganlar ro'yxati</div>
              <input id="tg-report-search" type="text" placeholder="Ism, @username yoki ID qidirish..." class="w-full sm:w-56 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-800/80 text-xs focus:outline-none focus:ring-2 focus:ring-violet-500">
            </div>
            <div id="tg-report-list" class="max-h-80 overflow-y-auto space-y-1.5 pr-1"></div>
          </div>

          <div class="glass-card rounded-2xl p-5">
            <div class="flex items-center justify-between mb-3">
              <h2 class="text-base font-extrabold text-slate-900 dark:text-white">Yuborilgan xabarlar</h2>
              <button id="btn-refresh-ann-admin" type="button" class="text-xs font-bold text-violet-600 dark:text-violet-400 hover:underline">Yangilash</button>
            </div>
            <div id="admin-announcements-list" class="space-y-3"></div>
          </div>
        </div>

        <!-- Bot Commands Manager (/start, /start_linked, /help, /web, ...) -->
        <div class="lg:col-span-5 glass-card rounded-2xl p-5 space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 class="text-base font-extrabold text-slate-900 dark:text-white">🤖 Telegram bot buyruqlari</h2>
              <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Qaysi buyruqda (<code class="font-mono">/start</code>, <code class="font-mono">/help</code>, <code class="font-mono">/web</code>...) qanday javob chiqishini boshqaring</p>
            </div>
          </div>
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <form id="form-adm-bot-cmd" class="lg:col-span-5 glass-sub rounded-2xl p-4 space-y-3">
              <div class="flex items-center justify-between gap-2">
                <h3 id="adm-bot-cmd-form-title" class="text-sm font-extrabold text-slate-900 dark:text-white">Buyruq qo‘shish / tahrirlash</h3>
                <button id="btn-adm-bot-cmd-cancel" type="button" class="hidden text-xs font-bold text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer">Bekor qilish</button>
              </div>
              <div>
                <label class="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">Buyruq (masalan: /help, /web)</label>
                <input id="adm-bot-cmd-name" type="text" required placeholder="/help" class="w-full px-3 py-2 rounded-xl border border-slate-300/80 dark:border-slate-700 bg-white/90 dark:bg-slate-800/90 text-xs sm:text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#630ED4]">
              </div>
              <div>
                <div class="flex flex-wrap items-center justify-between gap-1.5 mb-1">
                  <label class="block text-xs font-bold text-slate-600 dark:text-slate-400">Bot javob matni</label>
                  <div class="flex items-center gap-1 flex-wrap">
                    <button type="button" data-bot-insert="web" class="px-2 py-0.5 rounded-md text-[10px] font-bold bg-violet-500/10 text-[#630ED4] dark:text-violet-300 hover:bg-violet-500/20 transition cursor-pointer">+ 🌐 Web</button>
                    <button type="button" data-bot-insert="install" class="px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/20 transition cursor-pointer">+ 📲 Ilova</button>
                    <button type="button" data-bot-insert="link" class="px-2 py-0.5 rounded-md text-[10px] font-bold bg-sky-500/10 text-sky-700 dark:text-sky-300 hover:bg-sky-500/20 transition cursor-pointer">+ 🔗 Link</button>
                  </div>
                </div>
                <textarea id="adm-bot-cmd-text" rows="5" required placeholder="Bot foydalanuvchiga yuboradigan matn..." class="w-full px-3 py-2 rounded-xl border border-slate-300/80 dark:border-slate-700 bg-white/90 dark:bg-slate-800/90 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#630ED4]"></textarea>
                <p class="text-[10px] text-slate-500 dark:text-slate-400 mt-1">Bosiladigan matnli havola: <code class="font-mono">[Matn](https://...)</code> · Qalin: <code class="font-mono">**matn**</code></p>
              </div>
              <label class="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer">
                <input id="adm-bot-cmd-btns" type="checkbox" checked class="rounded text-[#630ED4] focus:ring-[#630ED4]">
                <span>«📲 Ilovani o‘rnatish» va «🌐 Web (PC)» tugmalarini ko‘rsatish</span>
              </label>
              <button type="submit" class="w-full py-2 rounded-xl text-xs sm:text-sm font-bold bg-[#630ED4] hover:bg-[#7C3AED] text-white transition cursor-pointer">Saqlash</button>
            </form>
            <div id="adm-bot-cmd-list" class="lg:col-span-7 space-y-2.5"></div>
          </div>
        </div>
      </div>

      <!-- ADMIN TAB 5: BILLBOARD / CAROUSEL BANNER MANAGER -->
      <div id="admin-sec-billboard" class="hidden grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form id="form-adm-bb-slide" class="lg:col-span-5 glass-card rounded-2xl p-5 space-y-3.5">
          <div class="flex items-center justify-between gap-2">
            <h3 id="adm-bb-form-title" class="text-base font-extrabold text-slate-900 dark:text-white">Yangi banner qo‘shish</h3>
            <button id="btn-adm-bb-cancel" type="button" class="hidden text-xs font-bold text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer">Bekor qilish</button>
          </div>
          <div class="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-200/70 dark:bg-slate-800/80">
            <button id="btn-adm-bb-mode-image" type="button" class="py-2 rounded-lg text-xs font-extrabold transition cursor-pointer bg-[#630ED4] text-white shadow-sm">Rasm / Infografika</button>
            <button id="btn-adm-bb-mode-interactive" type="button" class="py-2 rounded-lg text-xs font-extrabold transition cursor-pointer text-slate-600 dark:text-slate-300">Interaktiv e‘lon</button>
          </div>
          <div id="adm-bb-preview"></div>
          <div class="space-y-1.5">
            <div class="flex items-center justify-between gap-2">
              <label class="block text-xs font-bold text-slate-600 dark:text-slate-400">Fon / Banner rasmi (16:9)</label>
              <button id="btn-adm-bb-clear-img" type="button" class="hidden text-[11px] font-bold text-rose-600 dark:text-rose-400 hover:underline cursor-pointer">Rasmni o‘chirish</button>
            </div>
            <label class="w-full px-3.5 py-2.5 rounded-xl border border-dashed border-violet-400/60 bg-violet-500/5 hover:bg-violet-500/10 text-xs font-bold text-violet-700 dark:text-violet-300 flex items-center justify-center gap-2 transition cursor-pointer">
              <span class="material-symbols-outlined text-[18px]">add_photo_alternate</span>
              <span>Rasm tanlash (JPG, PNG, WebP)</span>
              <input id="adm-bb-file" type="file" accept="image/*" class="hidden">
            </label>
            <p id="adm-bb-file-status" class="text-[11px] text-slate-500 dark:text-slate-400">16:9 keng rasm yuklang (avtomatik WebP formatga siqiladi)</p>
          </div>

          <!-- Mode 1: Pure Image / Infographic + optional URL -->
          <div id="adm-bb-image-fields" class="space-y-3">
            <div>
              <label class="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">Havola / URL (ixtiyoriy — rasm bosilganda ochiladi)</label>
              <input id="adm-bb-url" type="url" placeholder="https://..." class="w-full px-3 py-2 rounded-xl border border-slate-300/80 dark:border-slate-700 bg-white/90 dark:bg-slate-800/90 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-[#630ED4]">
            </div>
            <div>
              <label class="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">Ichki nom (faqat admin ro‘yxati uchun, rasmga yozilmaydi)</label>
              <input id="adm-bb-img-label" type="text" placeholder="Masalan: Bahorgi aksiya" class="w-full px-3 py-2 rounded-xl border border-slate-300/80 dark:border-slate-700 bg-white/90 dark:bg-slate-800/90 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#630ED4]">
            </div>
          </div>

          <!-- Mode 2: Interactive Announcement Slide -->
          <div id="adm-bb-interactive-fields" class="hidden space-y-3">
            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">Nishon (Badge)</label>
                <input id="adm-bb-badge" type="text" placeholder="E‘LON · YANGILIK" class="w-full px-3 py-2 rounded-xl border border-slate-300/80 dark:border-slate-700 bg-white/90 dark:bg-slate-800/90 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#630ED4]">
              </div>
              <div>
                <label class="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">Rang palitrasi</label>
                <select id="adm-bb-theme" class="w-full px-3 py-2 rounded-xl border border-slate-300/80 dark:border-slate-700 bg-white/90 dark:bg-slate-800/90 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#630ED4]">
                  <option value="violet">Binafsha (Violet)</option>
                  <option value="cyan">Moviy (Cyan)</option>
                  <option value="amber">Oltin (Amber)</option>
                  <option value="coffee">Kofe (Espresso)</option>
                  <option value="emerald">Yashil (Emerald)</option>
                  <option value="rose">Pushti (Rose)</option>
                </select>
              </div>
            </div>
            <div>
              <label class="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">Sarlavha</label>
              <input id="adm-bb-title" type="text" placeholder="Yangi semestr testlari tayyor!" class="w-full px-3 py-2 rounded-xl border border-slate-300/80 dark:border-slate-700 bg-white/90 dark:bg-slate-800/90 text-sm focus:outline-none focus:ring-2 focus:ring-[#630ED4]">
            </div>
            <div>
              <label class="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">Qisqa tavsif</label>
              <textarea id="adm-bb-subtitle" rows="2" placeholder="Qisqa tushuntirish yoki e‘lon matni..." class="w-full px-3 py-2 rounded-xl border border-slate-300/80 dark:border-slate-700 bg-white/90 dark:bg-slate-800/90 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#630ED4]"></textarea>
            </div>
            <div>
              <label class="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">Tugma harakati</label>
              <select id="adm-bb-cta-type" class="w-full px-3 py-2 rounded-xl border border-slate-300/80 dark:border-slate-700 bg-white/90 dark:bg-slate-800/90 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#630ED4]">
                <option value="none">Tugmasiz</option>
                <option value="url">Tashqi havola (URL)</option>
                <option value="view">Bo‘limga o‘tish</option>
                <option value="brain-game">Brain Game o‘yini</option>
                <option value="subject">Fan sahifasi</option>
                <option value="hof">Shon-sharaf zali</option>
                <option value="coffee">Kofe oynasi</option>
              </select>
            </div>
            <div id="adm-bb-cta-fields" class="hidden grid grid-cols-2 gap-3">
              <div>
                <label class="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">Tugma matni</label>
                <input id="adm-bb-cta-label" type="text" placeholder="Batafsil" class="w-full px-3 py-2 rounded-xl border border-slate-300/80 dark:border-slate-700 bg-white/90 dark:bg-slate-800/90 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#630ED4]">
              </div>
              <div>
                <label class="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">Manzil / Target</label>
                <input id="adm-bb-cta-target" type="text" placeholder="https://..." class="w-full px-3 py-2 rounded-xl border border-slate-300/80 dark:border-slate-700 bg-white/90 dark:bg-slate-800/90 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-[#630ED4]">
              </div>
            </div>
          </div>

          <label class="inline-flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer">
            <input id="adm-bb-enabled" type="checkbox" checked class="w-4 h-4 accent-[#630ED4]">
            Faol (ko‘rinsin)
          </label>
          <button type="submit" class="w-full py-2.5 rounded-full text-sm font-bold bg-[#630ED4] hover:bg-[#7C3AED] text-white transition cursor-pointer">Bannerni saqlash</button>
        </form>

        <div class="lg:col-span-7 space-y-5">
          <!-- Built-in Interactive Slides Toggles -->
          <div class="glass-card rounded-2xl p-5 space-y-3.5">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 class="text-base font-extrabold text-slate-900 dark:text-white">Interaktiv avtomatik slaydlar</h3>
                <p class="text-xs text-slate-500 dark:text-slate-400">Foydalanuvchi jarayoni, tasodifiy o‘yin va haftalik g‘oliblar avtomatik yangilanadi</p>
              </div>
              <select id="adm-bb-speed" class="px-3 py-1.5 rounded-xl border border-slate-300/80 dark:border-slate-700 bg-white/90 dark:bg-slate-800/90 text-xs font-bold">
                <option value="5">5 soniya</option>
                <option value="6.5" selected>6.5 soniya</option>
                <option value="8">8 soniya</option>
                <option value="10">10 soniya</option>
              </select>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <label class="glass-sub rounded-xl px-3.5 py-2.5 flex items-center gap-2.5 text-xs font-bold text-slate-800 dark:text-slate-100 cursor-pointer">
                <input id="adm-bb-inc-continue" type="checkbox" checked class="w-4 h-4 accent-[#630ED4]">
                <span>Oxirgi test (Continue)</span>
              </label>
              <label class="glass-sub rounded-xl px-3.5 py-2.5 flex items-center gap-2.5 text-xs font-bold text-slate-800 dark:text-slate-100 cursor-pointer">
                <input id="adm-bb-inc-brain" type="checkbox" checked class="w-4 h-4 accent-[#630ED4]">
                <span>Brain Games (Random yangi o‘yin)</span>
              </label>
              <label class="glass-sub rounded-xl px-3.5 py-2.5 flex items-center gap-2.5 text-xs font-bold text-slate-800 dark:text-slate-100 cursor-pointer">
                <input id="adm-bb-inc-hof" type="checkbox" checked class="w-4 h-4 accent-[#630ED4]">
                <span>Hall of Fame (Haftalik g‘oliblar)</span>
              </label>
              <label class="glass-sub rounded-xl px-3.5 py-2.5 flex items-center gap-2.5 text-xs font-bold text-slate-800 dark:text-slate-100 cursor-pointer">
                <input id="adm-bb-inc-coffee" type="checkbox" checked class="w-4 h-4 accent-[#630ED4]">
                <span>Share a cup of COFFEE!</span>
              </label>
            </div>
            <button id="btn-adm-bb-save-settings" type="button" class="px-5 py-2 rounded-full text-xs font-bold bg-[#630ED4] hover:bg-[#7C3AED] text-white transition cursor-pointer">Sozlamalarni saqlash</button>
          </div>

          <!-- Custom Slides List -->
          <div class="glass-card rounded-2xl p-5 space-y-3">
            <div>
              <h3 class="text-base font-extrabold text-slate-900 dark:text-white">Maxsus bannerlar va infografikalar</h3>
              <p class="text-xs text-slate-500 dark:text-slate-400">Interaktiv slaydlardan keyin shu tartibda ko‘rsatiladi</p>
            </div>
            <div id="adm-bb-list" class="space-y-2.5"></div>
          </div>
        </div>
      </div>
    </section>
`;

export const ADMIN_MODALS_HTML = `    <!-- Admin Confirm Delete Modal -->
    <div id="admin-confirm-modal" class="hidden fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-md flex items-center justify-center p-4">
      <div class="glass-card rounded-2xl max-w-sm w-full p-6 text-center fade-in">
        <div class="w-12 h-12 rounded-2xl bg-rose-100/80 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center mx-auto mb-3">
          <svg class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2"><path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
        </div>
        <h3 id="adm-confirm-title" class="text-lg font-extrabold text-slate-900 dark:text-white">O‘chirishni tasdiqlang</h3>
        <p id="adm-confirm-desc" class="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-2"></p>
        <div class="mt-5 flex gap-2">
          <button id="btn-adm-confirm-cancel" type="button" class="flex-1 py-2.5 rounded-xl text-sm font-semibold glass-sub text-slate-700 dark:text-slate-200 transition">Bekor qilish</button>
          <button id="btn-adm-confirm-ok" type="button" class="flex-1 py-2.5 rounded-xl text-sm font-bold bg-rose-600 hover:bg-rose-700 text-white transition">O‘chirish</button>
        </div>
      </div>
    </div>

    <!-- Admin JSON Selective Export / Import Modal -->
    <div id="admin-import-modal" class="hidden fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-md flex items-center justify-center p-4">
      <div class="glass-card rounded-2xl max-w-lg w-full max-h-[85vh] flex flex-col p-6 fade-in">
        <div class="flex items-center justify-between mb-3 shrink-0">
          <h3 id="adm-imp-title" class="text-lg font-extrabold text-slate-900 dark:text-white">JSON import tekshiruvi</h3>
          <button id="btn-adm-imp-close" type="button" class="w-7 h-7 rounded-lg flex items-center justify-center glass-icon-btn text-slate-600 dark:text-slate-300 font-bold text-xs cursor-pointer">✕</button>
        </div>
        <div id="adm-imp-summary" class="space-y-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300 mb-4 overflow-y-auto pr-1 flex-1"></div>
        <div class="flex gap-2 shrink-0">
          <button id="btn-adm-imp-cancel" type="button" class="flex-1 py-2.5 rounded-xl text-sm font-semibold glass-sub text-slate-700 dark:text-slate-200 transition cursor-pointer">Bekor qilish</button>
          <button id="btn-adm-imp-confirm" type="button" class="flex-1 py-2.5 rounded-xl text-sm font-bold bg-violet-600 hover:bg-violet-700 text-white transition cursor-pointer">Tasdiqlash</button>
        </div>
      </div>
    </div>
`;
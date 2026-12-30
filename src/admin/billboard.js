// Admin Panel — Billboard / Carousel Banner Manager
// Dedicated Firestore collections: `billboard_config/main` & `billboard_slides/{id}`
// Supports two distinct banner modes:
//   1) `image`: Pure full-bleed 16:9 image/infographic + optional click URL (no text/button overlays)
//   2) `interactive`: Overlay badge, title, subtitle, palette, CTA button + background image

import { db, doc, setDoc, deleteDoc, serverTimestamp } from '../shared/firebase.js';
import { isAdmin, app } from '../shared/state.js';
import { escapeHtml } from '../shared/utils.js';
import {
  BILLBOARD_CFG_COL,
  BILLBOARD_CFG_ID,
  BILLBOARD_SLIDES_COL,
  getBillboardConfig,
  reloadBillboardConfig,
  renderCustomSlideInner,
  sanitizeImageSrc
} from '../shared/billboard.js';

const TARGET_HINTS = {
  none: 'Tugmasiz',
  url: 'https://...',
  view: 'leaderboard, brain-games yoki profile',
  'brain-game': 'O‘yin ID (masalan: zip, akari, calcudoku, nim)',
  subject: 'Fan ID (masalan: it-1, prog-1)',
  hof: 'Shon-sharaf zali oynasini ochadi',
  coffee: 'Kofe oynasini ochadi'
};

// Client-side 16:9 cover crop + crisp WebP compression (max ~120 KB)
function compressImageToWebp(file, targetW = 960, targetH = 540, quality = 0.84) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Rasmni o‘qib bo‘lmadi'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Noto‘g‘ri rasm formati'));
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        const srcRatio = img.width / img.height;
        const dstRatio = targetW / targetH;
        let sx = 0, sy = 0, sw = img.width, sh = img.height;
        if (srcRatio > dstRatio) {
          sw = img.height * dstRatio;
          sx = (img.width - sw) / 2;
        } else {
          sh = img.width / dstRatio;
          sy = (img.height - sh) / 2;
        }
        ctx.drawImage(img, sx, sy, sw, sh, 0, 0, targetW, targetH);
        let dataUrl = canvas.toDataURL('image/webp', quality);
        if (!dataUrl.startsWith('data:image/webp')) {
          dataUrl = canvas.toDataURL('image/jpeg', quality);
        }
        if (dataUrl.length > 750000) {
          dataUrl = canvas.toDataURL('image/webp', 0.68);
        }
        resolve(dataUrl);
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

export function initAdminBillboard({ showAdminMsg }) {
  let editingId = null;
  let currentMode = 'image'; // 'image' | 'interactive'
  let currentImageSrc = '';

  const $ = (id) => document.getElementById(id);

  function setMode(mode) {
    currentMode = mode === 'interactive' ? 'interactive' : 'image';
    const isInter = currentMode === 'interactive';
    const btnImg = $('btn-adm-bb-mode-image');
    const btnInt = $('btn-adm-bb-mode-interactive');
    const activeCls = 'py-2 rounded-lg text-xs font-extrabold transition cursor-pointer bg-[#630ED4] text-white shadow-sm';
    const idleCls = 'py-2 rounded-lg text-xs font-extrabold transition cursor-pointer text-slate-600 dark:text-slate-300';
    if (btnImg) btnImg.className = isInter ? idleCls : activeCls;
    if (btnInt) btnInt.className = isInter ? activeCls : idleCls;
    $('adm-bb-image-fields')?.classList.toggle('hidden', isInter);
    $('adm-bb-interactive-fields')?.classList.toggle('hidden', !isInter);
    renderPreview();
  }

  function updateTargetHint() {
    const type = $('adm-bb-cta-type')?.value || 'none';
    const targetInput = $('adm-bb-cta-target');
    const labelInput = $('adm-bb-cta-label');
    const ctaFields = $('adm-bb-cta-fields');
    if (ctaFields) ctaFields.classList.toggle('hidden', type === 'none');
    if (targetInput) {
      targetInput.placeholder = TARGET_HINTS[type] || '';
      const noTargetNeeded = type === 'none' || type === 'hof' || type === 'coffee';
      targetInput.disabled = noTargetNeeded;
      if (noTargetNeeded) targetInput.value = '';
    }
    if (labelInput && !labelInput.value.trim() && type !== 'none') {
      if (type === 'hof') labelInput.value = 'Shon-sharaf zali';
      else if (type === 'coffee') labelInput.value = 'Kofe ulashish';
      else if (type === 'brain-game') labelInput.value = 'Hozir sinab ko‘rish';
      else if (type === 'view') labelInput.value = 'Ko‘rish';
    }
    renderPreview();
  }

  function renderPreview() {
    const box = $('adm-bb-preview');
    if (!box) return;
    const draft = currentMode === 'interactive'
      ? {
          mode: 'interactive',
          badge: ($('adm-bb-badge')?.value || '').trim() || 'E‘LON · STUDYPREP',
          title: ($('adm-bb-title')?.value || '').trim() || 'E‘lon sarlavhasi',
          subtitle: ($('adm-bb-subtitle')?.value || '').trim() || 'Qisqa tavsif shu yerda ko‘rinadi.',
          imageSrc: currentImageSrc,
          theme: $('adm-bb-theme')?.value || 'violet',
          ctaType: $('adm-bb-cta-type')?.value || 'none',
          ctaLabel: ($('adm-bb-cta-label')?.value || '').trim(),
          ctaTarget: ($('adm-bb-cta-target')?.value || '').trim()
        }
      : {
          mode: 'image',
          title: ($('adm-bb-img-label')?.value || '').trim(),
          imageSrc: currentImageSrc,
          linkUrl: ($('adm-bb-url')?.value || '').trim()
        };
    box.innerHTML = `
      <div class="relative rounded-2xl overflow-hidden aspect-[16/9] w-full text-white border border-white/10 bg-slate-950/60">
        ${renderCustomSlideInner(draft, { isMobile: true })}
      </div>`;
  }

  function updateFileStatus(text) {
    const st = $('adm-bb-file-status');
    if (st) st.textContent = text;
    const clearBtn = $('btn-adm-bb-clear-img');
    if (clearBtn) clearBtn.classList.toggle('hidden', !currentImageSrc);
  }

  function clearUploadedImage() {
    currentImageSrc = '';
    const fileInput = $('adm-bb-file');
    if (fileInput) fileInput.value = '';
    updateFileStatus('Rasm olib tashlandi. Yangi 16:9 rasm yuklang.');
    renderPreview();
  }

  function resetForm() {
    editingId = null;
    currentImageSrc = '';
    $('form-adm-bb-slide')?.reset();
    const fileInput = $('adm-bb-file');
    if (fileInput) fileInput.value = '';
    if ($('adm-bb-theme')) $('adm-bb-theme').value = 'violet';
    if ($('adm-bb-cta-type')) $('adm-bb-cta-type').value = 'none';
    if ($('adm-bb-enabled')) $('adm-bb-enabled').checked = true;
    if ($('adm-bb-form-title')) $('adm-bb-form-title').textContent = 'Yangi banner qo‘shish';
    if ($('btn-adm-bb-cancel')) $('btn-adm-bb-cancel').classList.add('hidden');
    updateFileStatus('16:9 keng rasm yuklang (avtomatik WebP formatga siqiladi)');
    setMode('image');
    updateTargetHint();
  }

  function populateFormForEdit(slide) {
    editingId = slide.id;
    currentImageSrc = sanitizeImageSrc(slide.imageSrc || '');
    const fileInput = $('adm-bb-file');
    if (fileInput) fileInput.value = '';
    const mode = slide.mode === 'interactive' ? 'interactive' : 'image';
    if (mode === 'interactive') {
      if ($('adm-bb-badge')) $('adm-bb-badge').value = slide.badge || '';
      if ($('adm-bb-title')) $('adm-bb-title').value = slide.title || '';
      if ($('adm-bb-subtitle')) $('adm-bb-subtitle').value = slide.subtitle || '';
      if ($('adm-bb-theme')) $('adm-bb-theme').value = slide.theme || 'violet';
      if ($('adm-bb-cta-type')) $('adm-bb-cta-type').value = slide.ctaType || 'none';
      if ($('adm-bb-cta-label')) $('adm-bb-cta-label').value = slide.ctaLabel || '';
      if ($('adm-bb-cta-target')) $('adm-bb-cta-target').value = slide.ctaTarget || '';
    } else {
      if ($('adm-bb-img-label')) $('adm-bb-img-label').value = slide.title || '';
      if ($('adm-bb-url')) $('adm-bb-url').value = slide.linkUrl || '';
    }
    if ($('adm-bb-enabled')) $('adm-bb-enabled').checked = slide.enabled !== false;
    if ($('adm-bb-form-title')) $('adm-bb-form-title').textContent = 'Bannerni tahrirlash';
    if ($('btn-adm-bb-cancel')) $('btn-adm-bb-cancel').classList.remove('hidden');
    updateFileStatus(currentImageSrc ? 'Rasm yuklangan (almashtirish yoki o‘chirish mumkin)' : 'Rasm tanlanmagan');
    setMode(mode);
    updateTargetHint();
    $('form-adm-bb-slide')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function renderAdminBillboard() {
    const cfg = getBillboardConfig();
    const b = cfg.builtins || {};
    if ($('adm-bb-inc-continue')) $('adm-bb-inc-continue').checked = b.continue !== false;
    if ($('adm-bb-inc-brain')) $('adm-bb-inc-brain').checked = b.brain_random !== false;
    if ($('adm-bb-inc-hof')) $('adm-bb-inc-hof').checked = b.hof_weekly !== false;
    if ($('adm-bb-inc-coffee')) $('adm-bb-inc-coffee').checked = b.coffee !== false;
    if ($('adm-bb-speed')) $('adm-bb-speed').value = String(cfg.autoAdvanceSec || 6.5);

    const listEl = $('adm-bb-list');
    if (!listEl) return;
    const slides = cfg.customSlides || [];
    if (!slides.length) {
      listEl.innerHTML = `<p class="text-xs text-slate-500 dark:text-slate-400 py-3">Hozircha maxsus bannerlar qo‘shilmagan. Chapdagi forma orqali rasm/infografika yoki interaktiv e‘lon qo‘shing.</p>`;
      return;
    }

    listEl.innerHTML = slides.map((s, idx) => {
      const isInter = s.mode === 'interactive';
      const subInfo = isInter
        ? (s.subtitle || (s.ctaLabel ? `Tugma: ${s.ctaLabel}` : 'Interaktiv e‘lon'))
        : (s.linkUrl || 'Faqat rasm (havolasiz)');
      return `
        <div class="glass-sub rounded-xl p-3 flex items-center gap-3">
          <img src="${escapeHtml(s.imageSrc || '/assets/billboard/billboard-continue.webp')}" alt="" class="w-20 h-11 rounded-lg object-cover shrink-0 border border-white/10" />
          <div class="min-w-0 flex-1">
            <div class="flex items-center gap-1.5 flex-wrap">
              <span class="font-bold text-xs sm:text-sm text-slate-900 dark:text-white truncate">${escapeHtml(s.title || `Banner #${idx + 1}`)}</span>
              <span class="px-1.5 py-0.5 rounded text-[10px] font-bold ${isInter ? 'bg-violet-500/15 text-violet-600 dark:text-violet-300' : 'bg-sky-500/15 text-sky-600 dark:text-sky-300'}">${isInter ? 'Interaktiv' : 'Rasm'}</span>
              <span class="px-1.5 py-0.5 rounded text-[10px] font-bold ${s.enabled ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300' : 'bg-slate-500/15 text-slate-500'}">${s.enabled ? 'Faol' : 'Yashirin'}</span>
            </div>
            <p class="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">${escapeHtml(subInfo)}</p>
          </div>
          <div class="flex items-center gap-1 shrink-0">
            <button type="button" data-bb-move-up="${idx}" ${idx === 0 ? 'disabled' : ''} class="w-7 h-7 rounded-lg glass-card text-xs font-bold disabled:opacity-35 cursor-pointer" title="Yuqoriga">↑</button>
            <button type="button" data-bb-move-down="${idx}" ${idx === slides.length - 1 ? 'disabled' : ''} class="w-7 h-7 rounded-lg glass-card text-xs font-bold disabled:opacity-35 cursor-pointer" title="Pastga">↓</button>
            <button type="button" data-bb-toggle="${escapeHtml(s.id)}" class="px-2 py-1 rounded-lg glass-card text-[11px] font-bold text-slate-700 dark:text-slate-200 cursor-pointer">${s.enabled ? 'Yashirish' : 'Yoqish'}</button>
            <button type="button" data-bb-edit="${escapeHtml(s.id)}" class="px-2 py-1 rounded-lg bg-violet-500/15 text-violet-700 dark:text-violet-300 text-[11px] font-bold cursor-pointer">Tahrir</button>
            <button type="button" data-bb-del="${escapeHtml(s.id)}" class="px-2 py-1 rounded-lg bg-rose-500/15 text-rose-600 dark:text-rose-300 text-[11px] font-bold cursor-pointer">O‘chirish</button>
          </div>
        </div>`;
    }).join('');
  }

  // Mode switcher
  $('btn-adm-bb-mode-image')?.addEventListener('click', () => setMode('image'));
  $('btn-adm-bb-mode-interactive')?.addEventListener('click', () => setMode('interactive'));

  // Direct image upload handler
  $('adm-bb-file')?.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showAdminMsg('Faqat rasm fayli (.jpg, .png, .webp) yuklash mumkin.', false);
      return;
    }
    try {
      updateFileStatus('Rasm siqilmoqda...');
      const dataUrl = await compressImageToWebp(file, 960, 540, 0.84);
      currentImageSrc = dataUrl;
      const kb = Math.round((dataUrl.length * 0.75) / 1024);
      updateFileStatus(`Yuklandi: ${file.name} (${kb} KB · 960×540 WebP)`);
      renderPreview();
    } catch (err) {
      updateFileStatus('Rasmni yuklashda xatolik');
      showAdminMsg(err?.message || 'Rasmni qayta ishlab bo‘lmadi.', false);
    }
  });

  ['adm-bb-badge', 'adm-bb-title', 'adm-bb-subtitle', 'adm-bb-theme', 'adm-bb-cta-label', 'adm-bb-img-label', 'adm-bb-url'].forEach((id) => {
    $(id)?.addEventListener('input', renderPreview);
    $(id)?.addEventListener('change', renderPreview);
  });
  $('adm-bb-cta-type')?.addEventListener('change', updateTargetHint);
  $('btn-adm-bb-cancel')?.addEventListener('click', resetForm);
  $('btn-adm-bb-clear-img')?.addEventListener('click', clearUploadedImage);

  // Save built-in interactive slides settings to `billboard_config/main`
  $('btn-adm-bb-save-settings')?.addEventListener('click', async () => {
    if (!isAdmin()) return;
    const sec = Number($('adm-bb-speed')?.value || 6.5);
    try {
      await setDoc(doc(db, BILLBOARD_CFG_COL, BILLBOARD_CFG_ID), {
        autoAdvanceSec: Number.isFinite(sec) && sec >= 3 && sec <= 20 ? sec : 6.5,
        builtins: {
          continue: !!$('adm-bb-inc-continue')?.checked,
          brain_random: !!$('adm-bb-inc-brain')?.checked,
          hof_weekly: !!$('adm-bb-inc-hof')?.checked,
          coffee: !!$('adm-bb-inc-coffee')?.checked
        },
        updatedAt: serverTimestamp()
      });
      await reloadBillboardConfig(true);
      renderAdminBillboard();
      showAdminMsg('Bildboard interaktiv sozlamalari saqlandi!', true);
    } catch (err) {
      showAdminMsg('Saqlashda xatolik (firestore.rules deploy qilinganini tekshiring): ' + (err?.message || err), false);
    }
  });

  // Save / update individual custom slide doc in `billboard_slides/{id}`
  $('form-adm-bb-slide')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!isAdmin()) return;

    const existing = getBillboardConfig().customSlides || [];
    const slideId = editingId || `bb_${Date.now()}`;
    const existingItem = existing.find((x) => x.id === slideId);
    const order = existingItem ? existingItem.order : existing.length;

    let payload;
    if (currentMode === 'image') {
      if (!currentImageSrc) {
        showAdminMsg('Iltimos, rasm/infografika uchun qurilmangizdan rasm yuklang.', false);
        return;
      }
      const linkUrl = ($('adm-bb-url')?.value || '').trim();
      if (linkUrl && !/^https?:\/\//i.test(linkUrl)) {
        showAdminMsg('Havola https:// bilan boshlanishi kerak.', false);
        return;
      }
      payload = {
        mode: 'image',
        enabled: !!$('adm-bb-enabled')?.checked,
        order,
        title: ($('adm-bb-img-label')?.value || '').trim(),
        imageSrc: currentImageSrc,
        linkUrl,
        badge: '',
        subtitle: '',
        ctaType: 'none',
        ctaLabel: '',
        ctaTarget: '',
        updatedAt: serverTimestamp()
      };
    } else {
      const title = ($('adm-bb-title')?.value || '').trim();
      if (!title) {
        showAdminMsg('Interaktiv e‘lon uchun sarlavha kiriting.', false);
        return;
      }
      const ctaType = $('adm-bb-cta-type')?.value || 'none';
      const ctaTarget = ($('adm-bb-cta-target')?.value || '').trim();
      if (ctaType === 'url' && ctaTarget && !/^https?:\/\//i.test(ctaTarget)) {
        showAdminMsg('URL manzili https:// bilan boshlanishi kerak.', false);
        return;
      }
      payload = {
        mode: 'interactive',
        enabled: !!$('adm-bb-enabled')?.checked,
        order,
        badge: ($('adm-bb-badge')?.value || '').trim(),
        title,
        subtitle: ($('adm-bb-subtitle')?.value || '').trim(),
        imageSrc: currentImageSrc,
        theme: $('adm-bb-theme')?.value || 'violet',
        ctaLabel: ctaType !== 'none' ? ($('adm-bb-cta-label')?.value || '').trim() : '',
        ctaType,
        ctaTarget,
        linkUrl: '',
        updatedAt: serverTimestamp()
      };
    }

    try {
      await setDoc(doc(db, BILLBOARD_SLIDES_COL, slideId), payload);
      await reloadBillboardConfig(true);
      renderAdminBillboard();
      showAdminMsg(editingId ? 'Banner yangilandi!' : 'Yangi banner bildboardga qo‘shildi!', true);
      resetForm();
    } catch (err) {
      showAdminMsg('Saqlashda xatolik (firestore.rules deploy qilinganini tekshiring): ' + (err?.message || err), false);
    }
  });

  // List actions (move up/down, toggle, edit, delete)
  $('adm-bb-list')?.addEventListener('click', async (e) => {
    if (!isAdmin()) return;
    const slides = [...(getBillboardConfig().customSlides || [])];

    const swapOrder = async (i, j) => {
      try {
        const a = slides[i];
        const b = slides[j];
        await Promise.all([
          setDoc(doc(db, BILLBOARD_SLIDES_COL, a.id), { ...a, order: j, updatedAt: serverTimestamp() }),
          setDoc(doc(db, BILLBOARD_SLIDES_COL, b.id), { ...b, order: i, updatedAt: serverTimestamp() })
        ]);
        await reloadBillboardConfig(true);
        renderAdminBillboard();
        showAdminMsg('Tartib yangilandi.', true);
      } catch (err) {
        showAdminMsg('Xatolik: ' + (err?.message || err), false);
      }
    };

    const upBtn = e.target.closest('[data-bb-move-up]');
    if (upBtn) {
      const idx = Number(upBtn.dataset.bbMoveUp);
      if (idx > 0 && idx < slides.length) await swapOrder(idx - 1, idx);
      return;
    }
    const downBtn = e.target.closest('[data-bb-move-down]');
    if (downBtn) {
      const idx = Number(downBtn.dataset.bbMoveDown);
      if (idx >= 0 && idx < slides.length - 1) await swapOrder(idx, idx + 1);
      return;
    }
    const togBtn = e.target.closest('[data-bb-toggle]');
    if (togBtn) {
      const target = slides.find((s) => s.id === togBtn.dataset.bbToggle);
      if (target) {
        try {
          await setDoc(doc(db, BILLBOARD_SLIDES_COL, target.id), { ...target, enabled: !target.enabled, updatedAt: serverTimestamp() });
          await reloadBillboardConfig(true);
          renderAdminBillboard();
          showAdminMsg(!target.enabled ? 'Banner yoqildi.' : 'Banner yashirildi.', true);
        } catch (err) {
          showAdminMsg('Xatolik: ' + (err?.message || err), false);
        }
      }
      return;
    }
    const editBtn = e.target.closest('[data-bb-edit]');
    if (editBtn) {
      const target = slides.find((s) => s.id === editBtn.dataset.bbEdit);
      if (target) populateFormForEdit(target);
      return;
    }
    const delBtn = e.target.closest('[data-bb-del]');
    if (delBtn) {
      if (!confirm('Ushbu banner va uning rasmini butunlay o‘chirmoqchimisiz?')) return;
      try {
        await deleteDoc(doc(db, BILLBOARD_SLIDES_COL, delBtn.dataset.bbDel));
        if (editingId === delBtn.dataset.bbDel) resetForm();
        await reloadBillboardConfig(true);
        renderAdminBillboard();
        showAdminMsg('Banner o‘chirildi.', true);
      } catch (err) {
        showAdminMsg('O‘chirishda xatolik: ' + (err?.message || err), false);
      }
    }
  });

  app.renderAdminBillboard = async () => {
    await reloadBillboardConfig(true);
    renderAdminBillboard();
    renderPreview();
  };

  resetForm();
}

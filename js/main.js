/* ==========================================================================
   Lintas Marga Redesign 2026 — interaksi inti (vanilla JS, tanpa dependency)
   ========================================================================== */
(() => {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const root = document.documentElement;
  root.classList.remove('no-js');
  const BASE = root.dataset.base || '/';
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Toast ---------- */
  let toastEl;
  window.lmsToast = (msg) => {
    if (!toastEl) { toastEl = document.createElement('div'); toastEl.className = 'toast'; toastEl.setAttribute('role', 'status'); document.body.appendChild(toastEl); }
    toastEl.textContent = msg; toastEl.classList.add('is-visible');
    clearTimeout(toastEl._t); toastEl._t = setTimeout(() => toastEl.classList.remove('is-visible'), 2600);
  };

  /* ---------- Header: status scroll ---------- */
  const header = $('.site-header');
  if (header) {
    const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
    onScroll(); window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ---------- Dropdown desktop (hover + klik + keyboard) ---------- */
  $$('.nav__item.has-dropdown').forEach(item => {
    const btn = $('.nav__link', item);
    let closeTimer;
    const open = () => { clearTimeout(closeTimer); $$('.nav__item.is-open').forEach(i => i !== item && close(i)); item.classList.add('is-open'); btn.setAttribute('aria-expanded', 'true'); };
    const close = (i = item) => { i.classList.remove('is-open'); $('.nav__link', i).setAttribute('aria-expanded', 'false'); };
    item.addEventListener('mouseenter', open);
    item.addEventListener('mouseleave', () => { closeTimer = setTimeout(() => close(), 120); });
    btn.addEventListener('click', e => { e.preventDefault(); item.classList.contains('is-open') ? close() : open(); });
    item.addEventListener('keydown', e => { if (e.key === 'Escape') { close(); btn.focus(); } });
    item.addEventListener('focusout', e => { if (!item.contains(e.relatedTarget)) close(); });
  });
  document.addEventListener('click', e => { if (!e.target.closest('.nav__item')) $$('.nav__item.is-open').forEach(i => { i.classList.remove('is-open'); $('.nav__link', i).setAttribute('aria-expanded', 'false'); }); });

  /* ---------- Drawer mobile ---------- */
  const drawer = $('#drawer');
  const lastFocus = { el: null };
  const trapFocus = (container, e) => {
    if (e.key !== 'Tab') return;
    const f = $$('a[href], button:not([disabled]), input, select, textarea', container).filter(el => el.offsetParent !== null);
    if (!f.length) return;
    if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
  };
  const openDrawer = () => { lastFocus.el = document.activeElement; drawer.classList.add('is-open'); drawer.setAttribute('aria-hidden', 'false'); document.body.classList.add('is-locked'); $$('[data-drawer-open]').forEach(b => b.setAttribute('aria-expanded', 'true')); setTimeout(() => $('.drawer__close', drawer)?.focus(), 50); };
  const closeDrawer = () => { drawer.classList.remove('is-open'); drawer.setAttribute('aria-hidden', 'true'); document.body.classList.remove('is-locked'); $$('[data-drawer-open]').forEach(b => b.setAttribute('aria-expanded', 'false')); lastFocus.el?.focus(); };
  if (drawer) {
    $$('[data-drawer-open]').forEach(b => b.addEventListener('click', openDrawer));
    $$('[data-drawer-close]', drawer).forEach(b => b.addEventListener('click', closeDrawer));
    drawer.addEventListener('keydown', e => { if (e.key === 'Escape') closeDrawer(); trapFocus($('.drawer__panel', drawer), e); });
    $$('.m-nav [data-sub]', drawer).forEach(b => b.addEventListener('click', () => {
      const sub = document.getElementById(b.dataset.sub); const open = b.getAttribute('aria-expanded') === 'true';
      b.setAttribute('aria-expanded', String(!open)); sub.classList.toggle('is-open', !open);
    }));
    window.matchMedia('(min-width: 1200px)').addEventListener('change', m => { if (m.matches && drawer.classList.contains('is-open')) closeDrawer(); });
  }

  /* ---------- Reveal on scroll ---------- */
  const reveals = $$('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const io = new IntersectionObserver(entries => entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('is-visible'); io.unobserve(en.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: .08 });
    reveals.forEach(el => io.observe(el));
  } else reveals.forEach(el => el.classList.add('is-visible'));

  /* ---------- Hero slider ---------- */
  const hero = $('[data-hero]');
  if (hero) {
    const slides = $$('.hero__slide', hero), texts = $$('[data-slide-text]', hero), dots = $$('.hero__dot', hero);
    const counter = $('.hero__counter b', hero);
    const DUR = 7000; let i = 0, timer, paused = false;
    hero.style.setProperty('--dur', DUR / 1000 + 's');
    const go = (n) => {
      i = (n + slides.length) % slides.length;
      slides.forEach((s, k) => { s.classList.toggle('is-active', k === i); s.setAttribute('aria-hidden', String(k !== i)); });
      texts.forEach((t, k) => t.classList.toggle('is-active', k === i));
      dots.forEach((d, k) => { d.classList.remove('is-active', 'is-done'); void d.offsetWidth; if (k < i) d.classList.add('is-done'); if (k === i) d.classList.add('is-active'); d.setAttribute('aria-current', String(k === i)); });
      if (counter) counter.textContent = String(i + 1).padStart(2, '0');
      // muat gambar slide berikutnya lebih awal
      const nxt = slides[(i + 1) % slides.length]; $$('img[data-src]', nxt).forEach(im => { im.src = im.dataset.src; im.removeAttribute('data-src'); });
      $$('source[data-srcset]', nxt).forEach(s => { s.srcset = s.dataset.srcset; s.removeAttribute('data-srcset'); });
      schedule();
    };
    const schedule = () => { clearTimeout(timer); if (!paused && !reduceMotion) timer = setTimeout(() => go(i + 1), DUR); };
    dots.forEach((d, k) => d.addEventListener('click', () => go(k)));
    $('[data-hero-prev]', hero)?.addEventListener('click', () => go(i - 1));
    $('[data-hero-next]', hero)?.addEventListener('click', () => go(i + 1));
    hero.addEventListener('focusin', () => { paused = true; clearTimeout(timer); });
    hero.addEventListener('focusout', () => { paused = false; schedule(); });
    document.addEventListener('visibilitychange', () => { document.hidden ? clearTimeout(timer) : schedule(); });
    let sx = null; hero.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
    hero.addEventListener('touchend', e => { if (sx === null) return; const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50) go(i + (dx < 0 ? 1 : -1)); sx = null; });
    go(0);
  }

  /* ---------- Scroller horizontal ---------- */
  $$('[data-scroller]').forEach(wrap => {
    const track = $('.scroller', wrap);
    const step = () => (track.firstElementChild?.getBoundingClientRect().width || 300) + 24;
    $('[data-scroll-prev]', wrap)?.addEventListener('click', () => track.scrollBy({ left: -step(), behavior: reduceMotion ? 'auto' : 'smooth' }));
    $('[data-scroll-next]', wrap)?.addEventListener('click', () => track.scrollBy({ left: step(), behavior: reduceMotion ? 'auto' : 'smooth' }));
  });

  /* ---------- Facade YouTube (dimuat saat diklik) ---------- */
  $$('[data-yt]').forEach(btn => btn.addEventListener('click', () => {
    const f = document.createElement('iframe');
    f.src = `https://www.youtube-nocookie.com/embed/${btn.dataset.yt}?autoplay=1&rel=0`;
    f.title = btn.dataset.title || 'Video'; f.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture'; f.allowFullscreen = true;
    btn.appendChild(f); btn.setAttribute('aria-label', btn.dataset.title || 'Video');
  }, { once: true }));

  /* ---------- Facade Google Maps (persetujuan pengguna) ---------- */
  $$('[data-map]').forEach(btn => btn.addEventListener('click', () => {
    const f = document.createElement('iframe');
    f.src = `https://www.google.com/maps?q=${encodeURIComponent(btn.dataset.map)}&z=${btn.dataset.zoom || 10}&output=embed`;
    f.title = btn.dataset.title || 'Peta'; f.loading = 'lazy'; f.referrerPolicy = 'no-referrer-when-downgrade';
    btn.innerHTML = ''; btn.appendChild(f); btn.classList.add('is-loaded');
  }, { once: true }));

  /* ---------- Popup "Hubungi Kami" ----------
     Dipertahankan dari website eksisting (Popup Maker #3297): muncul otomatis setiap membuka Beranda,
     dan dapat dibuka kapan saja lewat tombol "Hubungi Kami" (setara trigger click_open). */
  const popup = $('#popup-hubungi');
  if (popup) {
    const card = $('.popup__card', popup);
    let opener = null;
    const openPopup = (src) => {
      opener = src || document.activeElement;
      popup.classList.add('is-open'); popup.setAttribute('aria-hidden', 'false'); document.body.classList.add('is-locked');
      setTimeout(() => card.focus({ preventScroll: true }), 60);
    };
    const closePopup = () => {
      popup.classList.remove('is-open'); popup.setAttribute('aria-hidden', 'true'); document.body.classList.remove('is-locked');
      if (opener && opener !== document.body) opener.focus({ preventScroll: true });
    };
    window.lmsPopup = { open: openPopup, close: closePopup };
    $$('[data-popup-open], .popmake-3297').forEach(b => b.addEventListener('click', e => { e.preventDefault(); openPopup(b); }));
    $$('[data-popup-close]', popup).forEach(b => b.addEventListener('click', closePopup));
    popup.addEventListener('keydown', e => { if (e.key === 'Escape') closePopup(); trapFocus(card, e); });
    if (document.body.classList.contains('page-beranda')) {
      const auto = () => setTimeout(() => { if (!popup.classList.contains('is-open')) openPopup(document.body); }, 600);
      document.readyState === 'complete' ? auto() : window.addEventListener('load', auto, { once: true });
    }
  }

  /* ---------- Bagikan / salin tautan ---------- */
  $$('[data-copy-link]').forEach(b => b.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(location.href); window.lmsToast('Tautan disalin'); }
    catch { window.lmsToast('Salin tautan dari bilah alamat'); }
  }));

  /* ---------- Pencarian (overlay + indeks lokal) ---------- */
  const so = $('#search-overlay');
  let index = null;
  const loadIndex = async () => { if (index) return index; const r = await fetch(BASE + 'assets/search-index.json'); index = await r.json(); return index; };
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const esc = s => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  window.lmsSearch = async (q) => {
    const data = await loadIndex(); const terms = norm(q).split(/\s+/).filter(Boolean);
    if (!terms.length) return [];
    return data.map(d => {
      const t = norm(d.t), b = norm(d.x); let score = 0;
      for (const w of terms) { if (t.includes(w)) score += 5; else if (b.includes(w)) score += 1; else return null; }
      return { ...d, score };
    }).filter(Boolean).sort((a, b) => b.score - a.score || (b.d || '').localeCompare(a.d || ''));
  };
  window.lmsHighlight = (text, q) => { let out = esc(text); norm(q).split(/\s+/).filter(w => w.length > 1).forEach(w => { out = out.replace(new RegExp(`(${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'ig'), '<mark>$1</mark>'); }); return out; };
  if (so) {
    const input = $('input', so), list = $('.search-results', so), hint = $('.search-box__hint', so);
    const open = () => { so.classList.add('is-open'); so.setAttribute('aria-hidden', 'false'); document.body.classList.add('is-locked'); setTimeout(() => input.focus(), 30); loadIndex(); };
    const close = () => { so.classList.remove('is-open'); so.setAttribute('aria-hidden', 'true'); document.body.classList.remove('is-locked'); };
    $$('[data-search-open]').forEach(b => b.addEventListener('click', e => { e.preventDefault(); if (drawer?.classList.contains('is-open')) closeDrawer(); open(); }));
    $$('[data-search-close]', so).forEach(b => b.addEventListener('click', close));
    so.addEventListener('click', e => { if (e.target === so) close(); });
    so.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
    let deb; input.addEventListener('input', () => { clearTimeout(deb); deb = setTimeout(async () => {
      const q = input.value.trim(); if (q.length < 2) { list.innerHTML = ''; hint.textContent = 'Ketik minimal 2 huruf — contoh: derek, rest area, tarif, CCTV.'; return; }
      const res = (await window.lmsSearch(q)).slice(0, 8);
      hint.textContent = res.length ? `${res.length === 8 ? '8+' : res.length} hasil teratas — tekan Enter untuk semua hasil` : 'Tidak ada hasil yang cocok.';
      list.innerHTML = res.map(r => `<li><a href="${BASE}${r.u}"><small>${esc(r.c)}</small>${window.lmsHighlight(r.t, q)}</a></li>`).join('');
    }, 120); });
    document.addEventListener('keydown', e => { if ((e.key === '/' && !/input|textarea|select/i.test(document.activeElement.tagName)) || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k')) { e.preventDefault(); open(); } });
  }
})();

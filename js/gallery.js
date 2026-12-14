/* Lightbox galeri — keyboard (←/→/Esc), swipe, fokus terkelola */
(() => {
  'use strict';
  const items = [...document.querySelectorAll('[data-lightbox]')];
  if (!items.length) return;
  const base = document.documentElement.dataset.base || '/';
  const ic = n => `<svg class="icon" aria-hidden="true"><use href="${base}assets/icons/sprite.svg#${n}"/></svg>`;
  const lb = document.createElement('div');
  lb.className = 'lightbox'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', 'Galeri foto');
  lb.innerHTML = `<span class="lightbox__count"></span>
    <button class="lightbox__btn lightbox__close" type="button" aria-label="Tutup">${ic('x')}</button>
    <button class="lightbox__btn lightbox__prev" type="button" aria-label="Foto sebelumnya">${ic('chevron-left')}</button>
    <button class="lightbox__btn lightbox__next" type="button" aria-label="Foto berikutnya">${ic('chevron-right')}</button>
    <figure><img alt=""><figcaption></figcaption></figure>`;
  document.body.appendChild(lb);
  const img = lb.querySelector('img'), cap = lb.querySelector('figcaption'), cnt = lb.querySelector('.lightbox__count');
  let i = 0, opener = null;
  const show = n => { i = (n + items.length) % items.length; const it = items[i]; img.src = it.dataset.lightbox; img.alt = it.dataset.caption || ''; cap.textContent = it.dataset.caption || ''; cnt.textContent = `${i + 1} / ${items.length}`; };
  const open = n => { opener = document.activeElement; show(n); lb.classList.add('is-open'); document.body.classList.add('is-locked'); lb.querySelector('.lightbox__close').focus(); };
  const close = () => { lb.classList.remove('is-open'); document.body.classList.remove('is-locked'); opener?.focus(); };
  items.forEach((it, n) => it.addEventListener('click', e => { e.preventDefault(); open(n); }));
  lb.querySelector('.lightbox__close').addEventListener('click', close);
  lb.querySelector('.lightbox__prev').addEventListener('click', () => show(i - 1));
  lb.querySelector('.lightbox__next').addEventListener('click', () => show(i + 1));
  lb.addEventListener('click', e => { if (e.target === lb) close(); });
  document.addEventListener('keydown', e => { if (!lb.classList.contains('is-open')) return; if (e.key === 'Escape') close(); if (e.key === 'ArrowLeft') show(i - 1); if (e.key === 'ArrowRight') show(i + 1); });
  let sx = null; lb.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', e => { if (sx === null) return; const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50) show(i + (dx < 0 ? 1 : -1)); sx = null; });
})();

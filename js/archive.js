/* Arsip berita: filter kategori, pencarian judul, paginasi (client-side, data dari assets/data/posts.json) */
(() => {
  'use strict';
  const wrap = document.querySelector('[data-archive]');
  if (!wrap) return;
  const base = document.documentElement.dataset.base || '/';
  const grid = wrap.querySelector('[data-archive-grid]'), pager = wrap.querySelector('.pagination');
  const info = wrap.querySelector('[data-archive-info]'), q = wrap.querySelector('[data-archive-q]');
  const fixed = wrap.dataset.category || '';         // halaman kategori (mis. Siaran Pers) mengunci filter
  const PER = Number(wrap.dataset.per || 9);
  let all = [], cat = fixed || 'semua', page = 1;
  const esc = s => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

  const card = p => `
    <article class="news-card reveal is-visible">
      <div class="media">${p.img}</div>
      <div class="news-card__meta"><span>${esc(p.cl)}</span><span class="dot"></span><time datetime="${p.d}">${esc(p.dl)}</time></div>
      <h3><a href="${base}${p.u}">${esc(p.t)}</a></h3>
      <p>${esc(p.e)}</p>
    </article>`;

  const render = (scroll) => {
    const term = norm(q?.value.trim() || '');
    const list = all.filter(p => (cat === 'semua' || p.c.includes(cat)) && (!term || norm(p.t + ' ' + p.e).includes(term)));
    const pages = Math.max(1, Math.ceil(list.length / PER)); page = Math.min(page, pages);
    grid.innerHTML = list.length ? list.slice((page - 1) * PER, page * PER).map(card).join('') : `<div class="empty" style="grid-column:1/-1"><div class="empty__icon"><svg class="icon"><use href="${base}assets/icons/sprite.svg#search-x"/></svg></div><h2>Tidak ditemukan</h2><p class="muted">Coba kata kunci lain atau pilih kategori berbeda.</p></div>`;
    if (info) info.textContent = `${list.length} artikel`;
    const btn = (label, n, opts = {}) => `<button type="button" data-page="${n}" ${opts.current ? 'aria-current="page"' : ''} ${opts.disabled ? 'disabled' : ''} aria-label="${opts.aria || 'Halaman ' + n}">${label}</button>`;
    let h = btn('‹', page - 1, { disabled: page === 1, aria: 'Sebelumnya' });
    for (let n = 1; n <= pages; n++) { if (n === 1 || n === pages || Math.abs(n - page) <= 1) h += btn(n, n, { current: n === page }); else if (Math.abs(n - page) === 2) h += '<span aria-hidden="true">…</span>'; }
    h += btn('›', page + 1, { disabled: page === pages, aria: 'Berikutnya' });
    pager.innerHTML = pages > 1 ? h : '';
    if (scroll) wrap.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  pager.addEventListener('click', e => { const b = e.target.closest('button[data-page]'); if (!b || b.disabled) return; page = Number(b.dataset.page); render(true); });
  wrap.querySelectorAll('.filter-btn').forEach(b => b.addEventListener('click', () => {
    cat = b.dataset.cat; page = 1;
    wrap.querySelectorAll('.filter-btn').forEach(x => x.setAttribute('aria-pressed', String(x === b))); render();
  }));
  let deb; q?.addEventListener('input', () => { clearTimeout(deb); deb = setTimeout(() => { page = 1; render(); }, 150); });
  fetch(base + 'assets/data/posts.json').then(r => r.json()).then(d => { all = d; render(); });
})();

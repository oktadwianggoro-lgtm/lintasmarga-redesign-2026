/* Halaman hasil pencarian /cari/?q= */
(() => {
  'use strict';
  const box = document.querySelector('[data-search-page]');
  if (!box || !window.lmsSearch) return;
  const base = document.documentElement.dataset.base || '/';
  const input = box.querySelector('input[name="q"]'), list = box.querySelector('.result-list'), info = box.querySelector('[data-search-info]');
  const esc = s => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const run = async (q) => {
    if (!q) { info.textContent = 'Masukkan kata kunci untuk mencari halaman, layanan, dan berita.'; list.innerHTML = ''; return; }
    const res = await window.lmsSearch(q);
    info.innerHTML = `${res.length} hasil untuk “<strong>${esc(q)}</strong>”`;
    list.innerHTML = res.map(r => `<li><a href="${base}${r.u}"><small>${esc(r.c)}${r.dl ? ' · ' + esc(r.dl) : ''}</small><strong>${window.lmsHighlight(r.t, q)}</strong><p>${esc(r.x.slice(0, 180))}…</p></a></li>`).join('');
  };
  const q = new URLSearchParams(location.search).get('q') || '';
  input.value = q; run(q.trim());
  box.querySelector('form').addEventListener('submit', e => { e.preventDefault(); const v = input.value.trim(); history.replaceState(null, '', v ? `?q=${encodeURIComponent(v)}` : location.pathname); run(v); });
})();

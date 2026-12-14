/* Kalkulator Tarif Tol — data dari tabel `kota` & `tarif_tol` website eksisting (dibundel sebagai JSON statis untuk prototype). */
(() => {
  'use strict';
  const el = document.querySelector('[data-tariff]');
  if (!el) return;
  const base = document.documentElement.dataset.base || '/';
  const from = el.querySelector('#kota-asal'), to = el.querySelector('#kota-tujuan');
  const msg = el.querySelector('.tariff__msg');
  const cards = [...el.querySelectorAll('.gol')];
  const rupiah = n => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(n);
  let data = null;
  const ready = fetch(base + 'assets/data/tarif.json').then(r => r.json()).then(d => { data = d; });

  const reset = () => cards.forEach(c => { c.classList.remove('is-filled'); const p = c.querySelector('.gol__price'); p.textContent = '–'; p.classList.add('is-empty'); });
  const say = (t, warn = false) => { msg.textContent = t; msg.classList.toggle('is-warn', warn); };

  const calc = async () => {
    await ready;
    const a = from.value, b = to.value;
    reset();
    if (!a && !b) return say('Pilih gerbang asal dan tujuan untuk melihat tarif.');
    if (!a) return say('Tentukan kota asal terlebih dahulu.', true);
    if (!b) return say('Sekarang pilih kota tujuan.');
    if (a === b) return say('Kota asal dan kota tujuan harus berbeda.', true);
    const row = data.tarif[`${a}-${b}`];
    if (!row) return say('Tarif untuk rute ini belum tersedia.', true);
    cards.forEach((c, k) => { const p = c.querySelector('.gol__price'); p.textContent = rupiah(row[k]); p.classList.remove('is-empty'); c.classList.add('is-filled'); });
    say(`${from.selectedOptions[0].text} → ${to.selectedOptions[0].text}`);
  };
  from.addEventListener('change', calc);
  to.addEventListener('change', calc);
  el.querySelector('.tariff__swap')?.addEventListener('click', () => { const t = from.value; from.value = to.value; to.value = t; calc(); });
})();

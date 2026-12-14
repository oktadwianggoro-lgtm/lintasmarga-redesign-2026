/* Form kontak — validasi sisi klien. PROTOTYPE: data tidak dikirim ke server mana pun. */
(() => {
  'use strict';
  const form = document.querySelector('[data-contact-form]');
  if (!form) return;
  const alertBox = form.querySelector('.alert');
  const a = 2 + Math.floor(Math.random() * 7), b = 1 + Math.floor(Math.random() * 5);
  const capLabel = form.querySelector('[data-captcha-label]');
  if (capLabel) capLabel.textContent = `${a} + ${b} = ?`;
  const rules = {
    nama: v => v.trim().length >= 2 || 'Nama wajib diisi.',
    gender: () => !!form.querySelector('input[name="gender"]:checked') || 'Pilih jenis kelamin.',
    email: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) || 'Masukkan alamat e-mail yang valid.',
    telp: v => /^[+0-9 ()-]{8,}$/.test(v.trim()) || 'Masukkan nomor telepon yang valid.',
    subjek: v => v.trim().length >= 3 || 'Subjek wajib diisi.',
    pesan: v => v.trim().length >= 10 || 'Isi pesan minimal 10 karakter.',
    captcha: v => Number(v) === a + b || 'Jawaban belum tepat.'
  };
  const check = (name) => {
    const input = form.elements[name]; const field = (input?.length && !input.tagName ? input[0] : input)?.closest('.field');
    const res = rules[name](input?.value ?? '');
    if (field) { field.classList.toggle('is-invalid', res !== true); const er = field.querySelector('.field__error'); if (er) er.textContent = res === true ? '' : res; }
    return res === true;
  };
  Object.keys(rules).forEach(n => { const el = form.elements[n]; if (!el) return; (el.length && !el.tagName ? [...el] : [el]).forEach(x => x.addEventListener('blur', () => check(n))); });
  form.addEventListener('submit', e => {
    e.preventDefault();
    const ok = Object.keys(rules).map(check).every(Boolean);
    if (!ok) { form.querySelector('.is-invalid input, .is-invalid textarea, .is-invalid select')?.focus(); return; }
    alertBox.classList.add('is-visible'); alertBox.focus();
    form.reset(); form.querySelectorAll('.is-invalid').forEach(f => f.classList.remove('is-invalid'));
  });
})();

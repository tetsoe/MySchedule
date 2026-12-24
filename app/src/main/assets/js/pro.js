// Dok menu "studio", ikon, tombol bersihkan semua
const gbr = (d, w = 2) => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
Object.assign(IKON, {
  jadwal: 'M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM4 10h16M8 3v4M16 3v4M8 15l2.5 2L16 13',
  template: 'M12 3l9 5-9 5-9-5zM3 12.5l9 5 9-5M3 16.500l9 5 9-5',
  foto: 'M12 3a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM4 21c1-4 4-6 8-6s7 2 8 6',
  teks: 'M4 20h4L19 9l-4-4L4 16zM13 7l4 4',
  elemen: 'M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2zM19 16v5M16.500 18.500h5',
  latar: 'M4 4h16v16H4zM4 17l5-6 4 5 3-3 4 5M15 8.500h.01',
  warna: 'M12 3a9 9 0 1 0 0 18c3 0 1-4 3-5s6 1 6-4c0-5-4-9-9-9zM7.500 11h.01M11 7.500h.01M15.500 8.500h.01',
  posisi: 'M5 8h9M18 8h1M5 16h1M10 16h9M16 6v4M8 14v4'
});
const NAMA = { jadwal: ['Plan', 'Agenda'], template: ['Styles', 'Gaya'], foto: ['Avatar', 'Sosok'], teks: ['Writing', 'Tulisan'], elemen: ['Deco', 'Hiasan'], latar: ['Scene', 'Latar'], warna: ['Color', 'Warna'], posisi: ['Arrange', 'Atur'] };
MENU.splice(0, MENU.length, ...Object.entries(NAMA).map(([id, n]) => [id, ...n]));

const UI = {
  undo: 'M9 7L4 12l5 5M4 12h10a6 6 0 0 1 6 6', redo: 'M15 7l5 5-5 5M20 12H10a6 6 0 0 0-6 6',
  atur: 'M4 7h10M18 7h2M4 17h2M10 17h10M16 5v4M8 15v4', save: 'M12 3v12M7 10l5 5 5-5M5 21h14',
  share: 'M18 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM18 22a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM8.500 10.500l7-4M8.500 13.500l7 4'
};
for (const [id, d] of Object.entries(UI)) $(id).querySelector('i').innerHTML = gbr(d);

// ikon untuk tombol di dalam menu
const TOMBOL = [
  [/Random|Acak/, 'M4 7h3c5 0 5 10 10 10h3M4 17h3c5 0 5-10 10-10h3M18 4l3 3-3 3M18 14l3 3-3 3'],
  [/Blank canvas$|Kanvas kosong$|Mulai kanvas/, 'M6 3h9l4 4v14H6zM12 10v6M9 13h6'],
  [/My own design|Desain sendiri|character picture|gambar karakter|Upload|Unggah/i, 'M12 16V4M7 9l5-5 5 5M5 20h14'],
  [/presets|Preset/, 'M6 3h12v18l-6-4-6 4z'],
  [/This week|Minggu ini|Next week|Minggu depan/, IKON.jadwal],
  [/Add text|Tambah teks/, IKON.teks],
  [/^Platform$/, 'M5 4h5v5H5zM14 4h5v5h-5zM5 15h5v5H5zM14 15h5v5h-5z'],
  [/^(Stickers|Stiker)$/, 'M5 4h14v10l-6 6H5zM13 20v-6h6'],
  [/^Emoji$/, 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM8 14c2 3 6 3 8 0M9 9h.01M15 9h.01'],
  [/^(Shapes|Bentuk)$/, 'M7 4l4 7H3zM14 4h7v7h-7zM12 14a4 4 0 1 0 0 8 4 4 0 0 0 0-8z'],
  [/^(Clear|Kosongkan|Remove|Hapus gambar)/, 'M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13'],
  [/^(Reset|Kembalikan|Original|Warna asli|Ukuran tulisan)/, 'M5 12a7 7 0 1 0 2-5M7 3v4h4'],
  [/^📁/, 'M3 6h6l2 3h10v10H3z']
];
function hiasIkon() {
  for (const b of document.querySelectorAll('#m button:not([data-ik]), #sheet button:not([data-ik])')) {
    b.dataset.ik = 1;
    const teks = b.textContent.trim(), cocok = TOMBOL.find(([r]) => r.test(teks));
    if (!cocok) continue;
    const isi = document.createTreeWalker(b, NodeFilter.SHOW_TEXT);
    for (let n; (n = isi.nextNode());) n.textContent = n.textContent.replace(/^(🎲|⬜|⬆|💾|📁)\s*/u, '');
    b.insertAdjacentHTML('afterbegin', `<span class="ik">${gbr(cocok[1])}</span>`);
  }
}
for (const id of ['m', 'sheet']) new MutationObserver(hiasIkon).observe($(id), { childList: true, subtree: true });

// Bersihkan semua: desain kembali seperti awal (preset tersimpan tetap ada)
function bersihkanSemua() {
  if (menata) modeTata(false);
  clearTimeout(t);
  persist();
  S = def();
  isiBawaan();
  IM = BG = null;
  terpilih = null;
  buka_ = { f: null, g: null, b: null };
  bukaTab('template');
  draw();
  persist();
  thumbs();
  say(L('Back to the original. Tap undo to restore.', 'Kembali ke awal. Ketuk urungkan untuk batal.'));
}
const bersih = el('button', { id: 'bersih', innerHTML: gbr('M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13') + `<span>${L('Clear all', 'Bersihkan')}</span>`,
  onclick: () => konfirmasi(L('Remove everything you added and return all designs to the original?', 'Hapus semua yang sudah ditambahkan dan kembalikan semua desain ke awal?'), bersihkanSemua) });
$('penuh').before(bersih);

// cegah gambar tersimpan dobel karena ketuk cepat
for (const id of ['save', 'share']) {
  let kunciKlik = 0;
  const asli = $(id).onclick;
  $(id).onclick = e => { if (Date.now() - kunciKlik < 1500) return; kunciKlik = Date.now(); asli.call($(id), e); };
}
const ulangiAsli = $('redo').onclick;
$('redo').onclick = () => { clearTimeout(t); persist(); ulangiAsli(); };
build();
hiasIkon();

// transisi halus saat pindah menu
const bukaDasar = bukaTab;
let jedaMasuk;
bukaTab = id => {
  const ganti = id != tab;
  bukaDasar(id);
  if (!ganti) return;
  const m = $('m');
  m.classList.add('masuk');
  clearTimeout(jedaMasuk);
  jedaMasuk = setTimeout(() => m.classList.remove('masuk'), 350);
};
// Credit di dalam Setelan
function kredit() {
  const s = $('sheet');
  s.textContent = '';
  s.append(el('h2', { textContent: 'Credit' }),
    el('p', { textContent: L('Thank you to the testers and everyone whose suggestions helped this app and web version grow:', 'Terima kasih untuk para tester dan semua yang memberi saran sehingga aplikasi dan web ini berkembang:') }),
    el('div', { className: 'kredit' }, ...['rya_syifa', 'ishimiyu', 'meokicchi_11', 'kurotako_78', 'kuromakukuroyuki'].map(n => el('span', { textContent: '@' + n, translate: false }))),
    el('p', { textContent: L('Also to those who prefer to stay anonymous, and many more we cannot name one by one.', 'Juga untuk yang identitasnya anonim, dan masih banyak lagi yang tidak bisa disebutkan satu per satu.') }),
    el('p', { className: 'info', textContent: L('made by Ko_Tetsoe', 'dibuat oleh Ko_Tetsoe') }),
    el('button', { className: 'big', textContent: L('Back', 'Kembali'), onclick: () => pengaturan() }));
  grab(s);
  show();
}
const setelanDasar = pengaturan;
pengaturan = () => {
  setelanDasar();
  $('sheet').append(el('button', { className: 'big', textContent: 'Credit · Tester', onclick: kredit }));
};

// teks tetap yang belum ikut bahasa
EN.set('Bawaan', 'Default');
$('prev').ariaLabel = L('Previous design', 'Desain sebelumnya');
$('nxt').ariaLabel = L('Next design', 'Desain berikutnya');
// thumbnail dibuat saat layar diam, pratinjau dipulihkan dengan salinan (tanpa gambar ulang)
let sentuh = 0;
for (const n of ['pointerdown', 'pointermove', 'touchmove', 'scroll']) addEventListener(n, () => sentuh = Date.now(), { capture: true, passive: true });
const salinan = el('canvas', { width: W, height: H });
thumb = k => {
  const c = gal && gal.querySelector(`[data-k="${k}"] canvas`);
  if (!c) return;
  const s = kunci(k);
  let m = CACHE.get(s);
  if (!m) {
    const tpl = S.tpl, kena = hits, sx = salinan.getContext('2d');
    sx.clearRect(0, 0, W, H);
    sx.drawImage(cv, 0, 0);
    S.tpl = k;
    draw();
    m = el('canvas', { width: 256, height: 144 });
    m.getContext('2d').drawImage(cv, 0, 0, 256, 144);
    S.tpl = tpl;
    hits = kena;
    x.clearRect(0, 0, W, H);
    x.drawImage(salinan, 0, 0);
    if (CACHE.size > 200) CACHE.clear();
    CACHE.set(s, m);
  }
  c.getContext('2d').drawImage(m, 0, 0);
};
thumbs = () => {
  if (!gal) return;
  // yang sudah pernah dibuat langsung dipasang, jadi galeri tidak berkedip
  const id = ++antre, q = [...gal.querySelectorAll('[data-k]')].map(b => b.dataset.k).filter(k => {
    if (!CACHE.has(kunci(k))) return true;
    thumb(k);
  });
  const lanjut = () => {
    if (id != antre || !q.length) return;
    if (CACHE.has(kunci(q[0]))) { thumb(q.shift()); return lanjut(); }
    if ($('buka') || Date.now() - sentuh < 250) return setTimeout(lanjut, 150);
    requestAnimationFrame(() => { thumb(q.shift()); setTimeout(lanjut, 30); });
  };
  setTimeout(lanjut, 280);
};
thumbs();
EN.set('Jam belum diisi.', 'Time not set.');
// folder desain selalu terbuka dari awal; saat kembali, posisi sebelumnya dipulihkan
const tingkat = () => (buka_.f ? 1 : 0) + (buka_.g ? 1 : 0);
const posisiGulir = [];
let sebelum = 0;
let gulirLama = 0;
$('m').addEventListener('click', () => { sebelum = tingkat(); gulirLama = $('m').scrollTop; }, true);
$('m').addEventListener('click', () => {
  const kini = tingkat(), m = $('m'), g = $('galeri');
  if (tab != 'template' || kini == sebelum || !g) return;
  if (kini > sebelum) {
    posisiGulir[sebelum] = gulirLama;
    // judul folder ada di paling atas panel
    m.scrollTop += g.getBoundingClientRect().top - m.getBoundingClientRect().top - 8;
  } else m.scrollTop = posisiGulir[kini] || 0;
});

// ganti desain: lembar lama diangkat, desain baru sudah ada di bawahnya
flip = () => {
  document.querySelectorAll('.lembar').forEach(e => e.remove());
  const lama = el('canvas', { className: 'lembar', width: 960, height: 540 });
  lama.getContext('2d').drawImage(cv, 0, 0, 960, 540);
  lama.style.width = cv.offsetWidth + 'px';
  draw();
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  cv.after(lama);
  lama.animate([
    { opacity: 1, transform: 'translate(-50%, -50%)' },
    { opacity: 0, transform: 'translate(-58%, -51%) rotate(-3deg)' }
  ], { duration: 420, easing: 'cubic-bezier(.33,0,.2,1)', fill: 'forwards' }).onfinish = () => lama.remove();
};
// folder dibuka atau ditutup: isinya bergeser masuk dengan lembut
$('m').addEventListener('click', () => {
  const g = $('galeri');
  if (g && tingkat() != sebelum) g.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 300, easing: 'cubic-bezier(.22,1,.36,1)' });
});
// easter egg: ketuk judul 10x berturut-turut (cepat atau lambat)
const judulApp = document.querySelector('#kepala b');
const gambarEgg = el('img', { src: 'img/egg.jpg', alt: '' });
gambarEgg.decode?.().catch(() => {}); // disiapkan dulu supaya muncul mulus
let ketukan = 0;
// ketukan di tempat lain memutus hitungan
addEventListener('pointerdown', e => { if (!judulApp.contains(e.target)) ketukan = 0; }, true);
judulApp.addEventListener('click', () => {
  if (++ketukan < 10) return;
  ketukan = 0;
  if ($('egg')) return;
  const lapis = el('div', { id: 'egg' }, gambarEgg);
  document.body.append(lapis);
  const diam = matchMedia('(prefers-reduced-motion: reduce)').matches;
  lapis.animate([{ opacity: 0 }, { opacity: 1, offset: .1 }, { opacity: 1, offset: .85 }, { opacity: 0 }], { duration: 2200, fill: 'forwards' }).onfinish = () => lapis.remove();
  if (!diam) gambarEgg.animate([{ transform: 'scale(.6) rotate(-6deg)' }, { transform: 'scale(1) rotate(0)' }], { duration: 420, easing: 'cubic-bezier(.2,1.3,.4,1)' });
});

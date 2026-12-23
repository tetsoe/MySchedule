// Tutorial singkat: ketuk bagian yang menyala untuk lanjut
const LANGKAH = [
  { tab: 0, en: ['Welcome!', 'Your weekly schedule picture is ready in a few taps. Here is a 1-minute tour.'], id: ['Halo!', 'Gambar jadwal mingguanmu jadi dalam beberapa ketukan. Ikuti tur 1 menit ini.'] },
  { tab: 0, sel: '#galeri', en: ['Pick a design', 'Similar designs are grouped in folders.'], id: ['Pilih desain', 'Desain yang mirip sudah dikumpulkan dalam folder.'] },
  { tab: 0, sel: '.big.utama', en: ['Add your character', 'This button puts your picture into the design.'], id: ['Masukkan karaktermu', 'Tombol ini memasukkan gambarmu ke desain.'] },
  { tab: 0, sel: '#tata', en: ['Move things around', 'Use <b>Position</b> to drag each element (or whole blocks), resize them, or swap sides.'], id: ['Geser posisinya', 'Lewat <b>Posisi</b>, foto, judul, nama, catatan, dan tiap hari bisa digeser, diubah ukurannya, atau ditukar sisinya.'] },
  { tab: 0, sel: '#nav button:nth-child(2)', en: ['Now the schedule', 'Open the <b>Schedule</b> menu.'], id: ['Sekarang jadwalnya', 'Buka menu <b>Jadwal</b>.'] },
  { tab: 1, sel: '.dayrow', en: ['Fill each day', 'Tap a day to write the activity and time. The right button switches Live or Off.'], id: ['Isi per hari', 'Ketuk harinya untuk isi kegiatan dan jam. Tombol kanan mengganti Live atau Libur.'] },
  { tab: 1, sel: '#save, #share', en: ['Done!', '<b>Save</b> keeps the picture, <b>Share</b> sends it. You can replay this tour in Settings.'], id: ['Beres!', '<b>Simpan</b> menyimpan gambar, <b>Bagikan</b> mengirimnya. Tur ini bisa diulang di Setelan.'] }
];
let posisiTur = null;
const kunciLayar = ya => {
  document.documentElement.classList.toggle('tur-aktif', ya);
  for (const e of [$('top'), $('m'), document.querySelector('footer')]) e.inert = ya;
};
// selama tur, layar tidak bisa digeser
for (const n of ['touchmove', 'wheel']) document.addEventListener(n, e => {
  if (posisiTur && !e.target.closest('.kartu')) e.preventDefault();
}, { passive: false });

function tutupTutorial() {
  document.querySelectorAll('.tur').forEach(e => e.remove());
  posisiTur = null;
  kunciLayar(false);
}

function mulaiTutorial(i = 0) {
  simpan('tutorial3', '1');
  tutupTutorial();
  close();
  if (typeof modeTata == 'function') modeTata(false);
  document.body.classList.remove('ringkas');
  $('top').style.marginBottom = '';
  const selesai = i >= LANGKAH.length;
  tab = selesai ? 0 : LANGKAH[i].tab;
  if (i == 0 || selesai) buka_ = { f: null, g: null };
  build();
  if (!tab) thumbs();
  scrollTo(0, 0);
  if (selesai) return;
  const s = LANGKAH[i], [judul, isi] = L(s.en, s.id), lanjut = () => mulaiTutorial(i + 1);
  const lubang = el('div', { className: 'tur lubang' }), p = el('p');
  p.innerHTML = isi; // teks milik aplikasi
  const kartu = el('div', { className: 'tur kartu', role: 'dialog' },
    el('small', { textContent: `${i + 1} / ${LANGKAH.length}` }), el('b', { textContent: judul }), p,
    s.sel ? el('small', { textContent: L('Tap the glowing part, or Next', 'Ketuk bagian yang menyala, atau Lanjut') }) : '',
    el('div', { className: 'aksi' },
      el('button', { className: 'lewati', textContent: L('Skip', 'Lewati'), onclick: () => mulaiTutorial(LANGKAH.length) }),
      i ? el('button', { textContent: L('Back', 'Kembali'), onclick: () => mulaiTutorial(i - 1) }) : '',
      el('button', { className: 'on', textContent: i < LANGKAH.length - 1 ? L('Next', 'Lanjut') : L('Start', 'Mulai'), onclick: lanjut })));
  const blok = el('div', { className: 'tur blok' + (s.sel ? '' : ' gelap') });
  blok.onclick = e => {
    const r = lubang.getBoundingClientRect();
    if (s.sel && e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) lanjut();
  };
  document.body.append(blok, lubang, kartu);
  kunciLayar(true);

  posisiTur = gulir => {
    const t = [...(s.sel ? document.querySelectorAll(s.sel) : [])].slice(0, s.sel == '.dayrow' ? 1 : 9), W_ = innerWidth, H_ = innerHeight;
    lubang.hidden = !t.length;
    const kw = kartu.offsetWidth, kh = kartu.offsetHeight, taruh = (x, y) => {
      kartu.style.left = Math.max(8, Math.min(x, W_ - kw - 8)) + 'px';
      kartu.style.top = Math.max(8, Math.min(y, H_ - kh - 8)) + 'px';
    };
    if (!t.length) return taruh((W_ - kw) / 2, (H_ - kh) / 2);
    if (gulir && t[0].closest('main')) {
      scrollTo(0, 0);
      const atas = $('top').getBoundingClientRect();
      scrollBy(0, t[0].getBoundingClientRect().top - (atas.width < W_ * .8 ? 90 : atas.height + 10));
    }
    const r = t.map(e => e.getBoundingClientRect()),
      x1 = Math.max(4, Math.min(...r.map(b => b.left)) - 4), y1 = Math.max(4, Math.min(...r.map(b => b.top)) - 4),
      x2 = Math.min(W_ - 4, Math.max(...r.map(b => b.right)) + 4);
    let y2 = Math.min(H_ - 4, Math.max(...r.map(b => b.bottom)) + 4);
    if (H_ - y2 >= kh + 16) taruh((x1 + x2 - kw) / 2, y2 + 10);
    else if (y1 >= kh + 16) taruh((x1 + x2 - kw) / 2, y1 - kh - 10);
    else if (x1 >= kw + 16) taruh(x1 - kw - 10, y1);
    else if (W_ - x2 >= kw + 16) taruh(x2 + 10, y1);
    else { y2 = Math.max(y1 + 48, H_ - kh - 18); taruh((W_ - kw) / 2, y2 + 10); }
    Object.assign(lubang.style, { left: x1 + 'px', top: y1 + 'px', width: x2 - x1 + 'px', height: y2 - y1 + 'px' });
  };
  const ini = posisiTur;
  let awal = performance.now();
  ini(true);
  (function ikuti(waktu) {
    if (posisiTur != ini) return;
    ini(waktu - awal < 600); // gulir ulang selagi tata letak masih bergerak
    requestAnimationFrame(ikuti);
  })(awal);
}
addEventListener('resize', () => posisiTur && posisiTur(true));
const mundurTur = window.back;
window.back = () => {
  if (posisiTur) { tutupTutorial(); return true; }
  return mundurTur();
};

// Tutorial singkat: ketuk bagian yang menyala untuk lanjut
const LANGKAH = [
  { tab: 'template', en: ['Welcome to 2.0!', 'Menus are now as planner tabs. Here is a 1-minute tour.'], id: ['Selamat datang di 2.0!', 'Menunya sekarang jadi pembatas buku jadwal. Ikuti tur 1 menit ini.'] },
  { tab: 'template', sel: '#galeri', en: ['1. Pick a template', 'Similar designs are grouped in folders.'], id: ['1. Pilih template', 'Desain yang mirip sudah dikumpulkan dalam folder.'] },
  { tab: 'template', sel: '#nav [data-tab=jadwal]', en: ['2. Fill the schedule', 'Days, times, title and account name are all in <b>Plan</b>.'], id: ['2. Isi jadwal', 'Hari, jam, judul, dan nama akun semua ada di <b>Agenda</b>.'] },
  { tab: 'jadwal', sel: '.dayrow', en: ['Fill each day', 'Tap a day to write it. The right button switches Live or Off.'], id: ['Isi per hari', 'Ketuk harinya untuk mengisi. Tombol kanan mengganti Live atau Libur.'] },
  { tab: 'foto', sel: '.big.utama', en: ['3. Add your character', 'Everything about your picture is in <b>Avatar</b>.'], id: ['3. Masukkan karakter', 'Semua pengaturan gambarmu ada di <b>Karakter</b>.'] },
  { tab: 'foto', sel: '#nav', en: ['4. Decorate', '<b>Writing</b>, <b>Deco</b>, <b>Scene</b>, <b>Color</b> and <b>Arrange</b> each have their own menu.'], id: ['4. Hias', '<b>Tulisan</b>, <b>Hiasan</b>, <b>Latar</b>, <b>Warna</b>, dan <b>Atur</b> punya menu masing-masing.'] },
  { tab: 'template', sel: '#save, #share', en: ['Done!', '<b>Save</b> keeps the picture, <b>Share</b> sends it. Replay this tour from Settings (⚙).'], id: ['Beres!', '<b>Simpan</b> menyimpan gambar, <b>Bagikan</b> mengirimnya. Tur bisa diulang dari Setelan (⚙).'] }
];
let posisiTur = null;
const kunciLayar = ya => {
  document.documentElement.classList.toggle('tur-aktif', ya);
  for (const e of [$('kepala'), $('top'), $('m'), document.querySelector('footer')]) e.inert = ya;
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
  simpan('tutorial4', '1');
  tutupTutorial();
  close();
  const selesai = i >= LANGKAH.length;
  if (i == 0 || selesai) buka_ = { f: null, g: null };
  bukaTab(selesai ? 'template' : LANGKAH[i].tab);
  $('m').scrollTop = 0;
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
    if (gulir && t[0].closest('main')) t[0].scrollIntoView({ block: 'nearest' });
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

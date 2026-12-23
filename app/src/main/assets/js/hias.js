// Menu Hias: satu kategori tampil dalam satu waktu
let bagianHias = 'latar';

const tombolHias = (teks, aksi, kelas = '') => el('button', { textContent: teks, className: kelas, onclick: aksi });
const judulHias = teks => el('h3', { textContent: teks });

function geserNilai(label, obj, kunciNilai, min, max) {
  const input = el('input', { type: 'range', min, max, step: .01, value: obj[kunciNilai] || 1 });
  input.oninput = () => {
    obj[kunciNilai] = +input.value;
    update();
  };
  return [el('label', { textContent: label }), input];
}

function isiLatar() {
  const atur = BG ? [
    ...geserNilai(L('Zoom (drag the preview to move)', 'Zoom (geser pratinjau untuk memindah)'), S, 'bz', 1, 3),
    ...geserNilai(L('Opacity', 'Ketebalan'), S, 'bgA', .1, 1),
    tombolHias(L('Remove background', 'Hapus latar'), () => {
      S.bgImg = BG = null;
      update();
      build();
    }, 'big')
  ] : [];
  return [tombolHias(L('Use my own image', 'Pakai gambar sendiri'), () => pick('bg'), 'big utama'), ...atur,
    judulHias(L('Ready backgrounds', 'Latar siap pakai')), ...daftarLatar()];
}

function isiTulisan() {
  const teksBaru = () => add({ t: tr('Tulisan baru'), c: '#ffffff', s: 300, f: '' });
  return [tombolHias(L('Add text', 'Tambah teks'), teksBaru, 'big utama'),
    ...geserNilai(L('Text size', 'Ukuran tulisan'), S, 'scale', .8, 1.25),
    judulHias(L('Title font', 'Font judul')), fontPick(S, 'fTitle'),
    judulHias(L('Body font', 'Font isi')), fontPick(S, 'fBody'),
    ...field(L('Character artist', 'Nama pembuat gambar karakter'), S, 'art'), artBtn()];
}

function isiStiker() {
  const emoji = ['⭐', '❤️', '🎮', '🎤', '🌙', '✨', '🎂', '🐱', '🌸', '🔥', '📚', '🎨'];
  return [tombolHias(L('Add image or logo', 'Tambah gambar atau logo'), () => pick('sticker'), 'big utama'),
    el('div', { className: 'emoji' }, ...emoji.map(t => tombolHias(t, () => add({ t, c: '#ffffff', s: 480, f: '' }))))];
}

function isiBentuk() {
  if (S.tpl != 'kosong') return ornamen();
  return [...mentah(), tombolHias(L('Clear canvas', 'Kosongkan kanvas'), kosongkan, 'big'), ...ornamen()];
}

const BAGIAN_HIAS = [
  ['latar', 'Background', 'Latar', isiLatar],
  ['tulisan', 'Text', 'Tulisan', isiTulisan],
  ['stiker', 'Stickers', 'Stiker', isiStiker],
  ['bentuk', 'Shapes', 'Bentuk', isiBentuk]
];

const bangunSebelumHias = build;
build = () => {
  const y = scrollY;
  bangunSebelumHias();
  if (tab != 2) return;
  const pilihanTab = el('div', { className: 'segmen' }, ...BAGIAN_HIAS.map(([id, en, nama]) =>
    tombolHias(L(en, nama), () => {
      bagianHias = id;
      build();
      scrollTo(0, 0);
    }, id == bagianHias ? 'on' : '')));
  const isi = BAGIAN_HIAS.find(b => b[0] == bagianHias)[3]();
  $('m').replaceChildren(pilihanTab, ...isi, iklan());
  scrollTo(0, y);
};

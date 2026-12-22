// Dates on every design, color picker and full screen preview
let tertulis = [];
const txtDasar = txt;
txt = (t, ...a) => {
  tertulis.push(String(t).toUpperCase());
  txtDasar(t, ...a);
};

// Designs without a date slot show the date next to the day name
const drawDasar = draw;
draw = () => {
  tertulis = [];
  drawDasar();
  const perlu = S.tpl != 'kosong' && S.rows.some(r => r.date) && !S.rows.some(r => r.date &&
    [r.date, r.date.split(' ')[0]].some(d => tertulis.includes(d.toUpperCase())));
  if (!perlu) return;
  const asli = S.rows;
  S.rows = asli.map(r => {
    if (!r.date) return r;
    const hari = HARI.some(h => h.includes(r.day)) ? r.day.slice(0, 3) : r.day;
    return { ...r, day: `${hari} ${r.date}` };
  });
  try {
    drawDasar();
  } finally {
    S.rows = asli;
  }
};

let bagian = 0;
function menuWarna() {
  const s = $('sheet'), P = S.pal[S.tpl], foto = bagian == 0 && BG;
  const tombol = (teks, aksi, aktif) => el('button', { textContent: teks, className: aktif ? 'on' : '', onclick: aksi });
  const nama = [L('Background', 'Latar'), L('Paper', 'Kertas'), L('Text', 'Tulisan'), L('Accent', 'Aksen')];
  const isi = colorBox(foto ? S.bgW || '#ffffff' : P[bagian], c => {
    if (foto) S.bgW = c;
    else P[bagian] = c;
  });
  s.textContent = '';
  s.append(el('div', { className: 'row' }, ...nama.map((n, i) => tombol(n, () => { bagian = i; menuWarna(); }, i == bagian))), isi);
  if (foto) {
    const kuat = el('input', { type: 'range', min: 0, max: 1, step: .05, value: S.bgK ?? .7 });
    kuat.oninput = () => { S.bgK = +kuat.value; update(); };
    s.append(el('label', { textContent: L('Color strength', 'Kekuatan warna') }), kuat,
      tombol(L('Original image colors', 'Warna asli gambar'), () => { S.bgW = ''; update(); menuWarna(); }));
  }
  s.append(el('div', { className: 'row' },
    tombol(L('Reset colors', 'Warna awal'), () => { S.pal[S.tpl] = [...T[S.tpl].pal[0]]; S.bgW = ''; update(); menuWarna(); }),
    tombol(L('Done', 'Selesai'), () => { close(); build(); }, true)));
  grab(s);
  show();
}
$('warna').onclick = () => { bagian = 0; menuWarna(); };

function perbesar() {
  EXPORT = true;
  draw();
  const src = cv.toDataURL('image/png');
  EXPORT = false;
  draw();
  const lapis = el('div', { id: 'besar', onclick: () => lapis.remove() }, el('img', { src }));
  document.body.append(lapis);
}
$('nxt').before(el('button', { id: 'penuh', textContent: '⤢', ariaLabel: L('Full screen', 'Layar penuh'), onclick: perbesar }));
const kembaliDasar = window.back;
window.back = () => {
  const b = $('besar');
  if (b) {
    b.remove();
    return true;
  }
  return kembaliDasar();
};
// Blank canvas for custom designs
function kosongkan() {
  S.items = S.items.filter(i => i.only != 'kosong');
  S.bgImg = BG = null;
  S.bgW = '';
  close();
  update();
}

function tanyaKanvas() {
  const s = $('sheet');
  s.textContent = '';
  s.append(el('h3', { textContent: L('You already have your own design', 'Kamu sudah punya desain sendiri') }),
    el('button', { className: 'big', textContent: L('Continue editing', 'Lanjutkan desain'), onclick: close }),
    el('button', { className: 'big', textContent: L('Start with a blank canvas', 'Mulai kanvas kosong'), onclick: kosongkan }));
  grab(s);
  show();
}

const pickDasar = pick;
pick = mode => {
  if (mode == 'photo' && S.tpl == 'kosong' && !S.items.some(i => i.only == 'kosong' && i.k == 'foto')) {
    S.items.push(baru('foto', { x: 390, y: 520, s: 600 }));
    update();
  }
  pickDasar(mode);
};

const susunDasar = build;
build = () => {
  susunDasar();
  if (S.tpl != 'kosong' || tab != 2) return;
  const petak = $('m').querySelector('.grid3');
  if (!petak) return;
  const contoh = petak.previousElementSibling, judul = contoh.previousElementSibling;
  $('m').prepend(judul, petak, contoh, el('button', {
    className: 'big',
    textContent: L('Clear canvas', 'Kosongkan kanvas'),
    onclick: kosongkan
  }));
};

isiBawaan();
build();
draw();
Promise.all([...FONTS.map(f => document.fonts.load(`40px "${f}"`)), load()]).catch(() => {}).then(() => {
  build();
  persist();
  thumbs()
});


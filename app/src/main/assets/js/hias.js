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

function aturUkuran() {
  const bagian = [['title', 'Title', 'Judul'], ['name', 'Name', 'Nama'], ['day', 'Day', 'Hari'], ['date', 'Date', 'Tanggal'],
    ['time', 'Time', 'Jam'], ['act', 'Activity', 'Kegiatan'], ['notes', 'Notes', 'Catatan']];
  const baris = bagian.map(([k, en, id]) => {
    const nama = L(en, id), awal = (S.uk || {})[k] || 100;
    const geser = el('input', { type: 'range', min: 50, max: 200, value: awal, ariaLabel: nama });
    const angka = el('input', { type: 'number', min: 50, max: 200, value: awal, inputMode: 'numeric', ariaLabel: nama + ' %' });
    const pakai = v => { S.uk = { ...S.uk, [k]: v }; update(); };
    geser.oninput = () => { angka.value = geser.value; pakai(+geser.value); };
    // angka yang belum selesai diketik diabaikan dulu
    angka.oninput = () => { const v = +angka.value; if (v >= 50 && v <= 200) { geser.value = v; pakai(v); } };
    angka.onchange = () => { const v = Math.min(200, Math.max(50, +angka.value || 100)); angka.value = geser.value = v; pakai(v); };
    return el('div', { className: 'ukur' }, el('span', { textContent: nama }), geser, angka, el('small', { textContent: '%' }));
  });
  return [judulHias(L('Text size', 'Ukuran tulisan')), ...baris];
}

function isiTulisan() {
  const teksBaru = () => add({ t: tr('Tulisan baru'), c: '#ffffff', s: 300, f: '' });
  return [tombolHias(L('Add text', 'Tambah teks'), teksBaru, 'big utama'),
    ...aturUkuran(),
    judulHias(L('Title font', 'Font judul')), fontPick(S, 'fTitle'),
    judulHias(L('Body font', 'Font isi')), fontPick(S, 'fBody'),
    ...field(L('Character artist', 'Nama pembuat gambar karakter'), S, 'art'), artBtn()];
}

function isiStiker() {
  const emoji = [...'⭐🌟✨💫🌙🌞🌈🔥💖💜💙🩷🎀🌸🌷🍀🐱🐰🐻🦊🐸🐧🦄🐾🎮👾🎧🎤🎵🎨📚📝💻📺🎬🎂🎉🎁🍓🍰🧋☕🍜👑💎⚡💤'];
  const label = [['LIVE', '#e5383b'], ['NEW!', '#f77f00'], ['GAMING', '#5a3fd6'], ['KARAOKE', '#d6337c'], ['CHATTING', '#1d7fc4'], ['ART', '#2a9d5c'],
    ['COLLAB', '#0f8b8d'], ['SPECIAL', '#b5179e'], ['BIRTHDAY', '#ef476f'], ['OFF DAY', '#6c757d'], ['SOON', '#343a40'], ['THANK YOU', '#c9184a']];
  const stiker = ([t, c]) => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="480" height="200" viewBox="0 0 240 100"><rect x="6" y="14" width="228" height="72" rx="36" fill="${c}" stroke="#fff" stroke-width="10"/><text x="120" y="63" font-family="Arial,sans-serif" font-weight="900" font-size="34" text-anchor="middle" fill="#fff"${t.length > 6 ? ' textLength="180" lengthAdjust="spacingAndGlyphs"' : ''}>${t}</text></svg>`);
  return [tombolHias(L('Add image or logo', 'Tambah gambar atau logo'), () => pick('sticker'), 'big utama'),
    el('div', { className: 'stiker-siap' }, ...label.map(l => el('button', { ariaLabel: l[0], onclick: () => add({ src: stiker(l), s: 420 }) }, el('img', { src: stiker(l), alt: l[0] })))),
    el('div', { className: 'emoji' }, ...emoji.map(t => tombolHias(t, () => add({ t, c: '#ffffff', s: 480, f: '' }))))];
}

function isiBentuk() {
  if (S.tpl != 'kosong') return ornamen();
  return [...mentah(), tombolHias(L('Clear canvas', 'Kosongkan kanvas'), kosongkan, 'big'), ...ornamen()];
}


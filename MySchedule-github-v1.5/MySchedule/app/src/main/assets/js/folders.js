// Folder desain: satu gambar = satu kartu, variasi warnanya ada di dalamnya
const FOLDER = [
  ['daftar', 'Daftar', 'List', ['baris', 't1']],
  ['kartu', 'Kartu', 'Cards', ['bingkai', 't0', 'petak']],
  ['kolom', 'Kolom', 'Columns', ['tiang', 'gantung', 't10', 't2']],
  ['kertas', 'Kertas', 'Paper', ['scrap', 'struk', 'koran', 'zine', 'tiket', 'pos', 'buku', 'absen', 'sobek', 'menu']],
  ['papan', 'Papan', 'Boards', ['board', 'kapur', 'mading', 'skor', 'jadwalKA', 'rambu', 'spanduk', 'denah']],
  ['retro', 'Retro', 'Retro', ['retro', 'kaset', 'komik', 'riso']],
  ['poster', 'Poster', 'Posters', ['poster', 'swiss', 'jemur']],
  ['sendiri', 'Buatan sendiri', 'My own', ['unggah', 'kosong']]
];
// bentuk yang mirip digabung jadi satu desain
const GABUNG = {
  baris: ['Baris', 'Rows', ['l0', 'l3', 'l4', 't8', 't11', 't3']],
  bingkai: ['Kartu bingkai', 'Framed cards', ['t4', 't6', 't7', 't12', 't5']],
  petak: ['Petak', 'Blocks', ['l1', 'l5', 'l6']],
  tiang: ['Kolom polos', 'Plain columns', ['l2', 'l7']],
  gantung: ['Balon & halte', 'Balloons & stops', ['t13', 't9']]
};
const gambarDari = k => {
  const b = /^[lt]\d+_\d+$/.test(k) ? k.split('_')[0] : k;
  return Object.keys(GABUNG).find(g => GABUNG[g][2].includes(b)) || b;
};
const bentukDari = k => k.split('_')[0];
// 8 gaya per bentuk; kunci lama tetap ada supaya jadwal tersimpan tidak rusak
const VARIAN = {};
for (const k in T) {
  const m = k.match(/^([lt])(\d+)_(\d+)$/);
  if (!m) VARIAN[k] = [k];
  else if (m[1] == 't' || m[3] % 4 == 0) (VARIAN[m[1] + m[2]] ||= []).push(k);
}
const GAMBAR = {};
{
  for (const b in VARIAN)
    if (b != 'unggah' && b != 'kosong') (GAMBAR[gambarDari(VARIAN[b][0])] ||= []);
  GAMBAR.unggah = [];
  GAMBAR.kosong = [];
  for (const g in GAMBAR) GAMBAR[g] = (GABUNG[g] ? GABUNG[g][2] : [g]).flatMap(b => VARIAN[b]);
  const ada = new Set(FOLDER.flatMap(f => f[3]));
  FOLDER[3][3].push(...Object.keys(GAMBAR).filter(g => !ada.has(g)));
}
const namaBentuk = b => T[VARIAN[b][0]].name.replace(/ \d+$/, '');
const namaGambar = g => GABUNG[g] ? L(GABUNG[g][1], GABUNG[g][0]) : GAMBAR[g].length > 1 ? namaBentuk(g) : tr(T[g].name);
let buka_ = { f: null, g: null, b: null };

gallery = () => {
  gal = el('div', { id: 'galeri' });
  const kartu = (k, teks, klik, aktif, sub) => {
    const b = el('button', { className: aktif ? 'on' : '', onclick: klik },
      el('canvas', { width: 256, height: 144 }), el('span', { textContent: teks }));
    if (sub) b.append(el('small', { textContent: sub }));
    b.dataset.k = k;
    return b;
  };
  const kembali = (teks, aksi) => el('div', { className: 'jalur' },
    el('button', { textContent: '← ' + L('Back', 'Kembali'), onclick: aksi }), el('b', { textContent: teks }));
  const petak = isi => el('div', { className: 'gal' }, ...isi);
  const isi = () => {
    const f = FOLDER.find(f => f[0] == buka_.f), g = buka_.g;
    if (!f) {
      gal.replaceChildren(
        el('h3', { textContent: L('Design folders', 'Folder desain') }),
        petak(FOLDER.map(([id, nid, nen, isinya]) => {
          const ada = isinya.filter(x => GAMBAR[x]);
          return kartu(GAMBAR[ada[0]][0], '📁 ' + L(nen, nid), () => { buka_ = { f: id, g: null }; isi(); },
            ada.includes(gambarDari(S.tpl)), L(`${ada.length} designs`, `${ada.length} desain`));
        })));
    } else if (!g) {
      gal.replaceChildren(
        kembali(L(f[2], f[1]), () => { buka_ = { f: null, g: null }; isi(); }),
        petak(f[3].filter(x => GAMBAR[x]).map(x => {
          const n = GAMBAR[x].length, aktif = gambarDari(S.tpl) == x;
          return kartu(aktif ? S.tpl : GAMBAR[x][0], namaGambar(x), () => {
            if (n == 1) pickTpl(GAMBAR[x][0]);
            else { buka_.g = x; buka_.b = aktif ? bentukDari(S.tpl) : null; isi(); }
          }, aktif, n > 1 ? L(`${n} styles ›`, `${n} gaya ›`) : '');
        })));
    } else {
      const bentuk = GABUNG[g] ? GABUNG[g][2] : [g],
        b = bentuk.includes(buka_.b) ? buka_.b : bentuk[0];
      gal.replaceChildren(
        kembali(namaGambar(g), () => { buka_.g = null; isi(); }),
        bentuk.length > 1 ? el('div', { className: 'chips bentuk' }, ...bentuk.map(v => el('button', {
          textContent: namaBentuk(v), className: v == b ? 'on' : '', onclick: () => { buka_.b = v; isi(); }
        }))) : '',
        petak(VARIAN[b].map((k, i) => kartu(k, L('Style ', 'Gaya ') + (i + 1), () => pickTpl(k), k == S.tpl))));
    }
    thumbs();
  };
  isi();
  return gal;
};

// panah dan geser mengikuti urutan folder
const URUTAN = FOLDER.flatMap(f => f[3]).filter(g => GAMBAR[g]).flatMap(g => GAMBAR[g]).filter(k => k != 'unggah' && k != 'kosong');
// palet bawaan baru untuk gaya yang belum pernah diubah warnanya
for (const k of URUTAN) if (/_/.test(k)) S.pal[k] = S.palUbah?.[k] ? S.pal[k] : [...T[k].pal[0]];
const pilihSebelumTata = pickTpl;
pickTpl = k => { if (typeof menata != 'undefined' && menata) modeTata(false); pilihSebelumTata(k); };
const mundurFolder = window.back;
window.back = () => {
  if (mundurFolder()) return true;
  if (tab || !buka_.f) return false;
  buka_ = buka_.g ? { f: buka_.f, g: null } : { f: null, g: null };
  build();
  thumbs();
  return true;
};
step = d => {
  const i = URUTAN.indexOf(S.tpl);
  pickTpl(URUTAN[i < 0 ? 0 : (i + d + URUTAN.length) % URUTAN.length]);
};
build();

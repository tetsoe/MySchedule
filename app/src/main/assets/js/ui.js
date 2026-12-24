// My Schedule 2.0: satu tempat untuk semua menu
// ikon garis supaya tampil sama di semua perangkat
const IKON = {
  template: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
  jadwal: 'M4 6h16v14H4zM4 10h16M8 3v5M16 3v5',
  foto: 'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4 21c0-4 4-6 8-6s8 2 8 6',
  teks: 'M5 7V5h14v2M12 5v14M9 19h6',
  elemen: 'M12 3l2.7 5.6 6.1.8-4.5 4.3 1.1 6.1-5.4-3-5.4 3 1.1-6.1L3.2 9.4l6.1-.8z',
  latar: 'M4 5h16v14H4zM4 17l5-5 4 4 3-3 4 4M15.500 9h.010',
  warna: 'M12 3C12 3 5 11 5 15a7 7 0 0 0 14 0c0-4-7-12-7-12z',
  posisi: 'M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3'
};
const MENU = [
  ['template', 'Design', 'Template'],
  ['jadwal', 'Schedule', 'Jadwal'],
  ['foto', 'Photo', 'Foto'],
  ['teks', 'Text', 'Teks'],
  ['elemen', 'Decor', 'Elemen'],
  ['latar', 'Back', 'Latar'],
  ['warna', 'Color', 'Warna'],
  ['posisi', 'Move', 'Posisi']
];
function ikon(id) {
  const ns = 'http://www.w3.org/2000/svg', s = document.createElementNS(ns, 'svg'), p = document.createElementNS(ns, 'path');
  s.setAttribute('viewBox', '0 0 24 24');
  s.setAttribute('aria-hidden', 'true');
  p.setAttribute('d', IKON[id]);
  s.append(p);
  return s;
}
let bagianElemen = 'platform', bagian = 0;
const tbtn = (teks, aksi, kelas = '') => el('button', { textContent: teks, className: kelas, onclick: aksi });
const judul = teks => el('h3', { textContent: teks });
const keterangan = teks => el('p', { className: 'info', textContent: teks });
const baris = (...k) => el('div', { className: 'row' }, ...k);

function bukaTab(id) {
  const ganti = id != tab;
  if (menata && id != 'posisi') modeTata(false);
  tab = id;
  if (id == 'posisi' && !menata && S.tpl != 'kosong') modeTata(true);
  build();
  if (ganti) $('m').scrollTop = 0;
  if (id == 'template') thumbs();
}

// ---------- isi tiap menu ----------
function panelTemplate() {
  return [
    el('div', { className: 'aksi4' },
      tbtn(L('🎲 Random', '🎲 Acak'), shuffle),
      tbtn(L('⬜ Blank canvas', '⬜ Kanvas kosong'), () => {
        pickTpl('kosong');
        if (S.items.some(i => i.only == 'kosong')) tanyaKanvas();
        else { bagianElemen = 'bentuk'; bukaTab('elemen'); }
      }),
      tbtn(L('⬆ My own design', '⬆ Desain sendiri'), () => {
        if (S.tpl != 'unggah') pickTpl('unggah');
        pick('bg');
      }),
      tbtn(L('💾 My presets', '💾 Preset saya'), presets)),
    gallery(), iklan()
  ];
}

function panelJadwal() {
  days = el('div');
  return [
    el('p', { id: 'next' }),
    judul(L('Fill dates', 'Isi tanggal otomatis')),
    baris(tbtn(L('This week', 'Minggu ini'), () => week(0)), tbtn(L('Next week', 'Minggu depan'), () => week(1))),
    judul(L('Days (tap to edit)', 'Hari (ketuk untuk mengisi)')), days,
    judul(L('Writing on the picture', 'Tulisan di gambar')),
    ...field(L('Title', 'Judul'), S, 'title'),
    ...field(L('Name / account', 'Nama / akun'), S, 'name'),
    ...field(L('Notes', 'Catatan'), S, 'notes', true),
    tbtn(L('Clear the schedule', 'Kosongkan jadwal'), () => konfirmasi(L('Clear the schedule only?', 'Hapus isi jadwal saja?'), () => {
      S.rows = S.rows.map(r => ({ ...r, date: '', time: '', act: 'Offline' }));
      build();
      update();
    }), 'big bahaya')
  ];
}

function geser(label, nilaiAwal, min, max, set) {
  const i = el('input', { type: 'range', min, max, step: .01, value: nilaiAwal, ariaLabel: label });
  i.oninput = () => { set(+i.value); update(); };
  return [el('label', { textContent: label }), i];
}

function panelFoto() {
  const isi = [tbtn(S.img ? L('Change character picture', 'Ganti gambar karakter') : L('Add character picture', 'Tambah gambar karakter'), () => pick('photo'), 'big utama')];
  if (S.img) isi.push(
    ...geser(L('Picture size', 'Ukuran gambar'), S.z, .5, 3, v => S.z = v),
    keterangan(L('Move with the arrows or drag on the preview. Pinch or scroll to zoom.', 'Geser pakai panah atau langsung di pratinjau. Cubit atau scroll untuk zoom.')),
    panahFoto(),
    baris(tbtn(L('Reset position', 'Posisi awal'), () => { S.z = 1; S.px = S.py = 0; update(); build(); }),
      tbtn(L('Remove picture', 'Hapus gambar'), () => { S.img = IM = null; update(); build(); }, 'bahaya')));
  isi.push(judul(L('Artist credit', 'Kredit pembuat gambar')), ...field('Art by', S, 'art'), artBtn(), iklan());
  return isi;
}

// daftar elemen yang sudah ditambahkan (seperti lapisan)
function lapisanSaya(hanyaTeks) {
  const daftar = S.items.map((it, i) => [it, i]).filter(([it]) =>
    (S.tpl == 'kosong' ? it.only == 'kosong' : !it.only || it.only == S.tpl) && (!hanyaTeks || (!it.k && !it.src)));
  if (!daftar.length) return [];
  return [judul(L('On this picture', 'Ada di gambar ini')), ...daftar.reverse().map(([it, i]) => el('div', { className: 'dayrow' },
    el('button', { className: 'day', onclick: () => open('item', i) },
      it.src ? el('img', { src: it.src, alt: '', className: 'mini' }) : '',
      el('span', { textContent: it.k ? tr(MENTAH[it.k][0]) : it.src ? L('Image / sticker', 'Gambar / stiker') : it.t })),
    el('button', { className: 'hapus', textContent: '✕', ariaLabel: L('Delete', 'Hapus'), onclick: () => { S.items.splice(i, 1); update(); build(); } })))];
}

function panelTeks() {
  return [
    tbtn(L('+ Add text', '+ Tambah teks'), () => add({ t: tr('Tulisan baru'), c: '#ffffff', s: 300, f: '' }), 'big utama'),
    ...lapisanSaya(true),
    judul(L('Title font', 'Font judul')), fontPick(S, 'fTitle'),
    judul(L('Body font', 'Font isi')), fontPick(S, 'fBody'),
    ...aturUkuran(),
    tbtn(L('Reset text sizes', 'Ukuran tulisan awal'), () => { S.uk = {}; update(); build(); }, 'big'),
    iklan()
  ];
}

function panelAlat() {
  const kosong = S.tpl == 'kosong';
  const pilihan = [['platform', 'Platform', 'Platform'], ['stiker', 'Stickers', 'Stiker'], ['emoji', 'Emoji', 'Emoji'], ['bentuk', 'Shapes', 'Bentuk']];
  const [unggah, siap, emoji] = isiStiker();
  return [
    el('div', { className: 'segmen' }, ...pilihan.map(([id, en, nama]) =>
      tbtn(L(en, nama), () => { bagianElemen = id; build(); $('m').scrollTop = 0; }, id == bagianElemen ? 'on' : ''))),
    ...(bagianElemen == 'platform' ? isiPlatform() : bagianElemen == 'stiker' ? [unggah, siap] : bagianElemen == 'emoji' ? [emoji] : [
      ...(kosong ? [...mentah(), tbtn(L('Clear canvas', 'Kosongkan kanvas'), () => { kosongkan(); build(); }, 'big bahaya')] : []),
      ...ornamen()]),
    ...lapisanSaya(), iklan()
  ];
}

function panelLatar() {
  const isi = isiLatar();
  if (BG) isi.splice(1, 0, judul(L('Move background', 'Geser latar')), panahLatar());
  return [...isi, iklan()];
}

function panelWarna() {
  const P = S.pal[S.tpl], foto = bagian == 0 && BG;
  const nama = [L('Background', 'Latar'), L('Paper', 'Kertas'), L('Text', 'Tulisan'), L('Accent', 'Aksen')];
  const isi = [judul(L('Which part?', 'Bagian mana yang diwarnai?')),
    el('div', { className: 'segmen' }, ...nama.map((n, i) => tbtn(n, () => { bagian = i; build(); }, i == bagian ? 'on' : ''))),
    colorBox(foto ? S.bgW || '#ffffff' : P[bagian], c => {
      if (foto) S.bgW = c;
      else { P[bagian] = c; (S.palUbah ||= {})[S.tpl] = 1; }
    })];
  if (foto) isi.push(...geser(L('Color strength', 'Kekuatan warna'), S.bgK ?? .7, 0, 1, v => S.bgK = v),
    tbtn(L('Original image colors', 'Warna asli gambar'), () => { S.bgW = ''; update(); build(); }, 'big'));
  isi.push(tbtn(L('Reset colors', 'Kembalikan warna awal'), () => { S.pal[S.tpl] = [...T[S.tpl].pal[0]]; S.bgW = ''; update(); build(); }, 'big'));
  return isi;
}

function panelPosisi() {
  if (S.tpl == 'kosong') return [keterangan(L('On a blank canvas, drag any item directly on the preview.', 'Di kanvas kosong, langsung geser elemennya di pratinjau.')), ...lapisanSaya()];
  if (!menata) modeTata(true);
  isiBar();
  return [barTata];
}

// ---------- tombol panah: dipakai semua mode geser ----------
let langkah = 10;
function panah(gerak, tengah, teksTengah) {
  let tunda, ulang;
  const henti = () => { clearTimeout(tunda); clearInterval(ulang); };
  const arah = (teks, dx, dy, nama) => {
    const b = el('button', { textContent: teks, ariaLabel: nama, className: 'arah' });
    const jalan = () => gerak(dx * langkah, dy * langkah);
    b.onpointerdown = e => {
      henti();
      b.setPointerCapture(e.pointerId);
      jalan();
      // tahan tombol untuk terus bergeser
      tunda = setTimeout(() => ulang = setInterval(() => b.isConnected ? jalan() : henti(), 60), 350);
    };
    b.onpointerup = b.onpointercancel = b.onlostpointercapture = henti;
    b.onclick = e => { if (!e.detail) jalan(); }; // papan ketik
    b.oncontextmenu = e => e.preventDefault();
    return b;
  };
  const jarak = el('div', { className: 'jarak' }, ...[[2, 'Fine', 'Halus'], [10, 'Normal', 'Sedang'], [40, 'Far', 'Jauh']].map(([n, en, nama]) =>
    tbtn(L(en, nama), e => { langkah = n; [...jarak.children].forEach(c => c.className = c == e.target ? 'on' : ''); }, n == langkah ? 'on' : '')));
  const kotak = el('div', { className: 'dpad' },
    el('div', { className: 'silang' }, arah('▲', 0, -1, L('Up', 'Atas')), arah('◀', -1, 0, L('Left', 'Kiri')),
      el('button', { textContent: '◎', ariaLabel: teksTengah, title: teksTengah, className: 'pusat', onclick: tengah }),
      arah('▶', 1, 0, L('Right', 'Kanan')), arah('▼', 0, 1, L('Down', 'Bawah'))),
    jarak);
  kotak.gerak = gerak;
  return kotak;
}
// panah di papan ketik mengikuti tombol panah yang sedang tampil
addEventListener('keydown', e => {
  const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
  if (!d || /INPUT|TEXTAREA/.test(e.target.tagName) || posisiTur) return;
  const pad = document.querySelector('#sheet.open .dpad') || document.querySelector('#m .dpad');
  if (!pad) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  pad.gerak(d[0] * langkah, d[1] * langkah);
}, true);

const jepitan = (n, a, b) => Math.min(b, Math.max(a, n));
function panahFoto() {
  return panah((dx, dy) => {
    const h = hits.find(h => h.k == 'photo') || { w: 600, h: 800 };
    S.px = jepitan(S.px + dx / h.w, -2, 2);
    S.py = jepitan(S.py + dy / h.h, -2, 2);
    update();
  }, () => { S.px = S.py = 0; update(); }, L('Center', 'Tengahkan'));
}
function panahLatar() {
  return panah((dx, dy) => {
    if ((S.bz || 1) < 1.2) S.bz = 1.2;
    const [, , w, h] = posisiLatar();
    S.bx = jepitan(S.bx + dx * 2 / (w - W), -1, 1);
    S.by = jepitan(S.by + dy * 2 / (h - H), -1, 1);
    update();
  }, () => { S.bx = S.by = 0; update(); }, L('Center', 'Tengahkan'));
}

// bingkai penanda elemen yang sedang diedit
let terpilih = null;
const penanda = el('div', { id: 'penanda', hidden: true });
document.body.append(penanda);
function ikutiPilihan() {
  if (!terpilih) return void (penanda.hidden = true);
  const it = S.items.includes(terpilih.it) && terpilih.it;
  const h = it && hits.find(h => h.k == 'item' && S.items[h.i] == it);
  if (h && !terpilih.w) Object.assign(terpilih, { w: h.w, h: h.h, s: it.s });
  penanda.hidden = !it || !terpilih.w;
  if (!penanda.hidden) {
    const b = cv.getBoundingClientRect(), k = b.width / W, z = it.s / terpilih.s;
    const w = terpilih.w * z * k, t = terpilih.h * z * k;
    Object.assign(penanda.style, { width: w + 'px', height: t + 'px', left: b.left + it.x * k - w / 2 + 'px', top: b.top + it.y * k - t / 2 + 'px', transform: `rotate(${it.r}deg)` });
  }
  requestAnimationFrame(ikutiPilihan);
}

function isiPlatform() {
  const gambar = (isi, w, h) => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w * 4}" height="${h * 4}" viewBox="0 0 ${w} ${h}">${isi}</svg>`);
  const gelap = c => { const n = parseInt(c.slice(1), 16); return (n >> 16) * .299 + (n >> 8 & 255) * .587 + (n & 255) * .114 > 150; };
  const ikonSaja = ([, c, d]) => gambar(`<rect x="2" y="2" width="96" height="96" rx="24" fill="${c}" stroke="#fff" stroke-width="4"/><path transform="translate(22 22) scale(2.333)" fill="${gelap(c) ? '#111' : '#fff'}" d="${d}"/>`, 100, 100);
  const berNama = ([n, c, d]) => {
    const w = 92 + n.length * 24;
    return gambar(`<rect x="3" y="3" width="${w - 6}" height="74" rx="37" fill="${c}" stroke="#fff" stroke-width="5"/><path transform="translate(24 20) scale(1.667)" fill="${gelap(c) ? '#111' : '#fff'}" d="${d}"/><text x="76" y="53" font-family="Arial,sans-serif" font-weight="700" font-size="36" textLength="${w - 100}" lengthAdjust="spacingAndGlyphs" fill="${gelap(c) ? '#111' : '#fff'}">${n}</text>`, w, 80);
  };
  const petak = (kelas, buat, s) => el('div', { className: kelas }, ...PLATFORM.map(p => el('button', { ariaLabel: p[0], title: p[0], onclick: () => add({ src: buat(p), s: s(p) }) }, el('img', { src: buat(p), alt: p[0] }))));
  return [judul(L('Logo only', 'Logo saja')), petak('logo', ikonSaja, () => 170),
    judul(L('Logo with name', 'Logo + nama')), petak('logo nama', berNama, p => 260 + p[0].length * 22),
    keterangan(L('Logos belong to their owners.', 'Logo milik masing-masing pemiliknya.'))];
}

const PANEL = { template: panelTemplate, jadwal: panelJadwal, foto: panelFoto, teks: panelTeks, elemen: panelAlat, latar: panelLatar, warna: panelWarna, posisi: panelPosisi };

build = () => {
  const m = $('m'), y = m.scrollTop, geserChip = [...m.querySelectorAll('.chips')].map(c => c.scrollLeft);
  if (menata && tab != 'posisi') tab = 'posisi';
  days = null;
  m.replaceChildren(...PANEL[tab]());
  m.querySelectorAll('.chips').forEach((c, i) => c.scrollLeft = geserChip[i] || 0);
  $('nav').replaceChildren(...MENU.map(([id, en, nama]) => {
    const b = el('button', { className: id == tab ? 'on' : '', onclick: () => bukaTab(id) }, ikon(id), el('span', { textContent: L(en, nama) }));
    b.dataset.tab = id;
    return b;
  }));
  $('nama').textContent = T[S.tpl].name;
  if (days) list();
  m.scrollTop = y;
};

// ---------- setelan ----------
function pengaturan() {
  const s = $('sheet');
  s.textContent = '';
  const pilih = (teks, daftar, aktif, set) => [judul(teks), baris(...daftar.map(([v, n]) => tbtn(n, () => set(v), v == aktif ? 'on' : '')))];
  s.append(el('h2', { textContent: L('Settings', 'Setelan') }),
    ...pilih(L('Appearance', 'Tampilan'), [['light', L('Light', 'Cerah')], ['dark', L('Dark', 'Gelap')]], simpan('tema') || 'light', v => { tema(v); pengaturan(); }),
    ...pilih(L('Language', 'Bahasa'), [['en', 'English'], ['id', 'Indonesia']], LANG, v => { simpan('bahasa', v); persist(); setTimeout(() => location.reload(), 300); }),
    judul(L('Help', 'Bantuan')),
    tbtn(L('Show tutorial', 'Lihat tutorial'), () => mulaiTutorial(), 'big'),
    judul(L('Data', 'Data')),
    tbtn(L('Delete all content and photos', 'Hapus semua isi dan foto'), () => konfirmasi(L('Clear all content and photos?', 'Hapus semua isi dan foto?'), () => {
      S = def();
      isiBawaan();
      IM = BG = null;
      bukaTab('template');
      update();
    }), 'big bahaya'),
    keterangan('My Schedule 2.0 · made by Ko_Tetsoe'));
  grab(s);
  show();
}
$('atur').onclick = () => pengaturan();

// ---------- sambungan ----------
// foto punya menu sendiri, tidak perlu panel kedua
const bukaLembar = open;
open = (k, i) => {
  if (k == 'photo') { close(); return bukaTab('foto'); }
  bukaLembar(k, i);
  if (k != 'item') return;
  const it = S.items[i], baru = !terpilih;
  const pad = panah((dx, dy) => {
    it.x = jepitan(it.x + dx, 0, W);
    it.y = jepitan(it.y + dy, 0, H);
    update();
  }, () => { it.x = W / 2; it.y = H / 2; update(); }, L('Center', 'Tengahkan'));
  $('sheet').querySelector('h3').after(pad);
  terpilih = { it };
  if (baru) requestAnimationFrame(ikutiPilihan);
};
const tutupLembar = close;
close = () => {
  const terbuka = $('sheet').classList.contains('open');
  terpilih = null;
  penanda.hidden = true;
  tutupLembar();
  if (terbuka && ['jadwal', 'teks', 'elemen', 'foto'].includes(tab)) build();
};
$('shade').onclick = () => close();

$('penuh').onclick = perbesar;

// tombol Kembali: tutup yang paling atas dulu
window.back = () => {
  if (posisiTur) { tutupTutorial(); return true; }
  if ($('besar')) { $('besar').remove(); return true; }
  if ($('sheet').classList.contains('open')) { close(); return true; }
  if (tab != 'template') { bukaTab('template'); return true; }
  if (buka_.f) {
    buka_ = buka_.g ? { f: buka_.f, g: null } : { f: null, g: null };
    build();
    thumbs();
    return true;
  }
  return false;
};

// ukuran pratinjau mengikuti ruang yang tersedia di perangkat apa pun
const layarMendatar = matchMedia('(orientation: landscape) and (min-width: 640px)');
function ukurLayar() {
  const p = $('panggung');
  let w;
  if (layarMendatar.matches) {
    p.style.height = '';
    w = Math.min(p.clientWidth - 32, (p.clientHeight - 16) * 16 / 9);
  } else {
    w = Math.min($('top').clientWidth - 24, innerHeight * .34 * 16 / 9);
    p.style.height = w * 9 / 16 + 8 + 'px';
  }
  cv.style.width = Math.max(160, w) + 'px';
  document.documentElement.style.setProperty('--atas', $('top').getBoundingClientRect().bottom + 'px');
}
new ResizeObserver(ukurLayar).observe($('top'));
addEventListener('resize', ukurLayar);
ukurLayar();

isiBawaan();
build();
draw();
Promise.all([...FONTS.map(f => document.fonts.load(`40px "${f}"`)), load()]).catch(() => {}).then(() => {
  build();
  persist();
  thumbs();
});

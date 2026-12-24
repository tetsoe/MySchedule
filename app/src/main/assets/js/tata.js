// Tata letak: foto dan tabel jadwal bisa digeser, ditukar, dan diubah ukurannya.
// Caranya: setiap goresan desain dikelompokkan, lalu digambar ulang di posisi barunya.
let menata = false, pilihan = 'foto', KOTAK = {};
let perElemen = true, INDUK = {};
const HALUS = g => /^(title|name|notes|r\d+)$/.test(g);
// hiasan bawaan desain (selotip, pin, bintang, dll) jadi bagian yang bisa dipisah
const DEKO = g => g[0] == 'h';
const PETA = new Map();
let merekam = null, sedangTeks = false, ingatan = { kunci: '', kotak: {}, induk: {}, peta: [] };
const tanda = b => b.map(Math.round).join();

function kelompokkanDekorasi(rekaman) {
  const inti = hits.filter(h => ['photo', 'title', 'name', 'notes', 'row'].includes(h.k));
  const dalam = (cx, cy) => inti.find(h => cx >= h.X && cx <= h.X + h.w && cy >= h.Y && cy <= h.Y + h.h);
  const induk = (cx, cy) => Object.keys(KOTAK).find(n => {
    const K = HALUS(n) && KOTAK[n] && lebarkan(KOTAK[n], 30);
    return K && cx >= K[0] && cx <= K[2] && cy >= K[1] && cy <= K[3];
  }) || ['foto', 'jadwal'].find(n => {
    const K = KOTAK[n] && lebarkan(KOTAK[n], 60);
    return K && cx >= K[0] && cx <= K[2] && cy >= K[1] && cy <= K[3];
  }) || null;
  const calon = new Map();
  for (const b of rekaman) {
    const w = b[2] - b[0], h = b[3] - b[1];
    if ((w < 12 && h < 12) || w > W * .6 || h > H * .6 || w * h > W * H * .06) continue;
    const cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2, d = dalam(cx, cy);
    // di dalam kotak: hanya pernak-pernik kecil di tepinya (pin, penjepit, selotip)
    if (d && (b.teks || Math.min(w, h) < 20 || Math.max(w, h) > 200 || w * h > 30000 ||
      Math.min(cx - d.X, d.X + d.w - cx, cy - d.Y, d.Y + d.h - cy) > 34)) continue;
    calon.set(tanda(b), b);
  }
  let grup = [...calon].map(([t, b]) => ({ k: b.slice(0, 4), isi: [t], induk: induk((b[0] + b[2]) / 2, (b[1] + b[3]) / 2) }));
  const dekat = (a, b) => a[0] - 40 <= b[2] && b[0] - 40 <= a[2] && a[1] - 40 <= b[3] && b[1] - 40 <= a[3];
  for (let ubah = true; ubah;) {
    ubah = false;
    for (let i = 0; i < grup.length; i++)
      for (let j = grup.length - 1; j > i; j--)
        if (grup[i].induk == grup[j].induk && dekat(grup[i].k, grup[j].k)) {
          grup[i].k = gabung([grup[i].k, grup[j].k]);
          grup[i].isi.push(...grup[j].isi);
          grup.splice(j, 1);
          ubah = true;
        }
  }
  const luas = g => (g.k[2] - g.k[0]) * (g.k[3] - g.k[1]);
  return grup.filter(g => luas(g) < W * H * .5).sort((a, b) => luas(b) - luas(a)).slice(0, 24)
    .sort((a, b) => a.k[1] - b.k[1] || a.k[0] - b.k[0]);
}

function tambahDekorasi() {
  const kunci = JSON.stringify([S.tpl, S.rows, S.title, S.name, S.notes, S.fTitle, S.fBody, S.uk, !!BG, document.fonts.status]);
  if (kunci != ingatan.kunci) {
    const rekaman = [];
    PETA.clear();
    merekam = rekaman;
    try { x.clearRect(0, 0, W, H); gambarTergeser(drawTanpaTata); } finally { merekam = null; }
    ingatan = { kunci, kotak: {}, induk: {}, peta: [] };
    for (const g of kelompokkanDekorasi(rekaman)) {
      const id = 'h' + Math.round((g.k[0] + g.k[2]) / 20) + '_' + Math.round((g.k[1] + g.k[3]) / 20);
      ingatan.kotak[id] = g.k;
      ingatan.induk[id] = g.induk;
      for (const t of g.isi) ingatan.peta.push([t, id]);
    }
  }
  PETA.clear();
  for (const [t, id] of ingatan.peta) PETA.set(t, id);
  Object.assign(KOTAK, ingatan.kotak);
  Object.assign(INDUK, ingatan.induk);
}
// k ikut bergerak kalau dia g atau anaknya
const ikut = (k, g) => { while (k) { if (k == g) return true; k = INDUK[k]; } return false; };
const adaDekorasi = () => Object.keys(atur()).some(DEKO);
let saring = null; // saat terisi, hanya kelompok tertentu yang digambar
const tumpang = (a, b) => Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]));
const gabung = list => list.length ? [Math.min(...list.map(a => a[0])), Math.min(...list.map(a => a[1])), Math.max(...list.map(a => a[2])), Math.max(...list.map(a => a[3]))] : null;
const lebarkan = (a, n) => a && [a[0] - n, a[1] - n, a[2] + n, a[3] + n];

function cariKotak(daftar) {
  const kotak = k => daftar.filter(h => h.k == k).map(h => [h.X, h.Y, h.X + h.w, h.Y + h.h]);
  let foto = gabung(kotak('photo'));
  const sejajar = a => foto && Math.min(a[2], foto[2]) - Math.max(a[0], foto[0]) > (a[2] - a[0]) * .5;
  const isi = kotak('row');
  // judul/catatan selebar halaman tetap di tempat; yang di sisi tabel ikut tabel
  for (const a of [...kotak('title'), ...kotak('notes'), ...kotak('name')]) {
    if (sejajar(a) && a[1] >= foto[1]) foto = gabung([foto, a]);
    else if (!foto || !sejajar(a)) {
      const t = gabung(kotak('row'));
      if (t && a[0] >= t[0] - 120 && a[2] <= t[2] + 120) isi.push(a);
    }
  }
  const hasil = { foto, jadwal: gabung(isi) };
  INDUK = {};
  for (const h of daftar) {
    if (!['title', 'name', 'notes', 'row'].includes(h.k)) continue;
    const g = h.k == 'row' ? 'r' + h.i : h.k, a = [h.X, h.Y, h.X + h.w, h.Y + h.h];
    hasil[g] = a;
    const cx = (a[0] + a[2]) / 2, cy = (a[1] + a[3]) / 2;
    const di = K => K && cx >= K[0] && cx <= K[2] && cy >= K[1] && cy <= K[3];
    INDUK[g] = h.k == 'row' ? 'jadwal' : di(hasil.foto) ? 'foto' : di(hasil.jadwal) ? 'jadwal' : null;
  }
  return hasil;
}

const atur = () => (S.geser && S.geser[S.tpl]) || {};
const nilai = g => atur()[g] || [0, 0, 1];
const diubah = () => Object.values(atur()).some(v => v[0] || v[1] || v[2] != 1 || v[3]);
function matriks(g) {
  const [dx, dy, skala, sembunyi] = nilai(g), s = sembunyi ? 0 : skala, K = KOTAK[g], cx = (K[0] + K[2]) / 2, cy = (K[1] + K[3]) / 2;
  const sendiri = new DOMMatrix().translate(cx + dx, cy + dy).scale(s).translate(-cx, -cy);
  const i = INDUK[g];
  return i && KOTAK[i] ? matriks(i).multiply(sendiri) : sendiri;
}

function gambarTergeser(dasar) {
  const luas = { foto: lebarkan(KOTAK.foto, 45), jadwal: lebarkan(KOTAK.jadwal, 60) };
  const kelompok = asal => {
    if (merekam) { merekam.push(Object.assign(asal.slice(), { teks: sedangTeks })); return null; }
    const deko = PETA.get(tanda(asal));
    if (deko && KOTAK[deko]) return deko;
    const b = lebarkan(asal, 3); // garis tipis tidak punya luas
    const a = (b[2] - b[0]) * (b[3] - b[1]);
    if (a > W * H * .6) return null; // latar penuh
    let terbaik = null, skor = .6;
    for (const g in KOTAK) {
      const K = KOTAK[g];
      if (!HALUS(g) || !K || b[2] - b[0] > K[2] - K[0] + 90 || b[3] - b[1] > K[3] - K[1] + 90) continue;
      const s = tumpang(b, lebarkan(K, 14)) / a;
      if (s > skor) { skor = s; terbaik = g; }
    }
    if (terbaik) return terbaik;
    for (const g in luas) {
      if (!luas[g]) continue;
      const K = KOTAK[g];
      if (b[2] - b[0] > K[2] - K[0] + 200) continue; // garis selebar halaman tetap
      const irisan = tumpang(b, luas[g]), inti = (K[2] - K[0]) * (K[3] - K[1]);
      // hiasan besar di belakang foto/tabel ikut pindah juga
      const s = a < inti * 2.2 && tumpang(K, b) > inti * .75 ? Math.max(irisan / a, .61) : irisan / a;
      if (s > skor) { skor = s; terbaik = g; }
    }
    return terbaik;
  };
  const asli = {}, P0 = CanvasRenderingContext2D.prototype;
  let jalur = [], paksa;
  const M = () => P0.getTransform.call(x);
  const titik = (m, px, py) => [m.a * px + m.c * py + m.e, m.b * px + m.d * py + m.f];
  const batas = (m, px, py, w, h) => {
    const p = [titik(m, px, py), titik(m, px + w, py), titik(m, px, py + h), titik(m, px + w, py + h)];
    return [Math.min(...p.map(q => q[0])), Math.min(...p.map(q => q[1])), Math.max(...p.map(q => q[0])), Math.max(...p.map(q => q[1]))];
  };
  const pindah = (g, fn) => {
    if (saring && !saring(g)) return;
    if (!g) return fn();
    const lama = M();
    P0.setTransform.call(x, matriks(g).multiply(lama));
    fn();
    P0.setTransform.call(x, lama);
  };
  const ganti = (nama, fn) => { asli[nama] = Object.prototype.hasOwnProperty.call(x, nama) ? x[nama] : null; x[nama] = fn; };
  const P = n => (...a) => P0[n].apply(x, a);
  // jalur dicatat dulu, digambar saat fill/stroke/clip
  ganti('beginPath', () => { jalur = []; });
  const kotakPerintah = {
    rect: a => [a[0], a[1], a[2], a[3]], roundRect: a => [a[0], a[1], a[2], a[3]],
    moveTo: a => [a[0], a[1], 0, 0], lineTo: a => [a[0], a[1], 0, 0],
    arc: a => [a[0] - a[2], a[1] - a[2], a[2] * 2, a[2] * 2],
    ellipse: a => [a[0] - a[2], a[1] - a[3], a[2] * 2, a[3] * 2],
    arcTo: a => [a[2], a[3], 0, 0], bezierCurveTo: a => [a[4], a[5], 0, 0],
    quadraticCurveTo: a => [a[2], a[3], 0, 0], closePath: () => null
  };
  for (const n in kotakPerintah) ganti(n, (...a) => {
    const m = M(), k = kotakPerintah[n](a);
    jalur.push({ n, a, m, b: k && batas(m, ...k) });
  });
  const lukis = (n, a) => {
    const b = gabung(jalur.map(j => j.b).filter(Boolean));
    const g = paksa !== undefined ? paksa : b ? kelompok(b) : null;
    if (n != 'clip' && saring && !saring(g)) return;
    const sekarang = M();
    P0.beginPath.call(x);
    for (const j of jalur) {
      P0.setTransform.call(x, g ? matriks(g).multiply(j.m) : j.m);
      P0[j.n].apply(x, j.a);
    }
    P0.setTransform.call(x, g ? matriks(g).multiply(sekarang) : sekarang);
    P0[n].apply(x, a);
    P0.setTransform.call(x, sekarang);
  };
  for (const n of ['fill', 'stroke', 'clip']) ganti(n, (...a) => lukis(n, a));
  for (const n of ['fillRect', 'strokeRect']) ganti(n, (...a) => {
    pindah(paksa !== undefined ? paksa : kelompok(batas(M(), ...a)), () => P(n)(...a));
  });
  for (const n of ['fillText', 'strokeText']) {
    const lama = x[n];
    ganti(n, (t, px, py, ...r) => {
      const u = x.measureText(t), w = u.width, h = parseFloat(x.font.match(/([\d.]+)px/)[1]);
      const kiri = x.textAlign == 'center' ? px - w / 2 : x.textAlign == 'right' ? px - w : px;
      sedangTeks = true;
      const g = paksa !== undefined ? paksa : kelompok(batas(M(), kiri, py - h * .8, w, h));
      sedangTeks = false;
      pindah(g, () => lama.call(x, t, px, py, ...r));
    });
  }
  ganti('drawImage', (im, ...a) => {
    const [px, py, w, h] = a.length >= 8 ? a.slice(4) : [a[0], a[1], a[2] ?? im.width, a[3] ?? im.height];
    pindah(paksa !== undefined ? paksa : kelompok(batas(M(), px, py, w, h)), () => P0.drawImage.call(x, im, ...a));
  });
  const fotoAsli = photo, itemsAsli = items;
  photo = (...a) => { paksa = 'foto'; try { fotoAsli(...a); } finally { paksa = undefined; } };
  items = () => { paksa = null; try { itemsAsli(); } finally { paksa = undefined; } };
  try {
    dasar();
  } finally {
    photo = fotoAsli;
    items = itemsAsli;
    for (const n in asli) asli[n] ? x[n] = asli[n] : delete x[n];
  }
  // area sentuh ikut pindah
  for (const h of hits) {
    if (h.k == 'item') continue;
    const g = kelompok([h.X, h.Y, h.X + h.w, h.Y + h.h]);
    if (!g) continue;
    const m = matriks(g), [a, b] = titik(m, h.X, h.Y);
    Object.assign(h, { X: a, Y: b, w: h.w * m.a, h: h.h * m.a });
  }
}

const drawTanpaTata = draw;
draw = () => {
  if (S.tpl == 'kosong') return drawTanpaTata();
  if (!diubah()) {
    drawTanpaTata();
    KOTAK = cariKotak(hits);
    if (menata) { tambahDekorasi(); drawTanpaTata(); }
    return;
  }
  drawTanpaTata(); // ambil posisi asli
  KOTAK = cariKotak(hits);
  if (menata || adaDekorasi()) tambahDekorasi();
  x.clearRect(0, 0, W, H);
  gambarTergeser(drawTanpaTata);
};

function jepit(g, dx, dy) {
  const K = KOTAK[g], i = INDUK[g], m = i && KOTAK[i] ? matriks(i) : new DOMMatrix();
  const c = m.transformPoint({ x: (K[0] + K[2]) / 2, y: (K[1] + K[3]) / 2 });
  return [batas(dx, (40 - c.x) / m.a, (W - 40 - c.x) / m.a), batas(dy, (40 - c.y) / m.a, (H - 40 - c.y) / m.a)];
}

function setel(g, v) {
  const K = KOTAK[g];
  if (!K) return;
  // minimal sebagian blok tetap terlihat di kanvas
  const [dx, dy] = jepit(g, v[0], v[1]);
  v = [Math.round(dx), Math.round(dy), batas(v[2], .5, 1.6), v[3] || 0];
  S.geser = { ...S.geser, [S.tpl]: { ...atur(), [g]: v } };
  update();
}

function tukar() {
  const f = KOTAK.foto, j = KOTAK.jadwal;
  if (!f || !j) return say(L('This design cannot be swapped', 'Desain ini tidak bisa ditukar'));
  if (diubah()) {
    S.geser = { ...S.geser, [S.tpl]: {} };
  } else {
    const fotoKiri = f[0] < j[0];
    S.geser = { ...S.geser, [S.tpl]: {
      foto: [Math.round(fotoKiri ? j[2] - f[2] : j[0] - f[0]), 0, 1],
      jadwal: [Math.round(fotoKiri ? f[0] - j[0] : f[2] - j[2]), 0, 1]
    } };
  }
  update();
  isiBar();
}

const barTata = el('div', { id: 'tata-bar' });
function isiBar() {
  const ukuran = el('input', { type: 'range', min: .5, max: 1.6, step: .01, value: nilai(pilihan)[2], ariaLabel: L('Size', 'Ukuran') });
  ukuran.oninput = () => { const v = nilai(pilihan); setel(pilihan, [v[0], v[1], +ukuran.value, v[3]]); };
  const tbl = (teks, aksi, aktif) => el('button', { textContent: teks, className: aktif ? 'on' : '', onclick: aksi });
  const nama = g => g == 'foto' ? L('Picture', 'Foto') : g == 'jadwal' ? L('Table', 'Tabel') : g == 'title' ? L('Title', 'Judul')
    : g == 'name' ? L('Name', 'Nama') : g == 'notes' ? L('Notes', 'Catatan') : DEKO(g) ? L('Decor ', 'Hiasan ') + (Object.keys(KOTAK).filter(DEKO).indexOf(g) + 1)
    : (S.rows[g.slice(1)]?.day || g);
  const daftar = Object.keys(KOTAK).filter(g => KOTAK[g] && (g == 'foto' || (perElemen ? HALUS(g) || DEKO(g) : g == 'jadwal')));
  const geser = (dx, dy) => { const v = nilai(pilihan); setel(pilihan, [v[0] + dx, v[1] + dy, v[2], v[3]]); };
  const mode = (per, teks) => tbl(teks, () => { perElemen = per; pilihan = 'foto'; isiBar(); update(); }, perElemen == per);
  const sembunyi = nilai(pilihan)[3];
  barTata.replaceChildren(
    el('p', { textContent: L('Pick a part, then drag it or use the arrows', 'Pilih bagian, lalu geser atau pakai panah') }),
    el('div', { className: 'baris pilih' }, ...daftar.map(g => tbl(nama(g), () => { pilihan = g; isiBar(); update(); }, pilihan == g))),
    panah(geser, () => { const v = nilai(pilihan); setel(pilihan, [0, 0, v[2], v[3]]); }, L('Reset place', 'Ke posisi awal')),
    el('label', { textContent: L('Size', 'Ukuran') }), ukuran,
    el('div', { className: 'baris' },
      tbl(sembunyi ? L('Show', 'Tampilkan') : L('Hide', 'Sembunyikan'), () => { const v = nilai(pilihan); setel(pilihan, [v[0], v[1], v[2], sembunyi ? 0 : 1]); isiBar(); }),
      tbl('⇆ ' + L('Swap sides', 'Tukar sisi'), tukar),
      tbl(L('Reset all', 'Awal semua'), () => { S.geser = { ...S.geser, [S.tpl]: {} }; update(); isiBar(); })),
    el('div', { className: 'baris' }, mode(true, L('Each element', 'Per elemen')), mode(false, L('Blocks', 'Per blok'))),
    el('div', { className: 'baris' }, tbl('✓ ' + L('Done', 'Selesai'), () => bukaTab('template'), true)));
  const aktif = barTata.querySelector('.pilih .on');
  if (aktif) aktif.parentNode.scrollLeft = aktif.offsetLeft - aktif.parentNode.offsetLeft - 80;
}

function modeTata(nyala) {
  if (nyala && S.tpl == 'kosong') return say(L('Just drag the items directly', 'Langsung geser saja elemennya'));
  menata = nyala;
  if (nyala) { pilihan = 'foto'; draw(); isiBar(); }
  document.body.classList.toggle('menata', nyala);
  update();
}
const tahan = fn => e => {
  if (!menata) return;
  e.stopImmediatePropagation();
  e.preventDefault();
  fn(e);
};

// selama menata, sentuhan di pratinjau menggeser blok
let seret = null, bingkaiAnim = 0;

function buatLapisan(cocok) {
  saring = cocok;
  x.clearRect(0, 0, W, H);
  gambarTergeser(drawTanpaTata);
  saring = null;
  const salinan = el('canvas', { width: W, height: H });
  salinan.getContext('2d').drawImage(cv, 0, 0);
  return salinan;
}

function tandai(g, dx = 0, dy = 0, skala = 1) {
  const K = KOTAK[g];
  if (!K) return;
  const m = matriks(g), a = m.transformPoint({ x: K[0], y: K[1] }), b = m.transformPoint({ x: K[2], y: K[3] });
  const w = (b.x - a.x) * skala, h = (b.y - a.y) * skala;
  x.save();
  x.setLineDash([18, 12]);
  x.lineWidth = 6;
  x.strokeStyle = '#3d5afe';
  x.strokeRect((a.x + b.x - w) / 2 + dx, (a.y + b.y - h) / 2 + dy, w, h);
  x.restore();
}

const drawBertata = draw;
draw = () => {
  drawBertata();
  if (menata && !EXPORT) tandai(pilihan);
};

function posisiBaru(p) {
  const i = INDUK[pilihan], k = i && KOTAK[i] ? matriks(i).a : 1;
  let [dx, dy] = jepit(pilihan, seret.v[0] + (p.x - seret.p.x) / k, seret.v[1] + (p.y - seret.p.y) / k);
  if (Math.abs(dx) < 10) dx = 0;
  if (Math.abs(dy) < 10) dy = 0;
  return [dx, dy, seret.v[2], seret.v[3]];
}

function tampilkanSeret() {
  bingkaiAnim = 0;
  if (!seret) return;
  const dx = seret.baru[0] - seret.v[0], dy = seret.baru[1] - seret.v[1];
  x.clearRect(0, 0, W, H);
  x.drawImage(seret.diam, 0, 0);
  x.drawImage(seret.gerak, dx, dy);
  tandai(pilihan, dx, dy);
}

cv.addEventListener('pointerdown', tahan(e => {
  if (seret) return;
  const p = pt(e);
  const kena = g => {
    const K = KOTAK[g];
    if (!K) return false;
    const m = matriks(g), a = m.transformPoint({ x: K[0], y: K[1] }), b = m.transformPoint({ x: K[2], y: K[3] });
    return p.x >= a.x && p.x <= b.x && p.y >= a.y && p.y <= b.y;
  };
  const fine = Object.keys(KOTAK).filter(HALUS);
  const deko = Object.keys(KOTAK).filter(DEKO).filter(d => !nilai(d)[3]);
  const g = (perElemen ? [pilihan, ...deko, ...fine, 'foto'] : [pilihan, 'foto', 'jadwal']).find(kena);
  if (!g) return;
  pilihan = g;
  isiBar();
  cv.setPointerCapture(e.pointerId);
  const diam = buatLapisan(k => !ikut(k, g)), gerak = buatLapisan(k => ikut(k, g));
  seret = { id: e.pointerId, p, v: nilai(g), baru: nilai(g), diam, gerak };
  tampilkanSeret();
}), true);

cv.addEventListener('pointermove', tahan(e => {
  if (!seret || seret.id != e.pointerId) return;
  seret.baru = posisiBaru(pt(e));
  bingkaiAnim ||= requestAnimationFrame(tampilkanSeret);
}), true);

for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, tahan(e => {
  if (!seret || seret.id != e.pointerId) return;
  const akhir = seret.baru;
  seret = null;
  setel(pilihan, akhir);
}), true);
cv.addEventListener('click', tahan(() => {}), true);
cv.addEventListener('wheel', tahan(e => {
  const v = nilai(pilihan);
  setel(pilihan, [v[0], v[1], v[2] * Math.exp(-e.deltaY / 1500), v[3]]);
  isiBar();
}), { capture: true, passive: false });
const stepTata = step;
step = d => { if (!menata) stepTata(d); };
draw();

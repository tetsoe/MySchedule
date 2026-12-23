// Tata letak: foto dan tabel jadwal bisa digeser, ditukar, dan diubah ukurannya.
// Caranya: setiap goresan desain dikelompokkan, lalu digambar ulang di posisi barunya.
let menata = false, pilihan = 'foto', KOTAK = {};
let perElemen = true, INDUK = {};
const HALUS = g => /^(title|name|notes|r\d+)$/.test(g);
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
const diubah = () => Object.values(atur()).some(v => v[0] || v[1] || v[2] != 1);
function matriks(g) {
  const [dx, dy, s] = nilai(g), K = KOTAK[g], cx = (K[0] + K[2]) / 2, cy = (K[1] + K[3]) / 2;
  const sendiri = new DOMMatrix().translate(cx + dx, cy + dy).scale(s).translate(-cx, -cy);
  const i = INDUK[g];
  return i && KOTAK[i] ? matriks(i).multiply(sendiri) : sendiri;
}

function gambarTergeser(dasar) {
  const luas = { foto: lebarkan(KOTAK.foto, 45), jadwal: lebarkan(KOTAK.jadwal, 60) };
  const kelompok = asal => {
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
      pindah(paksa !== undefined ? paksa : kelompok(batas(M(), kiri, py - h * .8, w, h)), () => lama.call(x, t, px, py, ...r));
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
    return;
  }
  drawTanpaTata(); // ambil posisi asli
  KOTAK = cariKotak(hits);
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
  v = [Math.round(dx), Math.round(dy), batas(v[2], .5, 1.6)];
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
$('switch').after(barTata);
function isiBar() {
  const ukuran = el('input', { type: 'range', min: .5, max: 1.6, step: .01, value: nilai(pilihan)[2], ariaLabel: L('Size', 'Ukuran') });
  ukuran.oninput = () => { const v = nilai(pilihan); setel(pilihan, [v[0], v[1], +ukuran.value]); };
  const tbl = (teks, aksi, aktif) => el('button', { textContent: teks, className: aktif ? 'on' : '', onclick: aksi });
  const nama = g => g == 'foto' ? L('Picture', 'Foto') : g == 'jadwal' ? L('Table', 'Tabel') : g == 'title' ? L('Title', 'Judul')
    : g == 'name' ? L('Name', 'Nama') : g == 'notes' ? L('Notes', 'Catatan') : (S.rows[g.slice(1)]?.day || g);
  const daftar = Object.keys(KOTAK).filter(g => KOTAK[g] && (g == 'foto' || (perElemen ? HALUS(g) : g == 'jadwal')));
  const geser = (dx, dy) => () => { const v = nilai(pilihan); setel(pilihan, [v[0] + dx, v[1] + dy, v[2]]); };
  const mode = (per, teks) => tbl(teks, () => { perElemen = per; pilihan = 'foto'; isiBar(); update(); }, perElemen == per);
  barTata.replaceChildren(
    el('p', { textContent: L('Drag any part on the preview', 'Geser bagian mana saja di pratinjau') }),
    el('div', { className: 'baris' }, mode(true, L('Each element', 'Per elemen')), mode(false, L('Blocks', 'Per blok'))),
    el('div', { className: 'baris pilih' }, ...daftar.map(g => tbl(nama(g), () => { pilihan = g; isiBar(); update(); }, pilihan == g))),
    el('div', { className: 'baris' }, tbl('←', geser(-10, 0)), tbl('↑', geser(0, -10)), tbl('↓', geser(0, 10)), tbl('→', geser(10, 0)), ukuran),
    el('div', { className: 'baris' },
      tbl('⇆ ' + L('Swap sides', 'Tukar sisi'), tukar),
      tbl(L('Reset this', 'Awal ini'), () => { const a = { ...atur() }; delete a[pilihan]; S.geser = { ...S.geser, [S.tpl]: a }; update(); isiBar(); }),
      tbl(L('Reset all', 'Awal semua'), () => { S.geser = { ...S.geser, [S.tpl]: {} }; update(); isiBar(); }),
      tbl('✓ ' + L('Done', 'Selesai'), () => modeTata(false), true)));
}

function modeTata(nyala) {
  if (nyala && S.tpl == 'kosong') return say(L('Just drag the items directly', 'Langsung geser saja elemennya'));
  menata = nyala;
  if (nyala) { pilihan = 'foto'; draw(); scrollTo(0, 0); isiBar(); }
  document.body.classList.toggle('menata', nyala);
  update();
}
const tombolTata = el('button', { id: 'tata', onclick: () => modeTata(!menata) }, el('i', { textContent: '✥' }), L('Position', 'Posisi'));
$('warna').before(tombolTata);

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
  return [dx, dy, seret.v[2]];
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
  const g = (perElemen ? [pilihan, ...fine, 'foto'] : [pilihan, 'foto', 'jadwal']).find(kena);
  if (!g) return;
  pilihan = g;
  isiBar();
  cv.setPointerCapture(e.pointerId);
  const diam = buatLapisan(k => k != g && INDUK[k] != g), gerak = buatLapisan(k => k == g || INDUK[k] == g);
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
  setel(pilihan, [v[0], v[1], v[2] * Math.exp(-e.deltaY / 1500)]);
  isiBar();
}), { capture: true, passive: false });
const stepTata = step;
step = d => { if (!menata) stepTata(d); };
const mundurTata = window.back;
window.back = () => {
  if (menata) { modeTata(false); return true; }
  return mundurTata();
};

// pratinjau mengecil saat daftar digulir (HP tegak), tanpa membuat halaman meloncat
let tinggiHemat = 0;
addEventListener('scroll', () => {
  const b = document.body, top = $('top'), tegak = matchMedia('(orientation: portrait)').matches;
  const ringkas = b.classList.contains('ringkas');
  if (!ringkas && tegak && !menata && !posisiTur && scrollY > 220) {
    const awal = top.offsetHeight;
    b.classList.add('ringkas');
    tinggiHemat = awal - top.offsetHeight;
    top.style.marginBottom = tinggiHemat + 'px';
  } else if (ringkas && (!tegak || scrollY < 30)) {
    b.classList.remove('ringkas');
    top.style.marginBottom = '';
  }
}, { passive: true });
draw();

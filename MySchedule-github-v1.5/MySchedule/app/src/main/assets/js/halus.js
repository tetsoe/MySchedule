// Gerakan halus: saat foto, latar, atau elemen digerakkan, desain tidak digambar
// ulang tiap frame. Cukup sekali dipecah jadi lapisan, lalu lapisannya disusun.
const GERAK = { foto: ['z', 'px', 'py'], latar: ['bx', 'by', 'bz'] };
let acuan = null, lapisan = null, rafHalus = 0, waktuSelesai = 0;

function potret() {
  const tetap = { ...S, img: undefined, bgImg: undefined, z: 0, px: 0, py: 0, bx: 0, by: 0, bz: 0 };
  tetap.items = S.items.map(({ x: a, y: b, s, rx, ry, ...lain }) => lain);
  return {
    kunci: JSON.stringify(tetap), IM, BG,
    foto: [S.z, S.px, S.py], latar: [S.bx, S.by, S.bz],
    items: S.items.map(i => [i.x, i.y, i.s])
  };
}

// apa satu-satunya hal yang bergerak? null kalau ada perubahan lain
function yangBergerak(lama, baru) {
  if (!lama || lama.kunci != baru.kunci || lama.IM != baru.IM || lama.BG != baru.BG) return null;
  const ubah = [];
  for (const g in GERAK) if (String(lama[g]) != String(baru[g])) ubah.push(g);
  baru.items.forEach((v, i) => { if (String(v) != String(lama.items[i])) ubah.push(i); });
  return ubah.length == 1 ? ubah[0] : null;
}

const salinKanvas = () => {
  const c = el('canvas', { width: W, height: H });
  c.getContext('2d').drawImage(cv, 0, 0);
  return c;
};

function lapisanElemen(i) {
  const semua = S.items, it = semua[i], awalHits = hits;
  S.items = semua.slice(0, i);
  draw();
  const bawah = salinKanvas(), kena = hits;
  const sendiri = daftar => {
    x.clearRect(0, 0, W, H);
    S.items = daftar;
    items();
    return salinKanvas();
  };
  const benda = sendiri([it]), atas = sendiri(semua.slice(i + 1));
  S.items = semua;
  hits = awalHits.length ? awalHits : kena;
  const x0 = it.x, y0 = it.y, s0 = it.s;
  return () => {
    x.drawImage(bawah, 0, 0);
    x.save();
    x.translate(it.x, it.y);
    x.scale(it.s / s0, it.s / s0);
    x.drawImage(benda, -x0, -y0);
    x.restore();
    x.drawImage(atas, 0, 0);
  };
}

function lapisanGambar(jenis) {
  const sumber = jenis == 'foto' ? IM : BG;
  // latar yang diberi warna memakai mode campur, jadi digambar biasa saja
  if (!sumber || (jenis == 'latar' && S.bgW)) return null;
  const P = CanvasRenderingContext2D.prototype, asli = P.drawImage;
  let bawah = null, info;
  P.drawImage = function (im, ...a) {
    // sebagian desain menukar IM dengan versi berfilter, jadi dibaca saat menggambar
    if (this !== x || im !== (jenis == 'foto' ? IM : BG)) return asli.call(this, im, ...a);
    bawah = salinKanvas();
    info = { m: x.getTransform(), a, im, filter: x.filter, alpha: x.globalAlpha };
    x.save();
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.clearRect(0, 0, W, H); // sisa gambar sesudah ini menjadi lapisan atas
    x.restore();
  };
  try {
    draw();
  } finally {
    P.drawImage = asli;
  }
  if (!bawah) return null;
  const atas = salinKanvas();
  let gambar = info.im;
  if (info.filter && info.filter != 'none') {
    gambar = el('canvas', { width: info.im.width, height: info.im.height });
    const g = gambar.getContext('2d');
    g.filter = info.filter;
    g.drawImage(info.im, 0, 0);
  }
  const [dx, dy, dw, dh] = info.a;
  const bingkai = hits.find(h => h.k == 'photo');
  const skalaM = Math.hypot(info.m.a, info.m.b);
  const fw = bingkai ? bingkai.w / skalaM : dw, fh = bingkai ? bingkai.h / skalaM : dh;
  const awal = jenis == 'foto' ? [S.z, S.px, S.py] : posisiLatar();
  return () => {
    let kotak;
    if (jenis == 'latar') kotak = posisiLatar();
    else {
      const k = S.z / awal[0], cx = dx + dw / 2 + (S.px - awal[1]) * fw, cy = dy + dh / 2 + (S.py - awal[2]) * fh;
      kotak = [cx - dw * k / 2, cy - dh * k / 2, dw * k, dh * k];
    }
    x.clearRect(0, 0, W, H);
    x.drawImage(bawah, 0, 0);
    x.save();
    x.setTransform(info.m);
    x.globalAlpha = info.alpha;
    x.drawImage(gambar, ...kotak);
    x.restore();
    x.drawImage(atas, 0, 0);
  };
}

function selesaiGerak() {
  // jari masih menempel: tunggu dulu
  if (Object.keys(P).length) return void (waktuSelesai = setTimeout(selesaiGerak, 200));
  lapisan = null;
  cancelAnimationFrame(rafHalus);
  rafHalus = 0;
  draw();
  persist();
  acuan = potret();
}

const updateBiasa = update;
update = () => {
  const baru = potret(), g = menata ? null : yangBergerak(acuan, baru);
  if (g !== null && (!lapisan || lapisan.g !== g)) {
    const susun = typeof g == 'number' ? lapisanElemen(g) : lapisanGambar(g);
    lapisan = susun && { g, susun };
  }
  if (g === null || !lapisan) {
    // saat tidak ada yang berubah, biarkan lapisan tetap dipakai
    if (lapisan && acuan && JSON.stringify(acuan) == JSON.stringify(baru)) return;
    lapisan = null;
    clearTimeout(waktuSelesai);
    acuan = baru;
    return updateBiasa();
  }
  acuan = baru;
  clearTimeout(t);
  clearTimeout(waktuSelesai);
  waktuSelesai = setTimeout(selesaiGerak, 200);
  rafHalus ||= requestAnimationFrame(() => {
    rafHalus = 0;
    if (lapisan) lapisan.susun();
  });
};
document.addEventListener('pointerdown', () => { if (!lapisan) acuan = potret(); }, true);
document.addEventListener('wheel', () => { if (!lapisan) acuan = potret(); }, { capture: true, passive: true });

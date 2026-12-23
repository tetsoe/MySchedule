// 256 layouts: 8 arrangements x 4 photo positions x 8 ornaments
const WRN = [
  ['#f3e9d2', '#fffaf0', '#1f2a36', '#c8452d'],
  ['#27405c', '#f3e9d2', '#1f2a36', '#e3a12f'],
  ['#2f4a3e', '#f3efe2', '#24382f', '#d8702f'],
  ['#f6d5d8', '#fffafa', '#4a2630', '#b8435f'],
  ['#e8e2d3', '#ffffff', '#211e1a', '#2f6f8f'],
  ['#d9a441', '#fff8e8', '#3b2a14', '#8d2f23'],
  ['#b7c9b0', '#fbfdf7', '#22301f', '#a64b2a'],
  ['#1e2233', '#f1eee4', '#20243a', '#e2572b']
];
const G = (n, f) => Array.from({
  length: n
}, (_, i) => f(i));
// each arrangement returns 7 boxes [x,y,w,h] in a 0..1 area
const SUSUN = {
  'Daftar,List': G(7, i => [0, i / 7, 1, 1 / 7]),
  'Kartu,Cards': G(7, i => [(i % 2) / 2, (i >> 1) / 4, i == 6 ? 1 : .5, .25]),
  'Kolom,Columns': G(7, i => [i / 7, 0, 1 / 7, 1]),
  'Tangga,Stairs': G(7, i => [i * .055, i / 7, .67, 1 / 7]),
  'Zigzag,Zigzag': G(7, i => [i % 2 * .34, i / 7, .66, 1 / 7]),
  'Petak,Blocks': G(7, i => i < 3 ? [i / 3, 0, 1 / 3, .55] : [(i - 3) / 4, .55, 1 / 4, .45]),
  'Utama,Feature': G(7, i => i ? [.42 + ((i - 1) % 2) * .29, ((i - 1) >> 1) / 3, .29, 1 / 3] : [0, 0, .42, 1]),
  'Lengkung,Arc': G(7, i => [i / 7, [.3, .15, .04, 0, .04, .15, .3][i], 1 / 7, .7])
};
const POSISI = [
  [
    [60, 230, 520, 780],
    [640, 230, 1220, 800]
  ],
  [
    [1340, 230, 520, 780],
    [60, 230, 1220, 800]
  ],
  [
    [60, 220, 700, 820],
    [790, 230, 1070, 800]
  ],
  [
    [1180, 220, 680, 820],
    [60, 230, 1090, 800]
  ]
];
const HIAS = [
  (a) => {
    for (const [X, Y] of [
        [40, 30],
        [1700, 40]
      ]) rect(X, Y, 180, 46, a + '99')
  },
  (a) => {
    for (let X = 0; X < W; X += 80) {
      x.fillStyle = a;
      x.beginPath();
      x.moveTo(X, 0);
      x.lineTo(X + 80, 0);
      x.lineTo(X + 40, 44);
      x.fill()
    }
  },
  (a) => {
    for (let X = 30; X < W; X += 60)
      for (const Y of [25, 1058]) {
        x.fillStyle = a;
        x.beginPath();
        x.arc(X, Y, 8, 0, 7);
        x.fill()
      }
  },
  (a, i) => {
    x.strokeStyle = i;
    x.lineWidth = 5;
    x.strokeRect(22, 22, W - 44, H - 44);
    x.strokeRect(36, 36, W - 72, H - 72)
  },
  (a) => {
    for (let X = -40; X < W; X += 70) line(X, 1080, X + 40, 1050, a, 22)
  },
  (a, i) => {
    for (let X = 0; X < W; X += 64) line(X, 0, X, H, i + '12');
    for (let Y = 0; Y < H; Y += 64) line(0, Y, W, Y, i + '12')
  },
  (a) => {
    for (let X = 0; X < W; X += 40) line(X, 200, X + 20, 212, a, 5), line(X + 20, 212, X + 40, 200, a, 5)
  },
  (a) => {
    x.fillStyle = a;
    for (const [X, Y, r] of [
        [1860, 20, 190],
        [30, 1070, 120]
      ]) {
      x.beginPath();
      x.arc(X, Y, r, 0, 7);
      x.fill()
    }
  }
];

function gambarLayout(sus, pos, hs) {
  return ([bg, p, ink, a]) => {
    rect(0, 0, W, H, bg);
    HIAS[hs](a, ink);
    const [f, [X, Y, w, h]] = POSISI[pos];
    rect(60, 60, 1800, 130, p, hs % 3 * 24);
    txt(S.title, hs % 2 ? 960 : 100, 155, 1300, 84, ['Bebas Neue', 'DM Serif Display', 'Shrikhand', 'Caveat'][(sus.length + hs) % 4], ink, hs % 2 ? 'center' : 'left');
    hit('title', 100, 70, 1300, 110);
    txt(S.name, 1820, 145, 360, 36, 'Patrick Hand', a, 'right');
    hit('name', 1460, 90, 360, 80);
    if (f) {
      rect(f[0] - 8, f[1] - 8, f[2] + 16, f[3] + 16, p, hs % 3 * 16);
      photo(...f, '#0000001a', ink);
      hit('photo', ...f)
    }
    S.rows.forEach((r, i) => {
      const [u, v, l, t] = sus[i], bx = X + u * w + 6, by = Y + v * h + 5, bw = l * w - 12, bh = t * h - 10, o = off(r), jam = o ? '' : r.time;
      rect(bx, by, bw, bh, o ? p + 'aa' : p, hs % 3 * 14);
      if (bw > bh * 3) {
        const m = by + bh / 2 + 14;
        rect(bx, by, 12, bh, a);
        txt(r.day, bx + 32, m, bw * .24, 38, 'Poppins', a);
        txt(r.act || 'Offline', bx + bw * .34, m, bw * .42, 42, 'Josefin Sans', ink);
        txt(jam, bx + bw - 22, m, bw * .2, 34, 'Space Mono', ink, 'right')
      } else {
        const c = bx + bw / 2;
        rect(bx, by, bw, 10, a);
        txt(r.day, c, by + bh * (r.date ? .22 : .28), bw - 20, 36, 'Poppins', a, 'center');
        if (r.date) txt(r.date, c, by + bh * .37, bw - 20, 28, 'Poppins', ink, 'center');
        txt(r.act || 'Offline', c, by + bh * .6, bw - 20, 46, 'Josefin Sans', ink, 'center');
        txt(jam, c, by + bh * .85, bw - 20, 32, 'Space Mono', ink, 'center')
      }
      hit('row', bx, by, bw, bh, i)
    })
  }
}
const KATEGORI = ['Asli,Original', ...Object.keys(SUSUN)];
Object.values(T).forEach(t => t.cat = 0);
Object.entries(SUSUN).forEach(([nm, sus], s) => {
  for (let q = 0; q < 32; q++) {
    const k = `l${s}_${q}`,
      pos = q % 4,
      hs = q >> 2;
    T[k] = {
      name: `${nm.split(',')[LANG=='en'?1:0]} ${q+1}`,
      cat: s + 1,
      pal: [WRN[(s * 3 + (q % 4 ? q : q / 4)) % 8]]
    };
    DRAW[k] = gambarLayout(sus, pos, hs)
  }
});
for (const k in T) S.pal[k] ||= [...T[k].pal[0]];
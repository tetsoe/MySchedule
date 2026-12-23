// 14 themes x 8 variants = 112 designs
const bulat = (X, Y, r, c) => {
  x.fillStyle = c;
  x.beginPath();
  x.arc(X, Y, r, 0, 7);
  x.fill()
};
const isiTengah = (r, j, X, Y, w, h, c, a) => {
  txt(r.day, X + w / 2, Y + h * (r.date ? .24 : .3), w - 24, 36, 'Poppins', a, 'center');
  if (r.date) txt(r.date, X + w / 2, Y + h * .38, w - 24, 28, 'Poppins', c, 'center');
  txt(r.act || 'Offline', X + w / 2, Y + h * .6, w - 30, 48, 'Kalam', c, 'center');
  txt(j, X + w / 2, Y + h * .83, w - 24, 30, 'Space Mono', c, 'center')
};
const isiBaris = (r, j, X, Y, w, h, c, a) => {
  const m = Y + h / 2 + 14;
  txt(r.day, X + 24, m, w * .23, 38, 'Poppins', a);
  txt(r.act || 'Offline', X + w * .28, m, w * .48, 42, 'Josefin Sans', c);
  txt(j, X + w - 20, m, w * .2, 32, 'Space Mono', c, 'right')
};
const TEMA = [
  ['Catatan tempel,Sticky notes', 0, (r, j, X, Y, w, h, p, c, a, i) => {
    x.save();
    x.translate(X + w / 2, Y + h / 2);
    x.rotate((i % 3 - 1) * .035);
    rect(-w / 2, -h / 2, w, h, ['#ffe38a', '#ffc4d0', '#c5e8b7', '#bfe0f5'][i % 4]);
    rect(-50, -h / 2 - 14, 100, 30, '#ffffffaa');
    isiTengah(r, j, -w / 2, -h / 2, w, h, '#2b2620', '#8d3b2a');
    x.restore()
  }],
  ['Rol film,Film strip', 1, (r, j, X, Y, w, h, p, c, a) => {
    rect(X - 6, Y, w + 12, h, '#161616');
    for (let k = 8; k < w; k += 42) rect(X + k, Y + 5, 20, 9, '#eee'), rect(X + k, Y + h - 14, 20, 9, '#eee');
    rect(X + 8, Y + 22, w - 16, h - 44, p);
    isiBaris(r, j, X + 8, Y + 22, w - 16, h - 44, c, a)
  }],
  ['Rak buku,Bookshelf', 2, (r, j, X, Y, w, h, p, c, a, i) => {
    const t = h * (1 - (i % 3) * .07),
      y = Y + h - t;
    rect(X + 6, y, w - 12, t, [a, p, c][i % 3], 6);
    rect(X + 6, y + 40, w - 12, 8, '#ffffff66');
    const k = i % 3 == 1 ? c : '#ffffff';
    x.save();
    x.translate(X + w / 2, y + t / 2);
    x.rotate(-1.5708);
    txt([r.day, r.date, j].filter(Boolean).join('  '), 0, -18, t - 120, 34, 'Space Mono', k, 'center');
    txt(r.act || 'Offline', 0, 40, t - 100, 48, 'DM Serif Display', k, 'center');
    x.restore()
  }],
  ['Obrolan,Chat', 1, (r, j, X, Y, w, h, p, c, a, i) => {
    const s = i % 2 ? w * .22 : 0;
    rect(X + s, Y + 4, w * .78, h - 8, i % 2 ? a : p, 36);
    isiBaris(r, j, X + s, Y + 4, w * .78, h - 8, i % 2 ? '#ffffff' : c, i % 2 ? '#ffffff' : a)
  }],
  ['Map arsip,Folders', 0, (r, j, X, Y, w, h, p, c, a, i) => {
    rect(X + (i % 3) * w * .22, Y, w * .45, 50, a, 14);
    rect(X, Y + 32, w, h - 32, p, 12);
    isiTengah(r, j, X, Y + 30, w, h - 30, c, a)
  }],
  ['Label harga,Price tags', 0, (r, j, X, Y, w, h, p, c, a) => {
    line(X + w / 2, Y - 10, X + w / 2, Y + 40, c, 3);
    x.fillStyle = p;
    x.beginPath();
    [
      [.25, .08],
      [.75, .08],
      [1, .25],
      [1, 1],
      [0, 1],
      [0, .25]
    ].forEach(([u, v]) => x.lineTo(X + u * w, Y + v * h));
    x.fill();
    bulat(X + w / 2, Y + h * .15, 12, a);
    isiTengah(r, j, X, Y + h * .12, w, h * .88, c, a)
  }],
  ['Jendela,Windows', 0, (r, j, X, Y, w, h, p, c, a) => {
    rect(X, Y, w, h, c, 8);
    rect(X + 5, Y + 46, w - 10, h - 51, p);
    for (let k = 0; k < 3; k++) bulat(X + 28 + k * 34, Y + 24, 10, [a, '#e8b33a', '#7fae5a'][k]);
    isiTengah(r, j, X, Y + 40, w, h - 40, c, a)
  }],
  ['Perangko,Stamps', 0, (r, j, X, Y, w, h, p, c, a, i, bg) => {
    rect(X, Y, w, h, p);
    for (let k = 0; k <= w; k += 30) bulat(X + k, Y, 9, bg), bulat(X + k, Y + h, 9, bg);
    x.strokeStyle = a;
    x.lineWidth = 4;
    x.strokeRect(X + 18, Y + 22, w - 36, h - 44);
    isiTengah(r, j, X, Y, w, h, c, a)
  }],
  ['Daftar putar,Playlist', 1, (r, j, X, Y, w, h, p, c, a, i) => {
    rect(X, Y + 4, w, h - 8, p, h / 2);
    bulat(X + h / 2, Y + h / 2, h * .34, c);
    bulat(X + h / 2, Y + h / 2, h * .1, a);
    isiBaris(r, j, X + h, Y, w - h - 20, h, c, a)
  }],
  ['Halte,Bus stops', 2, (r, j, X, Y, w, h, p, c, a, i) => {
    const y = Y + (i % 2 ? 110 : 0);
    line(X + w / 2, y + 200, X + w / 2, Y + h, c, 12);
    rect(X + 4, y, w - 8, 330, p, 24);
    rect(X + 4, y, w - 8, 70, a, 24);
    isiTengah(r, j, X, y + 50, w, 270, c, c)
  }],
  ['Bendera,Bunting', 2, (r, j, X, Y, w, h, p, c, a, i) => {
    const y = Y + [30, 75, 105, 120, 105, 75, 30][i];
    line(X, y, X + w, y, c, 4);
    x.fillStyle = i % 2 ? a : p;
    x.beginPath();
    x.moveTo(X + 5, y);
    x.lineTo(X + w - 5, y);
    x.lineTo(X + w - 5, y + 430);
    x.lineTo(X + w / 2, y + 530);
    x.lineTo(X + 5, y + 430);
    x.fill();
    isiTengah(r, j, X, y, w, 420, i % 2 ? '#ffffff' : c, i % 2 ? '#ffffff' : a)
  }],
  ['Tag koper,Luggage tags', 1, (r, j, X, Y, w, h, p, c, a) => {
    rect(X + 50, Y + 6, w - 50, h - 12, p, 14);
    x.fillStyle = a;
    x.beginPath();
    x.moveTo(X + 52, Y + 6);
    x.lineTo(X, Y + h / 2);
    x.lineTo(X + 52, Y + h - 6);
    x.fill();
    bulat(X + 40, Y + h / 2, 9, p);
    isiBaris(r, j, X + 55, Y, w - 55, h, c, a)
  }],
  ['Laci,Drawers', 0, (r, j, X, Y, w, h, p, c, a) => {
    rect(X, Y, w, h, a, 10);
    rect(X + 12, Y + 12, w - 24, h - 24, p, 6);
    rect(X + w / 2 - 45, Y + h - 44, 90, 18, c, 9);
    isiTengah(r, j, X, Y, w, h - 30, c, a)
  }],
  ['Balon,Balloons', 2, (r, j, X, Y, w, h, p, c, a, i) => {
    const y = Y + (i % 2 ? 170 : 20);
    line(X + w / 2, y + 330, X + w / 2 + 20, Y + h, c, 3);
    x.fillStyle = i % 2 ? a : p;
    x.beginPath();
    x.ellipse(X + w / 2, y + 170, w / 2 - 4, 175, 0, 0, 7);
    x.fill();
    isiTengah(r, j, X + 10, y + 40, w - 20, 270, i % 2 ? '#ffffff' : c, i % 2 ? '#ffffff' : a)
  }]
];
TEMA.forEach(([nm, bentuk, gbr], n) => {
  for (let q = 0; q < 8; q++) {
    const k = `t${n}_${q}`,
      pos = 0;
    T[k] = {
      name: `${nm.split(',')[LANG=='en'?1:0]} ${q+1}`,
      cat: 0,
      pal: [WRN[(n + q * 3) % 8]]
    };
    S.pal[k] ||= [...T[k].pal[0]];
    DRAW[k] = ([bg, p, ink, a]) => {
      rect(0, 0, W, H, bg);
      HIAS[q](a, ink);
      const [f, [X, Y, w, h]] = POSISI[pos];
      rect(60, 55, 1800, 135, p, 20);
      txt(S.title, q % 2 ? 960 : 100, 155, 1300, 88, 'Shrikhand', ink, q % 2 ? 'center' : 'left');
      hit('title', 100, 65, 1300, 120);
      txt(S.name, 1820, 145, 360, 36, 'Patrick Hand', a, 'right');
      hit('name', 1460, 90, 360, 80);
      if (f) {
        rect(f[0] - 10, f[1] - 10, f[2] + 20, f[3] + 20, p, 12);
        photo(...f, '#0000001a', ink);
        hit('photo', ...f)
      }
      S.rows.forEach((r, i) => {
        const b = bentuk == 0 ? [X + (i % 4) * w / 4 + (i > 3 ? w / 8 : 0) + 8, Y + (i >> 2) * h / 2 + 10, w / 4 - 16, h / 2 - 20] : bentuk == 1 ? [X, Y + i * h / 7, w, h / 7 - 6] : [X + i * w / 7 + 4, Y, w / 7 - 8, h];
        gbr(r, off(r) ? '' : r.time, ...b, p, ink, a, i, bg);
        hit('row', ...b, i)
      })
    }
  }
});
if (!S.tpl || !T[S.tpl]) S.tpl = 'scrap';
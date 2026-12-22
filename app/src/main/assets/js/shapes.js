// More than 300 decoration shapes
const titik = (n, f) => 'M' + Array.from({
  length: n
}, (_, i) => f(i).map(v => v.toFixed(1)).join(' ')).join('L') + 'Z';
const bulatan = (n, r) => titik(n, i => {
  const a = i * 6.283 / n,
    q = r(a, i);
  return [50 + q * Math.cos(a), 50 + q * Math.sin(a)]
});
const KEL = {
  'Dasar,Basic': Object.values(BENTUK),
  'Bintang,Stars': G(48, i => poli(4 + i % 12, [10, 18, 26, 34][i / 12 | 0])),
  'Bunga,Flowers': G(45, i => bulatan(180, a => [30, 37, 42][i / 15 | 0] + [16, 9, 5][i / 15 | 0] * Math.abs(Math.sin(a * (3 + i % 15) / 2)) * (i > 29 ? -1 : 1.0))),
  'Stempel,Badges': G(44, i => bulatan(360, a => 43 + (1 + i / 11 | 0) * 1.2 * Math.sin(a * (8 + i % 11 * 2)))),
  'Gumpalan,Blobs': G(48, i => bulatan(48, a => 36 + 7 * Math.sin(a * (2 + i % 4) + i) + 5 * Math.cos(a * (3 + i % 5) + i * 2))),
  'Selotip,Tape': G(48, i => {
    const n = 3 + i % 8,
      h = 10 + (i / 8 | 0) * 4;
    return titik(2 * n + 2, j => {
      const atas = j <= n,
        k = atas ? j : 2 * n + 1 - j;
      return [4 + 92 * k / n, 50 + (atas ? -h : h) + (j % 2 ? 3 + i % 3 : 0)]
    })
  }),
  'Ombak,Waves': G(36, i => {
    const n = 40,
      f = 1 + i % 9,
      am = 3 + (i / 9 | 0) * 3;
    return titik(2 * n, j => {
      const atas = j < n,
        k = atas ? j : 2 * n - 1 - j;
      return [4 + 92 * k / (n - 1), 50 + am * Math.sin(k / (n - 1) * f * 6.283) + (atas ? -6 : 6)]
    })
  }),
  'Bingkai,Frames': G(30, i => {
    const t = 4 + i % 10 * 2,
      r = (i / 10 | 0) * 12;
    const k = (m, s) => `M${m+r} ${m}H${s-r}Q${s} ${m} ${s} ${m+r}V${s-r}Q${s} ${s} ${s-r} ${s}H${m+r}Q${m} ${s} ${m} ${s-r}V${m+r}Q${m} ${m} ${m+r} ${m}Z`;
    const d = 100 - 6 - t;
    return k(6, 94) + `M${6+t} ${6+t}V${d}H${d}V${6+t}Z`
  }),
  'Panah,Arrows': G(32, i => {
    const t = 4 + i % 4 * 4,
      k = 18 + (i / 4 | 0) % 4 * 6,
      e = i > 15 ? 20 : 0;
    return `M6 ${50-t}H${96-k}V${50-t-14}L96 50L${96-k} ${50+t+14}V${50+t}H6L${6+e} 50Z`
  })
};
let kel = 'Dasar,Basic',
  halM = 0,
  cat = '#e2572b';
gaya = 0;

function ornamen() {
  const id = LANG == 'id',
    nm = s => s.split(',')[id ? 0 : 1],
    g = el('div', {
      className: 'orn'
    }),
    info = el('p', {
      className: 'info'
    }),
    d = () => KEL[kel],
    total = Object.values(KEL).reduce((a, v) => a + v.length, 0);
  const isi = () => {
    const n = Math.ceil(d().length / 18);
    halM = (halM + n) % n;
    info.textContent = `${halM+1} / ${n}`;
    g.replaceChildren(...d().slice(halM * 18, halM * 18 + 18).map(path => {
      BENTUK._ = path;
      const src = svg('_', gaya, hsl(cat));
      return el('button', {
        onclick: () => add({
          src,
          s: 300
        })
      }, el('img', {
        src
      }))
    }))
  };
  const chips = (list, aktif, set) => {
    const b = el('div', {
      className: 'chips'
    });
    list.forEach(([v, t, st]) => b.append(el('button', {
      textContent: t,
      style: st || '',
      className: v === aktif ? 'on' : '',
      onclick: e => {
        set(v);
        [...b.children].forEach(c => c.className = c == e.currentTarget ? 'on' : '');
        isi()
      }
    })));
    return b
  };
  isi();
  return [el('h3', {
    textContent: id ? `${total} bentuk mentahan (ketuk untuk menambah)` : `${total} shapes (tap to add)`
  }), chips(Object.keys(KEL).map(k => [k, nm(k)]), kel, v => {
    kel = v;
    halM = 0
  }), chips(['Isi,Fill', 'Garis,Line', 'Stiker,Sticker', 'Bayang,Shadow', 'Putus,Dashed'].map((s, i) => [i, nm(s)]), gaya, v => gaya = v), chips(SW.map(c => [c, ' ', `background:${c};min-width:40px`]), cat, v => cat = v), g, nav2(n => {
    halM += n;
    isi()
  }), info]
}

function nav2(f) {
  return el('div', {
    className: 'row'
  }, el('button', {
    textContent: '‹',
    onclick: () => f(-1)
  }), el('button', {
    textContent: '›',
    onclick: () => f(1)
  }))
}
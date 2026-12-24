// geser & zoom gambar latar
function posisiLatar() {
  const k = Math.max(W / BG.width, H / BG.height) * (S.bz || 1),
    w = BG.width * k,
    h = BG.height * k;
  return [(W - w) / 2 * (1 - S.bx), (H - h) / 2 * (1 - S.by), w, h];
}

function rect(X, Y, w, h, c, r = 0) {
  if (BG && !X && !Y && w == W && h == H && c.length == 7) {
    x.fillStyle = c;
    x.fillRect(0, 0, W, H);
    x.globalAlpha = S.bgA;
    x.drawImage(BG, ...posisiLatar());
    x.globalAlpha = 1;
    warnai();
    return
  }
  x.fillStyle = c;
  x.beginPath();
  r ? x.roundRect ? x.roundRect(X, Y, w, h, r) : rr(X, Y, w, h, r) : x.rect(X, Y, w, h);
  x.fill()
}

// Recolor the background image
function warnai() {
  if (!S.bgW) return;
  x.save();
  x.fillStyle = S.bgW;
  x.globalAlpha = S.bgK ?? .7;
  x.globalCompositeOperation = 'color';
  x.fillRect(0, 0, W, H);
  x.globalCompositeOperation = 'multiply';
  x.globalAlpha *= .6;
  x.fillRect(0, 0, W, H);
  x.restore();
}

function rr(X, Y, w, h, r) {
  x.moveTo(X + r, Y);
  x.arcTo(X + w, Y, X + w, Y + h, r);
  x.arcTo(X + w, Y + h, X, Y + h, r);
  x.arcTo(X, Y + h, X, Y, r);
  x.arcTo(X, Y, X + w, Y, r);
  x.closePath()
}

// ukuran tulisan per bagian, dalam persen
function jenisTeks(t) {
  const u = v => String(v || '').toUpperCase(), s = u(t);
  const sama = k => S.rows.some(r => r[k] && u(r[k]) == s);
  if (s == u(S.name)) return 'name';
  if (s == u(S.title)) return 'title';
  if (sama('date') || S.rows.some(r => r.date && u(r.date).split(' ')[0] == s)) return 'date';
  if (sama('time')) return 'time';
  if (S.rows.some(r => u(r.day) == s || u(r.day).slice(0, 3) == s || (r.date && s.endsWith(u(r.date))))) return 'day';
  if (sama('act') || s == 'OFFLINE') return 'act';
  if (!s) return '';
  if (u(S.title).includes(s)) return 'title';
  if (S.rows.some(r => u(r.act).includes(s))) return 'act';
  return u(S.notes).includes(s) ? 'notes' : '';
}
const faktor = j => ((S.uk || {})[j] || 100) / 100;

function duaBaris(t, max, size, font) {
  const k = String(t).split(' ');
  if (k.length < 2 || !S.rows.some(r => r.act === t)) return null;
  x.font = `${size*faktor('act')}px "${S.fBody || font}",sans-serif`;
  if (x.measureText(t).width <= max * 1.25) return null;
  let a = 1;
  const lebar = i => Math.max(x.measureText(k.slice(0, i).join(' ')).width, x.measureText(k.slice(i).join(' ')).width);
  for (let i = 2; i < k.length; i++)
    if (lebar(i) < lebar(a)) a = i;
  return [k.slice(0, a).join(' '), k.slice(a).join(' ')]
}

function txt(t, X, Y, max, size, font, color, align = 'left', raw) {
  const d = !raw && duaBaris(t, max, size, font);
  if (d) {
    const s = size * .8;
    txt(d[0], X, Y - s * .42 * faktor('act'), max, s, font, color, align);
    return txt(d[1], X, Y + s * .55 * faktor('act'), max, s, font, color, align)
  }
  if (!raw) {
    font = (size >= 60 ? S.fTitle : S.fBody) || font;
    const f = faktor(jenisTeks(t));
    size *= f;
    max *= Math.max(1, f)
  }
  x.font = `${size}px "${font}",sans-serif`;
  const w = x.measureText(t).width;
  if (w > max) x.font = `${size*max/w}px "${font}",sans-serif`;
  x.fillStyle = color;
  x.textAlign = align;
  x.textBaseline = 'alphabetic';
  x.fillText(t, X, Y);
  return Math.min(w, max)
}

function para(t, X, Y, max, size, font, color, n = 3) {
  const f = faktor('notes');
  x.font = `${size*f}px "${font}",sans-serif`;
  const lines = [];
  let l = '';
  for (const w of t.split(/\s+/)) {
    const q = l ? l + ' ' + w : w;
    if (l && x.measureText(q).width > max * Math.max(1, f)) {
      lines.push(l);
      l = w
    } else l = q
  }
  lines.push(l);
  if (lines.length > n && size > 18) return para(t, X, Y, max, size - 3, font, color, n);
  lines.forEach((s, i) => txt(s, X, Y + i * size * 1.25 * f, max, size, font, color))
}

function photo(X, Y, w, h, empty, ink) {
  x.save();
  x.beginPath();
  x.rect(X, Y, w, h);
  x.clip();
  if (IM) {
    const s = Math.max(w / IM.width, h / IM.height) * S.z,
      a = IM.width * s,
      b = IM.height * s;
    x.drawImage(IM, X + (w - a) / 2 + S.px * w, Y + (h - b) / 2 + S.py * h, a, b)
  } else {
    if (empty) rect(X, Y, w, h, empty);
    if (!EXPORT) txt('+ Ketuk untuk pilih foto', X + w / 2, Y + h / 2, w - 60, 44, 'Fredoka', ink, 'center')
  }
  const n = S.art.trim().replace(/^art\s*by\s*:?\s*/i, '');
  if (n && S.artOn) {
    const t = 'art by ' + n,
      max = Math.min(w - 40, 420),
      cx = X + w / 2,
      by = Y + h - 24 - ({
        poster: 104,
        tiket: 90,
        zine: 110,
        komik: 120
      } [S.tpl] || 0);
    x.font = '28px Poppins';
    const tw = Math.min(x.measureText(t).width, max) + 28;
    rect(cx - tw / 2, by - 34, tw, 46, '#000000b0', 10);
    txt(t, cx, by, max, 28, 'Poppins', '#ffffff', 'center', true)
  }
  x.restore()
}
const hit = (k, X, Y, w, h, i) => hits.push({
  k,
  X,
  Y,
  w,
  h,
  i
});
const DRAW = {
  scrap([bg, paper, ink, acc]) {
    rect(0, 0, W, H, bg);
    let n = 7;
    x.fillStyle = '#0000001a';
    for (let i = 0; i < 2600; i++) {
      n = (n * 16807) % 2147483647;
      const a = n % W;
      n = (n * 16807) % 2147483647;
      x.fillRect(a, n % H, 3, 3)
    }
    const tape = (X, Y, a) => {
      x.save();
      x.translate(X, Y);
      x.rotate(a);
      x.globalAlpha = .75;
      rect(-90, -24, 180, 48, acc);
      x.restore();
      x.globalAlpha = 1
    };
    x.save();
    x.translate(400, 540);
    x.rotate(-.035);
    x.shadowColor = '#0005';
    x.shadowBlur = 30;
    x.shadowOffsetY = 12;
    rect(-320, -450, 640, 900, paper);
    x.shadowColor = 'transparent';
    photo(-290, -420, 580, 720, '#00000014', ink);
    txt(S.name, 0, 390, 560, 62, 'Kalam', ink, 'center');
    x.restore();
    tape(400, 88, -.08);
    hit('photo', 110, 120, 580, 720);
    hit('name', 110, 850, 580, 110);
    x.save();
    x.translate(1310, 555);
    x.rotate(.012);
    x.shadowColor = '#0004';
    x.shadowBlur = 24;
    x.shadowOffsetY = 10;
    rect(-540, -480, 1080, 970, paper);
    x.restore();
    tape(1800, 90, .7);
    txt(S.title, 830, 190, 960, 96, 'Kalam', ink);
    hit('title', 820, 90, 1000, 130);
    x.strokeStyle = acc;
    x.lineWidth = 8;
    x.lineCap = 'round';
    x.beginPath();
    x.moveTo(835, 218);
    x.bezierCurveTo(1000, 204, 1200, 232, 1420, 210);
    x.stroke();
    S.rows.forEach((r, i) => {
      const y = 262 + i * 99,
        o = off(r);
      x.fillStyle = ink + '30';
      x.fillRect(820, y + 86, 980, 2);
      txt(r.day, 830, y + 46, 210, 46, 'Kalam', o ? ink + '80' : acc);
      txt(r.date, 832, y + 79, 210, 26, 'Kalam', ink + '99');
      txt(r.act || 'Offline', 1080, y + 62, 500, 46, 'Kalam', o ? ink + '70' : ink);
      txt(o ? '' : r.time, 1795, y + 62, 200, 40, 'Kalam', ink, 'right');
      hit('row', 820, y, 1000, 96, i)
    });
    para(S.notes, 830, 992, 940, 30, 'Kalam', ink + 'bb', 2);
    hit('notes', 820, 955, 1000, 85)
  },
  poster([bg, fg, ink, acc]) {
    rect(0, 0, W, H, bg);
    const tc = bg == '#e9e2d0' || bg == '#161616' ? ink : fg;
    photo(1140, 0, 780, H, '#0000002a', tc);
    hit('photo', 1140, 0, 780, H);
    const words = S.title.toUpperCase().split(' '),
      half = words.length > 1 ? words.map((_, i) => i + 1).slice(0, -1).reduce((a, b) => Math.abs(words.slice(0, a).join(' ').length * 2 - S.title.length) <= Math.abs(words.slice(0, b).join(' ').length * 2 - S.title.length) ? a : b) : 1,
      l1 = words.slice(0, half).join(' '),
      l2 = words.slice(half).join(' ');
    txt(l1, 70, 175, 1010, 150, 'Anton', tc);
    txt(l2, 70, 325, 1010, 150, 'Anton', acc);
    hit('title', 60, 30, 1050, 320);
    S.rows.forEach((r, i) => {
      const y = 372 + i * 88,
        o = off(r);
      x.globalAlpha = o ? .45 : 1;
      rect(70, y, 1010, 3, tc);
      txt(r.day.toUpperCase().slice(0, 3), 70, y + 68, 150, 56, 'Anton', acc == bg ? tc : acc);
      txt(r.date, 235, y + 55, 150, 28, 'Fredoka', tc);
      txt((r.act || 'Offline').toUpperCase(), 400, y + 66, 500, 48, 'Anton', tc);
      txt(o ? '' : r.time, 1080, y + 62, 170, 38, 'Fredoka', tc, 'right');
      x.globalAlpha = 1;
      hit('row', 60, y, 1040, 86, i)
    });
    para(S.notes, 70, 1022, 1000, 26, 'Fredoka', tc, 2);
    hit('notes', 60, 992, 1040, 80);
    x.font = '38px Fredoka';
    const w = Math.min(x.measureText(S.name).width, 640) + 56;
    rect(1880 - w, 975, w, 70, acc);
    txt(S.name, 1852, 1023, 640, 38, 'Fredoka', '#161616', 'right');
    hit('name', 1880 - w, 965, w, 90)
  },
  board([bg, card, ink, acc]) {
    rect(0, 0, W, H, bg);
    const tc = bg == '#2f4a3e' ? card : ink;
    rect(40, 40, 520, 1000, card, 24);
    x.save();
    x.beginPath();
    rr(60, 60, 480, 860, 14);
    x.clip();
    photo(60, 60, 480, 860, '#00000012', ink);
    x.restore();
    hit('photo', 60, 60, 480, 860);
    txt(S.name, 300, 995, 460, 48, 'Fredoka', ink, 'center');
    hit('name', 60, 930, 480, 100);
    txt(S.title, 600, 150, 1270, 100, 'Fredoka', tc);
    hit('title', 590, 40, 1290, 150);
    rect(600, 180, 140, 12, acc, 6);
    S.rows.forEach((r, i) => {
      const X = 600 + (i % 4) * 325,
        y = 230 + Math.floor(i / 4) * 410,
        o = off(r);
      x.globalAlpha = o ? .55 : 1;
      rect(X, y, 305, 390, card, 20);
      x.save();
      x.beginPath();
      rr(X, y, 305, 390, 20);
      x.clip();
      rect(X, y, 305, 100, o ? ink + '33' : acc);
      x.restore();
      txt(r.day, X + 152, y + 68, 270, 50, 'Fredoka', o ? ink : '#fff', 'center');
      txt(r.date, X + 152, y + 145, 270, 30, 'Fredoka', ink + 'aa', 'center');
      const w = (r.act || 'Offline').split(' ');
      x.font = '48px Fredoka';
      if (w.length > 1 && x.measureText(r.act).width > 265) {
        const h = Math.ceil(w.length / 2);
        txt(w.slice(0, h).join(' '), X + 152, y + 225, 265, 48, 'Fredoka', ink, 'center');
        txt(w.slice(h).join(' '), X + 152, y + 280, 265, 48, 'Fredoka', ink, 'center')
      } else txt(r.act || 'Offline', X + 152, y + 252, 265, 48, 'Fredoka', ink, 'center');
      txt(o ? '' : r.time, X + 152, y + 350, 265, 36, 'Fredoka', ink, 'center');
      x.globalAlpha = 1;
      hit('row', X, y, 305, 390, i)
    });
    rect(1575, 640, 305, 390, acc + '26', 20);
    para(S.notes, 1600, 710, 255, 36, 'Fredoka', tc, 7);
    hit('notes', 1575, 640, 305, 390)
  }
};
Object.assign(T, {
  struk: {
    name: 'Struk',
    pal: [
      ['#3d5a80', '#fbfaf5', '#1c1c1c', '#d1495b'],
      ['#e07a5f', '#fffdf6', '#2b211d', '#2b211d'],
      ['#1f1f1f', '#f6f3e8', '#222222', '#1f7a5a']
    ]
  },
  koran: {
    name: 'Koran',
    pal: [
      ['#5b5348', '#eee8d8', '#1b1a17', '#a8322a'],
      ['#26384a', '#f4f1e8', '#17202b', '#1f5f99'],
      ['#7b2d35', '#f7ead9', '#2a1618', '#7b2d35']
    ]
  },
  retro: {
    name: 'PC Jadul',
    pal: [
      ['#3a8f8c', '#c9c6bd', '#111111', '#23308a'],
      ['#d98cae', '#ddd5da', '#241820', '#8d2d62'],
      ['#2c2c38', '#b9bac4', '#111118', '#4b3f8f']
    ]
  },
  kapur: {
    name: 'Papan Tulis',
    pal: [
      ['#8a5a33', '#25463a', '#f1efe4', '#f4d35e'],
      ['#6b4a33', '#232323', '#eeeeee', '#8fd3f4'],
      ['#b98a58', '#2d3d55', '#f3f0e8', '#ffab9f']
    ]
  },
  zine: {
    name: 'Zine',
    pal: [
      ['#e8e5dc', '#ffffff', '#141414', '#ff4a1c'],
      ['#f1e94a', '#ffffff', '#171717', '#2b4bff'],
      ['#f4b6c8', '#fffaf2', '#161616', '#0b8f5a']
    ]
  },
  tiket: {
    name: 'Tiket',
    pal: [
      ['#27233a', '#f5ecd9', '#27233a', '#e4572e'],
      ['#1f5c63', '#fff4e0', '#173d42', '#d98e04'],
      ['#a63d40', '#f8f1e5', '#3a1d1f', '#35605a']
    ]
  }
});

function lum(c) {
  const n = parseInt(c.slice(1), 16);
  return ((n >> 16) * 3 + (n >> 8 & 255) * 6 + (n & 255)) / 10
}
const on = c => lum(c) > 145 ? '#161616' : '#ffffff';
const FC = new Map();

function frame(X, Y, w, h, empty, ink, filter) {
  const o = IM;
  if (filter && o) {
    let c = FC.get(filter);
    if (!c || c.src !== o) {
      c = el('canvas', {
        width: o.width,
        height: o.height
      });
      const g = c.getContext('2d');
      g.filter = filter;
      g.drawImage(o, 0, 0);
      c.src = o;
      FC.set(filter, c)
    }
    IM = c
  }
  photo(X, Y, w, h, empty, ink);
  IM = o;
  hit('photo', X, Y, w, h)
}

function line(a, b, c, d, col, w = 2, dash = []) {
  x.strokeStyle = col;
  x.lineWidth = w;
  x.setLineDash(dash);
  x.beginPath();
  x.moveTo(a, b);
  x.lineTo(c, d);
  x.stroke();
  x.setLineDash([])
}
Object.assign(DRAW, {
  struk([bg, paper, ink, acc]) {
    rect(0, 0, W, H, bg);
    const tc = on(bg);
    rect(90, 90, 760, 900, paper);
    frame(120, 120, 700, 780, '#00000012', ink, 'grayscale(1) brightness(.92) contrast(1.15)');
    txt(S.name, 470, 958, 700, 38, 'Space Mono', ink, 'center');
    hit('name', 90, 910, 760, 80);
    x.fillStyle = paper;
    x.beginPath();
    x.moveTo(960, 0);
    x.lineTo(1800, 0);
    x.lineTo(1800, 1040);
    for (let i = 1800; i > 960; i -= 40) {
      x.lineTo(i - 20, 1065);
      x.lineTo(i - 40, 1040)
    }
    x.fill();
    txt(S.title.toUpperCase(), 1380, 105, 760, 62, 'Space Mono', ink, 'center');
    hit('title', 990, 40, 780, 90);
    line(1000, 150, 1760, 150, ink, 3, [12, 10]);
    S.rows.forEach((r, i) => {
      const y = 215 + i * 103,
        o = off(r);
      x.globalAlpha = o ? .45 : 1;
      txt(r.day.toUpperCase(), 1005, y, 280, 32, 'Space Mono', ink);
      txt(r.date, 1005, y + 38, 280, 24, 'Space Mono', ink);
      txt(r.act || 'Offline', 1310, y, 450, 32, 'Space Mono', o ? ink : acc);
      txt(o ? '---' : r.time, 1755, y + 38, 430, 28, 'Space Mono', ink, 'right');
      x.globalAlpha = 1;
      hit('row', 990, y - 45, 780, 100, i)
    });
    line(1000, 925, 1760, 925, ink, 3, [12, 10]);
    para(S.notes, 1005, 968, 750, 26, 'Space Mono', ink, 2);
    hit('notes', 990, 935, 780, 90);
    x.save();
    x.translate(1868, 540);
    x.rotate(-Math.PI / 2);
    txt('TERIMA KASIH SUDAH MENONTON', 0, 0, 900, 30, 'Space Mono', tc, 'center');
    x.restore()
  },
  koran([bg, paper, ink, acc]) {
    rect(0, 0, W, H, bg);
    rect(50, 40, 1820, 1000, paper);
    line(90, 75, 1830, 75, ink, 3);
    txt(S.title, 960, 200, 1700, 132, 'DM Serif Display', ink, 'center');
    hit('title', 90, 80, 1740, 150);
    line(90, 236, 1830, 236, ink, 8);
    line(90, 249, 1830, 249, ink, 2);
    txt(S.name, 90, 290, 600, 30, 'DM Serif Display', acc);
    hit('name', 80, 255, 600, 50);
    txt('EDISI MINGGUAN', 1830, 290, 600, 26, 'DM Serif Display', ink, 'right');
    line(90, 308, 1830, 308, ink, 2);
    frame(215, 325, 570, 590, '#00000012', ink, 'sepia(.25) contrast(1.05)');
    para(S.notes, 90, 945, 820, 32, 'DM Serif Display', ink, 3);
    hit('notes', 90, 915, 820, 115);
    line(945, 335, 945, 1010, ink, 2);
    S.rows.forEach((r, i) => {
      const y = 335 + i * 97,
        o = off(r);
      txt(r.day, 975, y + 40, 230, 42, 'DM Serif Display', o ? ink + '80' : acc);
      txt(r.date, 975, y + 72, 230, 24, 'DM Serif Display', ink + 'aa');
      txt(r.act || 'Offline', 1230, y + 54, 440, 42, 'DM Serif Display', o ? ink + '70' : ink);
      txt(o ? '' : r.time, 1830, y + 52, 150, 30, 'DM Serif Display', ink, 'right');
      line(975, y + 88, 1830, y + 88, ink + '55', 2);
      hit('row', 960, y, 870, 95, i)
    })
  },
  retro([bg, face, ink, acc]) {
    rect(0, 0, W, H, bg);
    const bev = (X, Y, w, h, c, inset) => {
      rect(X, Y, w, h, inset ? '#333333' : '#ffffff');
      rect(X + 4, Y + 4, w - 4, h - 4, inset ? '#ffffff' : '#333333');
      rect(X + 4, Y + 4, w - 8, h - 8, c)
    };
    const win = (X, Y, w, h, t) => {
      rect(X + 14, Y + 14, w, h, '#00000040');
      bev(X, Y, w, h, face);
      rect(X + 10, Y + 10, w - 20, 58, acc);
      txt(t, X + 26, Y + 52, w - 130, 44, 'VT323', '#ffffff');
      bev(X + w - 64, Y + 17, 44, 44, face);
      txt('x', X + w - 42, Y + 50, 30, 44, 'VT323', '#111111', 'center')
    };
    win(60, 70, 700, 900, S.name);
    bev(84, 150, 652, 796, '#ffffff', true);
    frame(92, 158, 636, 780, null, '#111111');
    hit('name', 60, 70, 700, 75);
    win(820, 45, 1040, 990, S.title);
    hit('title', 820, 45, 1040, 75);
    S.rows.forEach((r, i) => {
      const y = 135 + i * 108,
        o = off(r);
      bev(846, y, 988, 96, o ? face : '#ffffff', !o);
      const c = o ? '#555555' : ink;
      txt(r.day, 870, y + 50, 220, 48, 'VT323', c);
      txt(r.date, 870, y + 82, 220, 28, 'VT323', c);
      txt((o ? '- ' : '> ') + (r.act || 'Offline'), 1110, y + 65, 500, 54, 'VT323', c);
      txt(o ? '' : r.time, 1810, y + 62, 180, 42, 'VT323', c, 'right');
      hit('row', 846, y, 988, 100, i)
    });
    bev(846, 900, 988, 110, '#ffffff', true);
    para(S.notes, 870, 945, 940, 36, 'VT323', '#111111', 2);
    hit('notes', 846, 900, 988, 110)
  },
  kapur([wood, board, chalk, acc]) {
    rect(0, 0, W, H, wood);
    rect(34, 34, 1852, 1012, board);
    let n = 11;
    const rnd = () => (n = (n * 16807) % 2147483647) / 2147483647;
    x.fillStyle = chalk + '0d';
    for (let i = 0; i < 1400; i++) x.fillRect(40 + rnd() * 1830, 40 + rnd() * 990, 2 + rnd() * 9, 2);
    txt(S.title, 90, 170, 1150, 96, 'Permanent Marker', chalk);
    hit('title', 80, 70, 1170, 130);
    line(96, 205, 720, 196, acc, 7);
    S.rows.forEach((r, i) => {
      const y = 255 + i * 103,
        o = off(r);
      txt(r.day, 95, y + 50, 240, 48, 'Permanent Marker', o ? chalk + '70' : acc);
      txt(r.date, 98, y + 84, 240, 26, 'Kalam', chalk + '99');
      txt(r.act || 'Offline', 370, y + 58, 620, 48, 'Kalam', o ? chalk + '66' : chalk);
      txt(o ? '' : r.time, 1220, y + 56, 210, 40, 'Kalam', acc, 'right');
      line(96, y + 94, 1220, y + 91, chalk + '33', 3, [30, 6]);
      hit('row', 80, y, 1160, 100, i)
    });
    x.save();
    x.translate(1565, 450);
    x.rotate(.03);
    rect(-275, -350, 550, 700, '#f7f3e8');
    frame(-250, -325, 500, 650, '#00000014', '#222222');
    rect(-80, -375, 160, 45, acc + 'cc');
    x.restore();
    hits[hits.length - 1] = {
      k: 'photo',
      X: 1290,
      Y: 110,
      w: 550,
      h: 680
    };
    txt(S.name, 1565, 870, 540, 46, 'Permanent Marker', chalk, 'center');
    hit('name', 1290, 815, 550, 80);
    para(S.notes, 1310, 940, 520, 32, 'Kalam', chalk, 3);
    hit('notes', 1290, 905, 550, 125)
  },
  zine([bg, paper, ink, acc]) {
    rect(0, 0, W, H, bg);
    x.fillStyle = ink + '22';
    for (let i = 0; i < 22; i++)
      for (let j = 0; j < 14; j++) {
        x.beginPath();
        x.arc(1460 + i * 22, 20 + j * 22, 5, 0, 7);
        x.fill()
      }
    rect(75, 105, 700, 900, acc);
    frame(55, 80, 700, 900, paper, ink, 'grayscale(1) brightness(.92) contrast(1.15)');
    x.save();
    x.translate(75, 975);
    x.rotate(-.04);
    x.font = '46px "Permanent Marker"';
    const nw = Math.min(x.measureText(S.name).width, 600) + 50;
    rect(0, -60, nw, 86, ink);
    txt(S.name, 25, 0, 600, 46, 'Permanent Marker', paper);
    x.restore();
    hit('name', 55, 900, 700, 120);
    let X = 815;
    x.font = '92px Anton';
    const words = S.title.toUpperCase().split(/\s+/),
      ws = words.map(w => x.measureText(w).width + 44),
      k = Math.min(1, (1050 - (words.length - 1) * 14) / ws.reduce((a, b) => a + b, 0));
    words.forEach((w, i) => {
      const ww = ws[i] * k;
      x.save();
      x.translate(X + ww / 2, 125);
      x.rotate(i % 2 ? .025 : -.025);
      rect(-ww / 2, -72, ww, 132, i % 2 ? acc : ink);
      txt(w, 0, 34, ww - 20 * k, 92 * k, 'Anton', i % 2 ? on(acc) : paper, 'center');
      x.restore();
      X += ww + 14
    });
    hit('title', 800, 40, 1080, 175);
    S.rows.forEach((r, i) => {
      const y = 240 + i * 104,
        o = off(r),
        dx = [0, 14, 4, 20, 8, 0, 16][i];
      if (!o) rect(815 + dx, y, 1040, 90, paper);
      else line(830 + dx, y + 90, 1840 + dx, y + 90, ink + '44', 3);
      rect(815 + dx, y, 200, 90, o ? ink + '22' : ink);
      txt(r.day.toUpperCase(), 915 + dx, y + (r.date ? 50 : 62), 180, 44, 'Anton', o ? ink + '99' : paper, 'center');
      txt(r.date, 915 + dx, y + 80, 180, 24, 'Space Mono', o ? ink + '99' : paper, 'center');
      txt(r.act || 'Offline', 1045 + dx, y + 61, 590, 44, 'Permanent Marker', o ? ink + '66' : ink);
      txt(o ? '' : r.time, 1835 + dx, y + 58, 170, 30, 'Space Mono', ink, 'right');
      hit('row', 815, y, 1060, 95, i)
    });
    para(S.notes, 825, 1008, 1040, 28, 'Space Mono', ink, 2);
    hit('notes', 815, 975, 1060, 90)
  },
  tiket([bg, paper, ink, acc]) {
    rect(0, 0, W, H, bg);
    const tc = on(bg);
    frame(0, 0, 650, H, '#ffffff18', tc);
    x.fillStyle = bg;
    for (let y = 20; y < H; y += 60) {
      x.beginPath();
      x.arc(650, y, 18, 0, 7);
      x.fill()
    }
    rect(40, 970, Math.min(560, txtw(S.name, 38, 'Space Mono') + 50), 70, paper);
    txt(S.name, 65, 1017, 510, 38, 'Space Mono', ink);
    hit('name', 30, 955, 600, 100);
    txt(S.title.toUpperCase(), 720, 140, 1150, 105, 'Anton', paper == tc ? acc : tc);
    hit('title', 700, 35, 1180, 135);
    S.rows.forEach((r, i) => {
      const y = 180 + i * 116,
        o = off(r);
      x.globalAlpha = o ? .5 : 1;
      rect(720, y, 1150, 100, paper, 14);
      x.save();
      x.beginPath();
      rr(720, y, 1150, 100, 14);
      x.clip();
      rect(720, y, 230, 100, o ? '#8d8a84' : acc);
      x.restore();
      x.fillStyle = bg;
      for (const cy of [y, y + 100]) {
        x.beginPath();
        x.arc(1610, cy, 16, 0, 7);
        x.fill()
      }
      line(1610, y + 22, 1610, y + 80, ink + '66', 3, [8, 8]);
      const c = on(o ? '#8d8a84' : acc);
      txt(r.day.toUpperCase(), 835, y + (r.date ? 56 : 68), 200, 48, 'Anton', c, 'center');
      txt(r.date, 835, y + 86, 200, 22, 'Space Mono', c, 'center');
      txt(r.act || 'Offline', 985, y + 66, 590, 46, 'DM Serif Display', ink);
      txt(o ? '—' : r.time, 1740, y + 62, 230, 32, 'Space Mono', ink, 'center');
      x.globalAlpha = 1;
      hit('row', 720, y, 1150, 108, i)
    });
    para(S.notes, 725, 1018, 1140, 28, 'Space Mono', tc, 2);
    hit('notes', 720, 988, 1150, 75)
  }
});

function txtw(t, s, f) {
  x.font = `${s}px "${f}"`;
  return x.measureText(t).width
}
Object.assign(T, {
  swiss: {
    name: 'Swiss',
    pal: [
      ['#ecebe6', '#ffffff', '#141414', '#e0301e'],
      ['#141414', '#222222', '#f2f1ec', '#ffcc00'],
      ['#1f4fd1', '#2a5ae0', '#ffffff', '#ffdd57']
    ]
  },
  komik: {
    name: 'Komik',
    pal: [
      ['#ffd93d', '#ffffff', '#1b1b1b', '#e8453c'],
      ['#59b4e8', '#fffdf5', '#14213d', '#ff7a30'],
      ['#ff8fab', '#ffffff', '#2b1d2e', '#6c4ab6']
    ]
  },
  jadwalKA: {
    name: 'Keberangkatan',
    pal: [
      ['#101214', '#1d2023', '#f4f1e6', '#ffc62b'],
      ['#0b2a4a', '#123a63', '#eef6ff', '#ffd23f'],
      ['#2a1a1f', '#3a252c', '#fff0ea', '#ff8a65']
    ]
  },
  menu: {
    name: 'Menu Kafe',
    pal: [
      ['#4b2e23', '#f6ecd9', '#3a2418', '#a4532f'],
      ['#2f4f3e', '#f3efe0', '#1f3328', '#b5651d'],
      ['#6d2e46', '#fbf0e8', '#47202f', '#b0476a']
    ]
  },
  pos: {
    name: 'Kartu Pos',
    pal: [
      ['#7a9e9f', '#fbf5e6', '#2e2a26', '#c8432b'],
      ['#c97b63', '#fff8ea', '#33241f', '#2d6a8a'],
      ['#3c3f58', '#f4efe2', '#26283a', '#bc4b51']
    ]
  },
  kaset: {
    name: 'Kaset',
    pal: [
      ['#e4572e', '#f7f0dd', '#23201d', '#17bebb'],
      ['#2e4057', '#f4ecd8', '#1d2733', '#f18f01'],
      ['#8f3985', '#fbf3e4', '#2b1430', '#07beb8']
    ]
  }
});
Object.assign(DRAW, {
  swiss([bg, card, ink, acc]) {
    rect(0, 0, W, H, bg);
    frame(1240, 0, 680, 720, acc + '33', ink);
    rect(1240, 720, 680, 360, acc);
    txt(S.name, 1290, 1020, 580, 44, 'Poppins', on(acc));
    hit('name', 1240, 940, 680, 140);
    para(S.notes, 1290, 800, 580, 38, 'Poppins', on(acc), 3);
    hit('notes', 1240, 720, 680, 200);
    txt(S.title, 70, 170, 1100, 118, 'Poppins', ink);
    hit('title', 60, 50, 1130, 160);
    rect(70, 215, 1100, 14, ink);
    S.rows.forEach((r, i) => {
      const y = 250 + i * 114,
        o = off(r);
      txt(String(i + 1).padStart(2, '0'), 70, y + 74, 110, 68, 'Bebas Neue', o ? ink + '44' : acc);
      txt(r.day, 200, y + 52, 240, 36, 'Poppins', o ? ink + '77' : ink);
      txt(r.date, 200, y + 90, 240, 26, 'Josefin Sans', ink + '99');
      txt(r.act || 'Offline', 470, y + 68, 500, 42, 'Poppins', o ? ink + '55' : ink);
      txt(o ? '' : r.time, 1170, y + 66, 180, 34, 'Josefin Sans', ink, 'right');
      rect(70, y + 108, 1100, 2, ink + '55');
      hit('row', 60, y, 1120, 112, i)
    })
  },
  komik([bg, paper, ink, acc]) {
    rect(0, 0, W, H, bg);
    x.fillStyle = '#0000001c';
    for (let i = 0; i < W; i += 26)
      for (let j = 0; j < H; j += 26) {
        x.beginPath();
        x.arc(i + ((j / 26) % 2) * 13, j, 4, 0, 7);
        x.fill()
      }
    const panel = (X, Y, w, h, c) => {
      rect(X + 10, Y + 10, w, h, ink);
      rect(X, Y, w, h, c);
      x.strokeStyle = ink;
      x.lineWidth = 7;
      x.strokeRect(X, Y, w, h)
    };
    panel(40, 40, 620, 1000, paper);
    frame(52, 52, 596, 976, null, ink);
    panel(60, 930, 420, 90, acc);
    txt(S.name, 270, 992, 390, 48, 'Bangers', on(acc), 'center');
    hit('name', 50, 920, 450, 110);
    panel(700, 40, 1180, 180, paper);
    txt(S.title, 1290, 170, 1110, 118, 'Bangers', ink, 'center');
    hit('title', 700, 40, 1180, 180);
    S.rows.forEach((r, i) => {
      const X = 700 + (i % 2) * 600,
        y = 250 + Math.floor(i / 2) * 200,
        o = off(r);
      panel(X, y, 570, 172, o ? '#d9d6d0' : paper);
      rect(X + 4, y + 4, 562, 54, o ? ink + 'aa' : acc);
      txt(r.day, X + 20, y + 47, 300, 44, 'Bangers', o ? '#ffffff' : on(acc));
      txt(r.date, X + 550, y + 43, 220, 30, 'Patrick Hand', o ? '#ffffff' : on(acc), 'right');
      txt(r.act || 'Offline', X + 285, y + 112, 530, 48, 'Patrick Hand', o ? ink + '88' : ink, 'center');
      txt(o ? 'zzz...' : r.time, X + 285, y + 155, 530, 32, 'Patrick Hand', ink, 'center');
      hit('row', X, y, 570, 172, i)
    });
    x.fillStyle = paper;
    x.strokeStyle = ink;
    x.lineWidth = 7;
    x.beginPath();
    x.ellipse(1585, 936, 275, 85, 0, 0, 7);
    x.fill();
    x.stroke();
    para(S.notes, 1385, 920, 400, 30, 'Patrick Hand', ink, 3);
    hit('notes', 1320, 850, 540, 175)
  },
  jadwalKA([bg, cell, ink, acc]) {
    rect(0, 0, W, H, bg);
    txt(S.title.toUpperCase(), 60, 135, 1180, 110, 'Bebas Neue', acc);
    hit('title', 50, 30, 1200, 130);
    txt('HARI', 60, 200, 200, 32, 'Space Mono', ink + '99');
    txt('ACARA', 370, 200, 200, 32, 'Space Mono', ink + '99');
    txt(L('TIME', 'JAM'), 1020, 200, 200, 32, 'Space Mono', ink + '99');
    S.rows.forEach((r, i) => {
      const y = 225 + i * 108,
        o = off(r);
      for (const [X, w] of [
          [60, 290],
          [370, 630],
          [1020, 240]
        ]) {
        rect(X, y, w, 94, cell, 8);
        rect(X, y + 46, w, 3, bg)
      }
      txt(r.day.toUpperCase(), 75, y + 52, 260, 42, 'Space Mono', o ? ink + '66' : ink);
      txt(r.date.toUpperCase(), 75, y + 84, 260, 22, 'Space Mono', ink + '99');
      txt((r.act || 'Offline').toUpperCase(), 390, y + 62, 590, 42, 'Space Mono', o ? ink + '55' : acc);
      txt(o ? '--.--' : r.time, 1140, y + 60, 215, 34, 'Space Mono', o ? ink + '55' : ink, 'center');
      hit('row', 60, y, 1200, 100, i)
    });
    para(S.notes, 60, 1022, 1200, 28, 'Space Mono', ink, 2);
    hit('notes', 50, 988, 1220, 80);
    rect(1300, 40, 580, 880, cell, 16);
    frame(1320, 60, 540, 840, '#00000022', ink);
    txt(S.name, 1590, 995, 560, 50, 'Bebas Neue', ink, 'center');
    hit('name', 1300, 935, 580, 90)
  },
  menu([wood, paper, ink, acc]) {
    rect(0, 0, W, H, wood);
    rect(50, 40, 1820, 1000, paper);
    x.strokeStyle = ink;
    x.lineWidth = 3;
    x.strokeRect(70, 60, 1780, 960);
    x.strokeRect(80, 70, 1760, 940);
    txt(S.title, 640, 215, 1020, 110, 'Lobster', ink, 'center');
    hit('title', 120, 90, 1050, 160);
    txt('~  menu minggu ini  ~', 640, 275, 900, 36, 'Caveat', acc, 'center');
    S.rows.forEach((r, i) => {
      const y = 365 + i * 86,
        o = off(r);
      const a = txt(r.day, 130, y, 250, 44, 'Lobster', o ? ink + '66' : acc);
      const b = txt(r.act || 'Offline', 400, y, 520, 48, 'Caveat', o ? ink + '66' : ink);
      const tm = o ? 'habis' : r.time;
      const c = txt(tm, 1160, y, 200, 36, 'Josefin Sans', o ? ink + '66' : ink, 'right');
      x.fillStyle = ink + '66';
      for (let X = 415 + b; X < 1140 - c; X += 18) x.fillRect(X, y - 6, 5, 5);
      txt(r.date, 130, y + 30, 250, 22, 'Josefin Sans', ink + '99');
      hit('row', 110, y - 50, 1070, 84, i)
    });
    para(S.notes, 130, 975, 1030, 30, 'Caveat', ink, 2);
    hit('notes', 110, 945, 1070, 70);
    x.save();
    x.beginPath();
    x.ellipse(1520, 480, 270, 350, 0, 0, 7);
    x.clip();
    frame(1250, 130, 540, 700, ink + '18', ink);
    x.restore();
    x.strokeStyle = acc;
    x.lineWidth = 8;
    x.beginPath();
    x.ellipse(1520, 480, 285, 365, 0, 0, 7);
    x.stroke();
    txt(S.name, 1520, 940, 560, 58, 'Lobster', ink, 'center');
    hit('name', 1240, 875, 560, 90)
  },
  pos([bg, paper, ink, acc]) {
    rect(0, 0, W, H, bg);
    x.save();
    x.translate(960, 540);
    x.rotate(-.008);
    x.translate(-960, -540);
    rect(70, 60, 1780, 960, paper);
    for (let X = 70; X < 1850; X += 90) {
      x.fillStyle = (X / 90 | 0) % 2 ? acc : '#2d5d8a';
      x.beginPath();
      x.moveTo(X, 60);
      x.lineTo(X + 40, 60);
      x.lineTo(X + 15, 90);
      x.lineTo(X - 25 < 70 ? 70 : X - 25, 90);
      x.fill()
    }
    frame(110, 130, 720, 850, '#00000012', ink);
    txt(S.title, 900, 210, 740, 92, 'Pacifico', ink);
    hit('title', 880, 100, 780, 150);
    x.save();
    x.translate(1750, 190);
    x.rotate(.06);
    rect(-70, -85, 140, 170, acc);
    x.strokeStyle = paper;
    x.lineWidth = 6;
    x.setLineDash([2, 14]);
    x.lineCap = 'round';
    x.strokeRect(-70, -85, 140, 170);
    x.setLineDash([]);
    txt('★', 0, 30, 110, 90, 'Poppins', paper, 'center');
    x.restore();
    S.rows.forEach((r, i) => {
      const y = 345 + i * 87,
        o = off(r);
      line(900, y + 40, 1800, y + 40, ink + '44', 2);
      txt(r.day, 900, y, 220, 44, 'Caveat', o ? ink + '66' : acc);
      txt(r.act || 'Offline', 1140, y, 460, 46, 'Caveat', o ? ink + '66' : ink);
      txt(o ? '' : r.time, 1800, y, 180, 34, 'Caveat', ink, 'right');
      txt(r.date, 900, y + 28, 220, 21, 'Josefin Sans', ink + '88');
      hit('row', 890, y - 52, 920, 84, i)
    });
    para(S.notes, 900, 965, 620, 32, 'Caveat', ink, 2);
    hit('notes', 890, 930, 640, 80);
    txt(S.name, 1800, 995, 260, 38, 'Caveat', acc, 'right');
    hit('name', 1540, 955, 270, 60);
    x.restore()
  },
  kaset([bg, paper, ink, acc]) {
    rect(0, 0, W, H, bg);
    rect(50, 40, 1140, 1000, paper, 30);
    rect(50, 210, 1140, 18, acc);
    rect(50, 238, 1140, 8, ink);
    txt(S.title, 100, 165, 1040, 100, 'Shrikhand', ink);
    hit('title', 70, 50, 1100, 150);
    S.rows.forEach((r, i) => {
      const y = 270 + i * 100,
        o = off(r);
      line(100, y + 84, 1140, y + 84, ink + '55', 3);
      txt(i < 4 ? 'A' + (i + 1) : 'B' + (i - 3), 100, y + 60, 80, 34, 'Space Mono', acc);
      txt(r.day, 195, y + 48, 220, 40, 'Josefin Sans', o ? ink + '66' : ink);
      txt(r.date, 195, y + 78, 220, 22, 'Josefin Sans', ink + '99');
      txt(r.act || 'Offline', 440, y + 64, 500, 46, 'Patrick Hand', o ? ink + '66' : ink);
      txt(o ? '--' : r.time, 1140, y + 62, 180, 30, 'Space Mono', ink, 'right');
      hit('row', 80, y, 1080, 98, i)
    });
    para(S.notes, 100, 1005, 1040, 28, 'Patrick Hand', ink, 1);
    hit('notes', 80, 975, 1080, 55);
    frame(1240, 40, 630, 630, ink + '33', paper);
    hit('name', 1240, 960, 630, 80);
    rect(1240, 700, 630, 330, ink, 24);
    rect(1290, 735, 530, 190, paper, 14);
    txt(S.name, 1555, 790, 490, 42, 'Shrikhand', ink, 'center');
    hit('name', 1290, 740, 530, 80);
    for (const X of [1420, 1690]) {
      x.fillStyle = ink;
      x.beginPath();
      x.arc(X, 865, 52, 0, 7);
      x.fill();
      x.strokeStyle = paper;
      x.lineWidth = 12;
      x.setLineDash([14, 13]);
      x.beginPath();
      x.arc(X, 865, 30, 0, 7);
      x.stroke();
      x.setLineDash([])
    }
    rect(1490, 840, 130, 50, acc + '88');
    x.fillStyle = bg;
    x.beginPath();
    x.moveTo(1370, 1030);
    x.lineTo(1420, 955);
    x.lineTo(1690, 955);
    x.lineTo(1740, 1030);
    x.fill()
  }
});
Object.assign(T, {
  buku: {
    name: 'Buku Tulis',
    pal: [
      ['#2b5a84', '#fdfcf4', '#1f2a5c', '#d6336c'],
      ['#7a3b2e', '#fffdf2', '#222222', '#0b7285']
    ]
  },
  mading: {
    name: 'Mading',
    pal: [
      ['#b07d4f', '#fff27a', '#2d241c', '#d7263d'],
      ['#5d7a68', '#ffd6e0', '#26302a', '#1b4f9c']
    ]
  },
  spanduk: {
    name: 'Spanduk Warung',
    pal: [
      ['#ffe500', '#ffffff', '#0a6b2d', '#e3170a'],
      ['#ffffff', '#fff6a8', '#0b3d91', '#e3170a']
    ]
  },
  absen: {
    name: 'Kartu Absen',
    pal: [
      ['#8c8f7a', '#e9dfb8', '#2b2a22', '#a12b1f'],
      ['#4d6170', '#dce8dc', '#1c2b2a', '#6a2c91']
    ]
  }
});
Object.assign(DRAW, {
  buku([bg, paper, ink, acc]) {
    rect(0, 0, W, H, bg);
    rect(60, 40, 1800, 1000, paper, 18);
    for (let y = 250; y < 1000; y += 104) line(80, y, 1840, y, '#4a90c255', 2);
    line(330, 60, 330, 1020, '#e0505088', 3);
    for (let y = 90; y < 1020; y += 80) {
      x.fillStyle = bg;
      x.beginPath();
      x.arc(100, y, 15, 0, 7);
      x.fill()
    }
    rect(350, 85, 900, 60, acc + '33');
    txt(S.title, 360, 150, 880, 96, 'Caveat', ink);
    hit('title', 350, 50, 900, 130);
    S.rows.forEach((r, i) => {
      const y = 330 + i * 104,
        o = off(r);
      txt(r.day, 140, y, 180, 48, 'Caveat', acc);
      txt(r.date, 140, y + 18, 180, 22, 'Patrick Hand', ink);
      txt(r.act || 'Offline', 360, y - 8, 640, 52, 'Patrick Hand', o ? ink + '66' : ink);
      txt(o ? '' : r.time, 1240, y - 8, 200, 44, 'Caveat', ink, 'right');
      if (o) line(360, y - 24, 520, y - 30, ink + '88', 4);
      hit('row', 130, y - 70, 1110, 104, i)
    });
    x.save();
    x.translate(1555, 450);
    x.rotate(.04);
    rect(-260, -330, 520, 660, '#ffffff');
    frame(-240, -310, 480, 580, '#00000012', ink);
    rect(-90, -355, 180, 50, '#d9c27acc');
    x.restore();
    hits[hits.length - 1] = {
      k: 'photo',
      X: 1300,
      Y: 130,
      w: 510,
      h: 640
    };
    txt(S.name, 1555, 860, 480, 56, 'Caveat', ink, 'center');
    hit('name', 1300, 810, 510, 70);
    para(S.notes, 1300, 930, 510, 32, 'Patrick Hand', ink, 3);
    hit('notes', 1300, 895, 520, 120)
  },
  mading([cork, note, ink, acc]) {
    rect(0, 0, W, H, cork);
    let n = 5;
    const rnd = () => (n = (n * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 3000; i++) {
      x.fillStyle = i % 2 ? '#00000022' : '#ffffff1c';
      x.fillRect(rnd() * W, rnd() * H, 3 + rnd() * 5, 3 + rnd() * 4)
    }
    const card = (X, Y, w, h, a, c, fn) => {
      x.save();
      x.translate(X + w / 2, Y + h / 2);
      x.rotate(a);
      x.shadowColor = '#0006';
      x.shadowBlur = 14;
      x.shadowOffsetY = 9;
      rect(-w / 2, -h / 2, w, h, c);
      x.shadowColor = 'transparent';
      fn();
      x.fillStyle = acc;
      x.beginPath();
      x.arc(0, -h / 2 + 18, 15, 0, 7);
      x.fill();
      x.restore()
    };
    card(600, 30, 1270, 170, -.008, '#ffffff', () => txt(S.title, 0, 40, 1180, 100, 'Permanent Marker', ink, 'center'));
    hit('title', 600, 30, 1270, 170);
    card(50, 40, 500, 900, -.025, '#ffffff', () => {
      frame(-225, -405, 450, 700, '#00000012', ink);
      txt(S.name, 0, 390, 440, 52, 'Permanent Marker', ink, 'center')
    });
    hits[hits.length - 1] = {
      k: 'photo',
      X: 75,
      Y: 85,
      w: 450,
      h: 700
    };
    hit('name', 60, 820, 480, 110);
    S.rows.forEach((r, i) => {
      const X = 600 + (i % 4) * 322,
        Y = 240 + Math.floor(i / 4) * 390,
        o = off(r);
      card(X, Y, 295, 345, [-.04, .025, -.015, .035, .02, -.03, .012][i], o ? '#e7e2d6' : note, () => {
        txt(r.day, 0, -80, 260, 44, 'Permanent Marker', acc, 'center');
        txt(r.date, 0, -40, 260, 28, 'Kalam', ink, 'center');
        txt(r.act || 'Offline', 0, 50, 265, 50, 'Kalam', o ? ink + '77' : ink, 'center');
        txt(o ? '' : r.time, 0, 130, 260, 34, 'Kalam', ink, 'center')
      });
      hit('row', X, Y, 295, 345, i)
    });
    card(1566, 630, 295, 345, .04, '#ffffff', () => para(S.notes, -125, -70, 250, 34, 'Kalam', ink, 6));
    hit('notes', 1566, 630, 295, 345)
  },
  spanduk([bg, paper, ink, acc]) {
    rect(0, 0, W, H, bg);
    rect(0, 0, W, 210, ink);
    rect(0, 210, W, 16, acc);
    x.font = '130px "Lilita One"';
    x.lineJoin = 'round';
    x.lineWidth = 18;
    x.strokeStyle = acc;
    x.textAlign = 'center';
    const t = S.title.toUpperCase();
    x.strokeText(t, 960, 155, 1780);
    x.fillStyle = '#ffffff';
    x.fillText(t, 960, 155, 1780);
    hit('title', 60, 20, 1800, 180);
    S.rows.forEach((r, i) => {
      const y = 252 + i * 104,
        o = off(r);
      rect(50, y, 1180, 92, o ? '#dddddd' : paper);
      rect(50, y, 280, 92, o ? '#777777' : acc);
      txt(r.day.toUpperCase(), 190, y + 62, 250, 50, 'Anton', '#ffffff', 'center');
      txt(r.act || 'LIBUR', 360, y + 64, 600, 52, 'Lilita One', o ? '#777777' : ink);
      txt(o ? '' : r.time, 1205, y + 60, 230, 38, 'Anton', acc, 'right');
      hit('row', 50, y, 1180, 100, i)
    });
    frame(1270, 252, 600, 590, paper, ink);
    rect(1270, 842, 600, 100, acc);
    txt(S.name, 1570, 912, 560, 58, 'Lilita One', '#ffffff', 'center');
    hit('name', 1270, 842, 600, 100);
    para(S.notes, 60, 1020, 1750, 36, 'Lilita One', ink, 1);
    hit('notes', 50, 975, 1800, 90)
  },
  absen([desk, paper, ink, acc]) {
    rect(0, 0, W, H, desk);
    rect(80, 45, 1760, 990, paper, 8);
    line(110, 190, 1810, 190, ink, 4);
    txt(S.title, 120, 150, 1100, 76, 'Space Mono', ink);
    hit('title', 100, 60, 1150, 120);
    txt(S.name, 1800, 145, 500, 40, 'Space Mono', ink, 'right');
    hit('name', 1290, 80, 520, 90);
    S.rows.forEach((r, i) => {
      const y = 215 + i * 104,
        o = off(r);
      line(110, y + 94, 1260, y + 94, ink + '88', 2);
      txt(r.day, 130, y + 50, 250, 40, 'Space Mono', ink);
      txt(r.date, 130, y + 82, 250, 22, 'Space Mono', ink + 'aa');
      txt(r.act || 'Offline', 410, y + 64, 560, 48, 'Kalam', o ? ink + '77' : '#243a8f');
      x.save();
      x.translate(1125, y + 48);
      x.rotate(i % 2 ? .07 : -.06);
      x.strokeStyle = o ? ink + '55' : acc;
      x.lineWidth = 4;
      x.strokeRect(-115, -32, 230, 64);
      txt(o ? 'LIBUR' : r.time || 'LIVE', 0, 12, 210, 34, 'Space Mono', o ? ink + '77' : acc, 'center');
      x.restore();
      hit('row', 110, y, 1150, 100, i)
    });
    frame(1300, 220, 500, 640, '#00000014', ink);
    para(S.notes, 1300, 920, 500, 30, 'Kalam', ink, 4);
    hit('notes', 1300, 885, 510, 140)
  }
});
Object.assign(T, {
  jemur: {
    name: 'Jemuran',
    pal: [
      ['#a9d3e8', '#ffffff', '#23303d', '#e4573d'],
      ['#f2c9a0', '#fffdf7', '#3a2a22', '#2f7f6f']
    ]
  },
  sobek: {
    name: 'Kalender Sobek',
    pal: [
      ['#2e5e4e', '#fdfbf3', '#1e1e1e', '#c92a2a'],
      ['#8d2f3c', '#ffffff', '#202030', '#1d5fa8']
    ]
  },
  denah: {
    name: 'Cetak Biru',
    pal: [
      ['#1b4f8f', '#1b4f8f', '#eaf4ff', '#ffe08a'],
      ['#283845', '#283845', '#eef2e6', '#ff9f80']
    ]
  },
  rambu: {
    name: 'Rambu Jalan',
    pal: [
      ['#8ec5e8', '#0b6b3a', '#ffffff', '#ffd400'],
      ['#f4a261', '#1d4e89', '#ffffff', '#ffe66d']
    ]
  },
  riso: {
    name: 'Risograf',
    pal: [
      ['#f3efe4', '#ff5c8a', '#2443a8', '#ff5c8a'],
      ['#f4f1e6', '#ffb000', '#00695c', '#e8502a']
    ]
  },
  skor: {
    name: 'Papan Skor',
    pal: [
      ['#5a3a24', '#1f3d2b', '#f7f3e3', '#ffca28'],
      ['#2d2d34', '#14365a', '#ffffff', '#ff7043']
    ]
  }
});
Object.assign(DRAW, {
  jemur([sky, paper, ink, acc]) {
    rect(0, 0, W, H, sky);
    txt(S.title, 80, 150, 1760, 104, 'Permanent Marker', ink);
    hit('title', 60, 40, 1500, 140);
    for (const y of [235, 615]) {
      x.strokeStyle = ink;
      x.lineWidth = 5;
      x.beginPath();
      x.moveTo(0, y - 25);
      x.quadraticCurveTo(700, y + 45, 1400, y - 20);
      x.stroke()
    }
    S.rows.forEach((r, i) => {
      const X = 45 + (i % 4) * 330 + (i > 3 ? 160 : 0),
        y = i > 3 ? 610 : 232,
        o = off(r);
      x.save();
      x.translate(X + 150, y);
      x.rotate([.04, -.03, .02, -.045, .03, -.02, .035][i]);
      rect(-145, 15, 290, 320, o ? '#dcdcd6' : paper);
      rect(-14, -18, 28, 64, '#b98a52', 6);
      txt(r.day, 0, 105, 260, 54, 'Caveat', acc, 'center');
      txt(r.date, 0, 140, 260, 26, 'Patrick Hand', ink, 'center');
      txt(r.act || 'Offline', 0, 220, 260, 52, 'Patrick Hand', o ? ink + '77' : ink, 'center');
      txt(o ? '' : r.time, 0, 295, 260, 42, 'Caveat', ink, 'center');
      x.restore();
      hit('row', X, y, 300, 340, i)
    });
    frame(1420, 230, 450, 620, '#00000014', ink);
    txt(S.name, 1645, 915, 450, 56, 'Caveat', ink, 'center');
    hit('name', 1420, 860, 450, 75);
    para(S.notes, 80, 1030, 1700, 34, 'Patrick Hand', ink, 1);
    hit('notes', 60, 985, 1750, 75)
  },
  sobek([wall, paper, ink, acc]) {
    rect(0, 0, W, H, wall);
    txt(S.title, 60, 135, 1250, 100, 'Lilita One', paper);
    hit('title', 50, 30, 1280, 130);
    S.rows.forEach((r, i) => {
      const X = 60 + (i % 4) * 320,
        y = 180 + Math.floor(i / 4) * 420,
        o = off(r),
        d = (r.date || '').split(' ');
      rect(X + 8, y + 10, 295, 395, '#00000040');
      rect(X, y, 295, 395, paper);
      rect(X, y, 295, 70, o ? '#777777' : acc);
      txt(r.day, X + 147, y + 50, 270, 40, 'Poppins', '#ffffff', 'center');
      txt(d[0] || '-', X + 147, y + 225, 260, 150, 'Anton', o ? ink + '55' : ink, 'center');
      txt(d[1] || '', X + 147, y + 262, 260, 28, 'Poppins', ink, 'center');
      line(X + 20, y + 285, X + 275, y + 285, ink + '55', 2, [8, 6]);
      txt(r.act || 'Libur', X + 147, y + 335, 265, 40, 'Kalam', o ? ink + '77' : ink, 'center');
      txt(o ? '' : r.time, X + 147, y + 378, 260, 30, 'Kalam', acc, 'center');
      hit('row', X, y, 295, 395, i)
    });
    rect(1020, 600, 295, 395, paper);
    para(S.notes, 1045, 670, 250, 34, 'Kalam', ink, 7);
    hit('notes', 1020, 600, 295, 395);
    frame(1370, 60, 490, 820, paper + '22', paper);
    txt(S.name, 1615, 960, 490, 52, 'Lilita One', paper, 'center');
    hit('name', 1370, 900, 490, 80)
  },
  denah([bg, _, ink, acc]) {
    rect(0, 0, W, H, bg);
    for (let i = 0; i < W; i += 48) line(i, 0, i, H, ink + '1c', 1);
    for (let j = 0; j < H; j += 48) line(0, j, W, j, ink + '1c', 1);
    x.strokeStyle = ink;
    x.lineWidth = 4;
    x.strokeRect(36, 36, 1848, 1008);
    txt(S.title.toUpperCase(), 80, 150, 1180, 86, 'Space Mono', ink);
    hit('title', 60, 60, 1220, 120);
    line(80, 185, 1270, 185, ink, 3);
    S.rows.forEach((r, i) => {
      const y = 215 + i * 108,
        o = off(r);
      x.strokeStyle = ink + (o ? '55' : 'cc');
      x.lineWidth = 3;
      x.setLineDash(o ? [10, 8] : []);
      x.strokeRect(80, y, 1190, 92);
      x.setLineDash([]);
      line(380, y, 380, y + 92, ink + '88', 2);
      line(1050, y, 1050, y + 92, ink + '88', 2);
      txt(r.day, 100, y + 48, 260, 40, 'Patrick Hand', acc);
      txt(r.date, 100, y + 80, 260, 24, 'Space Mono', ink);
      txt(r.act || 'Offline', 410, y + 62, 610, 48, 'Patrick Hand', o ? ink + '77' : ink);
      txt(o ? '' : r.time, 1160, y + 60, 190, 36, 'Space Mono', ink, 'center');
      hit('row', 80, y, 1190, 100, i)
    });
    frame(1330, 80, 510, 760, ink + '14', ink);
    x.strokeRect(1330, 80, 510, 760);
    txt(S.name, 1585, 900, 500, 46, 'Space Mono', acc, 'center');
    hit('name', 1330, 850, 510, 70);
    para(S.notes, 1335, 960, 500, 30, 'Patrick Hand', ink, 3);
    hit('notes', 1330, 925, 510, 115)
  },
  rambu([sky, sign, ink, acc]) {
    rect(0, 0, W, H, sky);
    rect(300, 0, 40, H, '#8a8f94');
    rect(1000, 0, 40, H, '#8a8f94');
    const board = (X, y, w, h, c) => {
      rect(X, y, w, h, c, 22);
      x.strokeStyle = ink;
      x.lineWidth = 5;
      x.strokeRect(X + 12, y + 12, w - 24, h - 24)
    };
    board(60, 30, 1220, 160, sign);
    txt(S.title.toUpperCase(), 670, 145, 1150, 90, 'Bebas Neue', ink, 'center');
    hit('title', 60, 30, 1220, 160);
    S.rows.forEach((r, i) => {
      const y = 210 + i * 108,
        o = off(r);
      board(80, y, 1180, 98, o ? '#6d7378' : sign);
      txt(r.day.toUpperCase(), 120, y + 68, 270, 56, 'Bebas Neue', acc);
      txt(r.act || 'Offline', 420, y + 66, 590, 46, 'Poppins', ink);
      txt(o ? '✕' : r.time, 1220, y + 66, 200, 48, 'Bebas Neue', ink, 'right');
      hit('row', 80, y, 1180, 104, i)
    });
    frame(1340, 50, 520, 800, '#ffffff55', '#222222');
    board(1340, 870, 520, 100, sign);
    txt(S.name, 1600, 938, 470, 56, 'Bebas Neue', ink, 'center');
    hit('name', 1340, 870, 520, 100);
    para(S.notes, 1340, 1010, 520, 28, 'Poppins', '#161616', 2);
    hit('notes', 1340, 980, 520, 90)
  },
  riso([paper, a, ink, acc]) {
    rect(0, 0, W, H, paper);
    x.globalCompositeOperation = 'multiply';
    x.fillStyle = a;
    x.beginPath();
    x.arc(1560, 400, 390, 0, 7);
    x.fill();
    x.fillRect(60, 70, 1050, 110);
    x.globalCompositeOperation = 'source-over';
    txt(S.title, 85, 158, 1060, 100, 'Shrikhand', ink);
    hit('title', 60, 60, 1100, 140);
    S.rows.forEach((r, i) => {
      const y = 240 + i * 108,
        o = off(r);
      if (!o) {
        x.globalCompositeOperation = 'multiply';
        rect(70, y + 40, 230, 34, a);
        x.globalCompositeOperation = 'source-over'
      }
      txt(r.day, 80, y + 62, 240, 48, 'Shrikhand', ink);
      txt(r.act || 'Offline', 360, y + 62, 580, 50, 'Josefin Sans', o ? ink + '66' : ink);
      txt(o ? '' : r.time, 1100, y + 62, 170, 38, 'Josefin Sans', ink, 'right');
      txt(r.date, 82, y + 95, 230, 24, 'Josefin Sans', ink);
      line(70, y + 104, 1100, y + 104, ink, 2);
      hit('row', 60, y, 1060, 106, i)
    });
    frame(1300, 140, 520, 760, null, ink);
    txt(S.name, 1560, 975, 560, 56, 'Shrikhand', ink, 'center');
    hit('name', 1300, 920, 520, 75);
    para(S.notes, 80, 1035, 1100, 28, 'Josefin Sans', ink, 1);
    hit('notes', 60, 1000, 1150, 60)
  },
  skor([wood, board, ink, acc]) {
    rect(0, 0, W, H, wood);
    rect(40, 40, 1840, 1000, board, 14);
    txt(S.title.toUpperCase(), 670, 150, 1180, 100, 'Anton', acc, 'center');
    hit('title', 80, 50, 1180, 130);
    S.rows.forEach((r, i) => {
      const y = 205 + i * 112,
        o = off(r);
      for (const [X, w, t, c] of [
          [80, 270, r.day, ink],
          [370, 620, r.act || 'Offline', ink],
          [1010, 250, o ? '--' : r.time, acc]
        ]) {
        rect(X, y, w, 96, '#111111', 8);
        txt(t.toUpperCase(), X + w / 2, y + 68, w - 30, 54, 'Anton', o ? '#777777' : c, 'center');
        rect(X, y + 47, w, 3, board)
      }
      hit('row', 80, y, 1180, 108, i)
    });
    frame(1310, 80, 520, 740, '#ffffff14', ink);
    txt(S.name, 1570, 890, 520, 58, 'Anton', ink, 'center');
    hit('name', 1310, 830, 520, 80);
    para(S.notes, 1315, 950, 510, 32, 'Kalam', ink, 3);
    hit('notes', 1310, 915, 520, 115)
  }
});
T.kosong = {
  name: 'Desain Sendiri',
  pal: [
    ['#ffffff', '#f1f2f5', '#17181c', '#3d5afe'],
    ['#1f2340', '#2c3157', '#ffffff', '#ffd447'],
    ['#bfe3d0', '#ffffff', '#1f3a30', '#e8384f'],
    ['#ffd9e4', '#ffffff', '#3a2030', '#7a4fd0']
  ]
};
DRAW.kosong = ([bg, _, ink]) => {
  rect(0, 0, W, H, bg);
  if (!EXPORT && !S.items.some(i => i.only == 'kosong')) txt('Kosong. Tambahkan mentahan di menu Hias.', 960, 540, 1700, 52, 'Poppins', ink, 'center', true)
};
const MENTAH = {
  foto: ['Foto karakter', 600],
  judul: ['Judul', 1000],
  jadwal: ['Daftar jadwal', 960],
  hari: ['Kartu satu hari', 300],
  nama: ['Nama akun', 500],
  catatan: ['Catatan', 800],
  kotak: ['Kotak', 500],
  bulat: ['Lingkaran', 360],
  garis: ['Garis', 700],
  selotip: ['Selotip', 260],
  balon: ['Balon kata', 460],
  bintang: ['Bintang', 200],
  hati: ['Hati', 200]
};

function warna(it) {
  const P = S.pal.kosong;
  return [it.c || (['kotak', 'bulat', 'garis', 'selotip', 'balon', 'bintang', 'hati'].includes(it.k) ? P[3] : P[2]), it.c2 || P[1]]
}

function blok(it) {
  const k = it.k,
    w = it.s,
    h = k == 'garis' ? Math.max(12, w * .03) : w * ({
      foto: 1.25,
      judul: .16,
      nama: .2,
      catatan: .25,
      jadwal: .82,
      hari: 1.1,
      kotak: .65,
      selotip: .25,
      balon: .6
    } [k] || 1),
    l = -w / 2,
    t = -h / 2,
    f = it.f || 'Poppins',
    [c, c2] = warna(it);
  const T1 = (s, X, Y, max, size, col, al = 'center') => txt(s, X, Y, max, size, f, col, al, true);
  if (k == 'foto') {
    rect(l - 12, t - 12, w + 24, h + 24, c2);
    photo(l, t, w, h, '#00000014', '#333333')
  } else if (k == 'judul') T1(S.title, 0, h * .25, w, h * .75, c);
  else if (k == 'nama') {
    rect(l, t, w, h, c2, h / 2);
    T1(S.name, 0, h * .18, w * .9, h * .52, c)
  } else if (k == 'catatan') {
    rect(l, t, w, h, c2, 18);
    x.font = `${h*.22}px "${f}"`;
    para(S.notes, l + 28, t + h * .34, w - 56, h * .22, f, c, 3)
  } else if (k == 'jadwal') {
    const rh = h / 7;
    S.rows.forEach((r, i) => {
      const y = t + i * rh;
      rect(l, y + 4, w, rh - 8, c2, 12);
      T1(r.day, l + 20, y + rh * .66, w * .24, rh * .42, c, 'left');
      T1(r.act || 'Offline', l + w * .29, y + rh * .66, w * .48, rh * .44, c, 'left');
      T1(off(r) ? '' : r.time, l + w - 20, y + rh * .66, w * .19, rh * .4, c, 'right')
    })
  } else if (k == 'hari') {
    const r = S.rows[it.d || 0];
    rect(l, t, w, h, c2, 24);
    T1(r.day, 0, t + h * .2, w * .9, w * .16, c);
    T1(r.date, 0, t + h * .34, w * .9, w * .09, c);
    T1(r.act || 'Offline', 0, t + h * .62, w * .9, w * .17, c);
    T1(off(r) ? '' : r.time, 0, t + h * .85, w * .9, w * .13, c)
  } else if (k == 'kotak') rect(l, t, w, h, c, 28);
  else if (k == 'garis') rect(l, t, w, h, c, h / 2);
  else if (k == 'selotip') {
    x.globalAlpha = .7;
    rect(l, t, w, h, c);
    x.globalAlpha = 1
  } else {
    x.fillStyle = c;
    x.beginPath();
    if (k == 'bulat') x.arc(0, 0, w / 2, 0, 7);
    else if (k == 'balon') {
      x.ellipse(0, -h * .1, w / 2, h * .4, 0, 0, 7);
      x.moveTo(-w * .2, h * .2);
      x.lineTo(-w * .32, h / 2);
      x.lineTo(-w * .02, h * .28)
    } else if (k == 'bintang')
      for (let i = 0; i < 10; i++) {
        const a = i * Math.PI / 5 - Math.PI / 2,
          q = i % 2 ? w * .22 : w / 2;
        x.lineTo(Math.cos(a) * q, Math.sin(a) * q)
      }
    else {
      x.moveTo(0, h * .42);
      x.bezierCurveTo(-w * .75, -h * .05, -w * .3, -h * .6, 0, -h * .18);
      x.bezierCurveTo(w * .3, -h * .6, w * .75, -h * .05, 0, h * .42)
    }
    x.fill()
  }
  return [w, h]
}

function baru(k, o = {}) {
  return {
    k,
    only: 'kosong',
    x: 960,
    y: 540,
    r: 0,
    s: MENTAH[k][1],
    d: 0,
    f: '',
    ...o
  }
}

function starter() {
  S.items = S.items.filter(i => i.only != 'kosong').concat(baru('foto', {
    x: 390,
    y: 520,
    s: 600
  }), baru('judul', {
    x: 1320,
    y: 130,
    s: 1040
  }), baru('jadwal', {
    x: 1320,
    y: 590,
    s: 900
  }), baru('nama', {
    x: 390,
    y: 975
  }), baru('catatan', {
    x: 1320,
    y: 1018,
    s: 400
  }));
  update()
}

function mentah() {
  if (S.tpl != 'kosong') return [];
  return [el('h3', {
    textContent: 'Mentahan (ketuk untuk menambah, lalu geser di gambar)'
  }), el('button', {
    textContent: 'Susun contoh otomatis',
    className: 'big',
    onclick: starter
  }), el('div', {
    className: 'grid3'
  }, ...Object.keys(MENTAH).map(k => el('button', {
    textContent: MENTAH[k][0],
    onclick: () => {
      S.items.push(baru(k));
      update();
      open('item', S.items.length - 1)
    }
  })))]
}

function artBtn() {
  const b = el('button', {
      style: 'width:100%;margin-top:8px'
    }),
    set = () => {
      b.textContent = S.artOn ? 'Art by: tampil (ketuk untuk sembunyikan)' : 'Art by: disembunyikan (ketuk untuk tampilkan)'
    };
  b.onclick = () => {
    S.artOn = !S.artOn;
    set();
    update()
  };
  set();
  return b
}

function blokSheet(s, i) {
  const it = S.items[i],
    sl = (label, key, min, max) => {
      const r = el('input', {
        type: 'range',
        min,
        max,
        value: it[key]
      });
      r.oninput = () => {
        it[key] = +r.value;
        update()
      };
      return [el('label', {
        textContent: label
      }), r]
    },
    btn = (t, fn) => el('button', {
      textContent: t,
      onclick: () => {
        fn();
        update();
        close()
      }
    });
  s.append(el('h3', {
    textContent: MENTAH[it.k][0]
  }), ...sl('Ukuran', 's', 60, 1900), ...sl('Putar', 'r', -180, 180));
  if (it.k == 'hari') s.append(el('div', {
    className: 'chips'
  }, ...S.rows.map((r, d) => el('button', {
    textContent: r.day,
    onclick: () => {
      it.d = d;
      update()
    }
  }))));
  if (it.k == 'foto') {
    const z = el('input', {
      type: 'range',
      min: .5,
      max: 3,
      step: .01,
      value: S.z
    });
    z.oninput = () => {
      S.z = +z.value;
      update()
    };
    s.append(el('label', {
      textContent: 'Perbesar foto di dalam bingkai'
    }), z)
  }
  if (it.k == 'foto') s.append(el('button', {
    textContent: 'Ganti foto',
    onclick: () => pick('photo')
  }), ...field('Art by', S, 'art'), artBtn());
  if (it.k != 'foto') s.append(el('label', {
    textContent: 'Warna utama'
  }), colorBox(warna(it)[0], v => it.c = v));
  if (['foto', 'nama', 'catatan', 'jadwal', 'hari'].includes(it.k)) s.append(el('label', {
    textContent: 'Warna kotak'
  }), colorBox(warna(it)[1], v => it.c2 = v));
  if (['judul', 'nama', 'catatan', 'jadwal', 'hari'].includes(it.k)) s.append(el('label', {
    textContent: 'Font'
  }), fontPick(it, 'f'));
  s.append(el('h3'), el('div', {
    className: 'row'
  }, btn('Gandakan', () => S.items.push({
    ...it,
    x: it.x + 50,
    y: it.y + 50
  })), btn('Ke depan', () => S.items.push(...S.items.splice(i, 1))), btn('Ke belakang', () => S.items.unshift(...S.items.splice(i, 1))), btn('Hapus', () => S.items.splice(i, 1))))
}
if (!S.pal || typeof S.pal != 'object') S.pal = {};
if (!Array.isArray(S.rows) || S.rows.length != 7) S.rows = def().rows;
if (!Array.isArray(S.items)) S.items = [];
for (const k in T)
  if (!S.pal[k]) S.pal[k] = [...T[k].pal[0]];
let BG = null;
const PIC = {};

function pic(src) {
  let i = PIC[src];
  if (!i) {
    i = PIC[src] = new Image();
    i.onload = () => update();
    i.src = src
  }
  return i.complete && i.width ? i : null
}

function items() {
  S.items.forEach((it, i) => {
    if (S.tpl == 'kosong' ? it.only != 'kosong' : it.only && it.only != S.tpl) return;
    x.save();
    x.translate(it.x, it.y);
    x.rotate(it.r * Math.PI / 180);
    let w, h;
    if (it.k) {
      [w, h] = blok(it)
    } else if (it.src) {
      const m = pic(it.src);
      w = it.s;
      h = m ? it.s * m.height / m.width : it.s;
      if (m) x.drawImage(m, -w / 2, -h / 2, w, h)
    } else {
      const f = it.f || 'Fredoka';
      h = it.s / 4;
      x.font = `${h}px "${f}"`;
      w = Math.max(80, x.measureText(it.t).width);
      x.lineJoin = 'round';
      x.lineWidth = h / 6;
      x.strokeStyle = on(it.c);
      x.textAlign = 'center';
      x.textBaseline = 'middle';
      x.strokeText(it.t, 0, 0);
      x.fillStyle = it.c;
      x.fillText(it.t, 0, 0)
    }
    x.restore();
    hit('item', it.x - w / 2, it.y - h / 2, w, h, i)
  })
}

function draw() {
  hits = [];
  DRAW[S.tpl](S.pal[S.tpl]);
  items()
}
